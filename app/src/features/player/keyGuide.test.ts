import { describe, expect, it } from 'vitest';
import ar101 from '@content/layouts/ar-101.json';
import qwerty from '@content/layouts/en-qwerty.json';
import type { Layout } from '../../content/types';
import { fingerName, keyFor, keyForCode } from './keyGuide';

const ar = ar101 as Layout;
const en = qwerty as Layout;

describe('keyFor', () => {
  it('finds unshifted keys', () => {
    expect(keyFor(ar, 'ب')?.key.code).toBe('KeyF');
    expect(keyFor(ar, 'ب')?.shift).toBeNull();
    expect(keyFor(ar, ' ')?.key.code).toBe('Space');
  });

  it('uses the opposite hand Shift', () => {
    expect(keyFor(ar, 'أ')).toMatchObject({ key: { code: 'KeyH' }, shift: 'ShiftLeft' });
    expect(keyFor(en, 'F')).toMatchObject({ key: { code: 'KeyF' }, shift: 'ShiftRight' });
  });

  it('returns null for unknown or missing characters', () => {
    expect(keyFor(ar, undefined)).toBeNull();
    expect(keyFor(ar, '☃')).toBeNull();
  });
});

describe('keyForCode', () => {
  it('reads newKeys entries', () => {
    expect(keyForCode(en, 'Shift+KeyH')).toMatchObject({ key: { code: 'KeyH' }, shift: 'ShiftLeft' });
    expect(keyForCode(ar, 'KeyJ')).toMatchObject({ key: { base: 'ت' }, shift: null });
    expect(keyForCode(ar, 'Nope')).toBeNull();
  });

  it('names fingers', () => {
    expect(fingerName('L-index')).toBe('left index finger');
  });
});
