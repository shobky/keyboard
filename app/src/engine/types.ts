/** One accepted input event: a printable string (possibly several code points, e.g. the لا key) or a backspace. */
export type KeyInput =
  /** `ruleBroken`: the right character, typed in a way a lesson rule forbids (e.g. the wrong-side Shift). */
  { type: 'char'; ch: string; t: number; ruleBroken?: boolean } | { type: 'backspace'; t: number };

export type Keystroke = { readonly ch: string; readonly t: number; readonly ok: boolean };

export type EngineOptions = { readonly blockOnError: boolean; readonly backspace: boolean };

export type EngineState = {
  /** Lesson text split into code points. */
  readonly expected: readonly string[];
  /** What was typed at each position before the cursor (one code point per slot, or a whole wrong input). */
  readonly entered: readonly string[];
  /** Positions that saw at least one error, even if later corrected. */
  readonly flawed: readonly number[];
  readonly keystrokes: readonly Keystroke[];
  readonly startedAt: number | null;
  readonly finishedAt: number | null;
  /** Error count per expected character. */
  readonly errors: Readonly<Record<string, number>>;
};

export type Stats = {
  readonly wpm: number;
  readonly accuracy: number;
  readonly elapsedMs: number;
  readonly correctChars: number;
  readonly keystrokes: number;
};
