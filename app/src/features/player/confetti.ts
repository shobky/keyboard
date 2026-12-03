export type Piece = {
  readonly dx: number;
  readonly dy: number;
  readonly rot: number;
  readonly delay: number;
  readonly color: string;
  readonly size: number;
};

export const CONFETTI_COLORS = [
  'var(--color-main)',
  'var(--color-text)',
  'var(--color-error)',
  'var(--color-finger-pinky)',
  'var(--color-finger-ring)',
  'var(--color-finger-middle)',
] as const;

const between = (rng: () => number, min: number, max: number): number => min + rng() * (max - min);

/** A burst of confetti pieces flying upward; all randomness comes from `rng`. */
export const confettiPieces = (
  rng: () => number,
  n: number,
  colors: readonly string[] = CONFETTI_COLORS,
): readonly Piece[] =>
  Array.from({ length: n }, () => ({
    dx: between(rng, -220, 220),
    dy: between(rng, -260, -120),
    rot: between(rng, -540, 540),
    delay: between(rng, 0, 120),
    size: between(rng, 6, 10),
    color: colors[Math.min(colors.length - 1, Math.floor(rng() * colors.length))] ?? 'var(--color-main)',
  }));
