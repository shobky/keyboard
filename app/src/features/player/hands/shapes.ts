import type { Point } from './geometry';
import type { Digit } from './pose';

/** The right hand is the left hand mirrored about the line midway between F and J. */
const MIRROR_X = 13.5;
const mirror = (p: Point): Point => ({ x: MIRROR_X - p.x, y: p.y });

type LeftDigit = 'pinky' | 'ring' | 'middle' | 'index' | 'thumb';

/** Where each finger leaves the palm (left hand, key units). */
const LEFT_BASE: Readonly<Record<LeftDigit, Point>> = {
  pinky: { x: 2.75, y: 5.05 },
  ring: { x: 3.5, y: 4.85 },
  middle: { x: 4.3, y: 4.8 },
  index: { x: 5.05, y: 4.9 },
  thumb: { x: 5.45, y: 6.25 },
};

const WIDTH: Readonly<Record<LeftDigit, number>> = { pinky: 0.56, ring: 0.64, middle: 0.68, index: 0.66, thumb: 0.74 };

const split = (d: Digit): { right: boolean; name: LeftDigit } => ({
  right: d.startsWith('R'),
  name: d.slice(2) as LeftDigit,
});

export const baseOf = (d: Digit): Point => {
  const { right, name } = split(d);
  return right ? mirror(LEFT_BASE[name]) : LEFT_BASE[name];
};

export const widthOf = (d: Digit): number => WIDTH[split(d).name];

const n = (v: number): string => (Math.round(v * 1000) / 1000).toString();
const pt = (p: Point): string => `${n(p.x)} ${n(p.y)}`;

/**
 * A finger as an open capsule from its base to its tip: two sides and a rounded end. The base is left
 * open because the palm covers it.
 */
export const fingerPath = (base: Point, tip: Point, width: number): string => {
  const dx = tip.x - base.x;
  const dy = tip.y - base.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = width / 2;
  const nx = (-dy / len) * r;
  const ny = (dx / len) * r;
  const a = { x: base.x + nx, y: base.y + ny };
  const b = { x: tip.x + nx, y: tip.y + ny };
  const c = { x: tip.x - nx, y: tip.y - ny };
  const d = { x: base.x - nx, y: base.y - ny };
  return `M ${pt(a)} L ${pt(b)} A ${n(r)} ${n(r)} 0 0 0 ${pt(c)} L ${pt(d)}`;
};

// Left palm outline: pinky edge, down to the wrist below the board, up the thumb side, across the knuckles.
const LEFT_PALM: readonly (readonly [string, ...Point[]])[] = [
  ['M', { x: 2.45, y: 5.1 }],
  ['C', { x: 2.35, y: 6.1 }, { x: 2.6, y: 6.9 }, { x: 2.9, y: 7.7 }],
  ['L', { x: 5.5, y: 7.7 }],
  ['C', { x: 5.75, y: 7.1 }, { x: 5.95, y: 6.6 }, { x: 5.8, y: 6.1 }],
  ['L', { x: 5.4, y: 4.95 }],
  ['Q', { x: 3.9, y: 4.35 }, { x: 2.45, y: 5.1 }],
];

export const palmPath = (right: boolean): string =>
  `${LEFT_PALM.map(([cmd, ...pts]) => `${cmd} ${pts.map((p) => pt(right ? mirror(p) : p)).join(' ')}`).join(' ')} Z`;
