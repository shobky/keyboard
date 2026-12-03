import { describe, expect, it } from 'vitest';
import { detectLocale, dirOf, format, formatParts } from './format';

describe('format', () => {
  it('replaces params and leaves unknown ones', () => {
    expect(format('lesson {n} · {type}', { n: 3, type: 'intro' })).toBe('lesson 3 · intro');
    expect(format('need {min}%', {})).toBe('need {min}%');
  });
});

describe('formatParts', () => {
  it('splits text and params in order', () => {
    expect(formatParts('Use your {finger} for {key}.', { finger: 1, key: 2 })).toEqual([
      { text: 'Use your ' },
      { param: 'finger' },
      { text: ' for ' },
      { param: 'key' },
      { text: '.' },
    ]);
  });

  it('keeps unknown placeholders as text', () => {
    expect(formatParts('{a} and {b}', { a: 1 })).toEqual([{ param: 'a' }, { text: ' and {b}' }]);
  });
});

describe('detectLocale', () => {
  it('reads the preferred browser language', () => {
    expect(detectLocale(['ar-EG', 'en'])).toBe('ar');
    expect(detectLocale(['en-US'])).toBe('en');
    expect(detectLocale([])).toBe('en');
  });
});

describe('dirOf', () => {
  it('is rtl only for Arabic', () => {
    expect(dirOf('ar')).toBe('rtl');
    expect(dirOf('en')).toBe('ltr');
  });
});
