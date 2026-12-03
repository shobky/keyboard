import { describe, expect, it } from 'vitest';
import { createState } from './state';
import { reduce } from './reduce';
import { stats } from './stats';

const opts = { blockOnError: false, backspace: true };

describe('stats', () => {
  it('is zero before the first keystroke', () => {
    expect(stats(createState('abc'), 5000)).toMatchObject({ wpm: 0, accuracy: 100, elapsedMs: 0 });
  });

  it('computes wpm from correct chars and accuracy from keystrokes', () => {
    const chars = ['a', 'x', 'c', 'd', 'e'];
    const s = chars.reduce((st, ch, i) => reduce(st, { type: 'char', ch, t: i * 3000 }, opts), createState('abcde'));
    const r = stats(s, 99999);
    expect(r.elapsedMs).toBe(12000);
    expect(r.correctChars).toBe(4);
    expect(r.wpm).toBeCloseTo(4);
    expect(r.accuracy).toBe(80);
  });

  it('uses now while running', () => {
    const s = reduce(createState('ab'), { type: 'char', ch: 'a', t: 0 }, opts);
    expect(stats(s, 6000).wpm).toBeCloseTo(2);
  });
});
