import { afterEach, describe, expect, it, vi } from 'vitest';
import * as QRCode from 'qrcode';

import { ARTWORKS } from '../artwork';
import { scoreQuiz } from '../core/score';
import { RESULT_IDS, type Outcome } from '../core/types';
import { LOCALES, t, type Locale } from '../i18n';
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
  lineWidth: number;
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
  const x = Number(call.args[1]);
  const left = call.textAlign === 'center' ? x - metrics.width / 2 : x;
  return {
    left,
    right: call.textAlign === 'center' ? x + metrics.width / 2 : x + metrics.width,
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
        lineWidth: context.lineWidth,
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
        lineWidth: context.lineWidth,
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
        lineWidth: context.lineWidth,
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
        lineWidth: context.lineWidth,
      });
    },
    measureText(text) {
      return measuredText(text, context.font);
    },
  };

  return { calls, context };
}

function textCalls(calls: readonly DrawCall[]): DrawCall[] {
  return calls.filter((call) => call.fn === 'fillText');
}

function compact(text: string): string {
  return text.replace(/\s+/gu, '');
}

function compactDrawnText(calls: readonly DrawCall[]): string {
  return compact(textCalls(calls).map((call) => String(call.args[0])).join(''));
}

function qrModuleCalls(calls: readonly DrawCall[]): DrawCall[] {
  return calls.filter((call) => (
    call.fn === 'fillRect'
    && Number(call.args[0]) >= 773
    && Number(call.args[1]) >= 1499
    && Number(call.args[2]) === Number(call.args[3])
    && Number(call.args[2]) > 0
    && Number(call.args[2]) <= 8
  ));
}

function expectedQrModuleSignature(url: string): readonly (readonly number[])[] {
  const matrix = QRCode.create(url, { errorCorrectionLevel: 'M' }).modules;
  const quietModules = 4;
  const surface = { x: 773, y: 1499, size: 200 };
  const moduleSize = Math.floor(surface.size / (matrix.size + quietModules * 2));
  const renderedSize = (matrix.size + quietModules * 2) * moduleSize;
  const offsetX = surface.x + Math.floor((surface.size - renderedSize) / 2);
  const offsetY = surface.y + Math.floor((surface.size - renderedSize) / 2);
  const signature: number[][] = [];

  for (let row = 0; row < matrix.size; row += 1) {
    for (let column = 0; column < matrix.size; column += 1) {
      if (matrix.get(row, column) === 0) continue;
      signature.push([
        offsetX + (column + quietModules) * moduleSize,
        offsetY + (row + quietModules) * moduleSize,
        moduleSize,
        moduleSize,
      ]);
    }
  }

  return signature;
}

const NORMAL_TIME = new Date('2026-08-04T12:00:00+08:00');
const NORMAL_OUTCOME = scoreQuiz(
  [1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1],
  NORMAL_TIME,
);
const ALL_OUTCOME_IDS: Outcome['resultId'][] = [
  ...RESULT_IDS,
  'noSmokingDay',
  'rentPaid',
  'repeater',
];

function options(
  locale: Locale = 'zh-CN',
  outcome: Outcome = NORMAL_OUTCOME,
  url = 'https://return.example/quiz',
): CardOpts {
  return { size: 'story', locale, outcome, url };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('single result card contract', () => {
  it('exposes only the immutable 1080 by 1920 story canvas', () => {
    expect(CARD_SIZES).toEqual({ story: { w: 1080, h: 1920 } });
    expect(Object.isFrozen(CARD_SIZES)).toBe(true);
    expect(Object.isFrozen(CARD_SIZES.story)).toBe(true);
  });

  it('frames the padded 3:4 artwork and dossier like the test-page cards', () => {
    const { calls, context } = fakeContext();
    const frame = { id: 'story-frame' } as unknown as CanvasImageSource;
    const artwork = { id: 'aru-artwork' } as unknown as CanvasImageSource;

    drawShareCard(context, options(), { frame, artwork });

    expect(calls.filter((call) => call.fn === 'drawImage').map((call) => call.args)).toEqual([
      [frame, 0, 0, 1080, 1920],
      [artwork, 108, 69, 888, 1184],
    ]);
    expect(calls.filter((call) => call.fn === 'strokeRect')).toEqual(expect.arrayContaining([
      expect.objectContaining({ args: [60, 36, 984, 1250], lineWidth: 9 }),
      expect.objectContaining({ args: [36, 1322, 984, 535], lineWidth: 9 }),
      expect.objectContaining({ args: [75, 1361, 906, 48], lineWidth: 6 }),
      expect.objectContaining({ args: [765, 1491, 216, 216], lineWidth: 4 }),
    ]));
    expect(calls).toContainEqual(expect.objectContaining({
      fn: 'fillRect',
      args: [39, 60, 984, 1250],
      fillStyle: '#49372C',
    }));
    expect(calls).toContainEqual(expect.objectContaining({
      fn: 'fillRect',
      args: [60, 1349, 984, 535],
      fillStyle: '#171A16',
    }));
    expect(calls).toContainEqual(expect.objectContaining({
      fn: 'fillRect',
      args: [773, 1499, 200, 200],
      fillStyle: '#E8DFC8',
    }));
  });

  it('adds the character and result titles without restoring removed result metadata', () => {
    const { calls, context } = fakeContext();
    const url = 'https://return.example/quiz';
    const aruOutcome = { ...NORMAL_OUTCOME, resultId: 'aru' } satisfies Outcome;

    drawShareCard(context, options('en', aruOutcome, url), {});

    const text = compactDrawnText(calls);
    expect(text).toContain(compact('Aru-neko'));
    expect(text).toContain(compact('Still Nesting in a Pile of Cans'));
    expect(text).toContain(compact(t('en', 'result.aru.body')));
    expect(text).toContain(compact(t('en', 'app.disclaimer.age')));
    expect(text).toContain(compact(t('en', 'app.disclaimer.health')));
    expect(text).toContain(compact(t('en', 'app.disclaimer.fan')));
    expect(text).not.toContain(compact(t('en', 'result.aru.short')));
    expect(text).not.toContain(compact(url));
    expect(text).not.toMatch(/D[+-]?\d|F[+-]?\d|E[+-]?\d|C[+-]?\d|B[+-]?\d|O[+-]?\d/u);
    expect(qrModuleCalls(calls).length).toBeGreaterThan(100);
  });

  it('draws a deterministic QR pattern that changes with the configured return URL', () => {
    const first = fakeContext();
    const repeat = fakeContext();
    const other = fakeContext();

    drawShareCard(first.context, options('zh-CN', NORMAL_OUTCOME, 'https://one.example/'), {});
    drawShareCard(repeat.context, options('zh-CN', NORMAL_OUTCOME, 'https://one.example/'), {});
    drawShareCard(other.context, options('zh-CN', NORMAL_OUTCOME, 'https://two.example/'), {});

    const signature = (calls: readonly DrawCall[]) => qrModuleCalls(calls).map((call) => call.args);
    expect(signature(first.calls)).toEqual(signature(repeat.calls));
    expect(signature(first.calls)).not.toEqual(signature(other.calls));
    expect(signature(first.calls)).toEqual(expectedQrModuleSignature('https://one.example/'));

    const modules = qrModuleCalls(first.calls);
    const moduleSize = Number(modules[0].args[2]);
    const left = Math.min(...modules.map((call) => Number(call.args[0])));
    const top = Math.min(...modules.map((call) => Number(call.args[1])));
    const right = Math.max(...modules.map((call) => Number(call.args[0]) + moduleSize));
    const bottom = Math.max(...modules.map((call) => Number(call.args[1]) + moduleSize));
    expect(Number.isInteger(moduleSize)).toBe(true);
    expect(left - 773).toBeGreaterThanOrEqual(moduleSize * 4);
    expect(top - 1499).toBeGreaterThanOrEqual(moduleSize * 4);
    expect(973 - right).toBeGreaterThanOrEqual(moduleSize * 4);
    expect(1699 - bottom).toBeGreaterThanOrEqual(moduleSize * 4);
  });

  it('keeps both titles, description and disclosures inside the dossier in all locales', () => {
    const violations: string[] = [];
    let checkedCases = 0;

    for (const locale of LOCALES) {
      for (const resultId of ALL_OUTCOME_IDS) {
        checkedCases += 1;
        const { calls, context } = fakeContext();
        drawShareCard(context, options(
          locale,
          { ...NORMAL_OUTCOME, resultId },
          'https://return.example/quiz',
        ), {});

        const renderedText = textCalls(calls);
        const dossierCalls = renderedText.filter((call) => Number(call.args[2]) < 1723);
        const disclosureCalls = renderedText.filter((call) => Number(call.args[2]) >= 1723);
        const dossier = compact(dossierCalls.map((call) => String(call.args[0])).join(''));
        const disclosures = compact(disclosureCalls.map((call) => String(call.args[0])).join(''));
        const expectedDossier = compact([
          t(locale, ARTWORKS[resultId].characterKey),
          t(locale, `result.${resultId}.title`),
          t(locale, `result.${resultId}.body`),
        ].join(''));

        if (dossier !== expectedDossier) {
          violations.push(`${locale}/${resultId}: dossier text mismatch`);
        }
        for (const key of [
          'app.disclaimer.age',
          'app.disclaimer.health',
          'app.disclaimer.fan',
        ] as const) {
          if (!disclosures.includes(compact(t(locale, key)))) {
            violations.push(`${locale}/${resultId}: missing ${key}`);
          }
        }

        for (const call of renderedText) {
          const bounds = textBounds(call);
          if (bounds.left < 75 || bounds.right > 981 || bounds.top < 1361 || bounds.bottom > 1818) {
            violations.push(
              `${locale}/${resultId}: text bounds ${bounds.left}-${bounds.right}/${bounds.top}-${bounds.bottom}`,
            );
          }
        }
        for (const call of dossierCalls.filter((call) => Number(call.args[2]) >= 1491)) {
          if (textBounds(call).right > 735) {
            violations.push(
              `${locale}/${resultId}: dossier reaches QR at ${textBounds(call).right}`,
            );
          }
        }
      }
    }

    expect(checkedCases).toBe(44);
    expect(violations).toEqual([]);
  });

  it('keeps the required footer content when both raster assets fail', () => {
    const { calls, context } = fakeContext();
    drawShareCard(context, options('ja-JP'), {});

    expect(calls.some((call) => call.fn === 'drawImage')).toBe(false);
    const text = compactDrawnText(calls);
    expect(text).toContain(compact(t('ja-JP', ARTWORKS[NORMAL_OUTCOME.resultId].characterKey)));
    expect(text).toContain(compact(t('ja-JP', `result.${NORMAL_OUTCOME.resultId}.title`)));
    expect(text).toContain(compact(t('ja-JP', `result.${NORMAL_OUTCOME.resultId}.body`)));
    expect(text).toContain(compact(t('ja-JP', 'app.disclaimer.age')));
    expect(text).toContain(compact(t('ja-JP', 'app.disclaimer.health')));
    expect(text).toContain(compact(t('ja-JP', 'app.disclaimer.fan')));
    expect(qrModuleCalls(calls).length).toBeGreaterThan(100);
  });
});

describe('loadCardAssets', () => {
  it('loads only the story frame and selected result artwork', async () => {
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
    expect(assets).toEqual({
      frame: expect.any(SuccessfulImage),
      artwork: expect.any(SuccessfulImage),
    });
  });

  it('keeps the artwork when the story frame fails', async () => {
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

    await expect(loadFreshCardAssets('yaku', 'story')).resolves.toEqual({
      artwork: expect.any(ArtworkOnlyImage),
    });
  });

  it('evicts failed image loads so a later request can retry', async () => {
    const framePath = UI_ASSETS.shareFrames.story;
    let frameAttempts = 0;
    class RetryableImage {
      onload: null | (() => void) = null;
      onerror: null | (() => void) = null;

      set src(value: string) {
        queueMicrotask(() => {
          if (value === framePath && frameAttempts++ === 0) this.onerror?.();
          else this.onload?.();
        });
      }
    }
    vi.stubGlobal('Image', RetryableImage);
    vi.resetModules();
    const { loadCardAssets: loadFreshCardAssets } = await import('./card');

    const first = await loadFreshCardAssets('yani', 'story');
    const second = await loadFreshCardAssets('yani', 'story');

    expect(first.frame).toBeUndefined();
    expect(first.artwork).toBeInstanceOf(RetryableImage);
    expect(second.frame).toBeInstanceOf(RetryableImage);
    expect(second.artwork).toBe(first.artwork);
    expect(frameAttempts).toBe(2);
  });
});

describe('downloadCard', () => {
  it('downloads one PNG before revoking the object URL in a later task', async () => {
    vi.useFakeTimers();
    const blob = new Blob(['png'], { type: 'image/png' });
    const canvas = document.createElement('canvas');
    const toBlob = vi.spyOn(canvas, 'toBlob').mockImplementation((callback, type) => {
      expect(type).toBe('image/png');
      callback(blob);
    });
    const createObjectURL = vi.fn(() => 'blob:yanineko-card');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL });
    const clickedAnchors: HTMLAnchorElement[] = [];
    let attachedDuringClick = false;
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clickedAnchors.push(this);
      attachedDuringClick = document.body.contains(this);
    });

    try {
      await downloadCard(canvas, 'yanineko-aru.png');

      expect(toBlob).toHaveBeenCalledOnce();
      expect(createObjectURL).toHaveBeenCalledWith(blob);
      expect(click).toHaveBeenCalledOnce();
      expect(attachedDuringClick).toBe(true);
      expect(clickedAnchors[0]).toMatchObject({
        download: 'yanineko-aru.png',
        href: 'blob:yanineko-card',
      });
      expect(document.body.contains(clickedAnchors[0])).toBe(false);
      expect(revokeObjectURL).not.toHaveBeenCalled();

      await vi.runAllTimersAsync();
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:yanineko-card');
    } finally {
      vi.useRealTimers();
    }
  });

  it('rejects when canvas encoding returns a null blob', async () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'toBlob').mockImplementation((callback) => callback(null));
    const createObjectURL = vi.fn();
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL });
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

  it('does not turn a started download into a failure when delayed cleanup fails', async () => {
    vi.useFakeTimers();
    const blob = new Blob(['png'], { type: 'image/png' });
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'toBlob').mockImplementation((callback) => callback(blob));
    const revokeObjectURL = vi.fn(() => {
      throw new Error('synthetic revoke failure');
    });
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: () => 'blob:cleanup-failure',
      revokeObjectURL,
    });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    try {
      await expect(downloadCard(canvas, 'cleanup-failure.png')).resolves.toBeUndefined();
      await vi.runAllTimersAsync();
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:cleanup-failure');
    } finally {
      vi.useRealTimers();
    }
  });
});
