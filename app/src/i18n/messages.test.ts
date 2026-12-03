import { describe, expect, it } from 'vitest';
import { ar } from './messages.ar';
import { en, type MessageKey } from './messages.en';
import { translator } from './translate';

// Same in both languages on purpose: the brand, language names shown in their own language, and key-cap
// names, which match what is printed on Arabic keyboards too.
const SAME_IN_BOTH: readonly MessageKey[] = ['brand', 'language.en', 'language.ar', 'map.enter'];
const sameInBoth = (key: MessageKey): boolean => SAME_IN_BOTH.includes(key) || key.startsWith('keycap.');

const placeholders = (s: string): string[] => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1] ?? '').sort();

describe('messages', () => {
  const keys = Object.keys(en) as MessageKey[];

  it('uses the same placeholders in both languages', () => {
    for (const key of keys) expect(placeholders(ar[key]), key).toEqual(placeholders(en[key]));
  });

  it('translates every message', () => {
    for (const key of keys) {
      expect(ar[key].trim(), key).not.toBe('');
      if (!sameInBoth(key)) expect(ar[key], key).not.toBe(en[key]);
    }
  });

  it('formats through the translator', () => {
    expect(translator('ar')('results.stars', { n: 3 })).toBe('3 من 5 نجوم');
    expect(translator('en')('lesson.meta', { n: 4, type: 'words' })).toBe('lesson 4 · words');
  });
});
