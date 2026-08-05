import { describe, expect, it } from 'vitest';

import { RESULT_IDS, type Outcome } from '../core/types';
import {
  DEBUG_ENDING_IDS,
  DEBUG_HIDDEN_IDS,
  buildDebugOutcome,
  parseDebugEnding,
  resolveResultPreview,
} from './resultPreview';

const ACTUAL: Outcome = {
  resultId: 'aru', hidden: null, first: 'aru', second: 'hame',
  firstDistance: 2, gap: 1, clarity: 'medium',
  raw: { D: 1, F: 2, E: 3, C: 4, B: 5, O: 6 },
  normalized: { D: 0, F: 0, E: 1, C: 1, B: -1, O: -1 },
  version: '1.0.0',
};

describe('buildDebugOutcome', () => {
  it.each(RESULT_IDS)('builds regular %s with the next cyclic result', (id) => {
    const index = RESULT_IDS.indexOf(id);
    const outcome = buildDebugOutcome(id);
    expect(outcome).toMatchObject({
      resultId: id,
      hidden: null,
      first: id,
      second: RESULT_IDS[(index + 1) % RESULT_IDS.length],
    });
  });

  it.each(DEBUG_HIDDEN_IDS)('builds hidden %s with yani and yaku', (id) => {
    expect(buildDebugOutcome(id)).toMatchObject({
      resultId: id, hidden: id, first: 'yani', second: 'yaku',
    });
  });

  it.each(DEBUG_ENDING_IDS)('locks zero dimensions and debug metadata for %s', (id) => {
    const outcome = buildDebugOutcome(id);
    expect(outcome).toMatchObject({
      firstDistance: 0,
      gap: 1,
      clarity: 'high',
      raw: { D: 0, F: 0, E: 0, C: 0, B: 0, O: 0 },
      normalized: { D: 0, F: 0, E: 0, C: 0, B: 0, O: 0 },
      version: 'debug-v1',
    });
    expect(outcome.raw).not.toBe(outcome.normalized);
  });
});

describe('resolveResultPreview', () => {
  it('ignores ending unless debug is exactly 1', () => {
    expect(resolveResultPreview(new URLSearchParams('ending=rentPaid'), ACTUAL))
      .toEqual({ debugEnabled: false, selectedEnding: null, isPreview: false, outcome: ACTUAL });
  });

  it('uses a legal requested ending ahead of the actual outcome', () => {
    const resolved = resolveResultPreview(
      new URLSearchParams('debug=1&ending=rentPaid'), ACTUAL,
    );
    expect(resolved).toMatchObject({
      debugEnabled: true, selectedEnding: 'rentPaid', isPreview: true,
      outcome: { resultId: 'rentPaid' },
    });
  });

  it.each(['', 'ending=bogus'])('falls back to actual for %s', (query) => {
    expect(resolveResultPreview(new URLSearchParams(`debug=1&${query}`), ACTUAL))
      .toEqual({ debugEnabled: true, selectedEnding: null, isPreview: false, outcome: ACTUAL });
  });

  it('uses and selects zeroed yani when debug has no actual outcome', () => {
    const resolved = resolveResultPreview(new URLSearchParams('debug=1'), null);
    expect(resolved).toMatchObject({
      debugEnabled: true, selectedEnding: 'yani', isPreview: true,
      outcome: { resultId: 'yani', version: 'debug-v1' },
    });
  });

  it('uses the same safe yani fallback for an invalid ending without an actual outcome', () => {
    expect(resolveResultPreview(
      new URLSearchParams('debug=1&ending=bogus'), null,
    )).toMatchObject({
      debugEnabled: true, selectedEnding: 'yani', isPreview: true,
      outcome: { resultId: 'yani', version: 'debug-v1' },
    });
  });

  it('does not mutate its query or actual-outcome inputs', () => {
    const params = new URLSearchParams('debug=1&ending=rentPaid&ref=keep');
    const paramsBefore = params.toString();
    const outcomeBefore = structuredClone(ACTUAL);
    resolveResultPreview(params, ACTUAL);
    expect(params.toString()).toBe(paramsBefore);
    expect(ACTUAL).toEqual(outcomeBefore);
  });

  it('keeps a normal no-result request null', () => {
    expect(resolveResultPreview(new URLSearchParams(), null))
      .toEqual({ debugEnabled: false, selectedEnding: null, isPreview: false, outcome: null });
  });
});

it('parses only the eleven approved ending IDs', () => {
  for (const id of DEBUG_ENDING_IDS) expect(parseDebugEnding(id)).toBe(id);
  expect(parseDebugEnding('')).toBeNull();
  expect(parseDebugEnding('landlord<script>')).toBeNull();
  expect(parseDebugEnding(null)).toBeNull();
});
