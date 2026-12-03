// Same vectors as scripts/lib/stars.test.mjs.
import { describe, expect, it } from 'vitest';
import { accuracyFrom, computeStars, wpmFrom } from './stars';

const T = { minAcc: 80, minWpm: 5, goalWpm: 10 };

describe('stars', () => {
  it('wpm uses 5 chars = 1 word', () => {
    expect(wpmFrom(50, 60000)).toBe(10);
    expect(wpmFrom(50, 0)).toBe(0);
  });

  it('accuracy handles zero keystrokes', () => {
    expect(accuracyFrom(0, 0)).toBe(100);
    expect(accuracyFrom(9, 10)).toBe(90);
  });

  it('fails below minimum accuracy or speed', () => {
    expect(computeStars({ accuracy: 79, wpm: 20 }, T)).toEqual({ stars: 0, passed: false, platinum: false });
    expect(computeStars({ accuracy: 99, wpm: 4.9 }, T).passed).toBe(false);
  });

  it('one star at the minimums, accuracy-capped at two below 90%', () => {
    expect(computeStars({ accuracy: 85, wpm: 5 }, T).stars).toBe(1);
    expect(computeStars({ accuracy: 85, wpm: 50 }, T).stars).toBe(2);
  });

  it('five stars needs goal speed and 97%; platinum needs 100%', () => {
    expect(computeStars({ accuracy: 97, wpm: 10 }, T).stars).toBe(5);
    expect(computeStars({ accuracy: 96, wpm: 10 }, T).stars).toBe(4);
    expect(computeStars({ accuracy: 97, wpm: 10 }, T).platinum).toBe(false);
    expect(computeStars({ accuracy: 100, wpm: 10 }, T).platinum).toBe(true);
  });

  it('speed tiers sit at 25/50/75/100% between min and goal', () => {
    const at = (wpm: number) => computeStars({ accuracy: 100, wpm }, T).stars;
    expect([5, 6.25, 7.5, 8.75, 10].map(at)).toEqual([1, 2, 3, 4, 5]);
  });

  it('goal equal to min gives full speed credit', () => {
    expect(computeStars({ accuracy: 100, wpm: 8 }, { minAcc: 80, minWpm: 8, goalWpm: 8 }).stars).toBe(5);
  });
});
