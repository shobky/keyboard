import type { StarResult, Stats } from '../../engine';

/** One sentence for screen readers when a lesson ends. */
export const resultAnnouncement = (stats: Stats, grade: StarResult | null): string => {
  const numbers = `${stats.wpm.toFixed(0)} words per minute, ${stats.accuracy.toFixed(0)}% accuracy.`;
  if (!grade) return `Done. ${numbers}`;
  if (!grade.passed) return `Not passed yet. ${numbers} Press Tab to retry.`;
  const base = `Lesson complete. ${grade.stars} of 5 stars. ${numbers}`;
  return grade.platinum ? `${base} Platinum.` : base;
};
