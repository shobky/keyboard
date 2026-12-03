// Pure helpers over a keyboard layout (content/layouts/*.json).

/** Split a string into code points (safe for Arabic combining marks). */
export const chars = (str) => [...str];

export const indexLayout = (layout) => ({
  ...layout,
  byCode: new Map(layout.keys.map((key) => [key.code, key])),
});

export const requireKey = (layoutIdx, code) => {
  const key = layoutIdx.byCode.get(code);
  if (!key) throw new Error(`Unknown key code "${code}" in layout ${layoutIdx.id}`);
  return key;
};

export const handOf = (key) => (key.finger.startsWith('L') ? 'left' : 'right');

/** Opposite-hand Shift for a key (touch-typing rule). */
export const shiftSideFor = (key) => (handOf(key) === 'left' ? 'ShiftRight' : 'ShiftLeft');

/** A ligature key outputs more than one character without Shift (e.g. Arabic لا). */
export const isLigatureKey = (key) => chars(key.base).length > 1;

export const isLetter = (str) => /^\p{L}+$/u.test(str);

/** Display label of a key for titles: the base glyph (upper-cased for Latin). */
export const labelOf = (key) => (/^[a-z]$/.test(key.base) ? key.base.toUpperCase() : key.base);

/** Keys of a given hand. */
export const keysOfHand = (layoutIdx, hand) => layoutIdx.keys.filter((k) => k.row !== 'space' && handOf(k) === hand);
