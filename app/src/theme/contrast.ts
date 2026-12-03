const channel = (v: number): number => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex: string): number => {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!match) throw new Error(`Expected #rrggbb, got ${hex}`);
  const [r, g, b] = match.slice(1).map((h) => channel(parseInt(h, 16)));
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
};

/** WCAG 2 contrast ratio between two #rrggbb colours (1 to 21). */
export const contrastRatio = (hexA: string, hexB: string): number => {
  const [lo, hi] = [luminance(hexA), luminance(hexB)].sort((a, b) => a - b);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
};
