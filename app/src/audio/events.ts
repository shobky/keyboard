import type { EngineState } from '../engine';

export type KeySound = 'click' | 'error' | null;

/** Which sound a state transition should make: one per new keystroke; backspace and ignored keys are silent. */
export const keySoundFor = (prev: EngineState, next: EngineState): KeySound => {
  if (next.keystrokes.length <= prev.keystrokes.length) return null;
  return next.keystrokes[next.keystrokes.length - 1]?.ok ? 'click' : 'error';
};
