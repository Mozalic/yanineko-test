import { beforeAll, describe, expect, it } from 'vitest';
import {
  exhaustiveBalance,
  formatBalanceReport,
  mulberry32,
  simulate,
  type BalanceReport,
} from './balance';
import { RESULT_IDS } from './types';

const runtimeEnvironment = (
  globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> };
  }
).process?.env;

const SAMPLE_SIZE = runtimeEnvironment?.CI ? 500_000 : 20_000;
const RELEASE_ENABLED = runtimeEnvironment?.BALANCE_RELEASE === '1';
const DISTRIBUTION_EPSILON = 10 ** -12;

function assertDistributionGate(distribution: Record<string, number>): void {
  const total = Object.values(distribution).reduce((sum, proportion) => sum + proportion, 0);

  expect(total).toBeCloseTo(1, 12);
  for (const proportion of Object.values(distribution)) {
    expect(Number.isFinite(proportion)).toBe(true);
    expect(proportion).toBeGreaterThanOrEqual(0);
    expect(proportion).toBeLessThanOrEqual(1);
  }

  for (const resultId of RESULT_IDS) {
    const proportion = distribution[resultId] ?? 0;
    expect(proportion, `${resultId} must be reachable`).toBeGreaterThan(0);
    expect(proportion, `${resultId} must not exceed 25%`).toBeLessThanOrEqual(0.25);
    expect(proportion, `${resultId} must reach at least 2%`).toBeGreaterThanOrEqual(0.02);
  }
}

describe('mulberry32', () => {
  it('matches the known first three outputs for seed 42', () => {
    const random = mulberry32(42);

    expect([random(), random(), random()]).toEqual([
      0.6011037519201636,
      0.44829055899754167,
      0.8524657934904099,
    ]);
  });

  it('repeats the same sequence for equal seeds', () => {
    const first = mulberry32(42);
    const second = mulberry32(42);

    expect([first(), first(), first()]).toEqual([second(), second(), second()]);
  });

  it('diverges for different seeds', () => {
    const first = mulberry32(42);
    const second = mulberry32(43);

    expect([first(), first(), first()]).not.toEqual([second(), second(), second()]);
  });
});

describe(`simulate ${SAMPLE_SIZE.toLocaleString('en-US')} paths`, () => {
  let distribution: Record<string, number>;

  beforeAll(() => {
    distribution = simulate(SAMPLE_SIZE, 42);
  }, 120_000);

  it('is deterministic for the same sample count and seed', () => {
    expect(simulate(128, 42)).toEqual(simulate(128, 42));
  });

  it('rejects invalid simulation counts', () => {
    for (const invalidCount of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => simulate(invalidCount, 42)).toThrow(/positive integer/i);
    }
  });

  it('returns finite proportions in range with an exact total', () => {
    const total = Object.values(distribution).reduce(
      (sum, proportion) => sum + proportion,
      0,
    );

    expect(Math.abs(total - 1)).toBeLessThanOrEqual(DISTRIBUTION_EPSILON);
    for (const proportion of Object.values(distribution)) {
      expect(Number.isFinite(proportion)).toBe(true);
      expect(proportion).toBeGreaterThanOrEqual(0);
      expect(proportion).toBeLessThanOrEqual(1);
    }
  });

  it('does not produce the date-only noSmokingDay outcome', () => {
    expect(distribution.noSmokingDay).toBeUndefined();
  });

  it('keeps every regular result reachable and within the binding 2% to 25% gate', () => {
    assertDistributionGate(distribution);
  });
});

describe('exhaustive balance report', () => {
  it('streams a small base-4 enumeration through scoreQuiz and reports every path', () => {
    const report = exhaustiveBalance(2);

    expect(report.total).toBe(16);
    expect(report.counts).toEqual({
      yani: 10,
      yaku: 3,
      hame: 0,
      kansai: 3,
      aru: 0,
      imoko: 0,
      tatsuro: 0,
      landlord: 0,
      rentPaid: 0,
      repeater: 0,
      noSmokingDay: 0,
    });
    expect(Object.values(report.counts).reduce((sum, count) => sum + count, 0)).toBe(16);
    expect(Object.values(report.proportions).reduce((sum, value) => sum + value, 0)).toBe(1);
    expect(formatBalanceReport(report).split('\n')).toEqual([
      'Yanineko deterministic balance report',
      'Total paths: 16',
      'Outcome           Count     Proportion',
      'yani                   10    62.500000%',
      'yaku                    3    18.750000%',
      'hame                    0     0.000000%',
      'kansai                  3    18.750000%',
      'aru                     0     0.000000%',
      'imoko                   0     0.000000%',
      'tatsuro                 0     0.000000%',
      'landlord                0     0.000000%',
      'rentPaid                0     0.000000%',
      'repeater                0     0.000000%',
      'noSmokingDay            0     0.000000%',
    ]);
  });

  it('rejects invalid active-question counts', () => {
    for (const invalidCount of [-1, 1.5, 13, Number.NaN]) {
      expect(() => exhaustiveBalance(invalidCount)).toThrow(/integer from 0 to 12/i);
    }
  });
});

const releaseIt = RELEASE_ENABLED ? it : it.skip;

describe('explicit exhaustive release gate', () => {
  releaseIt(
    'checks and prints all 4^12 paths',
    () => {
      const report: BalanceReport = exhaustiveBalance();

      console.log(formatBalanceReport(report));
      expect(report.total).toBe(4 ** 12);
      expect(Object.values(report.counts).reduce((sum, count) => sum + count, 0)).toBe(
        4 ** 12,
      );
      assertDistributionGate(report.proportions);
    },
    30 * 60_000,
  );
});
