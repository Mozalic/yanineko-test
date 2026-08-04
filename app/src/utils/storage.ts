import type { Outcome } from '../core/types';

export interface Draft {
  schemaVersion: 1;
  answers: (number | null)[];
  index: number;
  updatedAt: string;
}

export interface StoredResult {
  schemaVersion: 1;
  answers: number[];
  outcome: Outcome;
  submittedAt: string;
}

const DRAFT_KEY = 'yanineko.draft.v1';
const RESULT_KEY = 'yanineko.result.v1';

function hasCurrentSchema(value: unknown): value is { schemaVersion: 1 } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'schemaVersion' in value &&
    value.schemaVersion === 1
  );
}

function loadJson<T extends { schemaVersion: 1 }>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;

    const value: unknown = JSON.parse(raw);
    return hasCurrentSchema(value) ? (value as T) : null;
  } catch {
    return null;
  }
}

export function saveDraft(draft: Draft): void {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

export function loadDraft(): Draft | null {
  return loadJson<Draft>(DRAFT_KEY);
}

export function clearDraft(): void {
  localStorage.removeItem(DRAFT_KEY);
}

export function saveResult(result: StoredResult): void {
  localStorage.setItem(RESULT_KEY, JSON.stringify(result));
}

export function loadResult(): StoredResult | null {
  return loadJson<StoredResult>(RESULT_KEY);
}

export function clearResult(): void {
  localStorage.removeItem(RESULT_KEY);
}
