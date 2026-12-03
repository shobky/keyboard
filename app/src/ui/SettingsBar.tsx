import { Link } from 'react-router-dom';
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
  const emulated = settings.layoutMode === 'emulated';
  return (
    <nav className="flex flex-wrap items-center gap-1 text-sm" aria-label="Settings">
      <button
        type="button"
        className={pill(emulated)}
        aria-pressed={emulated}
        title="Map physical keys through the course layout, e.g. learn Arabic on a US keyboard"
        onClick={blurAfter(() => settings.set({ layoutMode: emulated ? 'native' : 'emulated' }))}
      >
        emulate layout
      </button>
      <button
        type="button"
        className={pill(settings.showKeyboard)}
        aria-pressed={settings.showKeyboard}
        onClick={blurAfter(() => settings.set({ showKeyboard: !settings.showKeyboard }))}
      >
        keyboard
      </button>
      <Link to="/settings" className={`rounded px-2 py-1 text-sub hover:text-text ${FOCUS}`}>
        settings
      </Link>
    </nav>
  );
};
