export const DIMS = ['D', 'F', 'E', 'C', 'B', 'O'] as const;
export type DimId = (typeof DIMS)[number];
export type Scores = Record<DimId, number>;

export interface OptionConfig {
  /** A partial score delta for this option. */
  scores: Partial<Scores>;
  /** Marked as a responsible choice for the rentPaid hidden ending. */
  responsible?: boolean;
}

export interface QuestionConfig {
  id: string;
  options: [OptionConfig, OptionConfig, OptionConfig, OptionConfig];
}

export const RESULT_IDS = [
  'yani', 'yaku', 'hame', 'kansai', 'aru', 'imoko', 'tatsuro', 'landlord',
] as const;
export type ResultId = (typeof RESULT_IDS)[number];
export type HiddenId = 'noSmokingDay' | 'rentPaid' | 'repeater';
export type Clarity = 'high' | 'medium' | 'low';

export interface Outcome {
  resultId: ResultId | HiddenId;
  hidden: HiddenId | null;
  first: ResultId;
  second: ResultId;
  firstDistance: number;
  gap: number;
  clarity: Clarity;
  raw: Scores;
  normalized: Scores;
  version: string;
}
