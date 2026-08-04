import { detectHidden } from './hidden';
import { match } from './match';
import { accumulate, normalize } from './scoring';
import type { Outcome } from './types';

export const QUIZ_VERSION = '1.0.0';

export function scoreQuiz(
  answers: number[],
  submittedAt: Date,
  version: string = QUIZ_VERSION,
): Outcome {
  const raw = accumulate(answers);
  const normalized = normalize(raw);
  const regularMatch = match(normalized);
  const hidden = detectHidden(answers, submittedAt);

  return {
    resultId: hidden ?? regularMatch.first,
    hidden,
    first: regularMatch.first,
    second: regularMatch.second,
    firstDistance: regularMatch.firstDistance,
    gap: regularMatch.gap,
    clarity: regularMatch.clarity,
    raw,
    normalized,
    version,
  };
}
