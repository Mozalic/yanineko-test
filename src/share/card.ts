import * as QRCode from 'qrcode';

import { ARTWORKS } from '../artwork';
import type { Outcome } from '../core/types';
import { t, type Locale } from '../i18n';
import { UI_ASSETS } from '../uiAssets';

export const CARD_SIZES = Object.freeze({
  story: Object.freeze({ w: 1080, h: 1920 }),
});

const COLORS = {
  bg: '#74745E',
  paper: '#E8DFC8',
  ink: '#171A16',
  accent: '#6F452F',
  shadow: '#49372C',
  selected: '#B0A589',
  missingArtwork: '#B0A589',
} as const;

type Rect = Readonly<{ x: number; y: number; w: number; h: number }>;

const ARTWORK_SHADOW = { x: 39, y: 60, w: 984, h: 1250 } satisfies Rect;
const ARTWORK_PANEL = { x: 60, y: 36, w: 984, h: 1250 } satisfies Rect;
const ARTWORK_RECT = { x: 108, y: 69, w: 888, h: 1184 } satisfies Rect;
const CONTENT_SHADOW = { x: 60, y: 1349, w: 984, h: 535 } satisfies Rect;
const CONTENT_PANEL = { x: 36, y: 1322, w: 984, h: 535 } satisfies Rect;
const CHARACTER_STRIP = { x: 75, y: 1361, w: 906, h: 48 } satisfies Rect;
const RESULT_TITLE = { x: 75, y: 1417, w: 906, h: 64 } satisfies Rect;
const DESCRIPTION = { x: 75, y: 1491, w: 660, h: 216 } satisfies Rect;
const QR_TICKET = { x: 765, y: 1491, w: 216, h: 216 } satisfies Rect;
const QR_SHADOW = { x: 773, y: 1499, w: 216, h: 216 } satisfies Rect;
const QR_SURFACE = { x: 773, y: 1499, w: 200, h: 200 } satisfies Rect;
const DIVIDER = { x: 75, y: 1723, w: 906, h: 6 } satisfies Rect;
const QR_QUIET_MODULES = 4;
const DISCLOSURE_TOP = 1735;
const DISCLOSURE_BOTTOM = 1818;
const DISCLOSURE_X = 75;
const DISCLOSURE_WIDTH = 906;
const OBJECT_URL_REVOKE_DELAY_MS = 1000;
const FONT_STACK = "Inter, ui-sans-serif, system-ui, 'Segoe UI', sans-serif";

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
}

export type CardAssets = {
  frame?: CanvasImageSource;
  artwork?: CanvasImageSource;
};

type TextLayout = {
  fontSize: number;
  lineHeight: number;
  lines: string[];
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

function fitText(
  ctx: Card2D,
  text: string,
  maxWidth: number,
  maxHeight: number,
  maxFontSize: number,
  minFontSize: number,
  fontWeight: number | string = 600,
  lineHeightRatio = 1.32,
): TextLayout {
  for (let fontSize = maxFontSize; fontSize >= minFontSize; fontSize -= 1) {
    const lineHeight = Math.ceil(fontSize * lineHeightRatio);
    ctx.font = `${fontWeight} ${fontSize}px ${FONT_STACK}`;
    const lines = contentWrappedLines(ctx, text, maxWidth);
    if (lines.length * lineHeight <= maxHeight) return { fontSize, lineHeight, lines };
  }

  const fontSize = minFontSize;
  const lineHeight = Math.ceil(fontSize * lineHeightRatio);
  ctx.font = `${fontWeight} ${fontSize}px ${FONT_STACK}`;
  return { fontSize, lineHeight, lines: contentWrappedLines(ctx, text, maxWidth) };
}

function fillRect(ctx: Card2D, rect: Rect, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
}

function strokeRect(ctx: Card2D, rect: Rect, lineWidth: number): void {
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = lineWidth;
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
}

function drawPanel(
  ctx: Card2D,
  panel: Rect,
  shadow: Rect,
  shadowColor: string,
  fill: string,
  lineWidth: number,
): void {
  fillRect(ctx, shadow, shadowColor);
  fillRect(ctx, panel, fill);
  strokeRect(ctx, panel, lineWidth);
}

function drawTitles(ctx: Card2D, locale: Locale, outcome: Outcome): void {
  fillRect(ctx, CHARACTER_STRIP, COLORS.selected);
  strokeRect(ctx, CHARACTER_STRIP, 6);

  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = 'left';
  ctx.font = `900 26px ${FONT_STACK}`;
  ctx.fillText(
    t(locale, ARTWORKS[outcome.resultId].characterKey),
    CHARACTER_STRIP.x + 21,
    CHARACTER_STRIP.y + 34,
  );

  const title = t(locale, `result.${outcome.resultId}.title`);
  const layout = fitText(
    ctx,
    title,
    RESULT_TITLE.w,
    RESULT_TITLE.h,
    56,
    36,
    900,
    1.08,
  );
  ctx.fillStyle = COLORS.ink;
  ctx.font = `900 ${layout.fontSize}px ${FONT_STACK}`;
  const firstBaseline = RESULT_TITLE.y + layout.fontSize;
  layout.lines.forEach((line, index) => {
    ctx.fillText(line, RESULT_TITLE.x, firstBaseline + index * layout.lineHeight);
  });
}

function drawDescription(ctx: Card2D, locale: Locale, outcome: Outcome): void {
  const description = t(locale, `result.${outcome.resultId}.body`);
  const layout = fitText(
    ctx,
    description,
    DESCRIPTION.w,
    DESCRIPTION.h,
    26,
    19,
  );

  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = 'left';
  ctx.font = `600 ${layout.fontSize}px ${FONT_STACK}`;
  const firstBaseline = DESCRIPTION.y + layout.fontSize;
  layout.lines.forEach((line, index) => {
    ctx.fillText(line, DESCRIPTION.x, firstBaseline + index * layout.lineHeight);
  });
}

function drawReturnQr(ctx: Card2D, url: string): void {
  const matrix = QRCode.create(url, { errorCorrectionLevel: 'M' }).modules;
  const totalModules = matrix.size + QR_QUIET_MODULES * 2;
  const moduleSize = Math.max(1, Math.floor(QR_SURFACE.w / totalModules));
  const renderedSize = totalModules * moduleSize;
  const offsetX = QR_SURFACE.x + Math.floor((QR_SURFACE.w - renderedSize) / 2);
  const offsetY = QR_SURFACE.y + Math.floor((QR_SURFACE.h - renderedSize) / 2);

  fillRect(ctx, QR_SHADOW, COLORS.bg);
  fillRect(ctx, QR_TICKET, COLORS.accent);
  fillRect(ctx, QR_SURFACE, COLORS.paper);
  strokeRect(ctx, QR_TICKET, 4);
  ctx.fillStyle = COLORS.ink;
  for (let row = 0; row < matrix.size; row += 1) {
    for (let column = 0; column < matrix.size; column += 1) {
      if (matrix.get(row, column) === 0) continue;
      ctx.fillRect(
        offsetX + (column + QR_QUIET_MODULES) * moduleSize,
        offsetY + (row + QR_QUIET_MODULES) * moduleSize,
        moduleSize,
        moduleSize,
      );
    }
  }
}

function fitDisclosures(
  ctx: Card2D,
  disclosures: readonly string[],
): { fontSize: number; lineHeight: number; groups: string[][]; gap: number } {
  const availableHeight = DISCLOSURE_BOTTOM - DISCLOSURE_TOP;
  const gap = 6;
  for (let fontSize = 19; fontSize >= 14; fontSize -= 1) {
    const lineHeight = Math.ceil(fontSize * 1.28);
    ctx.font = `${fontSize}px ${FONT_STACK}`;
    const groups = disclosures.map((text) => contentWrappedLines(ctx, text, DISCLOSURE_WIDTH));
    const lineCount = groups.reduce((total, lines) => total + lines.length, 0);
    if (lineCount * lineHeight + gap * (groups.length - 1) <= availableHeight) {
      return { fontSize, lineHeight, groups, gap };
    }
  }

  const fontSize = 14;
  const lineHeight = 18;
  ctx.font = `${fontSize}px ${FONT_STACK}`;
  return {
    fontSize,
    lineHeight,
    groups: disclosures.map((text) => contentWrappedLines(ctx, text, DISCLOSURE_WIDTH)),
    gap,
  };
}

function drawDisclosures(ctx: Card2D, locale: Locale): void {
  const disclosures = ([
    'app.disclaimer.age',
    'app.disclaimer.health',
    'app.disclaimer.fan',
  ] as const).map((key) => t(locale, key));
  const layout = fitDisclosures(ctx, disclosures);

  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = 'left';
  ctx.font = `${layout.fontSize}px ${FONT_STACK}`;
  let baseline = DISCLOSURE_TOP + layout.fontSize;
  layout.groups.forEach((lines, groupIndex) => {
    lines.forEach((line) => {
      ctx.fillText(line, DISCLOSURE_X, baseline);
      baseline += layout.lineHeight;
    });
    if (groupIndex < layout.groups.length - 1) baseline += layout.gap;
  });
}

export function drawShareCard(ctx: Card2D, opts: CardOpts, assets: CardAssets): void {
  const { w, h } = CARD_SIZES[opts.size];

  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, w, h);
  if (assets.frame !== undefined) {
    ctx.drawImage(assets.frame, 0, 0, w, h);
  } else {
    ctx.fillStyle = COLORS.paper;
    ctx.fillRect(40, 40, w - 80, h - 80);
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, w - 48, h - 48);
  }

  drawPanel(ctx, ARTWORK_PANEL, ARTWORK_SHADOW, COLORS.shadow, COLORS.selected, 9);
  if (assets.artwork !== undefined) {
    ctx.drawImage(
      assets.artwork,
      ARTWORK_RECT.x,
      ARTWORK_RECT.y,
      ARTWORK_RECT.w,
      ARTWORK_RECT.h,
    );
  } else {
    fillRect(ctx, ARTWORK_RECT, COLORS.missingArtwork);
  }

  drawPanel(ctx, CONTENT_PANEL, CONTENT_SHADOW, COLORS.ink, COLORS.paper, 9);
  drawTitles(ctx, opts.locale, opts.outcome);
  drawDescription(ctx, opts.locale, opts.outcome);
  drawReturnQr(ctx, opts.url);
  fillRect(ctx, DIVIDER, COLORS.ink);
  drawDisclosures(ctx, opts.locale);
}

export function downloadCard(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob === null) {
        reject(new Error('Unable to encode share card'));
        return;
      }

      let objectUrl: string | undefined;
      let anchor: HTMLAnchorElement | undefined;
      try {
        objectUrl = URL.createObjectURL(blob);
        anchor = document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = filename;
        anchor.hidden = true;
        document.body.append(anchor);
        anchor.click();
      } catch (error) {
        anchor?.remove();
        try {
          if (objectUrl !== undefined) URL.revokeObjectURL(objectUrl);
        } catch {
          // Preserve the setup or activation error when cleanup also fails.
        }
        reject(error);
        return;
      }

      anchor.remove();
      window.setTimeout(() => {
        try {
          URL.revokeObjectURL(objectUrl);
        } catch {
          // Cleanup failure does not mean the already-started download failed.
        }
      }, OBJECT_URL_REVOKE_DELAY_MS);
      resolve();
    }, 'image/png');
  });
}
