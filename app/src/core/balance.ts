import { scoreQuiz } from './score';
import { RESULT_IDS, type HiddenId } from './types';

const QUESTION_COUNT = 12;
const ANSWER_COUNT = 4;
const NORMAL_DATE = new Date('2026-08-04T12:00:00+08:00');
const HIDDEN_IDS: HiddenId[] = ['rentPaid', 'repeater', 'noSmokingDay'];

export interface BalanceReport {
  total: number;
  counts: Record<string, number>;
  proportions: Record<string, number>;
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function proportionsFromCounts(
  counts: Record<string, number>,
  total: number,
): Record<string, number> {
  return Object.fromEntries(
    Object.entries(counts).map(([resultId, count]) => [resultId, count / total]),
  );
}

export function simulate(n: number, seed: number): Record<string, number> {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError('simulation count must be a positive integer');
  }

  const random = mulberry32(seed);
  const counts: Record<string, number> = {};

  for (let sampleIndex = 0; sampleIndex < n; sampleIndex += 1) {
    const answers = Array.from(
      { length: QUESTION_COUNT },
      () => Math.floor(random() * ANSWER_COUNT),
    );
    const resultId = scoreQuiz(answers, NORMAL_DATE).resultId;
    counts[resultId] = (counts[resultId] ?? 0) + 1;
  }

  return proportionsFromCounts(counts, n);
}

export function exhaustiveBalance(activeQuestionCount = QUESTION_COUNT): BalanceReport {
  if (
    !Number.isInteger(activeQuestionCount)
    || activeQuestionCount < 0
    || activeQuestionCount > QUESTION_COUNT
  ) {
    throw new RangeError('active question count must be an integer from 0 to 12');
  }

  const total = ANSWER_COUNT ** activeQuestionCount;
  const counts = Object.fromEntries(
    [...RESULT_IDS, ...HIDDEN_IDS].map((resultId) => [resultId, 0]),
  );
  const answers = Array.from(
    { length: QUESTION_COUNT },
    (_, questionIndex) => questionIndex % ANSWER_COUNT,
  );

  for (let pathIndex = 0; pathIndex < total; pathIndex += 1) {
    let encodedAnswers = pathIndex;

    for (let questionIndex = 0; questionIndex < activeQuestionCount; questionIndex += 1) {
      answers[questionIndex] = encodedAnswers & 3;
      encodedAnswers >>>= 2;
    }

    const resultId = scoreQuiz(answers, NORMAL_DATE).resultId;
    counts[resultId] = (counts[resultId] ?? 0) + 1;
  }

  return {
    total,
    counts,
    proportions: proportionsFromCounts(counts, total),
  };
}

export function formatBalanceReport(report: BalanceReport): string {
  const knownIds = [...RESULT_IDS, ...HIDDEN_IDS];
  const extraIds = Object.keys(report.counts)
    .filter((resultId) => !knownIds.includes(resultId as (typeof knownIds)[number]))
    .sort();
  const orderedIds = [...knownIds, ...extraIds];
  const lines = [
    'Yanineko deterministic balance report',
    `Total paths: ${report.total.toLocaleString('en-US')}`,
    'Outcome           Count     Proportion',
  ];

  for (const resultId of orderedIds) {
    const count = report.counts[resultId] ?? 0;
    const proportion = report.proportions[resultId] ?? 0;
    lines.push(
      `${resultId.padEnd(14)} ${count.toLocaleString('en-US').padStart(10)} ${(proportion * 100).toFixed(6).padStart(12)}%`,
    );
  }

  return lines.join('\n');
}
