import type { ResultId, Scores } from './types';

export const RESULT_PROFILES: Record<ResultId, Scores> = {
  yani:     { D: 2,  F: 2,  E: 0,  C: -2, B: 0, O: -2 },
  yaku:     { D: 0,  F: 2,  E: -2, C: -2, B: -1, O: -2 },
  hame:     { D: -1, F: 1,  E: 2,  C: -1, B: 2, O: -1 },
  kansai:   { D: 2,  F: 0,  E: 2,  C: 0,  B: 2, O: 0 },
  aru:      { D: 2,  F: 2,  E: 1,  C: -2, B: -1, O: -2 },
  imoko:    { D: -2, F: 1,  E: 1,  C: 1,  B: 2, O: 1 },
  tatsuro:  { D: 2,  F: 1,  E: 0,  C: 0,  B: 2, O: -1 },
  landlord: { D: -2, F: -1, E: -1, C: 2,  B: 2, O: 2 },
};
