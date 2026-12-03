// Pure text generators for drill-style lessons. All randomness comes from the injected rng.
import { randInt, shuffle, weightedPick } from './prng.mjs';
import { chars } from './layout.mjs';

/** "ببب ببب ببب ..." — the score-free key introduction. */
export const introText = (glyph, groups = 8) => Array(groups).fill(glyph.repeat(3)).join(' ');

/** Alternating intro for a shifted glyph: "A a A a ..." style, given the pair to alternate. */
export const alternatingIntro = (first, second, pairs = 8) => Array(pairs).fill(`${first}${second}`).join(' ');

const MAX_TOKEN_TRIES = 50;

/** Random token that avoids any `forbidden` substring (e.g. a ligature whose key is not unlocked yet). */
const buildToken = (rng, pool, weights, minLen, maxLen, forbidden) => {
  for (let attempt = 0; attempt < MAX_TOKEN_TRIES; attempt++) {
    const len = randInt(rng, minLen, maxLen);
    const token = Array.from({ length: len }, () => weightedPick(rng, pool, weights)).join('');
    if (!forbidden.some((f) => token.includes(f))) return token;
  }
  return pool[0].repeat(minLen);
};

/**
 * Random letter-combination tokens until the text reaches `targetLength`.
 * `focus` characters get `focusWeight` times the weight of `rest` characters.
 * Every focus character is guaranteed to appear at least once.
 */
export const drillText = (
  rng,
  { focus, rest = [], targetLength, minLen = 2, maxLen = 4, focusWeight = 4, forbidden = [] },
) => {
  const pool = [...focus, ...rest.filter((c) => !focus.includes(c))];
  const weights = pool.map((c) => (focus.includes(c) ? focusWeight : 1));
  const tokens = [];
  let length = 0;
  while (length < targetLength) {
    const token = buildToken(rng, pool, weights, minLen, maxLen, forbidden);
    tokens.push(token);
    length += token.length + 1;
  }
  const missing = focus.filter((c) => !tokens.some((t) => t.includes(c)));
  return [...tokens, ...missing.map((c) => c.repeat(2))].join(' ');
};

/** Pick distinct words, preferring ones that contain a focus token (a character or a ligature string), up to `targetLength` chars. */
export const wordsText = (rng, { words, focus = [], targetLength, maxWords = 40 }) => {
  const hasFocus = (w) => focus.some((f) => w.includes(f));
  const preferred = shuffle(rng, words.filter(hasFocus));
  const others = shuffle(
    rng,
    words.filter((w) => !hasFocus(w)),
  );
  const ordered = focus.length ? [...preferred, ...others] : others;
  const picked = [];
  let length = 0;
  for (const word of ordered) {
    if (length >= targetLength || picked.length >= maxWords) break;
    picked.push(word);
    length += chars(word).length + 1;
  }
  return picked.join(' ');
};

/** Repeat each pattern with random neighbours: "الب تال ..." */
export const patternDrill = (rng, { patterns, letters, targetLength }) => {
  const tokens = [];
  let length = 0;
  while (length < targetLength) {
    const p = patterns[tokens.length % patterns.length];
    const x = letters[Math.floor(rng() * letters.length)];
    const token = rng() < 0.5 ? `${x}${p}` : `${p}${x}`;
    tokens.push(token);
    length += chars(token).length + 1;
  }
  return tokens.join(' ');
};

/** Interleave tricky words so confusable pairs alternate: a b a b ... */
export const trickyText = ({ words, sentences = [], repeats = 2 }) => {
  const drilled = Array.from({ length: repeats }, () => words)
    .flat()
    .join(' ');
  return [drilled, ...sentences].join(' ');
};
