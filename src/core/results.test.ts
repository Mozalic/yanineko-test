import { describe, it, expect } from 'vitest';
import { RESULT_PROFILES } from './results';
import { RESULT_IDS, DIMS } from './types';

describe('RESULT_PROFILES', () => {
  it('matches the approved version 1.0.1 calibrated profiles', () => {
    expect(RESULT_PROFILES).toEqual({
      yani: { D: 2, F: 2, E: 0, C: -2, B: 0, O: -2 },
      yaku: { D: 0, F: 2, E: -2, C: -2, B: -1, O: -2 },
      hame: { D: -1, F: 1, E: 2, C: -1, B: 2, O: -1 },
      kansai: { D: 2, F: 0, E: 2, C: 0, B: 2, O: 0 },
      aru: { D: 2, F: 2, E: 1, C: -2, B: -1, O: -2 },
      imoko: { D: -2, F: 1, E: 1, C: 1, B: 2, O: 1 },
      tatsuro: { D: 2, F: 1, E: 0, C: 0, B: 2, O: -1 },
      landlord: { D: -2, F: -1, E: -1, C: 2, B: 2, O: 2 },
    });
  });

  it('covers all 8 results with all 6 dims in [-2,2]', () => {
    expect(Object.keys(RESULT_PROFILES).sort()).toEqual([...RESULT_IDS].sort());
    for (const p of Object.values(RESULT_PROFILES))
      for (const d of DIMS) {
        expect(p[d]).toBeGreaterThanOrEqual(-2);
        expect(p[d]).toBeLessThanOrEqual(2);
        expect(Number.isInteger(p[d])).toBe(true);
      }
  });
  it('all profiles are distinct', () => {
    const keys = Object.values(RESULT_PROFILES).map((p) => JSON.stringify(p));
    expect(new Set(keys).size).toBe(8);
  });
});
