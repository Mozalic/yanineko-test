import { describe, it, expect } from 'vitest';
import { RESULT_PROFILES } from './results';
import { RESULT_IDS, DIMS } from './types';

describe('RESULT_PROFILES', () => {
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
