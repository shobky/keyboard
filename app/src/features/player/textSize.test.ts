import { describe, expect, it } from 'vitest';
import { textSizeRem } from './textSize';

describe('textSizeRem', () => {
  it('keeps the current sizes at medium', () => {
    expect(textSizeRem('m', true)).toBe(2.25);
    expect(textSizeRem('m', false)).toBe(1.875);
  });

  it('scales the extremes', () => {
    expect(textSizeRem('xl', false)).toBeCloseTo(2.625);
    expect(textSizeRem('xs', true)).toBeCloseTo(1.575);
  });
});
