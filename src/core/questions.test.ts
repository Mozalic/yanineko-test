import { describe, expect, it } from 'vitest';
import { QUESTIONS } from './questions';
import { DIMS } from './types';

describe('QUESTIONS config', () => {
  it('has 12 questions with 4 options each', () => {
    expect(QUESTIONS).toHaveLength(12);
    QUESTIONS.forEach((q, i) => {
      expect(q.id).toBe(`q${i + 1}`);
      expect(q.options).toHaveLength(4);
    });
  });

  it('every score touches a valid dim with magnitude 1 or 2', () => {
    for (const q of QUESTIONS)
      for (const o of q.options)
        for (const [dim, v] of Object.entries(o.scores)) {
          expect(DIMS).toContain(dim);
          expect([1, 2]).toContain(Math.abs(v!));
        }
  });

  it('has exactly 11 responsible options', () => {
    const n = QUESTIONS.flatMap((q) => q.options).filter((o) => o.responsible).length;
    expect(n).toBe(11);
  });
});
