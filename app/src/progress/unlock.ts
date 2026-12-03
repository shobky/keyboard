import { allLessons } from '../content/lessons';
import type { Course, Lesson } from '../content/types';
import type { CourseProgress } from './model';

/** A lesson with text to type. Generated lessons (text === null) never gate the ones after them. */
const playable = (l: Lesson): boolean => l.text !== null;

const done = (cp: CourseProgress, l: Lesson): boolean => cp.lessons[l.id]?.completed ?? false;

/**
 * Lesson ids open to the learner (docs/product-spec.md §Unlocking): the first lesson, anything already
 * completed, and each lesson whose previous playable lesson is completed.
 */
export const unlockedIds = (course: Course, cp: CourseProgress): ReadonlySet<string> =>
  allLessons(course).reduce<{ open: boolean; ids: Set<string> }>(
    ({ open, ids }, l) => ({
      ids: open || done(cp, l) ? new Set([...ids, l.id]) : ids,
      open: playable(l) ? done(cp, l) : open,
    }),
    { open: true, ids: new Set() },
  ).ids;

/**
 * The lesson Continue opens: the last one opened if it is not completed yet, otherwise the first open,
 * unfinished, playable lesson after it (or anywhere), otherwise the last lesson opened.
 */
export const resumeLesson = (course: Course, cp: CourseProgress): Lesson | undefined => {
  const lessons = allLessons(course);
  const open = unlockedIds(course, cp);
  const todo = (l: Lesson) => playable(l) && open.has(l.id) && !done(cp, l);
  const lastIndex = lessons.findIndex((l) => l.id === cp.lastLessonId);
  const last = lessons[lastIndex];
  if (last && todo(last)) return last;
  return lessons.slice(lastIndex + 1).find(todo) ?? lessons.find(todo) ?? last ?? lessons[0];
};
