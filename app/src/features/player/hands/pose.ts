import type { Finger } from '../../../content/types';
import { centerOf, KEY_RECTS, type Point } from './geometry';

/** A drawn digit: the layout's eight fingers plus a thumb on each hand. */
export type Digit = Exclude<Finger, 'thumb'> | 'L-thumb' | 'R-thumb';

export const DIGITS: readonly Digit[] = [
  'L-pinky',
  'L-ring',
  'L-middle',
  'L-index',
  'L-thumb',
  'R-thumb',
  'R-index',
  'R-middle',
  'R-ring',
  'R-pinky',
];

/** Home-row resting keys. Thumbs rest on Space at a fixed spot each. */
const HOME: Readonly<Record<Exclude<Digit, 'L-thumb' | 'R-thumb'>, string>> = {
  'L-pinky': 'KeyA',
  'L-ring': 'KeyS',
  'L-middle': 'KeyD',
  'L-index': 'KeyF',
  'R-index': 'KeyJ',
  'R-middle': 'KeyK',
  'R-ring': 'KeyL',
  'R-pinky': 'Semicolon',
};

/** Fingertips sit on the lower part of a key, so its label stays readable above the tip. */
const TIP_DROP = 0.28;

const tipOn = (code: string): Point => {
  const rect = KEY_RECTS[code];
  if (!rect) throw new Error(`No key geometry for ${code}`);
  const c = centerOf(rect);
  return { x: c.x, y: c.y + TIP_DROP };
};

const THUMB_REST: Readonly<Record<'L-thumb' | 'R-thumb', Point>> = {
  'L-thumb': { x: 6, y: 4.5 + TIP_DROP },
  'R-thumb': { x: 7.5, y: 4.5 + TIP_DROP },
};

const restTip = (d: Digit): Point => (d === 'L-thumb' || d === 'R-thumb' ? THUMB_REST[d] : tipOn(HOME[d]));

type KeyRef = { readonly code: string; readonly finger: Finger };
export type PoseTarget = KeyRef & { readonly shift: 'ShiftLeft' | 'ShiftRight' | null };
export type Pose = { readonly tips: Readonly<Record<Digit, Point>>; readonly active: readonly Digit[] };

// Space is pressed with the right thumb, as most typing courses teach.
const digitOf = (finger: Finger): Digit => (finger === 'thumb' ? 'R-thumb' : finger);

/**
 * Where every fingertip is for the next keystroke: the active finger reaches the target key, the
 * opposite pinky holds Shift when needed, a lesson's `hold` finger stays on its key, the rest sit home.
 */
export const poseFor = (target: PoseTarget | null, hold: KeyRef | null = null): Pose => {
  const moves = new Map<Digit, Point>();
  if (hold) moves.set(digitOf(hold.finger), tipOn(hold.code));
  if (target) {
    moves.set(digitOf(target.finger), target.finger === 'thumb' ? THUMB_REST['R-thumb'] : tipOn(target.code));
    if (target.shift) moves.set(target.shift === 'ShiftLeft' ? 'L-pinky' : 'R-pinky', tipOn(target.shift));
  }
  const active: Digit[] = target
    ? [
        digitOf(target.finger),
        ...(target.shift ? ([target.shift === 'ShiftLeft' ? 'L-pinky' : 'R-pinky'] as const) : []),
      ]
    : [];
  const tips = Object.fromEntries(DIGITS.map((d) => [d, moves.get(d) ?? restTip(d)])) as Record<Digit, Point>;
  return { tips, active };
};
