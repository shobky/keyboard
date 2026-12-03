import type { Theme, ThemeToken } from './themes';

/** Write a theme's colours onto <html>, where Tailwind's utilities read them through CSS variables. */
export const applyTheme = (theme: Theme, root: HTMLElement = document.documentElement): void => {
  for (const [token, value] of Object.entries(theme.colors) as [ThemeToken, string][]) {
    root.style.setProperty(`--color-${token}`, value);
  }
  root.dataset.theme = theme.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.colors.bg);
};
