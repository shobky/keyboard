#!/usr/bin/env node
// Validate layouts, word lists, texts and built courses. Exit code 1 on any error.
import { indexLayout } from './lib/layout.mjs';
import { readJson } from './lib/io.mjs';
import { validateCourse, validateTexts } from './lib/validate.mjs';

const COURSES = [
  { id: 'ar', layout: 'ar-101' },
  { id: 'en', layout: 'en-qwerty' },
];

let failed = 0;
for (const { id, layout } of COURSES) {
  const layoutIdx = indexLayout(readJson(`content/layouts/${layout}.json`));
  const words = readJson(`content/words/${id}-common.json`).words;
  const texts = readJson(`content/texts/${id}.json`);
  const course = readJson(`content/courses/${id}.json`);

  const dupWords = words.filter((w, i) => words.indexOf(w) !== i);
  const errors = [...validateTexts(layoutIdx, { words, texts }), ...validateCourse(course, layoutIdx)];
  const chars = course.sections.flatMap((s) => s.lessons).reduce((n, l) => n + (l.text ? [...l.text].length : 0), 0);

  console.log(
    `[${id}] ${course.lessonCount} lessons, ${chars} chars of text, ${new Set(words).size} words (${dupWords.length} duplicate entries ignored)`,
  );
  errors.forEach((e) => console.error(`  ✗ ${e}`));
  failed += errors.length;
}

if (failed) {
  console.error(`\n${failed} problem(s) found.`);
  process.exit(1);
}
console.log('\nAll content valid.');
