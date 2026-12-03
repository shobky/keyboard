// Port of scripts/lib/stars.mjs (docs/product-spec.md §Grading); keep both in sync with the tests.

export type Targets = { readonly minAcc: number; readonly minWpm: number; readonly goalWpm: number };
export type StarResult = { readonly stars: number; readonly passed: boolean; readonly platinum: boolean };

/** Words-per-minute using the "5 characters = 1 word" rule (same for Arabic and English). */
export const wpmFrom = (correctChars: number, elapsedMs: number): number =>
  elapsedMs <= 0 ? 0 : correctChars / 5 / (elapsedMs / 60000);

/** Accuracy percentage (0-100). */
export const accuracyFrom = (correct: number, total: number): number => (total <= 0 ? 100 : (correct / total) * 100);

const SPEED_TIERS = [0.25, 0.5, 0.75, 1];
const accuracyCap = (acc: number): number => (acc >= 97 ? 5 : acc >= 94 ? 4 : acc >= 90 ? 3 : 2);

export const computeStars = (
  { accuracy, wpm }: { accuracy: number; wpm: number },
  { minAcc, minWpm, goalWpm }: Targets,
): StarResult => {
  if (accuracy < minAcc || wpm < minWpm) return { stars: 0, passed: false, platinum: false };
  const range = Math.max(goalWpm - minWpm, 0);
  const tiers = SPEED_TIERS.filter((t) => range === 0 || wpm >= minWpm + range * t).length;
  const stars = Math.min(1 + tiers, accuracyCap(accuracy));
  return { stars, passed: true, platinum: stars === 5 && accuracy >= 100 };
};
