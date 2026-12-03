import { EMPTY_PROGRESS, type CourseProgress, type LessonRecord, type Progress } from './model';

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : null;
const bool = (v: unknown): boolean => v === true;
const strOrNull = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);

const sanitizeRecord = (raw: unknown): LessonRecord | null => {
  if (!isObj(raw)) return null;
  const stars = num(raw.stars, 0, 5);
  const attempts = num(raw.attempts, 1);
  const updatedAt = num(raw.updatedAt);
  if (stars === null || attempts === null || updatedAt === null) return null;
  return {
    stars,
    bestWpm: num(raw.bestWpm) ?? 0,
    bestAcc: num(raw.bestAcc, 0, 100) ?? 0,
    attempts,
    completed: bool(raw.completed),
    platinum: bool(raw.platinum),
    completedAt: num(raw.completedAt),
    updatedAt,
  };
};

const sanitizeCourse = (raw: unknown): CourseProgress => {
  const src = isObj(raw) ? raw : {};
  const lessons = isObj(src.lessons) ? src.lessons : {};
  const kept = Object.entries(lessons).flatMap(([id, r]) => {
    const record = sanitizeRecord(r);
    return record ? [[id, record] as const] : [];
  });
  return { lessons: Object.fromEntries(kept), lastLessonId: strOrNull(src.lastLessonId) };
};

/** Stored progress from an unknown source (localStorage, later a sync payload); bad entries are dropped. */
export const sanitizeProgress = (raw: unknown): Progress => {
  if (!isObj(raw) || raw.version !== 1 || !isObj(raw.courses)) return EMPTY_PROGRESS;
  const courses = Object.fromEntries(Object.entries(raw.courses).map(([id, c]) => [id, sanitizeCourse(c)]));
  return { version: 1, courses, lastCourseId: strOrNull(raw.lastCourseId) };
};
