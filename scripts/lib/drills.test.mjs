import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from './prng.mjs';
import { drillText, introText, wordsText } from './drills.mjs';

test('same seed gives identical drills', () => {
  const opts = { focus: ['a', 'b'], rest: ['c'], targetLength: 40 };
  assert.equal(drillText(createRng(7), opts), drillText(createRng(7), opts));
});

test('every focus token appears and forbidden sequences never do', () => {
  const text = drillText(createRng(3), { focus: ['ل', 'ا'], rest: [], targetLength: 200, forbidden: ['لا'] });
  assert.ok(text.includes('ل') && text.includes('ا'));
  assert.ok(!text.includes('لا'));
});

test('ligature focus tokens are treated as a unit', () => {
  const words = ['سلام', 'كتاب', 'لا'];
  const text = wordsText(createRng(1), { words, focus: ['لا'], targetLength: 5, maxWords: 1 });
  assert.ok(['سلام', 'لا'].includes(text));
});

test('intro text repeats the glyph in triplets', () => {
  assert.equal(introText('ب', 2), 'ببب ببب');
});
