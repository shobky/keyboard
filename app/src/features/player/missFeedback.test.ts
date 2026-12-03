import { describe, expect, it } from 'vitest';
import { createState, reduce, type EngineOptions, type EngineState } from '../../engine';
import { missFeedback } from './missFeedback';

const BLOCK: EngineOptions = { blockOnError: true, backspace: true };
const typeAll = (chars: string[]): EngineState =>
  chars.reduce((s, ch, i) => reduce(s, { type: 'char', ch, t: 1000 + i }, BLOCK), createState('بتب'));

describe('missFeedback', () => {
  it('is still before any keystroke', () => {
    expect(missFeedback(createState('بت'))).toEqual({ tick: 0, shaking: false });
  });

  it('shakes right after a miss', () => {
    expect(missFeedback(typeAll(['ت']))).toEqual({ tick: 1, shaking: true });
  });

  it('stops shaking once a correct key follows', () => {
    expect(missFeedback(typeAll(['ت', 'ب', 'ت']))).toEqual({ tick: 1, shaking: false });
  });

  it('counts each new miss', () => {
    expect(missFeedback(typeAll(['ت', 'ت']))).toEqual({ tick: 2, shaking: true });
  });
});
