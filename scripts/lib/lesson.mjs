// Lesson factory + shared build context helpers.
import { createRng, hashSeed } from './prng.mjs';

/** Independent rng per lesson so editing one lesson never reshuffles the others. */
export const rngFor = (ctx, sectionId, key) => createRng(hashSeed(`${ctx.course.id}:${sectionId}:${key}`));

/**
 * Build a lesson draft. `pool` is the unlock state *when the lesson is taken*.
 * Numbering / ids are assigned later by the assembler.
 */
export const makeLesson = ({
  key,
  type,
  title,
  text,
  pool,
  newKeys = [],
  scored = true,
  targets,
  hold,
  shift,
  meta,
}) => ({
  key,
  type,
  title,
  newKeys,
  pool,
  text,
  scored,
  targets: scored ? targets : null,
  ...(hold ? { hold } : {}),
  ...(shift?.length ? { shift } : {}),
  ...(meta ? { meta } : {}),
});

export const labelList = (labels) => labels.join(' & ');
