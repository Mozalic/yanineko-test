import { describe, expect, it } from 'vitest';
import {
  countResponsible,
  detectHidden,
  isNoSmokingDay,
  maxSamePositionStreak,
} from './hidden';

const MAY31 = new Date('2026-05-31T12:00:00+08:00');
const NORMAL = new Date('2026-08-04T12:00:00+08:00');

describe('isNoSmokingDay (Asia/Shanghai)', () => {
  it('true on May 31 Shanghai time', () => {
    expect(isNoSmokingDay(MAY31)).toBe(true);
  });

  it('false the day before', () => {
    expect(isNoSmokingDay(new Date('2026-05-30T23:59:00+08:00'))).toBe(false);
  });

  it('true when a UTC instant crosses into May 31 in Shanghai', () => {
    expect(isNoSmokingDay(new Date('2026-05-30T16:00:00Z'))).toBe(true);
  });

  it('false when UTC is May 31 but Shanghai is June 1', () => {
    expect(isNoSmokingDay(new Date('2026-05-31T20:00:00Z'))).toBe(false);
  });
});

describe('maxSamePositionStreak', () => {
  it('returns 0 for empty input', () => {
    expect(maxSamePositionStreak([])).toBe(0);
  });

  it('does not reach the repeater threshold with a maximum streak of 7', () => {
    const sevenSame = [1, 1, 1, 1, 1, 1, 1, 2, 3, 2, 3, 2];

    expect(countResponsible(sevenSame)).toBe(1);
    expect(maxSamePositionStreak(sevenSame)).toBe(7);
    expect(detectHidden(sevenSame, NORMAL)).toBeNull();
  });

  it('reaches the repeater threshold with a maximum streak of 8', () => {
    const eightSame = [1, 1, 1, 1, 1, 1, 1, 1, 2, 3, 2, 3];

    expect(countResponsible(eightSame)).toBe(0);
    expect(maxSamePositionStreak(eightSame)).toBe(8);
    expect(detectHidden(eightSame, NORMAL)).toBe('repeater');
  });
});

describe('detectHidden priority', () => {
  it('all-A gives only 7 responsible choices and a streak of 12', () => {
    const allA = Array(12).fill(0);

    expect(countResponsible(allA)).toBe(7);
    expect(maxSamePositionStreak(allA)).toBe(12);
    expect(detectHidden(allA, NORMAL)).toBe('repeater');
  });

  it('8 responsible beats repeater', () => {
    const answers = Array(12).fill(0);
    answers[10] = 1;

    expect(countResponsible(answers)).toBe(8);
    expect(detectHidden(answers, NORMAL)).toBe('rentPaid');
  });

  it('noSmokingDay beats everything', () => {
    const answers = Array(12).fill(0);
    answers[10] = 1;

    expect(detectHidden(answers, MAY31)).toBe('noSmokingDay');
  });

  it('returns null for a mixed path', () => {
    expect(detectHidden([1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 3, 1], NORMAL)).toBeNull();
  });
});
