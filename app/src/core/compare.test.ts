import { describe, expect, it } from 'vitest';

import { RESULT_PROFILES } from './results';
import { RESULT_IDS } from './types';
import { compatibility, compatBucket } from './compare';

describe('compatibility', () => {
  it('preserves the hand-checked profile examples', () => {
    expect(compatibility('yani', 'landlord')).toBe(25);
    expect(compatibility('yani', 'aru')).toBe(92);
  });

  it('returns 100 for every identical regular profile', () => {
    for (const id of RESULT_IDS) {
      expect(compatibility(id, id)).toBe(100);
    }
  });

  it('is symmetric and returns an integer in 0..100 for every regular pair', () => {
    for (const left of RESULT_IDS) {
      for (const right of RESULT_IDS) {
        const forward = compatibility(left, right);

        expect(forward).toBe(compatibility(right, left));
        expect(Number.isInteger(forward)).toBe(true);
        expect(forward).toBeGreaterThanOrEqual(0);
        expect(forward).toBeLessThanOrEqual(100);
      }
    }
  });

  it('maps the theoretical six-dimension maximum distance to 0', () => {
    const yaniBefore = { ...RESULT_PROFILES.yani };
    const landlordBefore = { ...RESULT_PROFILES.landlord };

    try {
      Object.assign(RESULT_PROFILES.yani, { D: -2, F: -2, E: -2, C: -2, B: -2, O: -2 });
      Object.assign(RESULT_PROFILES.landlord, { D: 2, F: 2, E: 2, C: 2, B: 2, O: 2 });

      expect(compatibility('yani', 'landlord')).toBe(0);
    } finally {
      Object.assign(RESULT_PROFILES.yani, yaniBefore);
      Object.assign(RESULT_PROFILES.landlord, landlordBefore);
    }
  });
});

describe('compatBucket', () => {
  it('uses the exact 30 and 70 boundaries', () => {
    expect(compatBucket(29)).toBe('low');
    expect(compatBucket(30)).toBe('mid');
    expect(compatBucket(69)).toBe('mid');
    expect(compatBucket(70)).toBe('high');
  });
});
