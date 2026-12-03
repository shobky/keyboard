import { describe, expect, it } from 'vitest';
import { charStatus, createState, cursorOf } from './state';
import { reduce } from './reduce';
import { normalizeInput } from './text';
import type { EngineOptions, EngineState } from './types';

const FREE: EngineOptions = { blockOnError: false, backspace: true };
const BLOCK: EngineOptions = { blockOnError: true, backspace: true };

const typeAll = (state: EngineState, chars: string[], opts = FREE): EngineState =>
  chars.reduce((s, ch, i) => reduce(s, { type: 'char', ch, t: 1000 + i * 100 }, opts), state);

describe('reduce', () => {
  it('splits Arabic text by code points and finishes at the end', () => {
    const s = typeAll(createState('بت ب'), ['ب', 'ت', ' ', 'ب']);
    expect(s.expected).toEqual(['ب', 'ت', ' ', 'ب']);
    expect(s.finishedAt).toBe(1300);
    expect(s.startedAt).toBe(1000);
  });

  it('one ligature keystroke (U+FEFB, NFKC-normalized) completes لا', () => {
    const lig = normalizeInput('ﻻ');
    expect(lig).toBe('لا');
    const s = typeAll(createState('لا ب'), [lig]);
    expect(cursorOf(s)).toBe(2);
    expect(s.keystrokes).toHaveLength(1);
    expect(s.keystrokes[0]?.ok).toBe(true);
  });

  it('ل then ا also completes لا', () => {
    const s = typeAll(createState('لا'), ['ل', 'ا']);
    expect(s.finishedAt).not.toBeNull();
  });

  it('a ligature where only ل is expected is one wrong slot', () => {
    const s = typeAll(createState('لب'), ['لا']);
    expect(cursorOf(s)).toBe(1);
    expect(charStatus(s, 0)).toBe('wrong');
    expect(s.errors).toEqual({ ل: 1 });
  });

  it('block-on-error keeps the cursor and marks the position corrected', () => {
    const s = typeAll(createState('بت'), ['ت', 'ب'], BLOCK);
    expect(cursorOf(s)).toBe(1);
    expect(charStatus(s, 0)).toBe('corrected');
    expect(s.keystrokes.map((k) => k.ok)).toEqual([false, true]);
  });

  it('without blocking, wrong characters advance and stay wrong', () => {
    const s = typeAll(createState('بت'), ['ت']);
    expect(charStatus(s, 0)).toBe('wrong');
    expect(charStatus(s, 1)).toBe('current');
  });

  it('backspace removes the last slot only when enabled', () => {
    const typed = typeAll(createState('بت'), ['ت']);
    const back = { type: 'backspace', t: 2000 } as const;
    expect(cursorOf(reduce(typed, back, FREE))).toBe(0);
    expect(cursorOf(reduce(typed, back, { ...FREE, backspace: false }))).toBe(1);
    expect(cursorOf(reduce(createState('ب'), back, FREE))).toBe(0);
  });

  it('ignores input after finishing and does not mutate its input', () => {
    const start = createState('ب');
    const done = typeAll(start, ['ب']);
    expect(typeAll(done, ['ب'])).toBe(done);
    expect(start.entered).toEqual([]);
  });

  it('shows a missed letter at the cursor while block-on-error holds it', () => {
    const s = typeAll(createState('بت'), ['ت'], BLOCK);
    expect(charStatus(s, 0)).toBe('current-error');
  });

  it('turns the missed letter corrected once the right key is typed', () => {
    const s = typeAll(createState('بت'), ['ت', 'ب'], BLOCK);
    expect(charStatus(s, 0)).toBe('corrected');
    expect(charStatus(s, 1)).toBe('current');
  });

  it('does not carry an error forward in free mode', () => {
    const s = typeAll(createState('بت'), ['ت'], FREE);
    expect(charStatus(s, 1)).toBe('current');
  });

  it('counts a rule-broken keystroke as an error and holds the caret in block mode', () => {
    const s = reduce(createState('بت'), { type: 'char', ch: 'ب', t: 1000, ruleBroken: true }, BLOCK);
    expect(cursorOf(s)).toBe(0);
    expect(s.errors).toEqual({ ب: 1 });
    expect(s.keystrokes[0]?.ok).toBe(false);
  });

  it('advances past a rule-broken keystroke in free mode but marks the slot flawed', () => {
    const s = reduce(createState('بت'), { type: 'char', ch: 'ب', t: 1000, ruleBroken: true }, FREE);
    // The right letter was entered, so the slot renders as corrected (an error was counted), not wrong.
    expect(charStatus(s, 0)).toBe('corrected');
    expect(s.errors).toEqual({ ب: 1 });
  });
});
