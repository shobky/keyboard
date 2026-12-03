import type { Course, Lesson, Section } from './types';

export const allLessons = (course: Course): Lesson[] => course.sections.flatMap((s) => s.lessons);

export const findLesson = (course: Course, id: string): Lesson | undefined =>
  allLessons(course).find((l) => l.id === id);

export const nextLesson = (course: Course, id: string): Lesson | undefined => {
  const lessons = allLessons(course);
  const i = lessons.findIndex((l) => l.id === id);
  return i < 0 ? undefined : lessons[i + 1];
};

export const sectionOf = (course: Course, id: string): Section | undefined =>
  course.sections.find((s) => s.lessons.some((l) => l.id === id));
