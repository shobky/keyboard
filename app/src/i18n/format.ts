export type Locale = 'en' | 'ar';
export type Part = { readonly text: string } | { readonly param: string };
export type Params = Readonly<Record<string, string | number>>;

const PLACEHOLDER = /\{(\w+)\}/g;

/** Split "Use {finger} for {key}" into text and param parts so components can style params. */
export const formatParts = (template: string, params: Readonly<Record<string, unknown>>): readonly Part[] => {
  const parts: Part[] = [];
  let last = 0;
  for (const match of template.matchAll(PLACEHOLDER)) {
    const [whole, name = ''] = match;
    const at = match.index;
    if (!(name in params)) continue; // Unknown placeholders stay as literal text.
    if (at > last) parts.push({ text: template.slice(last, at) });
    parts.push({ param: name });
    last = at + whole.length;
  }
  if (last < template.length) parts.push({ text: template.slice(last) });
  return parts;
};

export const format = (template: string, params: Params = {}): string =>
  template.replace(PLACEHOLDER, (whole, name: string) => (name in params ? String(params[name]) : whole));

/** Arabic if any of the browser's languages is Arabic; anything else is English. */
export const detectLocale = (languages: readonly string[]): Locale =>
  languages.some((tag) => tag.toLowerCase().startsWith('ar')) ? 'ar' : 'en';

export const dirOf = (locale: Locale): 'rtl' | 'ltr' => (locale === 'ar' ? 'rtl' : 'ltr');
