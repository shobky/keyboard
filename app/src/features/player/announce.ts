import type { StarResult, Stats } from '../../engine';
import type { Translate } from '../../i18n/translate';

/** One sentence for screen readers when a lesson ends, in the interface language. */
export const resultAnnouncement = (stats: Stats, grade: StarResult | null, t: Translate): string => {
  const numbers = t('announce.numbers', { wpm: stats.wpm.toFixed(0), acc: stats.accuracy.toFixed(0) });
  if (!grade) return t('announce.done', { numbers });
  if (!grade.passed) return t('announce.notPassed', { numbers });
  const base = t('announce.passed', { n: grade.stars, numbers });
  return grade.platinum ? t('announce.platinum', { base }) : base;
};
