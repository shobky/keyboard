import { describe, expect, it } from 'vitest';
import qwerty from '@content/layouts/en-qwerty.json';
import type { Layout } from '../content/types';
import { keyFor } from '../features/player/keyGuide';
import { applyShiftRule, breaksShiftRule, NO_SHIFT, nextHeldShift } from './shiftRule';

const en = qwerty as Layout;
const capitalF = keyFor(en, 'F'); // left-hand key: needs ShiftRight
const capitalJ = keyFor(en, 'J'); // right-hand key: needs ShiftLeft
const left = { left: true, right: false };
const right = { left: false, right: true };

describe('breaksShiftRule', () => {
  it('flags the same-hand Shift', () => {
    expect(breaksShiftRule(capitalF, left)).toBe(true);
    expect(breaksShiftRule(capitalJ, right)).toBe(true);
  });

  it('accepts the opposite-hand Shift', () => {
    expect(breaksShiftRule(capitalF, right)).toBe(false);
    expect(breaksShiftRule(capitalJ, left)).toBe(false);
  });

  it('accepts both Shifts held', () => {
    expect(breaksShiftRule(capitalF, { left: true, right: true })).toBe(false);
  });

  it('does not punish when no Shift is held', () => {
    expect(breaksShiftRule(capitalF, NO_SHIFT)).toBe(false);
  });

  it('ignores targets without Shift', () => {
    expect(breaksShiftRule(keyFor(en, 'f'), left)).toBe(false);
    expect(breaksShiftRule(null, left)).toBe(false);
  });
});

describe('nextHeldShift', () => {
  it('tracks presses and releases', () => {
    const down = nextHeldShift(NO_SHIFT, 'ShiftLeft', true);
    expect(down).toEqual(left);
    expect(nextHeldShift(down, 'ShiftLeft', false)).toEqual(NO_SHIFT);
    expect(nextHeldShift(NO_SHIFT, 'ShiftRight', true)).toEqual(right);
  });

  it('returns the same reference for other keys', () => {
    expect(nextHeldShift(left, 'KeyF', true)).toBe(left);
  });
});

describe('applyShiftRule', () => {
  it('marks the input and names the needed side', () => {
    const result = applyShiftRule({ type: 'char', ch: 'F', t: 0 }, capitalF, left);
    expect(result).toEqual({ input: { type: 'char', ch: 'F', t: 0, ruleBroken: true }, hint: 'ShiftRight' });
  });

  it('passes a correct input through', () => {
    const input = { type: 'char', ch: 'F', t: 0 } as const;
    expect(applyShiftRule(input, capitalF, right)).toEqual({ input, hint: null });
  });
});
