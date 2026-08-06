import { match } from '../core/match';
import { RESULT_PROFILES } from '../core/results';
import { accumulate, normalize } from '../core/scoring';
import { RESULT_IDS, type HiddenId, type Outcome, type Scores } from '../core/types';

export const DEBUG_HIDDEN_IDS = [
  'noSmokingDay', 'rentPaid', 'repeater',
] as const satisfies readonly HiddenId[];

export const DEBUG_ENDING_IDS = [
  ...RESULT_IDS, ...DEBUG_HIDDEN_IDS,
] as const;

export type DebugEndingId = (typeof DEBUG_ENDING_IDS)[number];

export interface ResultPreviewResolution {
  debugEnabled: boolean;
  selectedEnding: DebugEndingId | null;
  isPreview: boolean;
  outcome: Outcome | null;
}

const ZERO_SCORES: Scores = { D: 0, F: 0, E: 0, C: 0, B: 0, O: 0 };

const HIDDEN_PREVIEW_ANSWERS: Record<HiddenId, readonly number[]> = {
  noSmokingDay: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
  rentPaid: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
  repeater: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};

export function parseDebugEnding(value: string | null): DebugEndingId | null {
  return DEBUG_ENDING_IDS.find((id) => id === value) ?? null;
}

export function buildDebugOutcome(ending: DebugEndingId): Outcome {
  const regularIndex = RESULT_IDS.findIndex((id) => id === ending);
  const regular = regularIndex >= 0;
  const raw = regular
    ? { ...ZERO_SCORES }
    : accumulate([...HIDDEN_PREVIEW_ANSWERS[ending as HiddenId]]);
  const normalized = regular
    ? { ...RESULT_PROFILES[ending as (typeof RESULT_IDS)[number]] }
    : normalize(raw);
  const regularMatch = match(normalized);

  return {
    resultId: ending,
    hidden: regular ? null : ending as HiddenId,
    ...regularMatch,
    raw,
    normalized,
    version: 'debug-v1',
  };
}

export function resolveResultPreview(
  params: URLSearchParams,
  actualOutcome: Outcome | null,
): ResultPreviewResolution {
  const debugEnabled = params.get('debug') === '1';
  if (!debugEnabled) {
    return { debugEnabled, selectedEnding: null, isPreview: false, outcome: actualOutcome };
  }

  const selectedEnding = parseDebugEnding(params.get('ending'));
  if (selectedEnding !== null) {
    return {
      debugEnabled,
      selectedEnding,
      isPreview: true,
      outcome: buildDebugOutcome(selectedEnding),
    };
  }

  if (actualOutcome !== null) {
    return { debugEnabled, selectedEnding: null, isPreview: false, outcome: actualOutcome };
  }

  return {
    debugEnabled,
    selectedEnding: 'yani',
    isPreview: true,
    outcome: buildDebugOutcome('yani'),
  };
}
