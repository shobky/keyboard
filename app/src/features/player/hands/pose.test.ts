import { describe, expect, it } from 'vitest';
import { centerOf, KEY_RECTS } from './geometry';
import { poseFor, type PoseTarget } from './pose';

const center = (code: string) => {
  const r = KEY_RECTS[code];
  if (!r) throw new Error(code);
  return centerOf(r);
};
const target = (code: string, finger: PoseTarget['finger'], shift: PoseTarget['shift'] = null): PoseTarget => ({
  code,
  finger,
  shift,
});

describe('poseFor', () => {
  it('rests every finger on the home row with nothing to press', () => {
    const pose = poseFor(null);
    expect(pose.active).toEqual([]);
    expect(pose.tips['L-index'].x).toBe(center('KeyF').x);
    expect(pose.tips['R-pinky'].x).toBe(center('Semicolon').x);
  });

  it('keeps the active finger on its home key', () => {
    const pose = poseFor(target('KeyJ', 'R-index'));
    expect(pose.active).toEqual(['R-index']);
    expect(pose.tips['R-index'].x).toBe(center('KeyJ').x);
  });

  it('reaches up to the top and number rows', () => {
    expect(poseFor(target('KeyR', 'L-index')).tips['L-index'].x).toBe(center('KeyR').x);
    const pose = poseFor(target('Digit8', 'R-middle'));
    expect(pose.tips['R-middle'].y).toBeLessThan(1);
    expect(pose.tips['R-ring'].x).toBe(center('KeyL').x);
  });

  it('sends the opposite pinky to Shift for a shifted character', () => {
    const pose = poseFor(target('KeyH', 'R-index', 'ShiftLeft'));
    expect(pose.active).toEqual(['R-index', 'L-pinky']);
    expect(pose.tips['L-pinky'].x).toBe(center('ShiftLeft').x);
    expect(pose.tips['R-pinky'].x).toBe(center('Semicolon').x);
  });

  it('presses Space with the right thumb', () => {
    const pose = poseFor(target('Space', 'thumb'));
    expect(pose.active).toEqual(['R-thumb']);
    expect(pose.tips['R-thumb'].y).toBeGreaterThan(4);
  });

  it('uses the left index for the لا ligature key (KeyB)', () => {
    const pose = poseFor(target('KeyB', 'L-index'));
    expect(pose.tips['L-index'].x).toBe(center('KeyB').x);
  });

  it('keeps a hold finger on its key while another finger moves', () => {
    const pose = poseFor(target('KeyK', 'R-middle'), { code: 'KeyG', finger: 'L-index' });
    expect(pose.tips['L-index'].x).toBe(center('KeyG').x);
    expect(pose.active).toEqual(['R-middle']);
  });
});
