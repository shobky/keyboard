import { useEffect, useRef } from 'react';
import type { Stats, StarResult } from '../../engine';
import { useProgress } from '../../progress/store';

/** Saves a finished run once (StrictMode runs effects twice in development, hence the ref). */
export const useRecordAttempt = (
  courseId: string,
  lessonId: string,
  finishedAt: number | null,
  stats: Stats,
  grade: StarResult | null,
) => {
  const saved = useRef<number | null>(null);
  useEffect(() => {
    if (finishedAt === null || saved.current === finishedAt) return;
    saved.current = finishedAt;
    useProgress.getState().record(courseId, lessonId, {
      wpm: stats.wpm,
      accuracy: stats.accuracy,
      stars: grade?.stars ?? null,
      passed: grade?.passed ?? true,
      platinum: grade?.platinum ?? false,
    });
  }, [courseId, lessonId, finishedAt, stats, grade]);
};
