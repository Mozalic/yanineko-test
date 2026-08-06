import { describe, expect, it } from 'vitest';

import { QUESTIONS } from '../core/questions';
import { RESULT_IDS } from '../core/types';
import { fmt } from '../utils/format';
import { detectLocale, LOCALES, MESSAGES, t } from './index';

const BASE_MESSAGE_IDS = [
  'app.title',
  'app.tagline',
  'app.start',
  'app.continue',
  'app.restart',
  'home.stat.questions',
  'home.stat.dimensions',
  'home.stat.endings',
  'home.languageNavigation',
  'app.disclaimer.age',
  'app.disclaimer.health',
  'app.disclaimer.fan',
  'quiz.progress',
  'quiz.prev',
  'quiz.next',
  'quiz.finish',
  'result.why',
  'result.almost',
  'result.lowClarity',
  'result.dims',
  'dim.D',
  'dim.F',
  'dim.E',
  'dim.C',
  'dim.B',
  'dim.O',
  'share.template',
  'share.hashtags',
  'share.invite',
  'share.download',
  'share.copy',
  'share.copied',
  'compare.title',
  'compare.score',
  'compare.low',
  'compare.mid',
  'compare.high',
  'compare.you',
  'compare.them',
  'debug.toggle',
  'debug.actual',
  'debug.regularGroup',
  'debug.hiddenGroup',
  'debug.inviteDisabled',
] as const;

describe('i18n catalog contract', () => {
  it('keeps the supported locale order and a catalog entry for each locale', () => {
    expect(LOCALES).toEqual(['zh-CN', 'zh-TW', 'ja-JP', 'en']);

    for (const locale of LOCALES) {
      expect(MESSAGES[locale]).toBeDefined();
    }
  });

  it('covers every stable non-question and non-ending message ID', () => {
    for (const key of BASE_MESSAGE_IDS) {
      expect(t('zh-CN', key), key).toBeTruthy();
    }
  });

  it('uses q1 through q12 as the stable question message prefixes', () => {
    expect(QUESTIONS.map(({ id }) => id)).toEqual([
      'q1',
      'q2',
      'q3',
      'q4',
      'q5',
      'q6',
      'q7',
      'q8',
      'q9',
      'q10',
      'q11',
      'q12',
    ]);

    for (const question of QUESTIONS) {
      expect(t('zh-CN', `q.${question.id}.text`)).toBeTruthy();
      for (const option of ['a', 'b', 'c', 'd']) {
        expect(t('zh-CN', `q.${question.id}.${option}`)).toBeTruthy();
      }
    }
  });

  it('covers title, body, and short copy for all eleven endings', () => {
    for (const id of [...RESULT_IDS, 'noSmokingDay', 'rentPaid', 'repeater']) {
      for (const part of ['title', 'body', 'short']) {
        expect(t('zh-CN', `result.${id}.${part}`)).toBeTruthy();
      }
    }
  });

  it('uses the 今天也在 hook for all eight regular result titles', () => {
    for (const id of RESULT_IDS) {
      expect(t('zh-CN', `result.${id}.title`).startsWith('今天也在')).toBe(true);
    }
  });
});

describe('t', () => {
  it('returns the approved zh-CN copy and placeholder spellings', () => {
    expect(t('zh-CN', 'app.title')).toBe('今天也在摆烂');
    expect(t('zh-CN', 'quiz.progress')).toBe('第 {n} / {total} 题');
    expect(t('zh-CN', 'result.almost')).toBe('差一点就是「{second}」');
    expect(t('zh-CN', 'share.template')).toBe('测了废宅公寓，我是「{title}」。');
    expect(t('zh-CN', 'compare.score')).toBe('你们的公寓兼容度：{p}%');
  });

  it('falls back to zh-CN when a locale-specific key is absent', () => {
    const originalEnglish = MESSAGES.en;
    MESSAGES.en = {};

    try {
      expect(t('en', 'app.title')).toBe('今天也在摆烂');
    } finally {
      MESSAGES.en = originalEnglish;
    }
  });

  it('throws the missing key instead of displaying a raw ID', () => {
    expect(() => t('zh-CN', 'no.such.key')).toThrow('missing i18n key: no.such.key');
  });
});

describe('detectLocale', () => {
  it.each([
    [['zh-CN'], 'zh-CN'],
    [['zh-Hans-CN'], 'zh-CN'],
    [['zh-TW'], 'zh-TW'],
    [['zh-Hant-HK'], 'zh-TW'],
    [['ja-JP'], 'ja-JP'],
    [['ja'], 'ja-JP'],
    [['en'], 'en'],
    [['en-US'], 'en'],
  ] as const)('maps %j to %s', (langs, expected) => {
    expect(detectLocale(langs)).toBe(expected);
  });

  it('uses the first supported language in preference order', () => {
    expect(detectLocale(['fr-FR', 'en-GB', 'ja-JP'])).toBe('en');
  });

  it('falls back to zh-CN when no language is supported', () => {
    expect(detectLocale(['fr-FR'])).toBe('zh-CN');
    expect(detectLocale([])).toBe('zh-CN');
  });
});

describe('fmt', () => {
  it('interpolates string and numeric values', () => {
    expect(fmt('{name} 做完了 {done} / {total} 题', { name: '阿猫', done: 3, total: 12 })).toBe(
      '阿猫 做完了 3 / 12 题',
    );
  });

  it('preserves unknown placeholders verbatim', () => {
    expect(fmt('{known} + {unknown}', { known: '已知' })).toBe('已知 + {unknown}');
  });
});
