import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCourse } from './course.mjs';
import { indexLayout } from './layout.mjs';
import { readJson } from './io.mjs';
import { validateCourse } from './validate.mjs';
import ar from '../outlines/ar.mjs';
import en from '../outlines/en.mjs';

const inputs = (course) => ({
  course,
  layout: indexLayout(readJson(`content/layouts/${course.layout}.json`)),
  words: [...new Set(readJson(`content/words/${course.language}-common.json`).words)],
  texts: readJson(`content/texts/${course.language}.json`),
});

for (const outline of [ar, en]) {
  test(`${outline.id}: build is deterministic and valid`, () => {
    const a = buildCourse(inputs(outline));
    const b = buildCourse(inputs(outline));
    assert.deepEqual(a, b);
    assert.deepEqual(validateCourse(a, inputs(outline).layout), []);
    assert.ok(a.lessonCount > 150);
  });
}

test('ar: لا is never typed before its key is introduced', () => {
  const course = buildCourse(inputs(ar));
  const lessons = course.sections.flatMap((s) => s.lessons);
  const bIndex = lessons.findIndex((l) => l.newKeys.includes('KeyB'));
  assert.ok(bIndex > 0);
  lessons.slice(0, bIndex).forEach((l) => assert.ok(!l.text.includes('لا'), l.id));
});

test('validator catches a locked character', () => {
  const course = buildCourse(inputs(en));
  course.sections[0].lessons[2].text += ' z';
  const errors = validateCourse(course, inputs(en).layout);
  assert.ok(errors.some((e) => e.includes('locked characters')));
});
