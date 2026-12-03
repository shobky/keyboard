import { describe, expect, it } from 'vitest';
import { EMPTY_PROGRESS, recordAttempt } from './model';
import { sanitizeProgress } from './sanitize';

describe('sanitizeProgress', () => {
  it('falls back to empty progress for unknown data', () => {
    expect(sanitizeProgress(undefined)).toEqual(EMPTY_PROGRESS);
    expect(sanitizeProgress({ version: 2, courses: {} })).toEqual(EMPTY_PROGRESS);
    expect(sanitizeProgress('x')).toEqual(EMPTY_PROGRESS);
  });

  it('keeps valid progress unchanged', () => {
    const p = recordAttempt(
      EMPTY_PROGRESS,
      'ar',
      'ar.a',
      { wpm: 20, accuracy: 96, stars: 3, passed: true, platinum: false },
      5,
    );
    expect(sanitizeProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
  });

  it('drops malformed lesson records', () => {
    const raw = {
      version: 1,
      lastCourseId: 'en',
      courses: { en: { lastLessonId: 7, lessons: { a: { stars: 9, attempts: 1, updatedAt: 1 }, b: null } } },
    };
    expect(sanitizeProgress(raw)).toEqual({
      version: 1,
      lastCourseId: 'en',
      courses: { en: { lastLessonId: null, lessons: {} } },
    });
  });
});
