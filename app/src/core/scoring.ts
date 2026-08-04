import { QUESTIONS } from './questions';
import { DIMS, type DimId, type Scores } from './types';

export function zeroScores(): Scores {
  return { D: 0, F: 0, E: 0, C: 0, B: 0, O: 0 };
}

export function accumulate(answers: number[]): Scores {
  if (answers.length !== QUESTIONS.length) throw new Error('need 12 answers');

  const scores = zeroScores();
  for (let questionIndex = 0; questionIndex < QUESTIONS.length; questionIndex += 1) {
    const optionIndex = answers[questionIndex];
    const option = QUESTIONS[questionIndex].options[optionIndex];
    if (!option) throw new Error(`invalid option ${optionIndex} for q${questionIndex + 1}`);

    for (const [dim, value] of Object.entries(option.scores)) {
      scores[dim as DimId] += value!;
    }
  }

  return scores;
}

export function dimRange(dim: DimId): { min: number; max: number } {
  let min = 0;
  let max = 0;

  for (const question of QUESTIONS) {
    const values = question.options.map((option) => option.scores[dim] ?? 0);
    min += Math.min(...values);
    max += Math.max(...values);
  }

  return { min, max };
}

export function normalize(raw: Scores): Scores {
  const normalized = zeroScores();

  for (const dim of DIMS) {
    const { min, max } = dimRange(dim);
    if (max === min) {
      normalized[dim] = 0;
      continue;
    }

    const value = Math.round(-2 + (4 * (raw[dim] - min)) / (max - min));
    normalized[dim] = Math.max(-2, Math.min(2, value));
  }

  return normalized;
}
