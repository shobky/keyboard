import { describe, expect, it } from 'vitest';
import type { Stats } from '../../engine';
import { translator } from '../../i18n/translate';
import { resultAnnouncement } from './announce';

const t = translator('en');

const stats = (wpm: number, accuracy: number): Stats => ({
  wpm,
  accuracy,
  elapsedMs: 0,
  correctChars: 0,
  keystrokes: 0,
});

describe('resultAnnouncement', () => {
  it('announces a passed lesson with stars', () => {
    expect(resultAnnouncement(stats(24.4, 96.2), { stars: 3, passed: true, platinum: false }, t)).toBe(
      'Lesson complete. 3 of 5 stars. 24 words per minute, 96% accuracy.',
    );
  });

  it('announces a lesson that is not passed yet', () => {
    expect(resultAnnouncement(stats(4, 71), { stars: 0, passed: false, platinum: false }, t)).toBe(
      'Not passed yet. 4 words per minute, 71% accuracy. Press Tab to retry.',
    );
  });

  it('announces an ungraded lesson', () => {
    expect(resultAnnouncement(stats(18, 100), null, t)).toBe('Done. 18 words per minute, 100% accuracy.');
  });

  it('adds platinum', () => {
    expect(resultAnnouncement(stats(40, 100), { stars: 5, passed: true, platinum: true }, t)).toBe(
      'Lesson complete. 5 of 5 stars. 40 words per minute, 100% accuracy. Platinum.',
    );
  });
});

describe('resultAnnouncement (Arabic)', () => {
  it('speaks the interface language', () => {
    expect(resultAnnouncement(stats(18, 100), null, translator('ar'))).toBe('تم. 18 كلمة في الدقيقة، بدقة 100%.');
  });
});
