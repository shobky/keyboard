import { describe, expect, it } from 'vitest';
import { lessonKeyAction, resultKeyAction } from './lessonKeys';

const ev = (key: string, code = '', mods: { ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean } = {}) => ({
  key,
  code,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  ...mods,
});

describe('lessonKeyAction', () => {
  it('lets every key through before the lesson starts', () => {
    expect(lessonKeyAction(ev('Tab'), false)).toBeNull();
    expect(lessonKeyAction(ev('Enter'), false)).toBeNull();
  });

  it('restarts on Tab and swallows Enter once started', () => {
    expect(lessonKeyAction(ev('Tab'), true)).toBe('restart');
    expect(lessonKeyAction(ev('Enter'), true)).toBe('swallow');
  });

  it('ignores other keys and modified keys', () => {
    expect(lessonKeyAction(ev('a'), true)).toBeNull();
    expect(lessonKeyAction(ev('Tab', '', { altKey: true }), true)).toBeNull();
    expect(lessonKeyAction(ev('Enter', '', { ctrlKey: true }), true)).toBeNull();
  });
});

describe('resultKeyAction', () => {
  it('maps Enter, Tab and Escape', () => {
    expect(resultKeyAction(ev('Enter', 'Enter'))).toBe('next');
    expect(resultKeyAction(ev('Tab', 'Tab'))).toBe('retry');
    expect(resultKeyAction(ev('Escape', 'Escape'))).toBe('map');
  });

  it('retries on the physical R key in any layout', () => {
    expect(resultKeyAction(ev('r', 'KeyR'))).toBe('retry');
    expect(resultKeyAction(ev('ق', 'KeyR'))).toBe('retry');
  });

  it('leaves Ctrl+R and other keys alone', () => {
    expect(resultKeyAction(ev('r', 'KeyR', { ctrlKey: true }))).toBeNull();
    expect(resultKeyAction(ev('r', 'KeyR', { metaKey: true }))).toBeNull();
    expect(resultKeyAction(ev('a', 'KeyA'))).toBeNull();
  });
});
