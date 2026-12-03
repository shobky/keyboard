import { describe, expect, it } from 'vitest';
import { baseOf, fingerPath, palmPath, widthOf } from './shapes';

describe('hand shapes', () => {
  it('mirrors the right hand onto the left', () => {
    expect(baseOf('R-index').x).toBeCloseTo(13.5 - baseOf('L-index').x);
    expect(baseOf('R-index').y).toBe(baseOf('L-index').y);
    expect(widthOf('R-pinky')).toBe(widthOf('L-pinky'));
  });

  it('draws a capsule whose sides are one finger width apart', () => {
    expect(fingerPath({ x: 0, y: 2 }, { x: 0, y: 0 }, 0.5)).toBe(
      'M 0.25 2 L 0.25 0 A 0.25 0.25 0 0 0 -0.25 0 L -0.25 2',
    );
  });

  it('closes each palm outline', () => {
    expect(palmPath(false)).toMatch(/^M .* Z$/);
    expect(palmPath(true)).not.toBe(palmPath(false));
  });
});
