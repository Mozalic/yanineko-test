import { QUESTIONS } from './questions';
import type { HiddenId } from './types';

const SHANGHAI_DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Shanghai',
  month: 'numeric',
  day: 'numeric',
});

export function isNoSmokingDay(date: Date): boolean {
  const parts = SHANGHAI_DATE_FORMAT.formatToParts(date);
  const month = parts.find((part) => part.type === 'month')?.value;
  const day = parts.find((part) => part.type === 'day')?.value;

  return month === '5' && day === '31';
}

export function countResponsible(answers: number[]): number {
  return answers.reduce((count, answerPosition, questionIndex) => {
    const option = QUESTIONS[questionIndex]?.options[answerPosition];
    return count + (option?.responsible === true ? 1 : 0);
  }, 0);
}

export function maxSamePositionStreak(answers: number[]): number {
  if (answers.length === 0) {
    return 0;
  }

  let longest = 1;
  let current = 1;

  for (let index = 1; index < answers.length; index += 1) {
    current = answers[index] === answers[index - 1] ? current + 1 : 1;
    longest = Math.max(longest, current);
  }

  return longest;
}

export function detectHidden(answers: number[], submittedAt: Date): HiddenId | null {
  if (isNoSmokingDay(submittedAt)) {
    return 'noSmokingDay';
  }

  if (countResponsible(answers) >= 8) {
    return 'rentPaid';
  }

  if (maxSamePositionStreak(answers) >= 8) {
    return 'repeater';
  }

  return null;
}
