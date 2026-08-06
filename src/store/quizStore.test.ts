import { beforeEach, describe, expect, it } from 'vitest';

import type { Outcome } from '../core/types';
import {
  loadDraft,
  loadResult,
  saveDraft,
  saveResult,
  type Draft,
  type StoredResult,
} from '../utils/storage';
import { useQuizStore } from './quizStore';

const EMPTY_ANSWERS = Array<number | null>(12).fill(null);
const MIXED_ANSWERS = [1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1];
const SUBMITTED_AT = new Date('2026-08-04T12:00:00+08:00');

const OUTCOME: Outcome = {
  resultId: 'kansai',
  hidden: null,
  first: 'kansai',
  second: 'hame',
  firstDistance: 4,
  gap: 1,
  clarity: 'low',
  raw: { D: 1, F: 6, E: 7, C: 3, B: 3, O: 2 },
  normalized: { D: 0, F: 0, E: 1, C: 0, B: -1, O: -1 },
  version: '1.0.0',
};

const CURRENT_OUTCOME: Outcome = {
  ...OUTCOME,
  resultId: 'aru',
  first: 'aru',
  firstDistance: 7,
  gap: 0,
  version: '1.0.1',
};

const RESULT: StoredResult = {
  schemaVersion: 1,
  answers: MIXED_ANSWERS,
  outcome: OUTCOME,
  submittedAt: SUBMITTED_AT.toISOString(),
};

const FULL_DRAFT: Draft = {
  schemaVersion: 1,
  answers: [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, null],
  index: 7,
  updatedAt: '2026-08-04T01:02:03.000Z',
};

function observableState() {
  const { answers, index, outcome } = useQuizStore.getState();
  return { answers, index, outcome };
}

function answerEveryQuestion(answers: number[]): void {
  answers.forEach((answer, index) => {
    useQuizStore.getState().goto(index);
    useQuizStore.getState().answer(answer);
  });
}

beforeEach(() => {
  localStorage.clear();
  useQuizStore.setState({
    answers: [...EMPTY_ANSWERS],
    index: 0,
    outcome: null,
  });
});

describe('quizStore', () => {
  it('reset restores the exact initial state', () => {
    useQuizStore.setState({ answers: [...MIXED_ANSWERS], index: 11, outcome: OUTCOME });

    useQuizStore.getState().reset();

    expect(observableState()).toEqual({
      answers: EMPTY_ANSWERS,
      index: 0,
      outcome: null,
    });
  });

  it('answer records the choice, autosaves a complete draft, and does not auto-advance', () => {
    useQuizStore.getState().answer(2);

    expect(observableState()).toEqual({
      answers: [2, ...Array<number | null>(11).fill(null)],
      index: 0,
      outcome: null,
    });
    const draft = loadDraft();
    expect(draft).toMatchObject({
      schemaVersion: 1,
      answers: [2, ...Array<number | null>(11).fill(null)],
      index: 0,
    });
    expect(draft).not.toBeNull();
    expect(new Date(draft!.updatedAt).toISOString()).toBe(draft!.updatedAt);
  });

  it.each([-1, 4, 1.5, Number.NaN])(
    'rejects invalid option %s without changing state or localStorage',
    (option) => {
      localStorage.setItem('unrelated', 'preserved');
      const stateBefore = observableState();
      const storageBefore = localStorage.getItem('unrelated');

      useQuizStore.getState().answer(option);

      expect(observableState()).toEqual(stateBefore);
      expect(localStorage.length).toBe(1);
      expect(localStorage.getItem('unrelated')).toBe(storageBefore);
      expect(loadDraft()).toBeNull();
    },
  );

  it('goto, next, and prev clamp navigation at both bounds', () => {
    useQuizStore.getState().goto(-99);
    useQuizStore.getState().prev();
    expect(useQuizStore.getState().index).toBe(0);

    useQuizStore.getState().goto(5);
    useQuizStore.getState().next();
    expect(useQuizStore.getState().index).toBe(6);
    useQuizStore.getState().prev();
    expect(useQuizStore.getState().index).toBe(5);

    useQuizStore.getState().goto(99);
    useQuizStore.getState().next();
    expect(useQuizStore.getState().index).toBe(11);
  });

  it('submit rejects incomplete answers without creating a result', () => {
    useQuizStore.getState().answer(2);

    expect(() => useQuizStore.getState().submit()).toThrow('unanswered questions');
    expect(useQuizStore.getState().outcome).toBeNull();
    expect(loadResult()).toBeNull();
    expect(loadDraft()).not.toBeNull();
  });

  it('a complete run stores the regular match and supplied timestamp, then clears only the draft', () => {
    answerEveryQuestion(MIXED_ANSWERS);

    useQuizStore.getState().submit(SUBMITTED_AT);

    const outcome = useQuizStore.getState().outcome;
    expect(outcome).toMatchObject({
      resultId: 'aru',
      hidden: null,
      first: 'aru',
      second: 'hame',
      firstDistance: 7,
      gap: 0,
      clarity: 'low',
      raw: { D: 1, F: 6, E: 7, C: 3, B: 3, O: 2 },
      normalized: { F: 0, E: 1, B: -1, O: -1 },
      version: '1.0.1',
    });
    expect(outcome?.normalized.D === 0).toBe(true);
    expect(outcome?.normalized.C === 0).toBe(true);
    expect(loadResult()).toEqual({
      schemaVersion: 1,
      answers: MIXED_ANSWERS,
      outcome: CURRENT_OUTCOME,
      submittedAt: '2026-08-04T04:00:00.000Z',
    });
    expect(loadResult()?.outcome).toMatchObject({
      resultId: 'aru',
      hidden: null,
      first: 'aru',
      second: 'hame',
      firstDistance: 7,
      gap: 0,
      clarity: 'low',
    });
    expect(loadDraft()).toBeNull();
  });

  it('reset removes both saved lifecycles', () => {
    saveDraft(FULL_DRAFT);
    saveResult(RESULT);
    useQuizStore.setState({ answers: [...MIXED_ANSWERS], index: 8, outcome: OUTCOME });

    useQuizStore.getState().reset();

    expect(loadDraft()).toBeNull();
    expect(loadResult()).toBeNull();
    expect(observableState()).toEqual({ answers: EMPTY_ANSWERS, index: 0, outcome: null });
  });

  it('hydrateDraft restores only the draft when draft and result coexist', () => {
    saveDraft(FULL_DRAFT);
    saveResult(RESULT);
    useQuizStore.setState({ answers: [...MIXED_ANSWERS], index: 3, outcome: OUTCOME });

    useQuizStore.getState().hydrateDraft();

    expect(observableState()).toEqual({
      answers: FULL_DRAFT.answers,
      index: 7,
      outcome: null,
    });
    expect(loadResult()).toEqual(RESULT);
  });

  it('hydrateResult restores only the result when draft and result coexist', () => {
    saveDraft(FULL_DRAFT);
    saveResult(RESULT);
    useQuizStore.setState({ answers: [...EMPTY_ANSWERS], index: 4, outcome: null });

    useQuizStore.getState().hydrateResult();

    expect(observableState()).toEqual({
      answers: MIXED_ANSWERS,
      index: 4,
      outcome: OUTCOME,
    });
    expect(loadDraft()).toEqual(FULL_DRAFT);
  });

  it('hydrateDraft pads short drafts and clamps a low index', () => {
    saveDraft({
      schemaVersion: 1,
      answers: [0, null, 3],
      index: -50,
      updatedAt: '2026-08-04T01:02:03.000Z',
    });

    useQuizStore.getState().hydrateDraft();

    expect(observableState()).toEqual({
      answers: [0, null, 3, ...Array<number | null>(9).fill(null)],
      index: 0,
      outcome: null,
    });
  });

  it('hydrateDraft truncates long drafts and clamps a high index', () => {
    saveDraft({
      schemaVersion: 1,
      answers: [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0, 1],
      index: 50,
      updatedAt: '2026-08-04T01:02:03.000Z',
    });

    useQuizStore.getState().hydrateDraft();

    expect(observableState()).toEqual({
      answers: [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3],
      index: 11,
      outcome: null,
    });
  });

  it('ignores a malformed schema-v1 draft without throwing or corrupting state', () => {
    localStorage.setItem(
      'yanineko.draft.v1',
      JSON.stringify({
        schemaVersion: 1,
        answers: [0, 1, 'invalid'],
        index: 2,
        updatedAt: '2026-08-04T01:02:03.000Z',
      }),
    );
    useQuizStore.setState({ answers: [...MIXED_ANSWERS], index: 6, outcome: OUTCOME });
    const before = observableState();

    expect(() => useQuizStore.getState().hydrateDraft()).not.toThrow();
    expect(observableState()).toEqual(before);
  });

  it('ignores a malformed schema-v1 result without throwing or corrupting state', () => {
    localStorage.setItem(
      'yanineko.result.v1',
      JSON.stringify({
        schemaVersion: 1,
        answers: MIXED_ANSWERS,
        outcome: { ...OUTCOME, clarity: 'unclear' },
        submittedAt: SUBMITTED_AT.toISOString(),
      }),
    );
    useQuizStore.setState({ answers: [...FULL_DRAFT.answers], index: 7, outcome: null });
    const before = observableState();

    expect(() => useQuizStore.getState().hydrateResult()).not.toThrow();
    expect(observableState()).toEqual(before);
  });
});
