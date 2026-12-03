import type { KeyLike } from './adapter';

type Mods = Pick<KeyLike, 'ctrlKey' | 'metaKey' | 'altKey'>;

const hasModifier = (e: Mods): boolean => e.ctrlKey || e.metaKey || e.altKey;

export type LessonKeyAction = 'restart' | 'swallow' | null;

/** Keys that must not leak out of a running lesson. Before the first keystroke Tab still moves focus (keyboard users). */
export const lessonKeyAction = (e: Pick<KeyLike, 'key'> & Mods, started: boolean): LessonKeyAction => {
  if (!started || hasModifier(e)) return null;
  if (e.key === 'Tab') return 'restart';
  return e.key === 'Enter' ? 'swallow' : null;
};

export type ResultKeyAction = 'next' | 'retry' | 'map' | null;

/** Results-screen shortcuts. R is matched by physical key, because an Arabic OS layout types ق there. */
export const resultKeyAction = (e: Pick<KeyLike, 'key' | 'code'> & Mods): ResultKeyAction => {
  if (hasModifier(e)) return null;
  if (e.key === 'Enter') return 'next';
  if (e.key === 'Tab' || e.code === 'KeyR') return 'retry';
  return e.key === 'Escape' ? 'map' : null;
};
