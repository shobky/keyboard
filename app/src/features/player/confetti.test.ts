import { describe, expect, it } from 'vitest';
import { CONFETTI_COLORS, confettiPieces, type Piece } from './confetti';

/** A small deterministic LCG, so the tests are repeatable. */
const lcg = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
};

const inRange = (p: Piece) => {
  expect(p.dx).toBeGreaterThanOrEqual(-220);
  expect(p.dx).toBeLessThanOrEqual(220);
  expect(p.dy).toBeGreaterThanOrEqual(-260);
  expect(p.dy).toBeLessThanOrEqual(-120);
  expect(p.rot).toBeGreaterThanOrEqual(-540);
  expect(p.rot).toBeLessThanOrEqual(540);
  expect(p.delay).toBeGreaterThanOrEqual(0);
  expect(p.delay).toBeLessThanOrEqual(120);
  expect(p.size).toBeGreaterThanOrEqual(6);
  expect(p.size).toBeLessThanOrEqual(10);
  expect(CONFETTI_COLORS).toContain(p.color);
};

describe('confettiPieces', () => {
  it('returns n pieces within range', () => {
    const pieces = confettiPieces(lcg(1), 40);
    expect(pieces).toHaveLength(40);
    pieces.forEach(inRange);
  });

  it('is deterministic for a seed', () => {
    expect(confettiPieces(lcg(7), 10)).toEqual(confettiPieces(lcg(7), 10));
  });

  it('stays in range at the rng extremes', () => {
    confettiPieces(() => 0, 3).forEach(inRange);
    confettiPieces(() => 0.999, 3).forEach(inRange);
  });
});
