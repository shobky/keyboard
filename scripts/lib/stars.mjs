// Reference implementation of the grading rules (docs/product-spec.md §Grading).
// The app re-implements this in TypeScript; keep both in sync with the tests.

/** Words-per-minute using the standard "5 characters = 1 word" rule (same for Arabic and English). */
export const wpmFrom = (correctChars, elapsedMs) =>
  elapsedMs <= 0 ? 0 : correctChars / 5 / (elapsedMs / 60000);

/** Accuracy percentage (0-100) from correct keystrokes over total keystrokes. */
export const accuracyFrom = (correctKeystrokes, totalKeystrokes) =>
  totalKeystrokes <= 0 ? 100 : (correctKeystrokes / totalKeystrokes) * 100;

const SPEED_TIERS = [0.25, 0.5, 0.75, 1];
const accuracyCap = (accuracy) => (accuracy >= 97 ? 5 : accuracy >= 94 ? 4 : accuracy >= 90 ? 3 : 2);

/**
 * Stars for one attempt.
 * - Fail (0 stars) below the lesson's min accuracy or min WPM.
 * - 1 star at the minimums, +1 star for each of 25/50/75/100% of the way from minWpm to goalWpm.
 * - Accuracy caps the stars: <90% => max 2, <94% => 3, <97% => 4, otherwise 5.
 * - Platinum = 5 stars with 100% accuracy.
 */
export const computeStars = ({ accuracy, wpm }, { minAcc, minWpm, goalWpm }) => {
  if (accuracy < minAcc || wpm < minWpm) return { stars: 0, passed: false, platinum: false };
  const range = Math.max(goalWpm - minWpm, 0);
  const tiersReached = SPEED_TIERS.filter((t) => range === 0 || wpm >= minWpm + range * t).length;
  const stars = Math.min(1 + tiersReached, accuracyCap(accuracy));
  return { stars, passed: true, platinum: stars === 5 && accuracy >= 100 };
};
