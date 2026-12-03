import { format, type Locale, type Params } from './format';
import { ar } from './messages.ar';
import { en, type MessageKey, type Messages } from './messages.en';

export type { MessageKey } from './messages.en';

export const MESSAGES: Readonly<Record<Locale, Messages>> = { en, ar };

export type Translate = (key: MessageKey, params?: Params) => string;

/** A pure translator for one locale. */
export const translator =
  (locale: Locale): Translate =>
  (key, params) =>
    format(MESSAGES[locale][key], params);
