import { describe, expect, it } from 'vitest';
import { mulberry32 } from './core/balance';
import {
  countResponsible,
  maxSamePositionStreak,
} from './core/hidden';
import { scoreQuiz } from './core/score';
import {
  RESULT_IDS,
  type HiddenId,
  type Outcome,
} from './core/types';
import { LOCALES, MESSAGES, t } from './i18n';
import { buildShareText } from './share/text';

const NORMAL = new Date('2026-08-04T12:00:00+08:00');
const MAY31 = new Date('2026-05-31T12:00:00+08:00');
const SHARE_URL = 'https://quiz.example.test/zh-CN/?inv=yani';
const HIDDEN_IDS = ['noSmokingDay', 'rentPaid', 'repeater'] as const satisfies readonly HiddenId[];
const ALL_OUTCOME_IDS = [...RESULT_IDS, ...HIDDEN_IDS] as const;

const PRIORITY_PATH = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0];
const REPEATER_PATH = [1, 1, 1, 1, 1, 1, 1, 1, 2, 3, 2, 3];

function scoreSeededPaths(): Outcome[] {
  const random = mulberry32(7);

  return Array.from({ length: 100 }, () => {
    const answers = Array.from(
      { length: 12 },
      () => Math.floor(random() * 4),
    );

    return scoreQuiz(answers, NORMAL);
  });
}

function expectLocalizedOutcomeCopy(
  locale: (typeof LOCALES)[number],
  outcome: Outcome,
): void {
  const titleKey = `result.${outcome.resultId}.title`;
  const bodyKey = `result.${outcome.resultId}.body`;
  const shortKey = `result.${outcome.resultId}.short`;
  const directCopy = [
    MESSAGES[locale][titleKey],
    MESSAGES[locale][bodyKey],
    MESSAGES[locale][shortKey],
  ];

  for (const copy of directCopy) {
    expect(copy.trim().length).toBeGreaterThan(0);
  }

  const title = t(locale, titleKey);
  const body = t(locale, bodyKey);
  const short = t(locale, shortKey);
  expect([title, body, short]).toEqual(directCopy);

  const shareText = buildShareText(locale, outcome, SHARE_URL);
  expect(shareText).toContain(title);
  expect(shareText).toContain(short);
  expect(shareText).toContain(SHARE_URL);
}

describe('cross-locale end-to-end acceptance', () => {
  it('scores 100 seeded paths independently of locale and renders every outcome', () => {
    const outcomes = scoreSeededPaths();

    expect(outcomes).toHaveLength(100);
    for (const outcome of outcomes) {
      for (const locale of LOCALES) {
        expectLocalizedOutcomeCopy(locale, outcome);
      }
    }
  });

  it('renders title, body, short copy, and share text for all 11 real outcomes', () => {
    const outcomesById = new Map<Outcome['resultId'], Outcome>();

    for (const outcome of scoreSeededPaths()) {
      if (outcome.hidden === null && !outcomesById.has(outcome.resultId)) {
        outcomesById.set(outcome.resultId, outcome);
      }
    }

    for (const outcome of [
      scoreQuiz(PRIORITY_PATH, MAY31),
      scoreQuiz(PRIORITY_PATH, NORMAL),
      scoreQuiz(REPEATER_PATH, NORMAL),
    ]) {
      outcomesById.set(outcome.resultId, outcome);
    }

    expect([...outcomesById.keys()].sort()).toEqual([...ALL_OUTCOME_IDS].sort());

    for (const outcomeId of ALL_OUTCOME_IDS) {
      const outcome = outcomesById.get(outcomeId);
      expect(outcome, `${outcomeId} must be reachable`).toBeDefined();
      if (outcome === undefined) {
        throw new Error(`${outcomeId} must be reachable`);
      }
      expect(outcome.resultId).toBe(outcomeId);

      for (const locale of LOCALES) {
        expectLocalizedOutcomeCopy(locale, outcome);
      }
    }
  });

  it('reaches every hidden ending through the real priority rules', () => {
    expect(countResponsible(PRIORITY_PATH)).toBe(8);
    expect(maxSamePositionStreak(PRIORITY_PATH)).toBe(10);
    expect(scoreQuiz(PRIORITY_PATH, MAY31)).toMatchObject({
      resultId: 'noSmokingDay',
      hidden: 'noSmokingDay',
    });
    expect(scoreQuiz(PRIORITY_PATH, NORMAL)).toMatchObject({
      resultId: 'rentPaid',
      hidden: 'rentPaid',
    });

    expect(countResponsible(REPEATER_PATH)).toBe(0);
    expect(maxSamePositionStreak(REPEATER_PATH)).toBe(8);
    expect(scoreQuiz(REPEATER_PATH, NORMAL)).toMatchObject({
      resultId: 'repeater',
      hidden: 'repeater',
    });
  });
});
