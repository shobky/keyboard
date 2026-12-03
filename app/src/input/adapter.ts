import { normalizeInput, type KeyInput } from '../engine';
import type { Layout } from '../content/types';

/** The parts of a KeyboardEvent the adapter needs, so it stays pure and testable. */
export type KeyLike = {
  readonly key: string;
  readonly code: string;
  readonly shiftKey: boolean;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly altKey: boolean;
  readonly repeat: boolean;
};

export type LayoutMode = 'native' | 'emulated';

// Named keys (Shift, Dead, Process, Unidentified, ArrowLeft, F5, ...) are ASCII words. Printable
// keys are one character or a short ligature such as U+FEFB, so key.length alone is not enough.
const NAMED_KEY = /^[A-Z][A-Za-z0-9]+$/;

// AltGr on Windows reports Ctrl+Alt and still produces characters.
const isShortcut = (e: KeyLike): boolean => e.metaKey || (e.ctrlKey && !e.altKey);

const fromLayout = (e: KeyLike, layout: Layout): string | null => {
  if (e.code === 'Space') return ' ';
  const key = layout.keys.find((k) => k.code === e.code);
  const out = key ? (e.shiftKey ? key.shift : key.base) : '';
  return out.trim() === '' ? null : out;
};

const fromKey = (e: KeyLike, layout: Layout): string | null => {
  // Some OS layouts report a ligature key (لا) as Unidentified; the layout table still knows it.
  if (e.key === 'Unidentified') return fromLayout(e, layout);
  return NAMED_KEY.test(e.key) ? null : e.key;
};

/**
 * An auto-repeat of a key that types (a printable key or Space). The engine ignores it, but its browser
 * default must still be cancelled, or a held Space scrolls the page away from the lesson.
 */
export const isRepeatedTypingKey = (e: KeyLike): boolean =>
  e.repeat && !isShortcut(e) && (e.code === 'Space' || !NAMED_KEY.test(e.key));

/** Convert a keyboard event into an engine input, or null if it should be ignored. */
export const toInput = (e: KeyLike, mode: LayoutMode, layout: Layout, t: number): KeyInput | null => {
  if (isShortcut(e)) return null;
  if (e.key === 'Backspace') return { type: 'backspace', t };
  // A held key auto-repeats; only Backspace should keep acting while held.
  if (e.repeat) return null;
  const ch = mode === 'emulated' ? fromLayout(e, layout) : fromKey(e, layout);
  return ch ? { type: 'char', ch: normalizeInput(ch), t } : null;
};

const ARABIC = /\p{Script=Arabic}/u;
const LATIN_LETTER = /^[A-Za-z]$/;

/** True when the course expects Arabic but the OS keyboard is producing Latin letters. */
export const looksLikeWrongLayout = (input: KeyInput, expected: string | undefined): boolean =>
  input.type === 'char' && expected !== undefined && ARABIC.test(expected) && LATIN_LETTER.test(input.ch);
