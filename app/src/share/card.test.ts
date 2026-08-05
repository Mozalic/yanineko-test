import { afterEach, describe, expect, it, vi } from 'vitest';

import { compatibility } from '../core/compare';
import { scoreQuiz } from '../core/score';
import { RESULT_IDS, type Outcome } from '../core/types';
import { LOCALES, t } from '../i18n';
import { ARTWORKS } from '../artwork';
import { UI_ASSETS } from '../uiAssets';
import {
  CARD_SIZES,
  downloadCard,
  drawShareCard,
  loadCardAssets,
  type Card2D,
  type CardOpts,
} from './card';

type DrawCall = {
  fn: 'drawImage' | 'fillRect' | 'strokeRect' | 'fillText';
  args: readonly (CanvasImageSource | number | string)[];
  fillStyle: Card2D['fillStyle'];
  strokeStyle: Card2D['strokeStyle'];
  font: string;
  textAlign: CanvasTextAlign;
};

function fontSize(font: string): number {
  return Number(/(\d+)px/.exec(font)?.[1] ?? 0);
}

function measuredText(text: string, font: string) {
  const size = fontSize(font);
  const width = Array.from(text).reduce((total, character) => {
    if (/\s/.test(character)) return total + size * 0.32;
    if (character.codePointAt(0)! > 0xff) return total + size;
    if (/[A-Z0-9%+:./-]/.test(character)) return total + size * 0.62;
    return total + size * 0.52;
  }, 0);

  return {
    width,
    actualBoundingBoxAscent: size * 0.78,
    actualBoundingBoxDescent: size * 0.22,
  };
}

function textBounds(call: DrawCall) {
  const metrics = measuredText(String(call.args[0]), call.font);
  const baseline = Number(call.args[2]);
  return {
    top: baseline - metrics.actualBoundingBoxAscent,
    bottom: baseline + metrics.actualBoundingBoxDescent,
  };
}

function fakeContext() {
  const calls: DrawCall[] = [];
  const context: Card2D = {
    fillStyle: '',
    strokeStyle: '',
    font: '',
    textAlign: 'left',
    lineWidth: 1,
    drawImage(image, dx, dy, dWidth, dHeight) {
      calls.push({
        fn: 'drawImage',
        args: [image, dx, dy, dWidth, dHeight],
        fillStyle: context.fillStyle,
        strokeStyle: context.strokeStyle,
        font: context.font,
        textAlign: context.textAlign,
      });
    },
    fillRect(x, y, width, height) {
      calls.push({
        fn: 'fillRect',
        args: [x, y, width, height],
        fillStyle: context.fillStyle,
        strokeStyle: context.strokeStyle,
        font: context.font,
        textAlign: context.textAlign,
      });
    },
    strokeRect(x, y, width, height) {
      calls.push({
        fn: 'strokeRect',
        args: [x, y, width, height],
        fillStyle: context.fillStyle,
        strokeStyle: context.strokeStyle,
        font: context.font,
        textAlign: context.textAlign,
      });
    },
    fillText(text, x, y) {
      calls.push({
        fn: 'fillText',
        args: [text, x, y],
        fillStyle: context.fillStyle,
        strokeStyle: context.strokeStyle,
        font: context.font,
        textAlign: context.textAlign,
      });
    },
    measureText(text) {
      return measuredText(text, context.font);
    },
  };

  return { calls, context };
}

function drawnText(calls: readonly DrawCall[]): string[] {
  return calls
    .filter((call) => call.fn === 'fillText')
    .map((call) => String(call.args[0]));
}

const NORMAL_TIME = new Date('2026-08-04T12:00:00+08:00');
const NORMAL_OUTCOME = scoreQuiz(
  [1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1],
  NORMAL_TIME,
);
const HIDDEN_OUTCOME = scoreQuiz(Array<number>(12).fill(0), NORMAL_TIME);
const ALL_OUTCOME_IDS: Outcome['resultId'][] = [
  ...RESULT_IDS,
  'noSmokingDay',
  'rentPaid',
  'repeater',
];

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('CARD_SIZES', () => {
  it('uses the exact immutable standard and story dimensions', () => {
    expect(CARD_SIZES).toEqual({
      standard: { w: 1080, h: 1440 },
      story: { w: 1080, h: 1920 },
    });
    expect(Object.isFrozen(CARD_SIZES)).toBe(true);
    expect(Object.isFrozen(CARD_SIZES.standard)).toBe(true);
    expect(Object.isFrozen(CARD_SIZES.story)).toBe(true);
  });
});

describe('drawShareCard', () => {
  it('accepts options without a theme and draws frame then artwork before localized content', () => {
    const { calls, context } = fakeContext();
    const frame = { id: 'standard-frame' } as unknown as CanvasImageSource;
    const artwork = { id: 'aru-artwork' } as unknown as CanvasImageSource;
    const options: CardOpts = {
      size: 'standard',
      locale: 'zh-CN',
      outcome: NORMAL_OUTCOME,
      url: 'https://example.test/zh-CN/',
    };

    drawShareCard(context, options, { frame, artwork });

    const imageCalls = calls.filter((call) => call.fn === 'drawImage');
    expect(imageCalls.map((call) => call.args)).toEqual([
      [frame, 0, 0, 1080, 1440],
      [artwork, 600, 230, 300, 400],
    ]);
    const firstTextIndex = calls.findIndex((call) => call.fn === 'fillText');
    expect(calls.indexOf(imageCalls[1])).toBeLessThan(firstTextIndex);
    expect(drawnText(calls).join('')).toContain(
      t('zh-CN', `result.${NORMAL_OUTCOME.resultId}.title`),
    );
  });

  it('draws a complete readable fallback when every image is missing', () => {
    const { calls, context } = fakeContext();
    const url = 'https://example.test/en/';

    drawShareCard(context, {
      size: 'story',
      locale: 'en',
      outcome: NORMAL_OUTCOME,
      url,
    }, {});

    expect(calls.some((call) => call.fn === 'drawImage')).toBe(false);
    const text = drawnText(calls).join(' ');
    expect(text).toContain(t('en', `result.${NORMAL_OUTCOME.resultId}.title`));
    expect(text).toContain(t('en', `result.${NORMAL_OUTCOME.resultId}.short`));
    expect(text).toContain('D 0');
    expect(text).toContain('O -1');
    expect(text).toContain(url);
    expect(text).toContain(t('en', 'app.disclaimer.age'));
    expect(text).toContain(t('en', 'app.disclaimer.health'));
    expect(text).toContain(t('en', 'app.disclaimer.fan'));
  });

  it('draws a standard sticky card with localized result, URL and all disclosures', () => {
    const { calls, context } = fakeContext();
    const url = 'https://example.test/zh-CN/';

    drawShareCard(context, {
      size: 'standard',
      locale: 'zh-CN',
      outcome: NORMAL_OUTCOME,
      url,
    }, {});

    expect(calls[0]).toMatchObject({
      fn: 'fillRect',
      args: [0, 0, 1080, 1440],
      fillStyle: '#74745E',
    });
    expect(calls[1]).toMatchObject({
      fn: 'fillRect',
      args: [40, 40, 1000, 1360],
      fillStyle: '#E8DFC8',
    });
    expect(calls.some((call) => call.fillStyle === '#B0A589')).toBe(true);
    expect(calls.every((call) => call.fillStyle !== '#E7DD53')).toBe(true);
    expect(calls).toContainEqual(expect.objectContaining({
      fn: 'strokeRect',
      args: [24, 24, 1032, 1392],
      strokeStyle: '#171A16',
    }));

    const text = drawnText(calls).join('');
    expect(text).toContain(t('zh-CN', `result.${NORMAL_OUTCOME.resultId}.title`));
    expect(text).toContain(t('zh-CN', `result.${NORMAL_OUTCOME.resultId}.short`));
    expect(text).toContain(url);
    expect(text).toContain(t('zh-CN', 'app.disclaimer.age'));
    expect(text).toContain(t('zh-CN', 'app.disclaimer.health'));
    expect(text).toContain(t('zh-CN', 'app.disclaimer.fan'));
  });

  it('draws the story size and the single palette for a hidden result', () => {
    const { calls, context } = fakeContext();

    drawShareCard(context, {
      size: 'story',
      locale: 'ja-JP',
      outcome: HIDDEN_OUTCOME,
      url: 'https://example.test/ja-JP/',
    }, {});

    expect(calls[0]).toMatchObject({
      fn: 'fillRect',
      args: [0, 0, 1080, 1920],
      fillStyle: '#74745E',
    });
    expect(calls.some((call) => call.fillStyle === '#B0A589')).toBe(true);
    expect(calls.every((call) => call.fillStyle !== '#E7DD53')).toBe(true);
    expect(drawnText(calls).join('')).toContain(
      t('ja-JP', `result.${HIDDEN_OUTCOME.resultId}.title`),
    );
    expect(drawnText(calls).join('')).toContain(
      t('ja-JP', `result.${HIDDEN_OUTCOME.resultId}.short`),
    );
  });

  it.each(['standard', 'story'] as const)(
    'wraps the exact long English titles and summaries on word boundaries in %s cards',
    (size) => {
      const cases = [
        {
          resultId: 'yani' as const,
        },
        {
          resultId: 'rentPaid' as const,
        },
      ];

      for (const testCase of cases) {
        const { calls, context } = fakeContext();
        drawShareCard(context, {
          size,
          locale: 'en',
          outcome: { ...NORMAL_OUTCOME, resultId: testCase.resultId },
          url: 'https://example.test/en/',
        }, {});
        const titleLines = calls.filter((call) => (
          call.fn === 'fillText'
          && call.font.startsWith('700 ')
          && Number(call.args[2]) < 430
        )).map((call) => String(call.args[0]));
        const summaryLines = calls.filter((call) => (
          call.fn === 'fillText'
          && call.font === '36px system-ui, sans-serif'
          && Number(call.args[2]) < 430
        )).map((call) => String(call.args[0]));

        expect(titleLines.join(' '), testCase.resultId).toBe(
          t('en', `result.${testCase.resultId}.title`),
        );
        expect(summaryLines.join(' '), testCase.resultId).toBe(
          t('en', `result.${testCase.resultId}.short`),
        );
        expect(titleLines.some((line) => /Philoso(?:p)?$/u.test(line))).toBe(false);
        expect(titleLines).not.toContain('R');
        expect(summaryLines.some((line) => /\bsti$/u.test(line))).toBe(false);
      }
    },
  );

  it('preserves character wrapping for CJK result copy', () => {
    const { calls, context } = fakeContext();
    drawShareCard(context, {
      size: 'story',
      locale: 'zh-CN',
      outcome: NORMAL_OUTCOME,
      url: 'https://example.test/zh-CN/',
    }, {});
    const contentLines = calls.filter((call) => (
      call.fn === 'fillText'
      && Number(call.args[2]) < 430
    )).map((call) => String(call.args[0]));

    expect(contentLines.join('')).toBe(
      `${t('zh-CN', `result.${NORMAL_OUTCOME.resultId}.title`)}`
      + `${t('zh-CN', `result.${NORMAL_OUTCOME.resultId}.short`)}`,
    );
  });

  it('keeps every localized title and summary clear of dimensions and artwork', () => {
    const violations: string[] = [];
    const artwork = { id: 'artwork' } as unknown as CanvasImageSource;

    for (const size of ['standard', 'story'] as const) {
      const artworkBounds = {
        left: 600,
        top: size === 'standard' ? 230 : 260,
        right: 900,
        bottom: (size === 'standard' ? 230 : 260) + 400,
      };
      for (const locale of LOCALES) {
        for (const resultId of ALL_OUTCOME_IDS) {
          const { calls, context } = fakeContext();
          drawShareCard(context, {
            size,
            locale,
            outcome: { ...NORMAL_OUTCOME, resultId },
            url: `https://example.test/${locale}/`,
          }, { artwork });

          const firstDimensionLabelIndex = calls.findIndex((call) => (
            call.fn === 'fillText' && String(call.args[0]).startsWith('D ')
          ));
          const contentCalls = calls.slice(0, firstDimensionLabelIndex).filter((call) => (
            call.fn === 'fillText'
          ));
          const firstDimensionBar = calls.find((call) => (
            call.fn === 'strokeRect'
            && Number(call.args[2]) === 300
            && Number(call.args[3]) === 34
          ));
          const firstDimensionLabel = calls[firstDimensionLabelIndex];
          const contentBottom = Math.max(...contentCalls.map((call) => textBounds(call).bottom));
          const dimensionTop = Math.min(
            Number(firstDimensionBar?.args[1]),
            textBounds(firstDimensionLabel).top,
          );

          if (dimensionTop - contentBottom < 24) {
            violations.push(
              `${size}/${locale}/${resultId}: content-to-dimensions gap ${dimensionTop - contentBottom}`,
            );
          }

          for (const call of contentCalls) {
            const bounds = textBounds(call);
            const overlapsArtworkVertically = (
              bounds.top < artworkBounds.bottom && bounds.bottom > artworkBounds.top
            );
            if (!overlapsArtworkVertically) continue;
            const x = Number(call.args[1]);
            const width = measuredText(String(call.args[0]), call.font).width;
            const right = call.textAlign === 'center' ? x + width / 2 : x + width;
            if (artworkBounds.left - right < 24) {
              violations.push(
                `${size}/${locale}/${resultId}: content-to-artwork gap ${artworkBounds.left - right}`,
              );
            }
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('wraps every locale inside the inset safe area', () => {
    const frame = { id: 'frame' } as unknown as CanvasImageSource;
    const artwork = { id: 'artwork' } as unknown as CanvasImageSource;

    for (const size of ['standard', 'story'] as const) {
      const { h } = CARD_SIZES[size];
      const artworkTop = size === 'standard' ? 230 : 260;
      const artworkBounds = {
        left: 600,
        top: artworkTop,
        right: 900,
        bottom: artworkTop + 400,
      };

      for (const locale of LOCALES) {
        for (const resultId of ALL_OUTCOME_IDS) {
          for (const assets of [{ frame }, { artwork }, { frame, artwork }, {}]) {
            const { calls, context } = fakeContext();
            const outcome: Outcome = { ...NORMAL_OUTCOME, resultId };

            drawShareCard(context, {
              size,
              locale,
              outcome,
              url: `https://example.test/${locale}/a-very-long-share-address`,
            }, assets);

            const textCalls = calls.filter((call) => call.fn === 'fillText');
            expect(textCalls.length).toBeGreaterThanOrEqual(12);
            for (const call of textCalls) {
              const [text, rawX, rawY] = call.args;
              const x = Number(rawX);
              const baseline = Number(rawY);
              const width = measuredText(String(text), call.font).width;
              const fontSize = Number(/(\d+)px/.exec(call.font)?.[1] ?? 0);
              const left = call.textAlign === 'center' ? x - width / 2 : x;
              const right = call.textAlign === 'center' ? x + width / 2 : x + width;
              const top = baseline - fontSize;

              expect(left).toBeGreaterThanOrEqual(64);
              expect(right).toBeLessThanOrEqual(1016);
              expect(top).toBeGreaterThanOrEqual(64);
              expect(baseline).toBeLessThanOrEqual(h - 64);

              const overlapsArtworkVertically = (
                top < artworkBounds.bottom && baseline > artworkBounds.top
              );
              if (assets.artwork !== undefined && overlapsArtworkVertically) {
                expect(right).toBeLessThanOrEqual(540);
              }
            }

            const artworkCall = calls.find((call) => (
              call.fn === 'drawImage' && call.args[0] === artwork
            ));
            if (assets.artwork !== undefined) {
              expect(artworkCall?.args).toEqual([
                artwork,
                artworkBounds.left,
                artworkBounds.top,
                300,
                400,
              ]);
              expect(artworkBounds.left).toBeGreaterThanOrEqual(96);
              expect(artworkBounds.top).toBeGreaterThanOrEqual(220);
              expect(artworkBounds.right).toBeLessThanOrEqual(900);
              expect(artworkBounds.bottom).toBeLessThanOrEqual(h - 96);
            } else {
              expect(artworkCall).toBeUndefined();
            }
          }
        }
      }
    }
  });

  it('keeps a multi-line deployment URL above the disclosure block', () => {
    const { calls, context } = fakeContext();

    drawShareCard(context, {
      size: 'standard',
      locale: 'en',
      outcome: NORMAL_OUTCOME,
      url: 'x'.repeat(240),
    }, {});

    const textCalls = calls.filter((call) => call.fn === 'fillText');
    const urlCalls = textCalls.filter((call) => /^x+$/.test(String(call.args[0])));
    const firstDisclosure = textCalls.find((call) =>
      String(call.args[0]).startsWith('Fictional'),
    );

    expect(urlCalls.length).toBeGreaterThanOrEqual(4);
    expect(firstDisclosure).toBeDefined();
    const lastUrlBaseline = Math.max(...urlCalls.map((call) => Number(call.args[2])));
    expect(Number(firstDisclosure?.args[2]) - lastUrlBaseline).toBeGreaterThanOrEqual(34);
  });

  it('draws six dimension rows with negative-left, positive-right and zero geometry', () => {
    const { calls, context } = fakeContext();
    const outcome: Outcome = {
      ...NORMAL_OUTCOME,
      normalized: { D: -2, F: -1, E: 0, C: 1, B: 2, O: 0 },
    };

    drawShareCard(context, {
      size: 'standard',
      locale: 'en',
      outcome,
      url: 'https://example.test/en/',
    }, {});

    const labels = drawnText(calls).filter((text) => /^[DFECBO] [-+]?\d$/.test(text));
    expect(labels).toEqual(['D -2', 'F -1', 'E 0', 'C +1', 'B +2', 'O 0']);

    const accentBars = calls.filter(
      (call) => call.fn === 'fillRect' && call.fillStyle === '#B0A589',
    );
    expect(accentBars.map((call) => call.args.slice(0, 4))).toEqual([
      [180, 448, 150, 34],
      [255, 538, 75, 34],
      [330, 718, 75, 34],
      [330, 808, 150, 34],
    ]);
  });

  it('uses outcome.first for normal and hidden comparisons and omits comparison otherwise', () => {
    const normal = fakeContext();
    drawShareCard(normal.context, {
      size: 'standard',
      locale: 'en',
      outcome: NORMAL_OUTCOME,
      url: 'https://example.test/en/',
      compareWith: 'yani',
    }, {});
    expect(drawnText(normal.calls).join('')).toContain(
      `${compatibility(NORMAL_OUTCOME.first, 'yani')}%`,
    );

    const hidden = fakeContext();
    drawShareCard(hidden.context, {
      size: 'standard',
      locale: 'en',
      outcome: HIDDEN_OUTCOME,
      url: 'https://example.test/en/',
      compareWith: HIDDEN_OUTCOME.first,
    }, {});
    expect(drawnText(hidden.calls).join('')).toContain('100%');

    const plain = fakeContext();
    drawShareCard(plain.context, {
      size: 'standard',
      locale: 'en',
      outcome: NORMAL_OUTCOME,
      url: 'https://example.test/en/',
    }, {});
    expect(drawnText(plain.calls).some((text) => /\d+%/.test(text))).toBe(false);
  });

  it.each(['standard', 'story'] as const)(
    'separates the %s comparison from the dimension block and following URL by rendered bounds',
    (size) => {
      const { calls, context } = fakeContext();

      drawShareCard(context, {
        size,
        locale: 'en',
        outcome: NORMAL_OUTCOME,
        url: 'https://example.test/en/',
        compareWith: 'yani',
      }, {});

      const lastDimensionBar = calls.filter((call) => (
        call.fn === 'strokeRect'
        && Number(call.args[2]) === 300
        && Number(call.args[3]) === 34
      )).at(-1);
      const lastDimensionLabel = calls.find((call) => (
        call.fn === 'fillText' && String(call.args[0]).startsWith('O ')
      ));
      const comparisonCalls = calls.filter((call) => (
        call.fn === 'fillText' && call.fillStyle === '#6F452F'
      ));
      const urlCalls = calls.filter((call) => (
        call.fn === 'fillText' && String(call.args[0]).startsWith('https://')
      ));

      expect(lastDimensionBar).toBeDefined();
      expect(lastDimensionLabel).toBeDefined();
      expect(comparisonCalls.length).toBeGreaterThan(0);
      expect(urlCalls.length).toBeGreaterThan(0);

      const dimensionBottom = Math.max(
        Number(lastDimensionBar?.args[1]) + Number(lastDimensionBar?.args[3]),
        textBounds(lastDimensionLabel!).bottom,
      );
      const comparisonTop = Math.min(...comparisonCalls.map((call) => textBounds(call).top));
      const comparisonBottom = Math.max(
        ...comparisonCalls.map((call) => textBounds(call).bottom),
      );
      const urlTop = Math.min(...urlCalls.map((call) => textBounds(call).top));

      expect(comparisonTop - dimensionBottom).toBeGreaterThanOrEqual(24);
      expect(urlTop - comparisonBottom).toBeGreaterThanOrEqual(24);
    },
  );

  it('is deterministic for identical inputs', () => {
    const first = fakeContext();
    const second = fakeContext();
    const options = {
      size: 'story' as const,
      locale: 'zh-TW' as const,
      outcome: NORMAL_OUTCOME,
      url: 'https://example.test/zh-TW/',
      compareWith: 'landlord' as const,
    };

    drawShareCard(first.context, options, {});
    drawShareCard(second.context, options, {});

    expect(second.calls).toEqual(first.calls);
  });
});

describe('loadCardAssets', () => {
  it('keeps artwork when its frame fails to load', async () => {
    class ArtworkOnlyImage {
      onload: null | (() => void) = null;
      onerror: null | (() => void) = null;

      set src(value: string) {
        queueMicrotask(() => {
          if (value === UI_ASSETS.shareFrames.story) this.onerror?.();
          else this.onload?.();
        });
      }
    }

    vi.stubGlobal('Image', ArtworkOnlyImage);
    vi.resetModules();
    const { loadCardAssets: loadFreshCardAssets } = await import('./card');

    const assets = await loadFreshCardAssets('yaku', 'story');

    expect(assets).toEqual({ artwork: expect.any(ArtworkOnlyImage) });
  });

  it('loads the explicit frame for the requested size and the Task 3 result artwork', async () => {
    const requestedSources: string[] = [];

    class SuccessfulImage {
      onload: null | (() => void) = null;
      onerror: null | (() => void) = null;

      set src(value: string) {
        requestedSources.push(value);
        queueMicrotask(() => this.onload?.());
      }
    }

    vi.stubGlobal('Image', SuccessfulImage);

    const assets = await loadCardAssets('aru', 'story');

    expect(requestedSources).toEqual([
      UI_ASSETS.shareFrames.story,
      ARTWORKS.aru.src,
    ]);
    expect(assets.frame).toBeInstanceOf(SuccessfulImage);
    expect(assets.artwork).toBeInstanceOf(SuccessfulImage);
  });

  it('keeps successful items cached while retrying only an item that failed', async () => {
    const attempts = new Map<string, number>();
    const framePath = UI_ASSETS.shareFrames.standard;

    class RetryableImage {
      onload: null | (() => void) = null;
      onerror: null | (() => void) = null;

      set src(value: string) {
        const attempt = (attempts.get(value) ?? 0) + 1;
        attempts.set(value, attempt);
        queueMicrotask(() => {
          if (value === framePath && attempt === 1) this.onerror?.();
          else this.onload?.();
        });
      }
    }

    vi.stubGlobal('Image', RetryableImage);

    const first = await loadCardAssets('yani', 'standard');
    const second = await loadCardAssets('yani', 'standard');

    expect(first).toEqual({ artwork: expect.any(RetryableImage) });
    expect(second).toEqual({
      frame: expect.any(RetryableImage),
      artwork: first.artwork,
    });
    expect(attempts.get(framePath)).toBe(2);
    expect(attempts.get(ARTWORKS.yani.src)).toBe(1);
  });

  it('keeps a fulfilled frame when its artwork fails to load', async () => {
    class FrameOnlyImage {
      onload: null | (() => void) = null;
      onerror: null | (() => void) = null;

      set src(value: string) {
        queueMicrotask(() => {
          if (value === ARTWORKS.tatsuro.src) this.onerror?.();
          else this.onload?.();
        });
      }
    }

    vi.stubGlobal('Image', FrameOnlyImage);
    vi.resetModules();
    const { loadCardAssets: loadFreshCardAssets } = await import('./card');

    const assets = await loadFreshCardAssets('tatsuro', 'standard');

    expect(assets.frame).toBeInstanceOf(FrameOnlyImage);
    expect(assets.artwork).toBeUndefined();
  });
});

describe('downloadCard', () => {
  it('downloads one PNG and revokes the created object URL', async () => {
    const blob = new Blob(['png'], { type: 'image/png' });
    const canvas = document.createElement('canvas');
    const toBlob = vi.spyOn(canvas, 'toBlob').mockImplementation((callback, type) => {
      expect(type).toBe('image/png');
      callback(blob);
    });
    const createObjectURL = vi.fn(() => 'blob:yanineko-card');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL,
      revokeObjectURL,
    });
    const clickedAnchors: HTMLAnchorElement[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clickedAnchors.push(this);
    });

    await downloadCard(canvas, 'yanineko-aru-standard.png');

    expect(toBlob).toHaveBeenCalledOnce();
    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(click).toHaveBeenCalledOnce();
    expect(clickedAnchors).toHaveLength(1);
    const [anchor] = clickedAnchors;
    expect(anchor.href).toBe('blob:yanineko-card');
    expect(anchor.download).toBe('yanineko-aru-standard.png');
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:yanineko-card');
  });

  it('rejects when canvas encoding returns a null blob', async () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'toBlob').mockImplementation((callback) => callback(null));
    const createObjectURL = vi.fn();
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL,
      revokeObjectURL,
    });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    await expect(downloadCard(canvas, 'unused.png')).rejects.toThrow(
      'Unable to encode share card',
    );
    expect(createObjectURL).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
    expect(revokeObjectURL).not.toHaveBeenCalled();
  });

  it('still revokes the object URL when the synthetic anchor click throws', async () => {
    const blob = new Blob(['png'], { type: 'image/png' });
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'toBlob').mockImplementation((callback) => callback(blob));
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: () => 'blob:throwing-card',
      revokeObjectURL,
    });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {
      throw new Error('synthetic click failure');
    });

    await expect(downloadCard(canvas, 'throwing.png')).rejects.toThrow(
      'synthetic click failure',
    );
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:throwing-card');
  });

  it('rejects instead of leaking an uncaught error when object URL cleanup fails', async () => {
    const blob = new Blob(['png'], { type: 'image/png' });
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'toBlob').mockImplementation((callback) => callback(blob));
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: () => 'blob:cleanup-failure',
      revokeObjectURL: () => {
        throw new Error('synthetic revoke failure');
      },
    });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    await expect(downloadCard(canvas, 'cleanup-failure.png')).rejects.toThrow(
      'synthetic revoke failure',
    );
  });
});
