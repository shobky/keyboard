import type { EngineState } from '../../engine';

export type MissFeedback = {
  /** Miss count; a change remounts the expected key so its shake replays. */
  readonly tick: number;
  /** Shake only right after a miss, not on every later key of the attempt. */
  readonly shaking: boolean;
};

export const missFeedback = (state: EngineState): MissFeedback => ({
  tick: state.keystrokes.filter((k) => !k.ok).length,
  shaking: state.keystrokes[state.keystrokes.length - 1]?.ok === false,
});
