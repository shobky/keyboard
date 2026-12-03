/** Split text into code points (not UTF-16 units), so Arabic and astral characters stay whole. */
export const codePoints = (text: string): string[] => Array.from(text);

/**
 * NFKC turns presentation-form ligatures into their letters, e.g. U+FEFB (ﻻ) into ل + ا,
 * which is how lesson text stores them.
 */
export const normalizeInput = (key: string): string => key.normalize('NFKC');
