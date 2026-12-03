// Progress kept on this device. The shape follows docs/architecture.md (§Data model) so the same records
// can sync to an account later; merging keeps the best stars and WPM per lesson.

export type LessonRecord = {
  readonly stars: number;
  readonly bestWpm: number;
  readonly bestAcc: number;
  readonly attempts: number;
  /** Passed (scored lessons) or finished (unscored lessons). */
  readonly completed: boolean;
  readonly platinum: boolean;
  readonly completedAt: number | null;
  readonly updatedAt: number;
};

export type CourseProgress = {
  readonly lessons: Readonly<Record<string, LessonRecord>>;
  readonly lastLessonId: string | null;
};

export type Progress = {
  readonly version: 1;
  readonly courses: Readonly<Record<string, CourseProgress>>;
  readonly lastCourseId: string | null;
};

/** One finished run. `stars` is null for unscored lessons. */
export type Attempt = {
  readonly wpm: number;
  readonly accuracy: number;
  readonly stars: number | null;
  readonly passed: boolean;
  readonly platinum: boolean;
};

export const EMPTY_PROGRESS: Progress = { version: 1, courses: {}, lastCourseId: null };
const EMPTY_COURSE: CourseProgress = { lessons: {}, lastLessonId: null };

export const courseProgress = (p: Progress, courseId: string): CourseProgress => p.courses[courseId] ?? EMPTY_COURSE;

export const lessonRecord = (p: Progress, courseId: string, lessonId: string): LessonRecord | undefined =>
  courseProgress(p, courseId).lessons[lessonId];

const withCourse = (p: Progress, courseId: string, course: CourseProgress): Progress => ({
  ...p,
  courses: { ...p.courses, [courseId]: course },
  lastCourseId: courseId,
});

/** Merge a finished run into the lesson's record, keeping the best results. */
export const mergeAttempt = (prev: LessonRecord | undefined, a: Attempt, now: number): LessonRecord => {
  const completed = (prev?.completed ?? false) || a.passed;
  return {
    stars: Math.max(prev?.stars ?? 0, a.stars ?? 0),
    bestWpm: Math.max(prev?.bestWpm ?? 0, Math.round(a.wpm)),
    bestAcc: Math.max(prev?.bestAcc ?? 0, Math.round(a.accuracy)),
    attempts: (prev?.attempts ?? 0) + 1,
    completed,
    platinum: (prev?.platinum ?? false) || a.platinum,
    completedAt: prev?.completedAt ?? (a.passed ? now : null),
    updatedAt: now,
  };
};

export const recordAttempt = (p: Progress, courseId: string, lessonId: string, a: Attempt, now: number): Progress => {
  const course = courseProgress(p, courseId);
  const lessons = { ...course.lessons, [lessonId]: mergeAttempt(course.lessons[lessonId], a, now) };
  return withCourse(p, courseId, { lessons, lastLessonId: lessonId });
};

/** Remember the lesson a learner opened, so Continue can bring them back to it. */
export const markOpened = (p: Progress, courseId: string, lessonId: string): Progress => {
  const course = courseProgress(p, courseId);
  if (p.lastCourseId === courseId && course.lastLessonId === lessonId) return p;
  return withCourse(p, courseId, { ...course, lastLessonId: lessonId });
};

/** Lessons completed and stars earned in one course. */
export const courseTotals = (p: Progress, courseId: string): { completed: number; stars: number } =>
  Object.values(courseProgress(p, courseId).lessons).reduce(
    (acc, r) => ({ completed: acc.completed + (r.completed ? 1 : 0), stars: acc.stars + r.stars }),
    { completed: 0, stars: 0 },
  );
