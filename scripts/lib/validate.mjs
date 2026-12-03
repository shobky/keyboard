// Pure validation of a built course against its layout. Returns a list of error strings (empty = valid).
import { chars, indexLayout, isLetter, isLigatureKey } from './layout.mjs';
import { allowedChars } from './pool.mjs';

const LIMITS = { scoredMin: 20, scoredMax: 700, introMin: 8, minDistinctWords: 4 };
const TYPES = new Set([
  'intro',
  'practice',
  'words',
  'review',
  'anchor',
  'travel',
  'sentences',
  'patterns',
  'tricky',
  'passage',
  'dynamic',
]);

const lessonErrors = (layoutIdx, lesson) => {
  const errs = [];
  const at = (msg) => errs.push(`${lesson.id}: ${msg}`);
  if (!TYPES.has(lesson.type)) at(`unknown type "${lesson.type}"`);
  if (lesson.type === 'dynamic') return errs;

  const pool = { base: lesson.allowedKeys, shift: lesson.allowedShift };
  for (const code of [...pool.base, ...pool.shift]) if (!layoutIdx.byCode.has(code)) at(`unknown key ${code}`);
  if (errs.length) return errs;

  const allowed = allowedChars(layoutIdx, pool);
  const text = lesson.text ?? '';
  const bad = [...new Set(chars(text).filter((c) => !allowed.has(c)))];
  if (bad.length) at(`text uses locked characters: ${bad.join(' ')}`);

  for (const key of layoutIdx.keys.filter((k) => isLigatureKey(k) && !pool.base.includes(k.code))) {
    if (text.includes(key.base)) at(`text contains ligature "${key.base}" before key ${key.code} is introduced`);
  }

  if (/\s{2,}|^\s|\s$/.test(text)) at('text has leading/trailing/double whitespace');
  const min = lesson.scored ? LIMITS.scoredMin : LIMITS.introMin;
  if (chars(text).length < min || chars(text).length > LIMITS.scoredMax)
    at(`text length ${chars(text).length} outside ${min}..${LIMITS.scoredMax}`);

  if (lesson.type === 'words' && new Set(text.split(' ')).size < LIMITS.minDistinctWords)
    at('word lesson has too few distinct words');

  if (lesson.scored) {
    const t = lesson.targets;
    if (!t || t.minAcc < 50 || t.minAcc > 100 || t.minWpm < 1 || t.goalWpm < t.minWpm)
      at(`bad targets ${JSON.stringify(t)}`);
  } else if (lesson.targets !== null) at('unscored lesson must have targets: null');
  return errs;
};

const introducedKeys = (course) =>
  course.sections.flatMap((s) => s.lessons).flatMap((l) => (l.type === 'intro' ? l.newKeys : []));

const courseErrors = (course, layoutIdx) => {
  const errs = [];
  const lessons = course.sections.flatMap((s) => s.lessons);
  const ids = lessons.map((l) => l.id);
  if (new Set(ids).size !== ids.length) errs.push('duplicate lesson ids');
  lessons.forEach((l, i) => {
    if (l.n !== i + 1) errs.push(`${l.id}: n=${l.n}, expected ${i + 1}`);
  });
  if (course.lessonCount !== lessons.length) errs.push('lessonCount mismatch');

  const intro = introducedKeys(course);
  const dupes = intro.filter((k, i) => intro.indexOf(k) !== i);
  if (dupes.length) errs.push(`keys introduced more than once: ${[...new Set(dupes)].join(', ')}`);

  const baseIntroduced = new Set(intro.filter((k) => !k.startsWith('Shift+')));
  const missing = layoutIdx.keys
    .filter((k) => isLetter(k.base.replace(/\s/g, '')) && !baseIntroduced.has(k.code))
    .map((k) => k.code);
  if (missing.length) errs.push(`letter keys never introduced: ${missing.join(', ')}`);

  // The unlock pool must only ever grow.
  lessons.reduce((prev, l) => {
    if (l.type === 'dynamic') return prev;
    if (prev.some((c) => !l.allowedKeys.includes(c))) errs.push(`${l.id}: allowedKeys shrank`);
    return l.allowedKeys;
  }, []);
  return errs;
};

export const validateCourse = (course, layout) => {
  const layoutIdx = layout.byCode ? layout : indexLayout(layout);
  const lessons = course.sections.flatMap((s) => s.lessons);
  return [...courseErrors(course, layoutIdx), ...lessons.flatMap((l) => lessonErrors(layoutIdx, l))];
};

/** Content files: every word / sentence must be typable on *some* layer of the layout. */
export const validateTexts = (layout, { words, texts }) => {
  const layoutIdx = layout.byCode ? layout : indexLayout(layout);
  const all = new Set([' ']);
  layoutIdx.keys.forEach((k) => {
    chars(k.base).forEach((c) => all.add(c));
    chars(k.shift).forEach((c) => all.add(c));
  });
  const strings = [
    ...words.map((w) => ['word', w]),
    ...texts.sentences.map((s) => ['sentence', s]),
    ...texts.passages.map((p) => ['passage ' + p.id, p.text]),
    ...texts.tricky.flatMap((t) => [
      ...t.words.map((w) => [`tricky ${t.id} word`, w]),
      ...(t.sentences ?? []).map((s) => [`tricky ${t.id} sentence`, s]),
    ]),
  ];
  return strings.flatMap(([kind, s]) => {
    const bad = [...new Set(chars(s).filter((c) => !all.has(c)))];
    return bad.length ? [`${kind} "${s}" has untypable characters: ${bad.join(' ')}`] : [];
  });
};
