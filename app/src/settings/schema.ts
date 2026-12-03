import type { SoundLevel } from '../audio/recipes';
import type { Locale } from '../i18n/format';
import type { LayoutMode } from '../input/adapter';
import { THEME_IDS, type ThemeId } from '../theme/themes';

export const TEXT_SIZES = ['xs', 's', 'm', 'l', 'xl'] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

export type Settings = {
  readonly layoutMode: LayoutMode;
  readonly blockOnError: boolean;
  readonly backspace: boolean;
  readonly showKeyboard: boolean;
  readonly showHands: boolean;
  readonly liveStats: boolean;
  readonly strictShift: boolean;
  readonly theme: ThemeId;
  readonly textSize: TextSize;
  readonly sound: SoundLevel;
  readonly uiLanguage: Locale;
};

export const DEFAULTS: Settings = {
  layoutMode: 'native',
  blockOnError: true,
  backspace: true,
  showKeyboard: true,
  showHands: true,
  liveStats: true,
  strictShift: false,
  theme: 'serika-dark',
  textSize: 'm',
  sound: 'soft',
  uiLanguage: 'en',
};

/** Allowed values for every non-boolean setting. Booleans are checked by type. */
export const CHOICES = {
  layoutMode: ['native', 'emulated'],
  theme: THEME_IDS,
  textSize: TEXT_SIZES,
  sound: ['off', 'soft', 'normal', 'loud'],
  uiLanguage: ['en', 'ar'],
} as const satisfies Partial<Record<keyof Settings, readonly string[]>>;

export type ChoiceKey = keyof typeof CHOICES;

const isChoice = (key: keyof Settings): key is ChoiceKey => key in CHOICES;

/**
 * Keep only known keys with valid values; anything missing or invalid falls back to `base`.
 * `base` is the store's current state during hydration, so a computed initial value (e.g. a detected
 * language) survives when nothing is persisted.
 */
export const sanitizeSettings = (raw: unknown, base: Settings = DEFAULTS): Settings => {
  if (typeof raw !== 'object' || raw === null) return base;
  const stored: Record<string, unknown> = { ...raw };
  const valid = (key: keyof Settings): boolean => {
    const allowed: readonly unknown[] | null = isChoice(key) ? CHOICES[key] : null;
    return allowed ? allowed.includes(stored[key]) : typeof stored[key] === typeof base[key];
  };
  const keys = Object.keys(base) as (keyof Settings)[];
  // Each value is either base's own or one that passed `valid` for its key, so the shape holds.
  return Object.fromEntries(keys.map((key) => [key, valid(key) ? stored[key] : base[key]])) as Settings;
};
