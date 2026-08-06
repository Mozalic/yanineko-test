import { describe, expect, it } from 'vitest';

import { match } from '../core/match';
import { RESULT_PROFILES } from '../core/results';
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
  it.each(RESULT_IDS)('builds regular %s with metadata from its canonical match', (id) => {
    const outcome = buildDebugOutcome(id);
    expect(outcome).toMatchObject({
      resultId: id,
      hidden: null,
      ...match(RESULT_PROFILES[id]),
    });
  });

  it.each(DEBUG_HIDDEN_IDS)('builds hidden %s as a hidden outcome', (id) => {
    expect(buildDebugOutcome(id)).toMatchObject({
      resultId: id, hidden: id,
    });
  });

  it.each(RESULT_IDS)('uses the canonical %s profile instead of a placeholder', (id) => {
    expect(buildDebugOutcome(id).normalized).toEqual(RESULT_PROFILES[id]);
  });

  it.each([
    ['noSmokingDay', { D: -7, F: 2, E: 2, C: 4, B: 3, O: 17 }, { D: -2, F: -1, E: -0, C: 0, B: -1, O: 1 }],
    ['rentPaid', { D: -7, F: 2, E: 2, C: 4, B: 3, O: 17 }, { D: -2, F: -1, E: -0, C: 0, B: -1, O: 1 }],
    ['repeater', { D: -4, F: 1, E: 2, C: 3, B: 3, O: 15 }, { D: -1, F: -1, E: -0, C: -0, B: -1, O: 1 }],
  ] as const)('derives the representative nonzero %s profile from a valid answer path', (
    id, raw, normalized,
  ) => {
    expect(buildDebugOutcome(id)).toMatchObject({ raw, normalized, version: 'debug-v1' });
  });

  it.each(DEBUG_ENDING_IDS)('returns fresh, bounded profiles with matching metadata for %s', (id) => {
    const outcome = buildDebugOutcome(id);
    const repeat = buildDebugOutcome(id);
    const expectedMatch = match(outcome.normalized);

    expect(outcome.raw).not.toBe(outcome.normalized);
    expect(repeat.raw).not.toBe(outcome.raw);
    expect(repeat.normalized).not.toBe(outcome.normalized);
    expect(Object.values(outcome.normalized).every((value) => value >= -2 && value <= 2)).toBe(true);
    expect(outcome).toMatchObject(expectedMatch);

    outcome.normalized.D = 99;
    expect(buildDebugOutcome(id).normalized.D).toBe(repeat.normalized.D);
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

  it("uses and selects Yani's canonical profile when debug has no actual outcome", () => {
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
