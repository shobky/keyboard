import type { TextSize } from '../../settings/schema';

const SCALE: Record<TextSize, number> = { xs: 0.7, s: 0.85, m: 1, l: 1.2, xl: 1.4 };

/** Lesson text size in rem. Arabic starts larger because its letters are visually smaller at the same size. */
export const textSizeRem = (size: TextSize, rtl: boolean): number => (rtl ? 2.25 : 1.875) * SCALE[size];
