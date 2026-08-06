import { describe, expect, it } from 'vitest';
import { accumulate, dimRange, normalize, zeroScores } from './scoring';
import { DIMS } from './types';

describe('accumulate', () => {
  it.each([
    ['all-A', 0, { D: -4, F: 1, E: 2, C: 3, B: 3, O: 15 }],
    ['all-B', 1, { D: 6, F: 4, E: 6, C: 3, B: 6, O: 4 }],
    ['all-C', 2, { D: 4, F: 2, E: -6, C: -2, B: -1, O: 6 }],
    ['all-D', 3, { D: 3, F: 3, E: 9, C: 6, B: 5, O: 4 }],
  ])('%s path matches hand-computed raw scores', (_, optionIndex, expected) => {
    expect(accumulate(Array(12).fill(optionIndex))).toEqual(expected);
  });

  it('rejects wrong answer length', () => {
    expect(() => accumulate([0, 1])).toThrow();
  });

  it('rejects an out-of-range option index', () => {
    expect(() => accumulate([...Array(11).fill(0), 4])).toThrow('invalid option');
  });

  it('rejects sparse answer arrays', () => {
    const answers = new Array<number>(12);
    answers[0] = 0;
    expect(() => accumulate(answers)).toThrow('invalid option');
  });
});

describe('dimRange', () => {
  it('returns the literal theoretical range for every dimension', () => {
    expect(Object.fromEntries(DIMS.map((d) => [d, dimRange(d)]))).toEqual({
      D: { min: -10, max: 16 },
      F: { min: -4, max: 13 },
      E: { min: -10, max: 17 },
      C: { min: -4, max: 11 },
      B: { min: -2, max: 12 },
      O: { min: -3, max: 22 },
    });
  });
});

describe('normalize', () => {
  it('maps theoretical min to -2 and max to +2 for every dim', () => {
    const mins = zeroScores();
    const maxs = zeroScores();
    for (const d of DIMS) {
      mins[d] = dimRange(d).min;
      maxs[d] = dimRange(d).max;
    }
    for (const d of DIMS) {
      expect(normalize(mins)[d]).toBe(-2);
      expect(normalize(maxs)[d]).toBe(2);
    }
  });

  it('always returns integers in [-2,2]', () => {
    const n = normalize(accumulate(Array(12).fill(0)));
    for (const d of DIMS) {
      expect(Number.isInteger(n[d])).toBe(true);
      expect(Math.abs(n[d])).toBeLessThanOrEqual(2);
    }
  });

  it('clamps values outside each theoretical range', () => {
    const below = zeroScores();
    const above = zeroScores();
    for (const d of DIMS) {
      below[d] = dimRange(d).min - 1;
      above[d] = dimRange(d).max + 1;
    }
    expect(normalize(below)).toEqual({ D: -2, F: -2, E: -2, C: -2, B: -2, O: -2 });
    expect(normalize(above)).toEqual({ D: 2, F: 2, E: 2, C: 2, B: 2, O: 2 });
  });
});
