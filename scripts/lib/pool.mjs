// "Pool" = which physical keys (and Shift combos) are unlocked at a point in the course.
// A pool is immutable: every operation returns a new pool.
import { chars, isLigatureKey, requireKey } from './layout.mjs';

export const emptyPool = () => ({ base: [], shift: [] });

const addUnique = (list, items) => [...list, ...items.filter((i) => !list.includes(i))];

export const unlockBase = (pool, codes) => ({ ...pool, base: addUnique(pool.base, codes) });
export const unlockShift = (pool, codes) => ({ ...pool, shift: addUnique(pool.shift, codes) });

/** All characters the learner can type with the unlocked keys (always includes the space). */
export const allowedChars = (layoutIdx, pool) => {
  const set = new Set([' ']);
  for (const code of pool.base) chars(requireKey(layoutIdx, code).base).forEach((c) => set.add(c));
  for (const code of pool.shift) chars(requireKey(layoutIdx, code).shift).forEach((c) => set.add(c));
  return set;
};

/** Ligature strings (e.g. "لا") that must not appear until their key is introduced. */
export const forbiddenSequences = (layoutIdx, pool) =>
  layoutIdx.keys.filter((k) => isLigatureKey(k) && !pool.base.includes(k.code)).map((k) => k.base);

export const isTypable = (text, allowed, forbidden = []) =>
  chars(text).every((c) => allowed.has(c)) && !forbidden.some((f) => text.includes(f));

/** Words (or sentences) from `candidates` that are fully typable with the current pool. */
export const typableFrom = (candidates, allowed, forbidden = []) =>
  candidates.filter((c) => isTypable(c, allowed, forbidden));

/** Characters introduced by the given keys (base layer). */
export const charsOfKeys = (layoutIdx, codes) => [
  ...new Set(codes.flatMap((code) => chars(requireKey(layoutIdx, code).base))),
];

export const charsOfShiftKeys = (layoutIdx, codes) => [
  ...new Set(codes.flatMap((code) => chars(requireKey(layoutIdx, code).shift))),
];
