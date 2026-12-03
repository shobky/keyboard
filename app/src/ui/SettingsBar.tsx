import { Link } from 'react-router-dom';
import { useT } from '../i18n/useT';
import { useSettings } from '../settings/store';

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-main';

const pill = (on: boolean) => `rounded px-2 py-1 ${FOCUS} ${on ? 'text-main' : 'text-sub hover:text-text'}`;

/** Settings are buttons, so they must not keep focus: Space would re-press them while typing. */
const blurAfter = (fn: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => {
  fn();
  e.currentTarget.blur();
};

export const SettingsBar = () => {
  const settings = useSettings();
  const { t } = useT();
  const emulated = settings.layoutMode === 'emulated';
  return (
    <nav className="flex flex-wrap items-center gap-1 text-sm" aria-label={t('nav.label')}>
      <button
        type="button"
        className={pill(emulated)}
        aria-pressed={emulated}
        title={t('nav.emulateHint')}
        onClick={blurAfter(() => settings.set({ layoutMode: emulated ? 'native' : 'emulated' }))}
      >
        {t('nav.emulate')}
      </button>
      <button
        type="button"
        className={pill(settings.showKeyboard)}
        aria-pressed={settings.showKeyboard}
        onClick={blurAfter(() => settings.set({ showKeyboard: !settings.showKeyboard }))}
      >
        {t('nav.keyboard')}
      </button>
      <button
        type="button"
        className={pill(settings.showHands)}
        aria-pressed={settings.showHands}
        onClick={blurAfter(() => settings.set({ showHands: !settings.showHands }))}
      >
        {t('nav.hands')}
      </button>
      <Link to="/settings" className={`rounded px-2 py-1 text-sub hover:text-text ${FOCUS}`}>
        {t('nav.settings')}
      </Link>
    </nav>
  );
};
