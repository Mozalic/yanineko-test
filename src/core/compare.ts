import { manhattan } from './match';
import { RESULT_PROFILES } from './results';
import type { ResultId } from './types';

const MAX_DISTANCE = 24;

export function compatibility(a: ResultId, b: ResultId): number {
  const distance = manhattan(RESULT_PROFILES[a], RESULT_PROFILES[b]);
  const percentage = Math.round(100 - (distance / MAX_DISTANCE) * 100);

  return Math.max(0, Math.min(100, percentage));
}

export function compatBucket(percentage: number): 'low' | 'mid' | 'high' {
  if (percentage < 30) return 'low';
  if (percentage < 70) return 'mid';
  return 'high';
}
