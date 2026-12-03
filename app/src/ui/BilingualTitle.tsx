import type { Localized } from '../content/types';
import type { Locale } from '../i18n/format';

const other = (locale: Locale): Locale => (locale === 'ar' ? 'en' : 'ar');

/** A content title in the interface language, then the other language; each isolated so mixed scripts keep order. */
export const BilingualTitle = ({ title, locale }: { title: Localized; locale: Locale }) => (
  <>
    <bdi lang={locale}>{title[locale]}</bdi>{' '}
    <span className="text-sub">
      · <bdi lang={other(locale)}>{title[other(locale)]}</bdi>
    </span>
  </>
);
