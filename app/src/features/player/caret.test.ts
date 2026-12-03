import { describe, expect, it } from 'vitest';
import { caretPos, charIsRtl, shouldGlide } from './caret';

const container = { left: 100, top: 50, width: 800, height: 200 };
const letter = { left: 140, top: 60, width: 20, height: 40 };

describe('caretPos', () => {
  it('sits at the left edge in LTR', () => {
    expect(caretPos(letter, container, false, false)).toEqual({ x: 40, y: 10, height: 40 });
  });

  it('sits at the right edge in RTL', () => {
    expect(caretPos(letter, container, true, false)).toEqual({ x: 60, y: 10, height: 40 });
  });

  it('moves past the last letter in LTR', () => {
    expect(caretPos(letter, container, false, true).x).toBe(60);
  });

  it('moves past the last letter in RTL', () => {
    expect(caretPos(letter, container, true, true).x).toBe(40);
  });
});

describe('shouldGlide', () => {
  const pos = { x: 10, y: 10, height: 40 };

  it('glides along a line', () => {
    expect(shouldGlide(pos, { ...pos, x: 30 })).toBe(true);
  });

  it('jumps to a new line', () => {
    expect(shouldGlide(pos, { ...pos, y: 60 })).toBe(false);
  });

  it('jumps on the first placement', () => {
    expect(shouldGlide(null, pos)).toBe(false);
  });
});

describe('charIsRtl', () => {
  it('runs Arabic letters right to left', () => {
    expect(charIsRtl('ب', false)).toBe(true);
  });

  it('runs digits and Latin letters left to right, even in an RTL course', () => {
    expect(charIsRtl('7', true)).toBe(false);
    expect(charIsRtl('٧', true)).toBe(false);
    expect(charIsRtl('a', true)).toBe(false);
  });

  it('lets spaces and punctuation follow the course', () => {
    expect(charIsRtl(' ', true)).toBe(true);
    expect(charIsRtl('.', false)).toBe(false);
  });
});
