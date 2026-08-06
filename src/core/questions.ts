import type { QuestionConfig } from './types';

export const QUESTIONS: QuestionConfig[] = [
  { id: 'q1', options: [
    { scores: { D: -2, O: 2 }, responsible: true },
    { scores: { D: 2, F: 2, O: -1 } },
    { scores: { D: 1, E: -2, B: -1 } },
    { scores: { C: 1, B: 1, O: 1 } },
  ]},
  { id: 'q2', options: [
    { scores: { D: 1, O: 1 } },
    { scores: { D: 2, B: -1 } },
    { scores: { C: -1, E: 1, O: 1 } },
    { scores: { D: -1, F: 1, O: 2 }, responsible: true },
  ]},
  { id: 'q3', options: [
    { scores: { E: 2, B: 1 } },
    { scores: { E: 1, F: 1 } },
    { scores: { E: -2, D: 1 } },
    { scores: { C: 2, E: -1 } },
  ]},
  { id: 'q4', options: [
    { scores: { D: -2, O: 2 }, responsible: true },
    { scores: { D: 1, F: 1 } },
    { scores: { C: -1, E: 1 } },
    { scores: { B: 1, O: 1 } },
  ]},
  { id: 'q5', options: [
    { scores: { C: 1, D: -1, O: 2 }, responsible: true },
    { scores: { B: 2, O: 1 } },
    { scores: { E: -2, O: 1 } },
    { scores: { C: 2, E: 1 } },
  ]},
  { id: 'q6', options: [
    { scores: { F: 2, B: 1 } },
    { scores: { E: 2, B: 2 } },
    { scores: { D: -1, E: -1, O: 2 }, responsible: true },
    { scores: { E: 2, F: 1, O: -1 } },
  ]},
  { id: 'q7', options: [
    { scores: { F: -1, O: 2 }, responsible: true },
    { scores: { C: 2, B: 1 } },
    { scores: { D: 1, F: 2 } },
    { scores: { E: -1, B: 2 } },
  ]},
  { id: 'q8', options: [
    { scores: { D: -1, O: 2 }, responsible: true },
    { scores: { C: -1, E: 1 } },
    { scores: { D: 2, F: -1 } },
    { scores: { D: 1, E: 2, O: 1 } },
  ]},
  { id: 'q9', options: [
    { scores: { D: -1, O: 2 }, responsible: true },
    { scores: { D: 2, O: 1 } },
    { scores: { C: -1, E: 1, O: 1 } },
    { scores: { E: 2, F: 1, B: 1 } },
  ]},
  { id: 'q10', options: [
    { scores: { C: 2, B: 1, O: 2 }, responsible: true },
    { scores: { B: 2, O: 1 } },
    { scores: { C: 1, E: -2 } },
    { scores: { D: 1, E: 2 } },
  ]},
  { id: 'q11', options: [
    { scores: { D: 2, F: -1 } },
    { scores: { D: -1, C: 1, O: 2 }, responsible: true },
    { scores: { F: 2, O: -1 } },
    { scores: { C: 1, E: 2 } },
  ]},
  { id: 'q12', options: [
    { scores: { F: 1 } },
    { scores: { C: 1, E: 2 } },
    { scores: { F: -1, O: 2 }, responsible: true },
    { scores: { D: 2 } },
  ]},
];
