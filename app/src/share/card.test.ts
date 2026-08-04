import { afterEach, describe, expect, it, vi } from 'vitest';

import { compatibility } from '../core/compare';
import { scoreQuiz } from '../core/score';
import type { Outcome } from '../core/types';
import { LOCALES, t } from '../i18n';
import {
  CARD_SIZES,
  downloadCard,
  drawShareCard,
  type Card2D,
} from './card';

type DrawCall = {
  fn: 'fillRect' | 'strokeRect' | 'fillText';
  args: readonly (number | string)[];
  fillStyle: Card2D['fillStyle'];
  strokeStyle: Card2D['strokeStyle'];
  font: string;
  textAlign: CanvasTextAlign;
};

function fakeContext() {
  const calls: DrawCall[] = [];
  const context: Card2D = {
    fillStyle: '',
    strokeStyle: '',
    font: '',
    textAlign: 'left',
    lineWidth: 1,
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
      return { width: Array.from(text).length * 18 };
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
  it('draws a standard sticky card with localized result, URL and all disclosures', () => {
    const { calls, context } = fakeContext();
    const url = 'https://example.test/zh-CN/';

    drawShareCard(context, {
      size: 'standard',
      locale: 'zh-CN',
      outcome: NORMAL_OUTCOME,
      theme: 'sticky',
      url,
    });

    expect(calls[0]).toMatchObject({
      fn: 'fillRect',
      args: [0, 0, 1080, 1440],
      fillStyle: '#FFF4B3',
    });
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

  it('draws the story size and the notice palette for a hidden result', () => {
    const { calls, context } = fakeContext();

    drawShareCard(context, {
      size: 'story',
      locale: 'ja-JP',
      outcome: HIDDEN_OUTCOME,
      theme: 'notice',
      url: 'https://example.test/ja-JP/',
    });

    expect(calls[0]).toMatchObject({
      fn: 'fillRect',
      args: [0, 0, 1080, 1920],
      fillStyle: '#F3EEDC',
    });
    expect(calls.some((call) => call.fillStyle === '#9B4B36')).toBe(true);
    expect(drawnText(calls).join('')).toContain(
      t('ja-JP', `result.${HIDDEN_OUTCOME.resultId}.title`),
    );
    expect(drawnText(calls).join('')).toContain(
      t('ja-JP', `result.${HIDDEN_OUTCOME.resultId}.short`),
    );
  });

  it('wraps every locale inside the inset safe area', () => {
    for (const locale of LOCALES) {
      const { calls, context } = fakeContext();

      drawShareCard(context, {
        size: 'standard',
        locale,
        outcome: NORMAL_OUTCOME,
        theme: 'sticky',
        url: `https://example.test/${locale}/a-very-long-share-address`,
      });

      const textCalls = calls.filter((call) => call.fn === 'fillText');
      expect(textCalls.length).toBeGreaterThanOrEqual(12);
      for (const call of textCalls) {
        const [text, x, y] = call.args;
        expect(Number(x)).toBeGreaterThanOrEqual(64);
        expect(Number(x)).toBeLessThanOrEqual(1016);
        expect(Number(y)).toBeGreaterThanOrEqual(64);
        expect(Number(y)).toBeLessThanOrEqual(1376);
        expect(context.measureText(String(text)).width).toBeLessThanOrEqual(952);
      }
    }
  });

  it('keeps a multi-line deployment URL above the disclosure block', () => {
    const { calls, context } = fakeContext();

    drawShareCard(context, {
      size: 'standard',
      locale: 'en',
      outcome: NORMAL_OUTCOME,
      theme: 'sticky',
      url: 'x'.repeat(240),
    });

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
      theme: 'sticky',
      url: 'https://example.test/en/',
    });

    const labels = drawnText(calls).filter((text) => /^[DFECBO] [-+]?\d$/.test(text));
    expect(labels).toEqual(['D -2', 'F -1', 'E 0', 'C +1', 'B +2', 'O 0']);

    const accentBars = calls.filter(
      (call) => call.fn === 'fillRect' && call.fillStyle === '#E7DD53',
    );
    expect(accentBars.map((call) => call.args.slice(0, 4))).toEqual([
      [340, 448, 200, 34],
      [440, 538, 100, 34],
      [540, 718, 100, 34],
      [540, 808, 200, 34],
    ]);
  });

  it('uses outcome.first for normal and hidden comparisons and omits comparison otherwise', () => {
    const normal = fakeContext();
    drawShareCard(normal.context, {
      size: 'standard',
      locale: 'en',
      outcome: NORMAL_OUTCOME,
      theme: 'sticky',
      url: 'https://example.test/en/',
      compareWith: 'yani',
    });
    expect(drawnText(normal.calls).join('')).toContain(
      `${compatibility(NORMAL_OUTCOME.first, 'yani')}%`,
    );

    const hidden = fakeContext();
    drawShareCard(hidden.context, {
      size: 'standard',
      locale: 'en',
      outcome: HIDDEN_OUTCOME,
      theme: 'sticky',
      url: 'https://example.test/en/',
      compareWith: HIDDEN_OUTCOME.first,
    });
    expect(drawnText(hidden.calls).join('')).toContain('100%');

    const plain = fakeContext();
    drawShareCard(plain.context, {
      size: 'standard',
      locale: 'en',
      outcome: NORMAL_OUTCOME,
      theme: 'sticky',
      url: 'https://example.test/en/',
    });
    expect(drawnText(plain.calls).some((text) => /\d+%/.test(text))).toBe(false);
  });

  it('is deterministic for identical inputs', () => {
    const first = fakeContext();
    const second = fakeContext();
    const options = {
      size: 'story' as const,
      locale: 'zh-TW' as const,
      outcome: NORMAL_OUTCOME,
      theme: 'notice' as const,
      url: 'https://example.test/zh-TW/',
      compareWith: 'landlord' as const,
    };

    drawShareCard(first.context, options);
    drawShareCard(second.context, options);

    expect(second.calls).toEqual(first.calls);
  });
});

describe('downloadCard', () => {
  it('downloads one PNG and revokes the created object URL', () => {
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

    downloadCard(canvas, 'yanineko-aru-standard.png');

    expect(toBlob).toHaveBeenCalledOnce();
    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(click).toHaveBeenCalledOnce();
    expect(clickedAnchors).toHaveLength(1);
    const [anchor] = clickedAnchors;
    expect(anchor.href).toBe('blob:yanineko-card');
    expect(anchor.download).toBe('yanineko-aru-standard.png');
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:yanineko-card');
  });

  it('does nothing when canvas encoding returns a null blob', () => {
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

    expect(() => downloadCard(canvas, 'unused.png')).not.toThrow();
    expect(createObjectURL).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
    expect(revokeObjectURL).not.toHaveBeenCalled();
  });

  it('still revokes the object URL when the synthetic anchor click throws', () => {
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

    expect(() => downloadCard(canvas, 'throwing.png')).toThrow('synthetic click failure');
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:throwing-card');
  });
});
