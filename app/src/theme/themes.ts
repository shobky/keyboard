export type ThemeId = 'serika-dark' | 'light' | 'high-contrast';

export type ThemeToken =
  | 'bg'
  | 'main'
  | 'sub'
  | 'sub-alt'
  | 'text'
  | 'error'
  | 'error-extra'
  | 'finger-pinky'
  | 'finger-ring'
  | 'finger-middle'
  | 'finger-index'
  | 'finger-thumb';

export type Theme = {
  readonly id: ThemeId;
  readonly name: string;
  readonly colors: Readonly<Record<ThemeToken, string>>;
};

const SERIKA_DARK: Theme = {
  id: 'serika-dark',
  name: 'Serika dark',
  colors: {
    bg: '#323437',
    main: '#e2b714',
    sub: '#646669',
    'sub-alt': '#2c2e31',
    text: '#d1d0c5',
    error: '#ca4754',
    'error-extra': '#7e2a33',
    'finger-pinky': '#c678dd',
    'finger-ring': '#61afef',
    'finger-middle': '#98c379',
    'finger-index': '#e5c07b',
    'finger-thumb': '#646669',
  },
};

export const THEMES: readonly Theme[] = [
  SERIKA_DARK,
  {
    id: 'light',
    name: 'Light',
    colors: {
      bg: '#f4f1ea',
      main: '#7f5a00',
      sub: '#625f59',
      'sub-alt': '#ebe7de',
      text: '#2b2a27',
      error: '#b3261e',
      'error-extra': '#f1c4c0',
      'finger-pinky': '#8e44ad',
      'finger-ring': '#1f6fb2',
      'finger-middle': '#3c8d2f',
      'finger-index': '#b07d00',
      'finger-thumb': '#8a877f',
    },
  },
  {
    id: 'high-contrast',
    name: 'High contrast',
    colors: {
      bg: '#000000',
      main: '#ffd60a',
      sub: '#a8a8a8',
      'sub-alt': '#1a1a1a',
      text: '#ffffff',
      error: '#ff6b6b',
      'error-extra': '#8b1e1e',
      'finger-pinky': '#ff79ff',
      'finger-ring': '#5cc8ff',
      'finger-middle': '#7dff7d',
      'finger-index': '#ffd60a',
      'finger-thumb': '#a8a8a8',
    },
  },
];

export const THEME_IDS = ['serika-dark', 'light', 'high-contrast'] as const satisfies readonly ThemeId[];

/** The theme with this id; unknown ids fall back to the default. */
export const themeById = (id: string): Theme => THEMES.find((t) => t.id === id) ?? SERIKA_DARK;
