// Assemble a full course from an outline: run each section builder in order, then number and id the lessons.
import { buildKeysSection } from './sections/keys.mjs';
import { buildShiftSection } from './sections/shift.mjs';
import {
  buildDynamicSection,
  buildPassagesSection,
  buildPatternsSection,
  buildSentencesSection,
  buildTrickySection,
  buildWordsSection,
} from './sections/text.mjs';
import { emptyPool } from './pool.mjs';

const BUILDERS = {
  keys: buildKeysSection,
  shift: buildShiftSection,
  words: buildWordsSection,
  sentences: buildSentencesSection,
  patterns: buildPatternsSection,
  tricky: buildTrickySection,
  passages: buildPassagesSection,
  dynamic: buildDynamicSection,
};

const finalizeLesson = (courseId, sectionId, n, draft) => {
  const { key, pool, ...rest } = draft;
  return {
    id: `${courseId}.${sectionId}.${key}`,
    n,
    ...rest,
    allowedKeys: pool.base,
    allowedShift: pool.shift,
  };
};

/** Pure: (outline, layout, words, texts) -> course JSON. */
export const buildCourse = ({ course, layout, words, texts }) => {
  const ctx = { course, layout, words, texts };
  let pool = emptyPool();
  let n = 0;
  const sections = course.sections.map((section) => {
    const build = BUILDERS[section.kind];
    if (!build) throw new Error(`Unknown section kind "${section.kind}" (${section.id})`);
    const result = build(ctx, section, pool);
    pool = result.pool;
    const lessons = result.lessons.map((draft) => finalizeLesson(course.id, section.id, ++n, draft));
    return { id: section.id, title: section.title, kind: section.kind, lessons };
  });
  return {
    id: course.id,
    language: course.language,
    rtl: layout.rtl,
    layout: layout.id,
    title: course.title,
    version: 1,
    lessonCount: n,
    sections,
  };
};
