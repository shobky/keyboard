import { describe, expect, it } from 'vitest';
import {
  courseTotals,
  EMPTY_PROGRESS,
  lessonRecord,
  markOpened,
  mergeAttempt,
  recordAttempt,
  type Attempt,
} from './model';

const pass = (stars: number, wpm = 30, accuracy = 95): Attempt => ({
  wpm,
  accuracy,
  stars,
  passed: true,
  platinum: false,
});
const fail: Attempt = { wpm: 8, accuracy: 70, stars: 0, passed: false, platinum: false };

describe('mergeAttempt', () => {
  it('starts a record from the first run', () => {
    expect(mergeAttempt(undefined, pass(3, 31.6, 94.4), 100)).toEqual({
      stars: 3,
      bestWpm: 32,
      bestAcc: 94,
      attempts: 1,
      completed: true,
      platinum: false,
      completedAt: 100,
      updatedAt: 100,
    });
  });

  it('keeps the best stars and speed, and the first completion time', () => {
    const first = mergeAttempt(undefined, pass(4, 40), 100);
    const worse = mergeAttempt(first, pass(2, 20), 200);
    expect(worse).toMatchObject({ stars: 4, bestWpm: 40, attempts: 2, completedAt: 100, updatedAt: 200 });
  });

  it('does not complete a lesson on a failed run', () => {
    expect(mergeAttempt(undefined, fail, 1)).toMatchObject({ completed: false, completedAt: null, stars: 0 });
  });

  it('completes unscored lessons when finished', () => {
    const intro: Attempt = { wpm: 10, accuracy: 80, stars: null, passed: true, platinum: false };
    expect(mergeAttempt(undefined, intro, 1)).toMatchObject({ completed: true, stars: 0 });
  });
});

describe('progress', () => {
  it('records attempts per course and remembers the last lesson and course', () => {
    const p = recordAttempt(EMPTY_PROGRESS, 'ar', 'ar.a', pass(5), 1);
    expect(p.lastCourseId).toBe('ar');
    expect(p.courses.ar?.lastLessonId).toBe('ar.a');
    expect(lessonRecord(p, 'ar', 'ar.a')?.stars).toBe(5);
    expect(EMPTY_PROGRESS.courses).toEqual({});
  });

  it('marks a lesson opened without touching records', () => {
    const p = markOpened(recordAttempt(EMPTY_PROGRESS, 'en', 'en.a', pass(2), 1), 'en', 'en.b');
    expect(p.courses.en?.lastLessonId).toBe('en.b');
    expect(lessonRecord(p, 'en', 'en.a')?.stars).toBe(2);
    expect(markOpened(p, 'en', 'en.b')).toBe(p);
  });

  it('totals completed lessons and stars', () => {
    const p = [pass(3), pass(5), fail].reduce((acc, a, i) => recordAttempt(acc, 'en', `en.${i}`, a, i), EMPTY_PROGRESS);
    expect(courseTotals(p, 'en')).toEqual({ completed: 2, stars: 8 });
    expect(courseTotals(p, 'ar')).toEqual({ completed: 0, stars: 0 });
  });
});
