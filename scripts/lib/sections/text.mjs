// Content-driven sections: words, sentences, patterns, tricky words, passages, dynamic.
// None of these unlock keys; they only use what is already in the pool.
import { chars } from '../layout.mjs';
import { allowedChars, forbiddenSequences, isTypable, typableFrom } from '../pool.mjs';
import { patternDrill, trickyText, wordsText } from '../drills.mjs';
import { shuffle } from '../prng.mjs';
import { makeLesson, rngFor } from '../lesson.mjs';
import { makeTitle } from '../titles.mjs';

const context = (ctx, pool) => ({
  allowed: allowedChars(ctx.layout, pool),
  forbidden: forbiddenSequences(ctx.layout, pool),
});

/** Sentences that start with one capital and have no other capitals can be lower-cased for pre-Shift lessons. */
const lowerable = (s) => /^[A-Z][^A-Z]*$/.test(s);

export const buildWordsSection = (ctx, section, pool) => {
  const { allowed, forbidden } = context(ctx, pool);
  const typable = shuffle(rngFor(ctx, section.id, 'pool'), typableFrom(ctx.words, allowed, forbidden));
  const lessons = [];
  let cursor = 0;
  for (let i = 0; i < section.lessons; i++) {
    const words = [];
    let length = 0;
    while (cursor < typable.length && length < (section.targetLength ?? 100)) {
      words.push(typable[cursor]);
      length += chars(typable[cursor]).length + 1;
      cursor += 1;
    }
    if (words.length < 6) break;
    lessons.push(
      makeLesson({
        key: `words${i + 1}`,
        type: 'words',
        title: makeTitle('wordsSet', String(i + 1)),
        pool,
        targets: section.targets,
        text: words.join(' '),
      }),
    );
  }
  return { lessons, pool };
};

export const buildSentencesSection = (ctx, section, pool) => {
  const { allowed, forbidden } = context(ctx, pool);
  const must = section.mustMatch ? new RegExp(section.mustMatch, 'u') : null;
  const mustNot = section.mustNotMatch ? new RegExp(section.mustNotMatch, 'u') : null;
  const prepared = ctx.texts.sentences
    .map((s) => (section.lowercase && lowerable(s) ? s.toLowerCase() : s))
    .filter((s) => isTypable(s, allowed, forbidden) && (!must || must.test(s)) && (!mustNot || !mustNot.test(s)));
  const sorted = shuffle(rngFor(ctx, section.id, 'pool'), [...new Set(prepared)]).sort((a, b) => a.length - b.length);
  const per = section.perLesson ?? 3;
  const count = Math.min(section.lessons, Math.floor(sorted.length / per));
  const lessons = Array.from({ length: count }, (_, i) =>
    makeLesson({
      key: `sentences${i + 1}`,
      type: 'sentences',
      title: makeTitle('sentences', String(i + 1)),
      pool,
      targets: section.targets,
      text: sorted.slice(i * per, (i + 1) * per).join(' '),
    }),
  );
  return { lessons, pool };
};

export const buildPatternsSection = (ctx, section, pool) => {
  const { allowed, forbidden } = context(ctx, pool);
  const letters = [...allowed].filter((c) => c !== ' ' && /\p{L}/u.test(c));
  const patterns = ctx.texts.patterns.list.filter(
    (p, i, all) => all.indexOf(p) === i && isTypable(p, allowed, forbidden),
  );
  const per = section.perLesson ?? 3;
  const lessons = [];
  for (let i = 0; i < patterns.length; i += per) {
    const group = patterns.slice(i, i + per);
    const label = group.join(' ');
    const n = i / per + 1;
    lessons.push(
      makeLesson({
        key: `p${n}-drill`,
        type: 'patterns',
        title: makeTitle('patterns', label),
        pool,
        targets: section.targets,
        text: patternDrill(rngFor(ctx, section.id, `p${n}-drill`), { patterns: group, letters, targetLength: 70 }),
      }),
    );
    const words = typableFrom(ctx.words, allowed, forbidden).filter((w) => group.some((p) => w.includes(p)));
    if (words.length >= 5) {
      lessons.push(
        makeLesson({
          key: `p${n}-words`,
          type: 'words',
          title: makeTitle('patternWords', label),
          pool,
          targets: section.targets,
          text: wordsText(rngFor(ctx, section.id, `p${n}-words`), { words, targetLength: 90 }),
        }),
      );
    }
  }
  return { lessons, pool };
};

export const buildTrickySection = (ctx, section, pool) => {
  const { allowed, forbidden } = context(ctx, pool);
  const lessons = ctx.texts.tricky.flatMap((item) => {
    const words = item.words.filter((w) => isTypable(w, allowed, forbidden));
    const sentences = (item.sentences ?? []).filter((s) => isTypable(s, allowed, forbidden));
    if (new Set(words).size < 2) return [];
    return [
      makeLesson({
        key: `tricky-${item.id}`,
        type: 'tricky',
        title: { en: `Tricky words: ${item.title.en}`, ar: `كلمات مربكة: ${item.title.ar}` },
        pool,
        targets: section.targets,
        text: trickyText({ words, sentences }),
      }),
    ];
  });
  return { lessons, pool };
};

export const buildPassagesSection = (ctx, section, pool) => {
  const { allowed, forbidden } = context(ctx, pool);
  const lessons = ctx.texts.passages
    .filter((p) => isTypable(p.text, allowed, forbidden))
    .map((p) =>
      makeLesson({
        key: `passage-${p.id}`,
        type: 'passage',
        title: { en: `Read & type: ${p.title.en}`, ar: `اقرأ واكتب: ${p.title.ar}` },
        pool,
        targets: section.targets,
        text: p.text,
      }),
    );
  return { lessons, pool };
};

/** Placeholder: the app generates this lesson's text at runtime from the learner's weakest keys. */
export const buildDynamicSection = (_ctx, section, pool) => ({
  lessons: [
    makeLesson({
      key: 'dynamic',
      type: 'dynamic',
      title: makeTitle('dynamic'),
      pool,
      targets: section.targets,
      text: null,
      meta: { generator: 'weak-keys', targetLength: 120 },
    }),
  ],
  pool,
});
