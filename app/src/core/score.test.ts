import { describe, expect, it } from 'vitest';
import { scoreQuiz } from './score';

const NORMAL = new Date('2026-08-04T12:00:00+08:00');
const MAY31 = new Date('2026-05-31T12:00:00+08:00');
const MIXED = [1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1];

describe('scoreQuiz', () => {
  it('returns deeply identical outcomes for identical answers and timestamp', () => {
    const first = scoreQuiz([...MIXED], NORMAL);
    const second = scoreQuiz([...MIXED], NORMAL);

    expect(second).toEqual(first);
  });

  it('exposes the hand-checked regular pipeline for the mixed path', () => {
    const outcome = scoreQuiz([...MIXED], NORMAL);

    expect(outcome.raw).toEqual({ D: 1, F: 6, E: 7, C: 3, B: 3, O: 2 });
    expect(outcome.normalized).toMatchObject({ F: 0, E: 1, B: -1, O: -1 });
    expect(outcome.normalized.D === 0).toBe(true);
    expect(outcome.normalized.C === 0).toBe(true);
    expect(outcome).toMatchObject({
      resultId: 'kansai',
      hidden: null,
      first: 'kansai',
      second: 'hame',
      firstDistance: 4,
      gap: 1,
      clarity: 'low',
      version: '1.0.0',
    });
    expect(outcome.resultId).toBe(outcome.first);
  });

  it('lets repeater override resultId while retaining the regular match', () => {
    const outcome = scoreQuiz(Array(12).fill(0), NORMAL);

    expect(outcome).toMatchObject({
      resultId: 'repeater',
      hidden: 'repeater',
      first: 'kansai',
      second: 'landlord',
    });
  });

  it('preserves a caller-supplied version', () => {
    expect(scoreQuiz([...MIXED], NORMAL, '2026.08-experiment').version).toBe(
      '2026.08-experiment',
    );
  });

  it('validates the answer length before selecting noSmokingDay', () => {
    expect(() => scoreQuiz(Array(11).fill(0), MAY31)).toThrow('need 12 answers');
  });

  it('validates an invalid option before selecting noSmokingDay', () => {
    const invalid = Array(12).fill(0);
    invalid[11] = 4;

    expect(() => scoreQuiz(invalid, MAY31)).toThrow('invalid option 4 for q12');
  });

  it('validates a sparse answer before selecting noSmokingDay', () => {
    const sparse = Array<number>(12);

    expect(() => scoreQuiz(sparse, MAY31)).toThrow('invalid option undefined for q1');
  });

  it('does not mutate the input answers', () => {
    const answers = [...MIXED];
    const before = [...answers];

    scoreQuiz(answers, NORMAL);

    expect(answers).toEqual(before);
  });
});
