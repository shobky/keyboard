import { dirOf, type Locale } from './format';

/** Set the page language and direction; `[lang='ar']` in index.css then switches the UI font. */
export const applyLocale = (locale: Locale, root: HTMLElement = document.documentElement): void => {
  root.lang = locale;
  root.dir = dirOf(locale);
};
