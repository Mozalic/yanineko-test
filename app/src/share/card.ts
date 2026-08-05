import { ARTWORKS } from '../artwork';
import { compatibility } from '../core/compare';
import { DIMS, type Outcome, type ResultId } from '../core/types';
import { t, type Locale } from '../i18n';
import { UI_ASSETS } from '../uiAssets';
import { fmt } from '../utils/format';

export const CARD_SIZES = Object.freeze({
  standard: Object.freeze({ w: 1080, h: 1440 }),
  story: Object.freeze({ w: 1080, h: 1920 }),
});

const COLORS = {
  bg: '#74745E',
  paper: '#E8DFC8',
  ink: '#171A16',
  accent: '#B0A589',
  warn: '#6F452F',
} as const;

const SAFE_X = 64;
const SAFE_WIDTH = CARD_SIZES.standard.w - SAFE_X * 2;
const COPY_CENTER = 320;
const COPY_WIDTH = 440;
const BAR_CENTER = 330;
const BAR_HALF_WIDTH = 150;
const BAR_HEIGHT = 34;
const COMPARISON_GAP = 24;

const ARTWORK_SLOTS: Record<keyof typeof CARD_SIZES, {
  x: number;
  y: number;
  w: number;
  h: number;
}> = {
  standard: { x: 600, y: 230, w: 300, h: 400 },
  story: { x: 600, y: 260, w: 300, h: 400 },
};

const successfulImageLoads = new Map<string, Promise<HTMLImageElement>>();

export interface Card2D {
  fillStyle: CanvasRenderingContext2D['fillStyle'];
  strokeStyle: CanvasRenderingContext2D['strokeStyle'];
  font: string;
  textAlign: CanvasTextAlign;
  lineWidth: number;
  drawImage(
    image: CanvasImageSource,
    dx: number,
    dy: number,
    dWidth: number,
    dHeight: number,
  ): void;
  fillRect(x: number, y: number, width: number, height: number): void;
  strokeRect(x: number, y: number, width: number, height: number): void;
  fillText(text: string, x: number, y: number): void;
  measureText(text: string): Pick<
    TextMetrics,
    'width' | 'actualBoundingBoxAscent' | 'actualBoundingBoxDescent'
  >;
}

export interface CardOpts {
  size: keyof typeof CARD_SIZES;
  locale: Locale;
  outcome: Outcome;
  url: string;
  compareWith?: ResultId;
}

export type CardAssets = {
  frame?: CanvasImageSource;
  artwork?: CanvasImageSource;
};

function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = successfulImageLoads.get(src);
  if (cached !== undefined) return cached;

  const pending = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Unable to load card asset: ${src}`));
    image.src = src;
  }).catch((error: unknown) => {
    successfulImageLoads.delete(src);
    throw error;
  });

  successfulImageLoads.set(src, pending);
  return pending;
}

export async function loadCardAssets(
  resultId: Outcome['resultId'],
  size: keyof typeof CARD_SIZES,
): Promise<CardAssets> {
  const [frame, artwork] = await Promise.allSettled([
    loadImage(UI_ASSETS.shareFrames[size]),
    loadImage(ARTWORKS[resultId].src),
  ]);
  const assets: CardAssets = {};

  if (frame.status === 'fulfilled') assets.frame = frame.value;
  if (artwork.status === 'fulfilled') assets.artwork = artwork.value;

  return assets;
}

function characterWrappedLines(ctx: Card2D, text: string, maxWidth: number): string[] {
  const characters = Array.from(text);
  if (characters.length === 0) return [''];

  const lines: string[] = [];
  let line = '';

  for (const character of characters) {
    const candidate = `${line}${character}`;
    if (line !== '' && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = character;
    } else {
      line = candidate;
    }
  }

  if (line !== '') lines.push(line);
  return lines;
}

function contentWrappedLines(ctx: Card2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/u);
  if (words.length <= 1) return characterWrappedLines(ctx, text, maxWidth);

  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    if (ctx.measureText(word).width > maxWidth) {
      if (line !== '') {
        lines.push(line);
        line = '';
      }
      lines.push(...characterWrappedLines(ctx, word, maxWidth));
      continue;
    }

    const candidate = line === '' ? word : `${line} ${word}`;
    if (line !== '' && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }

  if (line !== '') lines.push(line);
  return lines;
}

function fitTitleFont(ctx: Card2D, title: string): void {
  const words = title.trim().split(/\s+/u);
  for (let size = 64; size >= 48; size -= 2) {
    ctx.font = `700 ${size}px system-ui, sans-serif`;
    if (words.length <= 1 || words.every((word) => ctx.measureText(word).width <= COPY_WIDTH)) {
      return;
    }
  }
}

function drawWrappedText(
  ctx: Card2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
): { nextY: number; bottom: number } {
  const lines = contentWrappedLines(ctx, text, maxWidth);
  lines.forEach((line, index) => ctx.fillText(line, x, startY + index * lineHeight));
  const lastLine = lines.at(-1) ?? '';
  const lastBaseline = startY + (lines.length - 1) * lineHeight;
  return {
    nextY: startY + lines.length * lineHeight,
    bottom: lastBaseline + textVerticalMetrics(ctx, lastLine).descent,
  };
}

function signedValue(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}

function textVerticalMetrics(ctx: Card2D, text: string) {
  const metrics = ctx.measureText(text);
  const size = Number(/(\d+)px/.exec(ctx.font)?.[1] ?? 0);
  return {
    ascent: metrics.actualBoundingBoxAscent || size * 0.8,
    descent: metrics.actualBoundingBoxDescent || size * 0.2,
  };
}

export function drawShareCard(ctx: Card2D, opts: CardOpts, assets: CardAssets): void {
  const { w, h } = CARD_SIZES[opts.size];
  const colors = COLORS;

  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);
  if (assets.frame !== undefined) {
    ctx.drawImage(assets.frame, 0, 0, w, h);
  } else {
    ctx.fillStyle = colors.paper;
    ctx.fillRect(40, 40, w - 80, h - 80);
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, w - 48, h - 48);
  }
  if (assets.artwork !== undefined) {
    const slot = ARTWORK_SLOTS[opts.size];
    ctx.drawImage(assets.artwork, slot.x, slot.y, slot.w, slot.h);
  }

  ctx.fillStyle = colors.ink;
  ctx.textAlign = 'center';
  const title = t(opts.locale, `result.${opts.outcome.resultId}.title`);
  fitTitleFont(ctx, title);
  const titleLayout = drawWrappedText(
    ctx,
    title,
    COPY_CENTER,
    140,
    COPY_WIDTH,
    74,
  );

  ctx.font = '36px system-ui, sans-serif';
  const summaryLayout = drawWrappedText(
    ctx,
    t(opts.locale, `result.${opts.outcome.resultId}.short`),
    COPY_CENTER,
    titleLayout.nextY + 10,
    COPY_WIDTH,
    46,
  );

  const dimensionStart = Math.max(448, Math.ceil(summaryLayout.bottom + COMPARISON_GAP));
  let dimensionBottom = 0;
  DIMS.forEach((dimension, index) => {
    const y = dimensionStart + index * 90;
    const value = opts.outcome.normalized[dimension];
    const label = `${dimension} ${signedValue(value)}`;
    const labelBaseline = y + 28;

    ctx.fillStyle = colors.ink;
    ctx.textAlign = 'left';
    ctx.font = '30px ui-monospace, monospace';
    ctx.fillText(label, 72, labelBaseline);
    const labelMetrics = textVerticalMetrics(ctx, label);
    dimensionBottom = Math.max(
      dimensionBottom,
      y + BAR_HEIGHT,
      labelBaseline + labelMetrics.descent,
    );

    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(BAR_CENTER - BAR_HALF_WIDTH, y, BAR_HALF_WIDTH * 2, BAR_HEIGHT);
    ctx.fillStyle = colors.ink;
    ctx.fillRect(BAR_CENTER - 2, y, 4, BAR_HEIGHT);

    if (value !== 0) {
      const width = (Math.min(2, Math.abs(value)) / 2) * BAR_HALF_WIDTH;
      ctx.fillStyle = colors.accent;
      ctx.fillRect(value < 0 ? BAR_CENTER - width : BAR_CENTER, y, width, BAR_HEIGHT);
    }
  });

  ctx.textAlign = 'center';
  if (opts.compareWith !== undefined) {
    const score = compatibility(opts.outcome.first, opts.compareWith);
    const comparison = fmt(t(opts.locale, 'compare.score'), { p: score });
    ctx.fillStyle = colors.warn;
    ctx.font = '700 42px system-ui, sans-serif';
    const [firstComparisonLine] = contentWrappedLines(ctx, comparison, SAFE_WIDTH);
    const comparisonMetrics = textVerticalMetrics(ctx, firstComparisonLine);
    drawWrappedText(
      ctx,
      comparison,
      w / 2,
      Math.max(h - 480, dimensionBottom + COMPARISON_GAP + comparisonMetrics.ascent),
      SAFE_WIDTH,
      52,
    );
  }

  ctx.fillStyle = colors.ink;
  ctx.font = '28px system-ui, sans-serif';
  const urlLines = characterWrappedLines(ctx, opts.url, SAFE_WIDTH);
  ctx.font = '22px system-ui, sans-serif';
  const disclosureGroups = ([
    'app.disclaimer.age',
    'app.disclaimer.health',
    'app.disclaimer.fan',
  ] as const).map((key) => characterWrappedLines(ctx, t(opts.locale, key), SAFE_WIDTH));
  const disclosureLineCount = disclosureGroups.reduce(
    (total, lines) => total + lines.length,
    0,
  );
  const disclosureGap = 10;
  const disclosureLineHeight = 28;
  const disclosureSpan =
    (disclosureLineCount - 1) * disclosureLineHeight
    + (disclosureGroups.length - 1) * disclosureGap;
  let disclosureY = h - SAFE_X - disclosureSpan;

  const urlLineHeight = 34;
  const lastUrlY = disclosureY - 42;
  const firstUrlY = lastUrlY - (urlLines.length - 1) * urlLineHeight;
  ctx.font = '28px system-ui, sans-serif';
  urlLines.forEach((line, index) => {
    ctx.fillText(line, w / 2, firstUrlY + index * urlLineHeight);
  });

  ctx.font = '22px system-ui, sans-serif';
  disclosureGroups.forEach((lines, groupIndex) => {
    lines.forEach((line, lineIndex) => {
      ctx.fillText(line, w / 2, disclosureY + lineIndex * disclosureLineHeight);
    });
    disclosureY += lines.length * disclosureLineHeight;
    if (groupIndex < disclosureGroups.length - 1) disclosureY += disclosureGap;
  });
}

export function downloadCard(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob === null) {
        reject(new Error('Unable to encode share card'));
        return;
      }

      let objectUrl: string | undefined;
      let failed = false;
      let failure: unknown;
      try {
        objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = filename;
        anchor.click();
      } catch (error) {
        failed = true;
        failure = error;
      }

      if (objectUrl !== undefined) {
        try {
          URL.revokeObjectURL(objectUrl);
        } catch (error) {
          if (!failed) {
            failed = true;
            failure = error;
          }
        }
      }

      if (failed) reject(failure);
      else resolve();
    }, 'image/png');
  });
}
