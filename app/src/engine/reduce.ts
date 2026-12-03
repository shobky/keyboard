import { cursorOf, isFinished } from './state';
import { codePoints } from './text';
import type { EngineOptions, EngineState, KeyInput } from './types';

const addError = (errors: EngineState['errors'], ch: string): EngineState['errors'] => ({
  ...errors,
  [ch]: (errors[ch] ?? 0) + 1,
});

const finishIfDone = (state: EngineState, t: number): EngineState =>
  state.entered.length >= state.expected.length ? { ...state, finishedAt: t } : state;

const backspace = (state: EngineState, opts: EngineOptions): EngineState =>
  opts.backspace && cursorOf(state) > 0 ? { ...state, entered: state.entered.slice(0, -1) } : state;

const typeChars = (
  state: EngineState,
  ch: string,
  t: number,
  ruleBroken: boolean,
  opts: EngineOptions,
): EngineState => {
  const cursor = cursorOf(state);
  const input = codePoints(ch);
  const target = state.expected.slice(cursor, cursor + input.length);
  const ok = !ruleBroken && input.length > 0 && target.join('') === ch;
  const started = { ...state, startedAt: state.startedAt ?? t };
  const keystrokes = [...state.keystrokes, { ch, t, ok }];

  if (ok) return finishIfDone({ ...started, keystrokes, entered: [...state.entered, ...input] }, t);

  const expectedCh = state.expected[cursor] ?? '';
  const errored = {
    ...started,
    keystrokes,
    errors: addError(state.errors, expectedCh),
    flawed: state.flawed.includes(cursor) ? state.flawed : [...state.flawed, cursor],
  };
  if (opts.blockOnError) return errored;
  // A wrong input fills exactly one slot, even if it was a multi-character ligature.
  return finishIfDone({ ...errored, entered: [...state.entered, ch] }, t);
};

/** Pure typing reducer: returns the next state for one input event. */
export const reduce = (state: EngineState, input: KeyInput, opts: EngineOptions): EngineState => {
  if (isFinished(state)) return state;
  return input.type === 'backspace'
    ? backspace(state, opts)
    : typeChars(state, input.ch, input.t, input.ruleBroken ?? false, opts);
};
