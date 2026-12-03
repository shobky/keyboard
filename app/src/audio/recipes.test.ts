import { describe, expect, it } from 'vitest';
import { clickTones, completeTones, errorTones, type Tone } from './recipes';

const freqs = (tones: readonly Tone[]) => tones.map((t) => t.freq ?? 0);

describe('sound recipes', () => {
  it('varies the click with the injected rng', () => {
    const low = clickTones(() => 0);
    const high = clickTones(() => 0.999);
    expect(low[0]?.filterHz).not.toBe(high[0]?.filterHz);
    for (const tone of [...low, ...high]) expect(tone.duration).toBeLessThanOrEqual(0.035);
  });

  it('rises one note per star', () => {
    const tones = completeTones(3, true);
    expect(tones).toHaveLength(3);
    for (let i = 1; i < tones.length; i++) {
      expect(freqs(tones)[i]).toBeGreaterThan(freqs(tones)[i - 1] ?? 0);
      expect(tones[i]?.at).toBeGreaterThan(tones[i - 1]?.at ?? 0);
    }
  });

  it('falls when not passed', () => {
    const tones = completeTones(0, false);
    expect(tones).toHaveLength(2);
    expect(freqs(tones)[1]).toBeLessThan(freqs(tones)[0] ?? 0);
  });

  it('keeps every tone short and within gain', () => {
    const all = [...clickTones(() => 0.5), ...errorTones(), ...completeTones(5, true), ...completeTones(0, false)];
    for (const tone of all) {
      expect(tone.gain).toBeGreaterThan(0);
      expect(tone.gain).toBeLessThanOrEqual(1);
      expect(tone.duration).toBeLessThanOrEqual(0.25);
      expect(tone.at).toBeLessThanOrEqual(0.6);
    }
  });
});
