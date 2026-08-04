import { RESULT_PROFILES } from './results';
import { DIMS, RESULT_IDS, type Clarity, type ResultId, type Scores } from './types';

type Profiles = Partial<Record<ResultId, Scores>>;

const EPS = 1e-9;

export function manhattan(a: Scores, b: Scores): number {
  return DIMS.reduce((sum, dimension) => sum + Math.abs(a[dimension] - b[dimension]), 0);
}

function orderedProfiles(profiles: Profiles): Array<{ id: ResultId; scores: Scores; order: number }> {
  const ids = profiles === RESULT_PROFILES
    ? RESULT_IDS
    : (Object.keys(profiles) as ResultId[]);

  return ids.flatMap((id, order) => {
    const scores = profiles[id];
    return scores === undefined ? [] : [{ id, scores, order }];
  });
}

export function avgDistanceToOthers(
  id: ResultId,
  profiles: Profiles = RESULT_PROFILES,
): number {
  const entries = orderedProfiles(profiles);
  const source = entries.find((entry) => entry.id === id)?.scores;
  const others = entries.filter((entry) => entry.id !== id);

  if (source === undefined || others.length === 0) return 0;

  return others.reduce((sum, entry) => sum + manhattan(source, entry.scores), 0) / others.length;
}

export function match(
  normalized: Scores,
  profiles: Profiles = RESULT_PROFILES,
): { first: ResultId; second: ResultId; firstDistance: number; gap: number; clarity: Clarity } {
  const distances = orderedProfiles(profiles).map((entry) => ({
    id: entry.id,
    distance: manhattan(normalized, entry.scores),
    order: entry.order,
  }));
  const firstDistance = Math.min(...distances.map((entry) => entry.distance));
  const tied = distances.filter((entry) => Math.abs(entry.distance - firstDistance) < EPS);

  tied.sort((a, b) => {
    const uniquenessDifference = avgDistanceToOthers(b.id, profiles) - avgDistanceToOthers(a.id, profiles);
    if (Math.abs(uniquenessDifference) > EPS) return uniquenessDifference;
    return a.order - b.order;
  });

  const first = tied[0];
  const second = distances
    .filter((entry) => entry.id !== first.id)
    .sort((a, b) => a.distance - b.distance || a.order - b.order)[0];
  const gap = second.distance - firstDistance;
  const clarity: Clarity =
    firstDistance < 6 && gap >= 1.5 ? 'high' : gap > 1 ? 'medium' : 'low';

  return { first: first.id, second: second.id, firstDistance, gap, clarity };
}
