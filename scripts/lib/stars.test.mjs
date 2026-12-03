import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accuracyFrom, computeStars, wpmFrom } from './stars.mjs';

const T = { minAcc: 80, minWpm: 5, goalWpm: 10 };

test('wpm uses 5 chars = 1 word', () => {
  assert.equal(wpmFrom(50, 60000), 10);
  assert.equal(wpmFrom(50, 0), 0);
});

test('accuracy handles zero keystrokes', () => {
  assert.equal(accuracyFrom(0, 0), 100);
  assert.equal(accuracyFrom(9, 10), 90);
});

test('fails below minimum accuracy or speed', () => {
  assert.deepEqual(computeStars({ accuracy: 79, wpm: 20 }, T), { stars: 0, passed: false, platinum: false });
  assert.equal(computeStars({ accuracy: 99, wpm: 4.9 }, T).passed, false);
});

test('one star at the minimums, accuracy-capped at two below 90%', () => {
  assert.equal(computeStars({ accuracy: 85, wpm: 5 }, T).stars, 1);
  assert.equal(computeStars({ accuracy: 85, wpm: 50 }, T).stars, 2);
});

test('five stars needs the goal speed and 97% accuracy; platinum needs 100%', () => {
  assert.equal(computeStars({ accuracy: 97, wpm: 10 }, T).stars, 5);
  assert.equal(computeStars({ accuracy: 96, wpm: 10 }, T).stars, 4);
  assert.equal(computeStars({ accuracy: 97, wpm: 10 }, T).platinum, false);
  assert.equal(computeStars({ accuracy: 100, wpm: 10 }, T).platinum, true);
});

test('speed tiers sit at 25/50/75/100% between min and goal', () => {
  const at = (wpm) => computeStars({ accuracy: 100, wpm }, T).stars;
  assert.deepEqual([5, 6.25, 7.5, 8.75, 10].map(at), [1, 2, 3, 4, 5]);
});

test('goal equal to min gives full speed credit', () => {
  assert.equal(computeStars({ accuracy: 100, wpm: 8 }, { minAcc: 80, minWpm: 8, goalWpm: 8 }).stars, 5);
});
