import { codePoints } from './text';
import type { EngineState } from './types';

export const createState = (text: string): EngineState => ({
  expected: codePoints(text),
  entered: [],
  flawed: [],
  keystrokes: [],
  startedAt: null,
  finishedAt: null,
  errors: {},
});

export const cursorOf = (state: EngineState): number => state.entered.length;

export const isFinished = (state: EngineState): boolean => state.finishedAt !== null;

/** Status of one expected position, for rendering. */
export type CharStatus = 'pending' | 'current' | 'current-error' | 'correct' | 'corrected' | 'wrong';

export const charStatus = (state: EngineState, i: number): CharStatus => {
  const cursor = cursorOf(state);
  if (i === cursor && !isFinished(state)) return state.flawed.includes(cursor) ? 'current-error' : 'current';
  if (i >= cursor) return 'pending';
  if (state.entered[i] !== state.expected[i]) return 'wrong';
  return state.flawed.includes(i) ? 'corrected' : 'correct';
};
