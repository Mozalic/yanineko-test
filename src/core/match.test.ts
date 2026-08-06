import { describe, expect, it } from 'vitest';
import { avgDistanceToOthers, manhattan, match } from './match';
import { RESULT_PROFILES } from './results';
import type { ResultId, Scores } from './types';

const zeroScores = (): Scores => ({ D: 0, F: 0, E: 0, C: 0, B: 0, O: 0 });

describe('manhattan', () => {
  it('returns 6 for the calibrated landlord and imoko profiles', () => {
    expect(manhattan(RESULT_PROFILES.landlord, RESULT_PROFILES.imoko)).toBe(6);
  });
});

describe('match', () => {
  it('returns landlord first and imoko second for an exact landlord profile', () => {
    const result = match(RESULT_PROFILES.landlord);

    expect(result.first).toBe('landlord');
    expect(result.firstDistance).toBe(0);
    expect(result.second).toBe('imoko');
    expect(result.gap).toBe(6);
    expect(result.clarity).toBe('high');
  });

  it('breaks a nearest-distance tie in favor of the more unique profile', () => {
    const profiles = {
      yani: { D: 2, F: 0, E: 0, C: 0, B: 0, O: 0 },
      yaku: { D: -2, F: 0, E: 0, C: 0, B: 0, O: 0 },
      hame: { D: -2, F: 1, E: 0, C: 0, B: 0, O: 0 },
    } satisfies Partial<Record<ResultId, Scores>>;

    const result = match(zeroScores(), profiles);

    expect(result.first).toBe('yani');
    expect(result.second).toBe('yaku');
    expect(result.firstDistance).toBe(2);
    expect(result.gap).toBe(0);
  });

  it('uses the synthetic profile declaration order when tied profiles have equal uniqueness', () => {
    const profiles = {
      yaku: { D: -2, F: 0, E: 0, C: 0, B: 0, O: 0 },
      yani: { D: 2, F: 0, E: 0, C: 0, B: 0, O: 0 },
    } satisfies Partial<Record<ResultId, Scores>>;

    expect(match(zeroScores(), profiles).first).toBe('yaku');
  });

  it('reports high clarity for a nearest distance of 0 and a gap of 2', () => {
    const profiles = {
      yani: zeroScores(),
      yaku: { D: 2, F: 0, E: 0, C: 0, B: 0, O: 0 },
    } satisfies Partial<Record<ResultId, Scores>>;

    expect(match(zeroScores(), profiles).clarity).toBe('high');
  });

  it('reports medium clarity for a nearest distance of 6 and a gap of 2', () => {
    const profiles = {
      yani: { D: 6, F: 0, E: 0, C: 0, B: 0, O: 0 },
      yaku: { D: 8, F: 0, E: 0, C: 0, B: 0, O: 0 },
    } satisfies Partial<Record<ResultId, Scores>>;

    expect(match(zeroScores(), profiles).clarity).toBe('medium');
  });

  it('reports low clarity for a nearest distance of 0 and a gap of 1', () => {
    const profiles = {
      yani: zeroScores(),
      yaku: { D: 1, F: 0, E: 0, C: 0, B: 0, O: 0 },
    } satisfies Partial<Record<ResultId, Scores>>;

    expect(match(zeroScores(), profiles).clarity).toBe('low');
  });
});

describe('avgDistanceToOthers', () => {
  it('rates landlord as more unique than kansai', () => {
    expect(avgDistanceToOthers('landlord')).toBeGreaterThan(avgDistanceToOthers('kansai'));
  });
});
