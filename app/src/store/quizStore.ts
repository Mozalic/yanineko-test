import { create } from 'zustand';

import { scoreQuiz } from '../core/score';
import {
  DIMS,
  RESULT_IDS,
  type HiddenId,
  type Outcome,
  type ResultId,
  type Scores,
} from '../core/types';
import {
  clearDraft,
  clearResult,
  loadDraft,
  loadResult,
  saveDraft,
  saveResult,
} from '../utils/storage';

const QUESTION_COUNT = 12;
const LAST_QUESTION_INDEX = QUESTION_COUNT - 1;
const HIDDEN_IDS: readonly HiddenId[] = ['noSmokingDay', 'rentPaid', 'repeater'];
const CLARITIES = ['high', 'medium', 'low'] as const;

interface QuizState {
  answers: (number | null)[];
  index: number;
  outcome: Outcome | null;
  answer: (optIdx: number) => void;
  goto: (i: number) => void;
  next: () => void;
  prev: () => void;
  submit: (now?: Date) => void;
  reset: () => void;
  hydrateDraft: () => void;
  hydrateResult: () => void;
}

function emptyAnswers(): (number | null)[] {
  return Array<number | null>(QUESTION_COUNT).fill(null);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isOption(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 3;
}

function isDraftAnswer(value: unknown): value is number | null {
  return value === null || isOption(value);
}

function isTimestamp(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

function isResultId(value: unknown): value is ResultId {
  return typeof value === 'string' && RESULT_IDS.some((id) => id === value);
}

function isHiddenId(value: unknown): value is HiddenId {
  return typeof value === 'string' && HIDDEN_IDS.some((id) => id === value);
}

function isScores(value: unknown): value is Scores {
  return (
    isRecord(value) &&
    DIMS.every((dimension) =>
      typeof value[dimension] === 'number' && Number.isFinite(value[dimension]),
    )
  );
}

function isOutcome(value: unknown): value is Outcome {
  if (!isRecord(value)) return false;

  const hidden = value.hidden;
  const hasConsistentResultId =
    hidden === null ? isResultId(value.resultId) : isHiddenId(hidden) && value.resultId === hidden;

  return (
    hasConsistentResultId &&
    (hidden === null || isHiddenId(hidden)) &&
    isResultId(value.first) &&
    isResultId(value.second) &&
    typeof value.firstDistance === 'number' &&
    Number.isFinite(value.firstDistance) &&
    value.firstDistance >= 0 &&
    typeof value.gap === 'number' &&
    Number.isFinite(value.gap) &&
    value.gap >= 0 &&
    CLARITIES.some((clarity) => clarity === value.clarity) &&
    isScores(value.raw) &&
    isScores(value.normalized) &&
    typeof value.version === 'string'
  );
}

function isValidDraft(value: unknown): value is {
  answers: (number | null)[];
  index: number;
} {
  return (
    isRecord(value) &&
    value.schemaVersion === 1 &&
    Array.isArray(value.answers) &&
    Array.from(value.answers).every(isDraftAnswer) &&
    typeof value.index === 'number' &&
    Number.isFinite(value.index) &&
    isTimestamp(value.updatedAt)
  );
}

function isValidStoredResult(value: unknown): value is {
  answers: number[];
  outcome: Outcome;
} {
  return (
    isRecord(value) &&
    value.schemaVersion === 1 &&
    Array.isArray(value.answers) &&
    value.answers.length === QUESTION_COUNT &&
    Array.from(value.answers).every(isOption) &&
    isOutcome(value.outcome) &&
    isTimestamp(value.submittedAt)
  );
}

function isCompleteAnswers(answers: (number | null)[]): answers is number[] {
  return answers.length === QUESTION_COUNT && Array.from(answers).every(isOption);
}

function clampIndex(index: number): number {
  if (Number.isNaN(index)) return 0;
  return Math.max(0, Math.min(LAST_QUESTION_INDEX, Math.trunc(index)));
}

function normalizeDraftAnswers(answers: (number | null)[]): (number | null)[] {
  return [...answers.slice(0, QUESTION_COUNT), ...emptyAnswers()].slice(0, QUESTION_COUNT);
}

export const useQuizStore = create<QuizState>((set, get) => ({
  answers: emptyAnswers(),
  index: 0,
  outcome: null,

  answer: (optIdx) => {
    if (!isOption(optIdx)) return;

    const { answers: currentAnswers, index } = get();
    const answers = normalizeDraftAnswers(currentAnswers);
    answers[index] = optIdx;
    set({ answers });
    saveDraft({
      schemaVersion: 1,
      answers,
      index,
      updatedAt: new Date().toISOString(),
    });
  },

  goto: (index) => set({ index: clampIndex(index) }),
  next: () => get().goto(get().index + 1),
  prev: () => get().goto(get().index - 1),

  submit: (now = new Date()) => {
    const { answers } = get();
    if (!isCompleteAnswers(answers)) {
      throw new Error('unanswered questions');
    }

    const outcome = scoreQuiz(answers, now);
    set({ outcome });
    saveResult({
      schemaVersion: 1,
      answers: [...answers],
      outcome,
      submittedAt: now.toISOString(),
    });
    clearDraft();
  },

  reset: () => {
    clearDraft();
    clearResult();
    set({ answers: emptyAnswers(), index: 0, outcome: null });
  },

  hydrateDraft: () => {
    const draft: unknown = loadDraft();
    if (!isValidDraft(draft)) return;

    set({
      answers: normalizeDraftAnswers(draft.answers),
      index: clampIndex(draft.index),
      outcome: null,
    });
  },

  hydrateResult: () => {
    const result: unknown = loadResult();
    if (!isValidStoredResult(result)) return;

    set({ answers: [...result.answers], outcome: result.outcome });
  },
}));
