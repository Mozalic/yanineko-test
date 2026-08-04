import { compatibility } from '../core/compare';
import { DIMS, type Outcome, type ResultId } from '../core/types';
import { t, type Locale } from '../i18n';
import type { ThemeId } from '../store/themeStore';
import { fmt } from '../utils/format';

export const CARD_SIZES = Object.freeze({
  standard: Object.freeze({ w: 1080, h: 1440 }),
  story: Object.freeze({ w: 1080, h: 1920 }),
});

const THEME_COLORS: Record<
  ThemeId,
  { bg: string; ink: string; accent: string; warn: string }
> = {
  sticky: { bg: '#FFF4B3', ink: '#171A16', accent: '#E7DD53', warn: '#9B4B36' },
  notice: { bg: '#F3EEDC', ink: '#171A16', accent: '#9B4B36', warn: '#9B4B36' },
};

const SAFE_X = 64;
const SAFE_WIDTH = CARD_SIZES.standard.w - SAFE_X * 2;
const BAR_CENTER = CARD_SIZES.standard.w / 2;
const BAR_HALF_WIDTH = 200;
const BAR_HEIGHT = 34;

export interface Card2D {
  fillStyle: CanvasRenderingContext2D['fillStyle'];
  strokeStyle: CanvasRenderingContext2D['strokeStyle'];
  font: string;
  textAlign: CanvasTextAlign;
  lineWidth: number;
  fillRect(x: number, y: number, width: number, height: number): void;
  strokeRect(x: number, y: number, width: number, height: number): void;
  fillText(text: string, x: number, y: number): void;
  measureText(text: string): Pick<TextMetrics, 'width'>;
}

export interface CardOpts {
  size: keyof typeof CARD_SIZES;
  locale: Locale;
  outcome: Outcome;
  theme: ThemeId;
  url: string;
  compareWith?: ResultId;
}

function wrappedLines(ctx: Card2D, text: string, maxWidth: number): string[] {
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

function drawWrappedText(
  ctx: Card2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const lines = wrappedLines(ctx, text, maxWidth);
  lines.forEach((line, index) => ctx.fillText(line, x, startY + index * lineHeight));
  return startY + lines.length * lineHeight;
}

function signedValue(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}

export function drawShareCard(ctx: Card2D, opts: CardOpts): void {
  const { w, h } = CARD_SIZES[opts.size];
  const colors = THEME_COLORS[opts.theme];

  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = colors.ink;
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.fillStyle = colors.ink;
  ctx.textAlign = 'center';
  ctx.font = '700 64px system-ui, sans-serif';
  const afterTitle = drawWrappedText(
    ctx,
    t(opts.locale, `result.${opts.outcome.resultId}.title`),
    w / 2,
    140,
    SAFE_WIDTH,
    74,
  );

  ctx.font = '36px system-ui, sans-serif';
  drawWrappedText(
    ctx,
    t(opts.locale, `result.${opts.outcome.resultId}.short`),
    w / 2,
    afterTitle + 10,
    SAFE_WIDTH,
    46,
  );

  DIMS.forEach((dimension, index) => {
    const y = 448 + index * 90;
    const value = opts.outcome.normalized[dimension];

    ctx.fillStyle = colors.ink;
    ctx.textAlign = 'left';
    ctx.font = '30px ui-monospace, monospace';
    ctx.fillText(`${dimension} ${signedValue(value)}`, 112, y + 28);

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
    ctx.fillStyle = colors.warn;
    ctx.font = '700 42px system-ui, sans-serif';
    drawWrappedText(
      ctx,
      fmt(t(opts.locale, 'compare.score'), { p: score }),
      w / 2,
      h - 480,
      SAFE_WIDTH,
      52,
    );
  }

  ctx.fillStyle = colors.ink;
  ctx.font = '28px system-ui, sans-serif';
  const urlLines = wrappedLines(ctx, opts.url, SAFE_WIDTH);
  ctx.font = '22px system-ui, sans-serif';
  const disclosureGroups = ([
    'app.disclaimer.age',
    'app.disclaimer.health',
    'app.disclaimer.fan',
  ] as const).map((key) => wrappedLines(ctx, t(opts.locale, key), SAFE_WIDTH));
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

export function downloadCard(canvas: HTMLCanvasElement, filename: string): void {
  canvas.toBlob((blob) => {
    if (blob === null) return;

    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = filename;

    try {
      anchor.click();
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }, 'image/png');
}
