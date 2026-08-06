import { beforeEach, describe, expect, it } from 'vitest';

import type { Outcome } from '../core/types';
import {
  clearDraft,
  clearResult,
  loadDraft,
  loadResult,
  saveDraft,
  saveResult,
  type Draft,
  type StoredResult,
} from './storage';

const DRAFT: Draft = {
  schemaVersion: 1,
  answers: [0, null, 2],
  index: 2,
  updatedAt: '2026-08-04T00:00:00Z',
};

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

const RESULT: StoredResult = {
  schemaVersion: 1,
  answers: [1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1],
  outcome: OUTCOME,
  submittedAt: '2026-08-04T00:01:00Z',
};

const JSON_PRIMITIVES = ['null', 'true', '42', '"text"'];

beforeEach(() => localStorage.clear());

describe('draft storage', () => {
  it('serializes to the versioned draft key and round-trips the entire draft', () => {
    saveDraft(DRAFT);

    expect(localStorage.getItem('yanineko.draft.v1')).toBe(
      JSON.stringify(DRAFT),
    );
    expect(loadDraft()).toEqual(DRAFT);
  });

  it('returns null for corrupt JSON at the versioned draft key', () => {
    localStorage.setItem('yanineko.draft.v1', '{oops');

    expect(loadDraft()).toBeNull();
  });

  it('returns null for a wrong draft schema version', () => {
    localStorage.setItem(
      'yanineko.draft.v1',
      JSON.stringify({ schemaVersion: 99 }),
    );

    expect(loadDraft()).toBeNull();
  });

  it.each(JSON_PRIMITIVES)('returns null for JSON primitive %s', (raw) => {
    localStorage.setItem('yanineko.draft.v1', raw);

    expect(loadDraft()).toBeNull();
  });

  it('clearDraft removes only the saved draft', () => {
    saveDraft(DRAFT);
    saveResult(RESULT);

    clearDraft();

    expect(loadDraft()).toBeNull();
    expect(loadResult()).toEqual(RESULT);
  });
});

describe('result storage', () => {
  it('serializes to the versioned result key and round-trips the entire result', () => {
    saveResult(RESULT);

    expect(localStorage.getItem('yanineko.result.v1')).toBe(
      JSON.stringify(RESULT),
    );
    expect(loadResult()).toEqual(RESULT);
  });

  it('returns null for corrupt JSON at the versioned result key', () => {
    localStorage.setItem('yanineko.result.v1', '{oops');

    expect(loadResult()).toBeNull();
  });

  it('returns null for a wrong result schema version', () => {
    localStorage.setItem(
      'yanineko.result.v1',
      JSON.stringify({ schemaVersion: 99 }),
    );

    expect(loadResult()).toBeNull();
  });

  it.each(JSON_PRIMITIVES)('returns null for JSON primitive %s', (raw) => {
    localStorage.setItem('yanineko.result.v1', raw);

    expect(loadResult()).toBeNull();
  });

  it('clearResult removes only the saved result', () => {
    saveDraft(DRAFT);
    saveResult(RESULT);

    clearResult();

    expect(loadResult()).toBeNull();
    expect(loadDraft()).toEqual(DRAFT);
  });
});
