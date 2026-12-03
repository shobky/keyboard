import { accuracyFrom, wpmFrom } from './stars';
import type { EngineState, Stats } from './types';

/** Live or final statistics. `now` is used only while the lesson is still running. */
export const stats = (state: EngineState, now: number): Stats => {
  const correctChars = state.entered.filter((ch, i) => ch === state.expected[i]).length;
  const okStrokes = state.keystrokes.filter((k) => k.ok).length;
  const end = state.finishedAt ?? now;
  const elapsedMs = state.startedAt === null ? 0 : Math.max(end - state.startedAt, 0);
  return {
    wpm: wpmFrom(correctChars, elapsedMs),
    accuracy: accuracyFrom(okStrokes, state.keystrokes.length),
    elapsedMs,
    correctChars,
    keystrokes: state.keystrokes.length,
  };
};
