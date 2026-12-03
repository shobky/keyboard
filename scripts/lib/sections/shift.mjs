// "shift" sections: Shift-layer characters (capitals, hamza forms, punctuation), always with the opposite-hand Shift.
import { requireKey, shiftSideFor } from '../layout.mjs';
import { allowedChars, forbiddenSequences, typableFrom, unlockShift } from '../pool.mjs';
import { alternatingIntro, drillText, introText, wordsText } from '../drills.mjs';
import { shuffle } from '../prng.mjs';
import { labelList, makeLesson, rngFor } from '../lesson.mjs';
import { makeTitle } from '../titles.mjs';

/** Alternate shifted/unshifted only when the unshifted glyph is already learned (e.g. not for the digit row). */
const baseUnlocked = (ctx, pool, key) => allowedChars(ctx.layout, pool).has(key.base);

const capitalize = (word) => word.charAt(0).toUpperCase() + word.slice(1);

const candidateWords = (ctx) =>
  ctx.course.capitalizedWords ? [...ctx.words, ...ctx.words.map(capitalize)] : ctx.words;

const shiftGroupLessons = (ctx, section, gi, group, prior, pool) => {
  const id = `s${gi + 1}`;
  const targets = section.targets;
  const newChars = [...new Set(group.map((code) => requireKey(ctx.layout, code).shift))];
  const labels = labelList(group.map((code) => requireKey(ctx.layout, code).shift));
  const sides = [...new Set(group.map((code) => shiftSideFor(requireKey(ctx.layout, code))))];
  const allowed = allowedChars(ctx.layout, pool);
  const forbidden = forbiddenSequences(ctx.layout, pool);
  const rest = [...allowedChars(ctx.layout, prior)].filter((c) => c !== ' ' && !newChars.includes(c));
  const lessons = [];

  group.forEach((code) => {
    const key = requireKey(ctx.layout, code);
    lessons.push(
      makeLesson({
        key: `${id}-intro-${code}`,
        type: 'intro',
        title: makeTitle('shiftIntro', key.shift),
        pool,
        newKeys: [`Shift+${code}`],
        scored: false,
        shift: [shiftSideFor(key)],
        text: baseUnlocked(ctx, pool, key) ? alternatingIntro(key.shift, key.base, 8) : introText(key.shift, 8),
      }),
    );
  });

  lessons.push(
    makeLesson({
      key: `${id}-practice`,
      type: 'practice',
      title: makeTitle('mix', labels),
      pool,
      targets,
      shift: sides,
      text: drillText(rngFor(ctx, section.id, `${id}-practice`), {
        focus: newChars,
        rest: rest.slice(0, 14),
        targetLength: 60,
        forbidden,
      }),
    }),
  );

  const words = shuffle(
    rngFor(ctx, section.id, `${id}-wordpool`),
    typableFrom(candidateWords(ctx), allowed, forbidden).filter((w) => newChars.some((f) => w.includes(f))),
  ).slice(0, 14);
  if (words.length >= 5) {
    lessons.push(
      makeLesson({
        key: `${id}-words`,
        type: 'words',
        title: makeTitle('words', labels),
        pool,
        targets,
        shift: sides,
        text: wordsText(rngFor(ctx, section.id, `${id}-words`), { words, focus: newChars, targetLength: 90 }),
      }),
    );
  }

  lessons.push(
    makeLesson({
      key: `${id}-review`,
      type: 'review',
      title: makeTitle('review', labels),
      pool,
      targets,
      shift: sides,
      text: drillText(rngFor(ctx, section.id, `${id}-review`), { focus: newChars, rest, targetLength: 60, forbidden }),
    }),
  );
  return lessons;
};

export const buildShiftSection = (ctx, section, pool0) => {
  let pool = pool0;
  const lessons = [];
  section.groups.forEach((group, gi) => {
    const prior = pool;
    pool = unlockShift(pool, group);
    lessons.push(...shiftGroupLessons(ctx, section, gi, group, prior, pool));
  });
  return { lessons, pool };
};
