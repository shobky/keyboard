import { describe, expect, it } from 'vitest';
import type { Course, Lesson } from '../content/types';
import type { CourseProgress, LessonRecord } from './model';
import { resumeLesson, unlockedIds } from './unlock';

const lesson = (id: string, text: string | null = 'asdf'): Lesson => ({
  id,
  n: 0,
  type: 'practice',
  title: { en: id, ar: id },
  newKeys: [],
  text,
  scored: true,
  targets: null,
  allowedKeys: [],
  allowedShift: [],
});

const course: Course = {
  id: 'en',
  language: 'en',
  rtl: false,
  layout: 'en-qwerty',
  title: { en: 'English', ar: 'English' },
  lessonCount: 4,
  sections: [
    { id: 's1', title: { en: 's1', ar: 's1' }, lessons: [lesson('a'), lesson('b')] },
    { id: 's2', title: { en: 's2', ar: 's2' }, lessons: [lesson('gen', null), lesson('c')] },
  ],
};

const rec = (completed: boolean): LessonRecord => ({
  stars: completed ? 3 : 0,
  bestWpm: 20,
  bestAcc: 95,
  attempts: 1,
  completed,
  platinum: false,
  completedAt: completed ? 1 : null,
  updatedAt: 1,
});
const cp = (lessons: Record<string, LessonRecord>, lastLessonId: string | null = null): CourseProgress => ({
  lessons,
  lastLessonId,
});

describe('unlockedIds', () => {
  it('opens only the first lesson for a new learner', () => {
    expect([...unlockedIds(course, cp({}))]).toEqual(['a']);
  });

  it('opens the next lesson on a pass, not on a fail', () => {
    expect([...unlockedIds(course, cp({ a: rec(false) }))]).toEqual(['a']);
    expect([...unlockedIds(course, cp({ a: rec(true) }))]).toEqual(['a', 'b']);
  });

  it('does not let a generated lesson block the ones after it', () => {
    expect([...unlockedIds(course, cp({ a: rec(true), b: rec(true) }))]).toEqual(['a', 'b', 'gen', 'c']);
  });

  it('keeps completed lessons open even out of order', () => {
    expect(unlockedIds(course, cp({ c: rec(true) })).has('c')).toBe(true);
  });
});

describe('resumeLesson', () => {
  it('starts at the first lesson', () => {
    expect(resumeLesson(course, cp({}))?.id).toBe('a');
  });

  it('returns to an unfinished last lesson', () => {
    expect(resumeLesson(course, cp({ a: rec(true), b: rec(false) }, 'b'))?.id).toBe('b');
  });

  it('moves past a completed last lesson, skipping generated ones', () => {
    expect(resumeLesson(course, cp({ a: rec(true), b: rec(true) }, 'b'))?.id).toBe('c');
  });

  it('stays on the last lesson when everything is done', () => {
    expect(resumeLesson(course, cp({ a: rec(true), b: rec(true), c: rec(true) }, 'c'))?.id).toBe('c');
  });
});
