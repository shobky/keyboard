// "keys" sections: introduce new physical keys, two at a time (TypingClub-style cycle):
// intro (score-free) -> practice -> mixed practice -> words -> review, then optional anchor/travel lessons.
import { chars, handOf, labelOf, requireKey } from '../layout.mjs';
import { allowedChars, charsOfKeys, forbiddenSequences, typableFrom, unlockBase } from '../pool.mjs';
import { drillText, introText, wordsText } from '../drills.mjs';
import { shuffle } from '../prng.mjs';
import { labelList, makeLesson, rngFor } from '../lesson.mjs';
import { makeTitle } from '../titles.mjs';

const INTRO_GROUPS = 8;
const WORD_MIN_PER_LESSON = 5;

const introGlyphText = (glyph) =>
  chars(glyph).length > 1 ? Array(10).fill(glyph).join(' ') : introText(glyph, INTRO_GROUPS);

/** Characters the drill may mix in: everything unlocked before this group (or only this section's, for `scope: "section"`). */
const restChars = (ctx, section, prior, sectionChars, newChars) => {
  const source =
    section.scope === 'section' ? sectionChars : [...allowedChars(ctx.layout, prior)].filter((c) => c !== ' ');
  return source.filter((c) => !newChars.includes(c));
};

const groupLessons = (ctx, section, gi, group, prior, pool, sectionChars) => {
  const id = `g${gi + 1}`;
  const targets = section.targets;
  // Focus tokens: the key's output (a single char, or a ligature string like "لا").
  const newChars = [...new Set(group.map((code) => requireKey(ctx.layout, code).base))];
  const labels = labelList(group.map((code) => labelOf(requireKey(ctx.layout, code))));
  const allowed = allowedChars(ctx.layout, pool);
  const forbidden = forbiddenSequences(ctx.layout, pool);
  const rest = restChars(ctx, section, prior, sectionChars, newChars);
  const lessons = [];

  group.forEach((code) => {
    const key = requireKey(ctx.layout, code);
    lessons.push(
      makeLesson({
        key: `${id}-intro-${code}`,
        type: 'intro',
        title: makeTitle('intro', labelOf(key)),
        text: introGlyphText(key.base),
        pool,
        newKeys: [code],
        scored: false,
      }),
    );
  });

  lessons.push(
    makeLesson({
      key: `${id}-practice`,
      type: 'practice',
      title: makeTitle('practice', labels),
      pool,
      targets,
      newKeys: [],
      text: drillText(rngFor(ctx, section.id, `${id}-practice`), {
        focus: newChars,
        rest: group.length > 1 ? [] : rest.slice(-6),
        targetLength: 56,
        forbidden,
      }),
    }),
  );

  if (rest.length) {
    lessons.push(
      makeLesson({
        key: `${id}-mix`,
        type: 'practice',
        title: makeTitle('mix', labels),
        pool,
        targets,
        text: drillText(rngFor(ctx, section.id, `${id}-mix`), { focus: newChars, rest, targetLength: 70, forbidden }),
      }),
    );
  }

  // Words that use at least one new key; split across up to two lessons so they never repeat.
  const focusWords = shuffle(
    rngFor(ctx, section.id, `${id}-wordpool`),
    typableFrom(ctx.words, allowed, forbidden).filter((w) => newChars.some((f) => w.includes(f))),
  );
  const half = Math.ceil(focusWords.length / 2);
  [focusWords.slice(0, Math.min(half, 14)), focusWords.slice(half, half + 14)].forEach((words, i) => {
    if (words.length < WORD_MIN_PER_LESSON) return;
    lessons.push(
      makeLesson({
        key: `${id}-words${i + 1}`,
        type: 'words',
        title: makeTitle('words', labels),
        pool,
        targets,
        text: wordsText(rngFor(ctx, section.id, `${id}-words${i + 1}`), { words, focus: newChars, targetLength: 90 }),
      }),
    );
  });

  const reviewPool = typableFrom(ctx.words, allowed, forbidden);
  const reviewRng = rngFor(ctx, section.id, `${id}-review`);
  const reviewWords =
    reviewPool.length >= 8 && section.scope !== 'section'
      ? wordsText(reviewRng, { words: reviewPool, focus: newChars, targetLength: 50 }) + ' '
      : '';
  lessons.push(
    makeLesson({
      key: `${id}-review`,
      type: 'review',
      title: makeTitle('review', labels),
      pool,
      targets,
      text: reviewWords + drillText(reviewRng, { focus: newChars, rest, targetLength: 50, forbidden }),
    }),
  );
  return lessons;
};

const anchorLessons = (ctx, section, pool) => {
  const allowed = allowedChars(ctx.layout, pool);
  const forbidden = forbiddenSequences(ctx.layout, pool);
  const handChars = (hand) =>
    pool.base
      .map((code) => requireKey(ctx.layout, code))
      .filter((k) => handOf(k) === hand)
      .flatMap((k) => chars(k.base))
      .filter((c) => allowed.has(c));
  const make = (hand, hold, kind) =>
    makeLesson({
      key: `anchor-${hand}`,
      type: 'anchor',
      title: makeTitle(kind),
      pool,
      hold,
      targets: section.targets,
      text: drillText(rngFor(ctx, section.id, `anchor-${hand}`), {
        focus: [...new Set(handChars(hand))],
        targetLength: 70,
        minLen: 2,
        maxLen: 4,
        focusWeight: 1,
        forbidden,
      }),
    });
  return [make('left', 'KeyJ', 'anchorLeft'), make('right', 'KeyF', 'anchorRight')];
};

const travelLessons = (ctx, section, pool) => {
  const forbidden = forbiddenSequences(ctx.layout, pool);
  const rows = new Set(['top', 'home', 'bottom']);
  const byFinger = new Map();
  pool.base
    .map((code) => requireKey(ctx.layout, code))
    .filter((k) => rows.has(k.row))
    .forEach((k) => {
      byFinger.set(k.finger, [...(byFinger.get(k.finger) ?? []), ...chars(k.base)]);
    });
  const make = (hand, kind) => {
    const rng = rngFor(ctx, section.id, `travel-${hand}`);
    const fingers = [...byFinger.entries()].filter(([f]) => f.startsWith(hand === 'left' ? 'L' : 'R'));
    const text = fingers
      .map(([, cs]) =>
        drillText(rng, { focus: [...new Set(cs)], targetLength: 22, minLen: 3, maxLen: 3, focusWeight: 1, forbidden }),
      )
      .join(' ');
    return makeLesson({
      key: `travel-${hand}`,
      type: 'travel',
      title: makeTitle(kind),
      pool,
      targets: section.targets,
      text,
    });
  };
  return [make('left', 'travelLeft'), make('right', 'travelRight')];
};

export const buildKeysSection = (ctx, section, pool0) => {
  let pool = pool0;
  let sectionChars = [];
  const lessons = [];
  section.groups.forEach((group, gi) => {
    const prior = pool;
    pool = unlockBase(pool, group);
    sectionChars = [...new Set([...sectionChars, ...charsOfKeys(ctx.layout, group)])];
    lessons.push(...groupLessons(ctx, section, gi, group, prior, pool, sectionChars));
  });
  if (section.anchor) lessons.push(...anchorLessons(ctx, section, pool));
  if (section.travel) lessons.push(...travelLessons(ctx, section, pool));
  return { lessons, pool };
};
