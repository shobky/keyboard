import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { EMPTY_PROGRESS, markOpened, recordAttempt, type Attempt, type Progress } from './model';
import { sanitizeProgress } from './sanitize';

type ProgressStore = {
  readonly progress: Progress;
  readonly record: (courseId: string, lessonId: string, attempt: Attempt) => void;
  readonly open: (courseId: string, lessonId: string) => void;
  readonly reset: () => void;
};

// Saved in this browser (localStorage) until accounts arrive; the record shape is the future sync schema.
export const useProgress = create<ProgressStore>()(
  persist(
    (set) => ({
      progress: EMPTY_PROGRESS,
      record: (courseId, lessonId, attempt) =>
        set((s) => ({ progress: recordAttempt(s.progress, courseId, lessonId, attempt, Date.now()) })),
      open: (courseId, lessonId) => set((s) => ({ progress: markOpened(s.progress, courseId, lessonId) })),
      reset: () => set({ progress: EMPTY_PROGRESS }),
    }),
    {
      name: 'keyboard.progress',
      partialize: (s) => ({ progress: s.progress }),
      merge: (persisted, current) => ({
        ...current,
        progress: sanitizeProgress(
          typeof persisted === 'object' && persisted !== null && 'progress' in persisted ? persisted.progress : null,
        ),
      }),
    },
  ),
);
