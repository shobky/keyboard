#!/usr/bin/env node
// Build content/courses/<id>.json from the outlines in scripts/outlines/.
// Usage: node scripts/build-course.mjs [ar|en ...]
import { buildCourse } from './lib/course.mjs';
import { indexLayout } from './lib/layout.mjs';
import { readJson, writeJson } from './lib/io.mjs';
import ar from './outlines/ar.mjs';
import en from './outlines/en.mjs';

const OUTLINES = { ar, en };

const loadInputs = (course) => ({
  course,
  layout: indexLayout(readJson(`content/layouts/${course.layout}.json`)),
  words: [...new Set(readJson(`content/words/${course.language}-common.json`).words)],
  texts: readJson(`content/texts/${course.language}.json`),
});

const summarize = (built, outline) =>
  built.sections
    .map((s) => {
      const want = outline.sections.find((o) => o.id === s.id)?.lessons;
      const gap = want && want > s.lessons.length ? `  (requested ${want}: not enough typable content)` : '';
      return `  ${s.id.padEnd(10)} ${String(s.lessons.length).padStart(3)} lessons${gap}`;
    })
    .join('\n');

const requested = process.argv.slice(2);
const ids = requested.length ? requested : Object.keys(OUTLINES);

for (const id of ids) {
  const outline = OUTLINES[id];
  if (!outline) throw new Error(`Unknown course "${id}". Known: ${Object.keys(OUTLINES).join(', ')}`);
  const built = buildCourse(loadInputs(outline));
  writeJson(`content/courses/${id}.json`, built);
  console.log(`${id}: ${built.lessonCount} lessons\n${summarize(built, outline)}`);
}
