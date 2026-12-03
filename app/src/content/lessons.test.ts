import { describe, expect, it } from 'vitest';
import ar from '@content/courses/ar.json';
import { allLessons, findLesson, nextLesson, sectionOf } from './lessons';
import type { Course } from './types';

const course = ar as Course;

describe('lessons', () => {
  it('flattens every lesson in order', () => {
    const lessons = allLessons(course);
    expect(lessons).toHaveLength(course.lessonCount);
    expect(lessons.map((l) => l.n)).toEqual(lessons.map((_, i) => i + 1));
  });

  it('finds a lesson, its section and the next one', () => {
    const first = allLessons(course)[0];
    expect(first).toBeDefined();
    if (!first) return;
    expect(findLesson(course, first.id)).toBe(first);
    expect(sectionOf(course, first.id)?.id).toBe(course.sections[0]?.id);
    expect(nextLesson(course, first.id)?.n).toBe(2);
    expect(findLesson(course, 'nope')).toBeUndefined();
    expect(nextLesson(course, 'nope')).toBeUndefined();
  });
});
