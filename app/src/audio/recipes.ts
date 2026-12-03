export type Tone = {
  readonly kind: 'osc' | 'noise';
  /** For 'osc'. */
  readonly wave?: OscillatorType;
  /** Hz, for 'osc'. */
  readonly freq?: number;
  /** Seconds after "now". */
  readonly at: number;
  /** Seconds. */
  readonly duration: number;
  /** 0..1 peak, before the master volume. */
  readonly gain: number;
  /** Optional low-pass for 'noise'. */
  readonly filterHz?: number;
};

export type SoundLevel = 'off' | 'soft' | 'normal' | 'loud';

export const VOLUME: Readonly<Record<SoundLevel, number>> = { off: 0, soft: 0.25, normal: 0.5, loud: 0.9 };

const CLICK_FILTERS = [2200, 2600, 3000] as const;
const ARPEGGIO = [523.25, 659.25, 783.99, 1046.5, 1318.5] as const; // C5 E5 G5 C6 E6

/** A soft mechanical click: one of three filtered noise bursts plus a slightly detuned tick. */
export const clickTones = (rng: () => number): readonly Tone[] => [
  {
    kind: 'noise',
    at: 0,
    duration: 0.03,
    gain: 0.35,
    filterHz: CLICK_FILTERS[Math.min(CLICK_FILTERS.length - 1, Math.floor(rng() * CLICK_FILTERS.length))],
  },
  { kind: 'osc', wave: 'triangle', freq: 1800 * (0.97 + rng() * 0.06), at: 0, duration: 0.02, gain: 0.15 },
];

/** A low, short thock. */
export const errorTones = (): readonly Tone[] => [
  { kind: 'osc', wave: 'sine', freq: 140, at: 0, duration: 0.09, gain: 0.5 },
  { kind: 'noise', at: 0, duration: 0.04, gain: 0.3, filterHz: 600 },
];

/** A rising note per star, or a falling pair when the lesson was not passed. */
export const completeTones = (stars: number, passed: boolean): readonly Tone[] =>
  passed
    ? ARPEGGIO.slice(0, Math.max(1, Math.min(stars, ARPEGGIO.length))).map((freq, i) => ({
        kind: 'osc',
        wave: 'triangle',
        freq,
        at: i * 0.11,
        duration: 0.18,
        gain: 0.3,
      }))
    : [392, 330].map((freq, i) => ({ kind: 'osc', wave: 'sine', freq, at: i * 0.13, duration: 0.12, gain: 0.3 }));
