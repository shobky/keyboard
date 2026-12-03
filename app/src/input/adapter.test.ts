import { describe, expect, it } from 'vitest';
import ar101 from '@content/layouts/ar-101.json';
import type { Layout } from '../content/types';
import { isRepeatedTypingKey, looksLikeWrongLayout, toInput, type KeyLike } from './adapter';

const layout = ar101 as Layout;
const ev = (key: string, code: string, mods: Partial<KeyLike> = {}): KeyLike => ({
  key,
  code,
  shiftKey: false,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  repeat: false,
  ...mods,
});

describe('toInput (native)', () => {
  it('passes printable keys through', () => {
    expect(toInput(ev('ب', 'KeyF'), 'native', layout, 5)).toEqual({ type: 'char', ch: 'ب', t: 5 });
    expect(toInput(ev(' ', 'Space'), 'native', layout, 5)).toMatchObject({ ch: ' ' });
  });

  it('NFKC-normalizes the ligature key into ل + ا', () => {
    expect(toInput(ev('ﻻ', 'KeyB'), 'native', layout, 0)).toMatchObject({ ch: 'لا' });
    expect(toInput(ev('ﻷ', 'KeyG', { shiftKey: true }), 'native', layout, 0)).toMatchObject({ ch: 'لأ' });
  });

  it('ignores named keys and shortcuts but not AltGr', () => {
    for (const key of ['Shift', 'Dead', 'Process', 'ArrowLeft', 'F5', 'Enter', 'Tab']) {
      expect(toInput(ev(key, 'X'), 'native', layout, 0)).toBeNull();
    }
    expect(toInput(ev('c', 'KeyC', { ctrlKey: true }), 'native', layout, 0)).toBeNull();
    expect(toInput(ev('€', 'KeyE', { ctrlKey: true, altKey: true }), 'native', layout, 0)).not.toBeNull();
  });

  it('falls back to the layout table when the OS reports Unidentified', () => {
    expect(toInput(ev('Unidentified', 'KeyB'), 'native', layout, 0)).toMatchObject({ ch: 'لا' });
    expect(toInput(ev('Unidentified', 'ShiftLeft'), 'native', layout, 0)).toBeNull();
  });

  it('maps Backspace', () => {
    expect(toInput(ev('Backspace', 'Backspace'), 'native', layout, 3)).toEqual({ type: 'backspace', t: 3 });
  });
});

describe('toInput (emulated)', () => {
  it('maps physical codes through the layout, with Shift', () => {
    expect(toInput(ev('f', 'KeyF'), 'emulated', layout, 0)).toMatchObject({ ch: 'ب' });
    expect(toInput(ev('H', 'KeyH', { shiftKey: true }), 'emulated', layout, 0)).toMatchObject({ ch: 'أ' });
    expect(toInput(ev('b', 'KeyB'), 'emulated', layout, 0)).toMatchObject({ ch: 'لا' });
    expect(toInput(ev(' ', 'Space'), 'emulated', layout, 0)).toMatchObject({ ch: ' ' });
  });

  it('ignores keys outside the layout', () => {
    expect(toInput(ev('Shift', 'ShiftLeft', { shiftKey: true }), 'emulated', layout, 0)).toBeNull();
  });
});

describe('looksLikeWrongLayout', () => {
  it('flags Latin input only when Arabic is expected', () => {
    expect(looksLikeWrongLayout({ type: 'char', ch: 'f', t: 0 }, 'ب')).toBe(true);
    expect(looksLikeWrongLayout({ type: 'char', ch: 'ب', t: 0 }, 'ب')).toBe(false);
    expect(looksLikeWrongLayout({ type: 'char', ch: 'f', t: 0 }, 'g')).toBe(false);
  });
});

describe('toInput (auto-repeat)', () => {
  it('ignores a repeated letter in native mode', () => {
    expect(toInput(ev('ب', 'KeyF', { repeat: true }), 'native', layout, 0)).toBeNull();
  });

  it('ignores a repeated letter in emulated mode', () => {
    expect(toInput(ev('f', 'KeyF', { repeat: true }), 'emulated', layout, 0)).toBeNull();
  });

  it('keeps a repeated Backspace', () => {
    expect(toInput(ev('Backspace', 'Backspace', { repeat: true }), 'native', layout, 0)).toMatchObject({
      type: 'backspace',
    });
  });
});

describe('isRepeatedTypingKey', () => {
  it('flags a held Space or letter', () => {
    expect(isRepeatedTypingKey(ev(' ', 'Space', { repeat: true }))).toBe(true);
    expect(isRepeatedTypingKey(ev('ب', 'KeyF', { repeat: true }))).toBe(true);
  });

  it('ignores first presses, named keys and shortcuts', () => {
    expect(isRepeatedTypingKey(ev(' ', 'Space'))).toBe(false);
    expect(isRepeatedTypingKey(ev('ArrowDown', 'ArrowDown', { repeat: true }))).toBe(false);
    expect(isRepeatedTypingKey(ev('c', 'KeyC', { repeat: true, ctrlKey: true }))).toBe(false);
  });
});
