import { describe, expect, it } from 'vitest';
import { createState, reduce, type EngineOptions } from '../engine';
import { keySoundFor } from './events';

const OPTS: EngineOptions = { blockOnError: true, backspace: true };
const type = (ch: string) => ({ type: 'char', ch, t: 1000 }) as const;

describe('keySoundFor', () => {
  it('clicks on a correct key', () => {
    const prev = createState('بت');
    expect(keySoundFor(prev, reduce(prev, type('ب'), OPTS))).toBe('click');
  });

  it('thocks on a wrong key', () => {
    const prev = createState('بت');
    expect(keySoundFor(prev, reduce(prev, type('ت'), OPTS))).toBe('error');
  });

  it('is silent on backspace', () => {
    const prev = reduce(createState('بت'), type('ب'), OPTS);
    expect(keySoundFor(prev, reduce(prev, { type: 'backspace', t: 1100 }, OPTS))).toBeNull();
  });

  it('is silent after the lesson finished', () => {
    const done = reduce(createState('ب'), type('ب'), OPTS);
    expect(keySoundFor(done, reduce(done, type('ب'), OPTS))).toBeNull();
  });
});
