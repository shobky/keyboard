import type { Finger, Layout, LayoutKey } from '../../content/types';

export type ShiftSide = 'ShiftLeft' | 'ShiftRight';
export type KeyTarget = { readonly key: LayoutKey; readonly shift: ShiftSide | null };

/** Opposite hand's Shift: left-hand keys use ShiftRight, right-hand keys use ShiftLeft. */
export const shiftFor = (finger: Finger): ShiftSide => (finger.startsWith('L') ? 'ShiftRight' : 'ShiftLeft');

/** The physical key (and Shift, if any) that produces `ch` on this layout. */
export const keyFor = (layout: Layout, ch: string | undefined): KeyTarget | null => {
  if (ch === undefined) return null;
  const base = layout.keys.find((k) => k.base === ch);
  if (base) return { key: base, shift: null };
  const shifted = layout.keys.find((k) => k.shift === ch);
  return shifted ? { key: shifted, shift: shiftFor(shifted.finger) } : null;
};

type Unlocked = { readonly allowedKeys: readonly string[]; readonly allowedShift: readonly string[] };
type Candidate = KeyTarget & { readonly length: number };

const startsWith = (upcoming: readonly string[], chars: readonly string[]): boolean =>
  chars.every((c, i) => upcoming[i] === c);

const ligatureCandidates = (layout: Layout, upcoming: readonly string[], unlocked: Unlocked): Candidate[] =>
  layout.keys.flatMap((k) => {
    const base = Array.from(k.base);
    const shift = Array.from(k.shift);
    return [
      ...(base.length > 1 && unlocked.allowedKeys.includes(k.code) && startsWith(upcoming, base)
        ? [{ key: k, shift: null, length: base.length }]
        : []),
      ...(shift.length > 1 && unlocked.allowedShift.includes(k.code) && startsWith(upcoming, shift)
        ? [{ key: k, shift: shiftFor(k.finger), length: shift.length }]
        : []),
    ];
  });

/**
 * The key for the next character(s) of the text. Prefers an unlocked ligature key (e.g. KeyB for لا)
 * whose output matches the upcoming characters; otherwise falls back to the single next character.
 */
export const keyForText = (layout: Layout, upcoming: readonly string[], unlocked: Unlocked): KeyTarget | null => {
  if (upcoming.length === 0) return null;
  const best = ligatureCandidates(layout, upcoming, unlocked).reduce<Candidate | null>(
    (acc, c) => (acc === null || c.length > acc.length ? c : acc),
    null,
  );
  return best ? { key: best.key, shift: best.shift } : keyFor(layout, upcoming[0]);
};

/** The key named by a lesson's `newKeys` entry, e.g. `KeyF` or `Shift+KeyH`. */
export const keyForCode = (layout: Layout, id: string): KeyTarget | null => {
  const shifted = id.startsWith('Shift+');
  const key = layout.keys.find((k) => k.code === id.replace('Shift+', ''));
  if (!key) return null;
  return { key, shift: shifted ? shiftFor(key.finger) : null };
};

const FINGER_NAMES: Record<Finger, string> = {
  'L-pinky': 'left pinky',
  'L-ring': 'left ring finger',
  'L-middle': 'left middle finger',
  'L-index': 'left index finger',
  'R-index': 'right index finger',
  'R-middle': 'right middle finger',
  'R-ring': 'right ring finger',
  'R-pinky': 'right pinky',
  thumb: 'thumb',
};

export const fingerName = (finger: Finger): string => FINGER_NAMES[finger];
