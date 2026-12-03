export type Box = { readonly left: number; readonly top: number; readonly width: number; readonly height: number };
export type CaretPos = { readonly x: number; readonly y: number; readonly height: number };

/**
 * Caret position relative to the container. The caret sits at the inline-start edge of the current
 * letter: its left edge in LTR, its right edge in RTL. When the text is finished (no current letter),
 * pass the last letter and `after = true` to put the caret at its inline-end edge.
 */
export const caretPos = (letter: Box, container: Box, rtl: boolean, after: boolean): CaretPos => {
  const startEdge = rtl ? letter.left + letter.width : letter.left;
  const endEdge = rtl ? letter.left : letter.left + letter.width;
  return { x: (after ? endEdge : startEdge) - container.left, y: letter.top - container.top, height: letter.height };
};

/**
 * The direction a letter renders in. Digits and Latin letters run left to right even inside RTL text,
 * so the caret must use the letter's own direction, not the course's. Spaces and punctuation follow the course.
 */
export const charIsRtl = (ch: string, courseRtl: boolean): boolean => {
  if (/\p{Script=Arabic}/u.test(ch) && !/\p{Nd}/u.test(ch)) return true;
  if (/[\p{Script=Latin}\p{Nd}]/u.test(ch)) return false;
  return courseRtl;
};

/** Glide only along a line; jump when the caret changes line. */
export const shouldGlide = (prev: CaretPos | null, next: CaretPos): boolean =>
  prev !== null && Math.abs(prev.y - next.y) < 1;
