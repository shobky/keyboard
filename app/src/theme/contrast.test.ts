import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';

describe('contrastRatio', () => {
  it('is 21 for black on white', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
  });

  it('matches the measured serika-dark sub/bg ratio', () => {
    expect(contrastRatio('#646669', '#323437')).toBeCloseTo(2.17, 1);
  });

  it('is symmetric', () => {
    expect(contrastRatio('#ffffff', '#323437')).toBe(contrastRatio('#323437', '#ffffff'));
  });
});
