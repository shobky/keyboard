import type { KeyInput } from '../engine';
import type { KeyTarget, ShiftSide } from '../features/player/keyGuide';

export type HeldShift = { readonly left: boolean; readonly right: boolean };
export const NO_SHIFT: HeldShift = { left: false, right: false };

/** Track which physical Shift keys are down. */
export const nextHeldShift = (held: HeldShift, code: string, down: boolean): HeldShift => {
  if (code === 'ShiftLeft') return { ...held, left: down };
  if (code === 'ShiftRight') return { ...held, right: down };
  return held;
};

/** True when the next key needs a Shift side, only the other side is held. */
export const breaksShiftRule = (target: KeyTarget | null, held: HeldShift): boolean => {
  if (!target?.shift) return false;
  // Neither side held (CapsLock, sticky keys): never punish what we can't see.
  return target.shift === 'ShiftLeft' ? held.right && !held.left : held.left && !held.right;
};

export type ShiftCheck = { readonly input: KeyInput; readonly hint: ShiftSide | null };

/** Flag a character input typed with the wrong-side Shift, and name the side that was needed. */
export const applyShiftRule = (input: KeyInput, target: KeyTarget | null, held: HeldShift): ShiftCheck =>
  input.type === 'char' && breaksShiftRule(target, held)
    ? { input: { ...input, ruleBroken: true }, hint: target?.shift ?? null }
    : { input, hint: null };
