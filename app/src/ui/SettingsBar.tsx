import { useSettings, type Settings } from '../settings/store';

type Toggle = { readonly key: Exclude<keyof Settings, 'layoutMode'>; readonly label: string };

const TOGGLES: readonly Toggle[] = [
  { key: 'blockOnError', label: 'stop on error' },
  { key: 'backspace', label: 'backspace' },
  { key: 'showKeyboard', label: 'keyboard' },
];

const pill = (on: boolean) =>
  `rounded px-2 py-1 focus-visible:outline-2 focus-visible:outline-main ${on ? 'text-main' : 'text-sub hover:text-text'}`;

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
      {TOGGLES.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          className={pill(settings[key])}
          aria-pressed={settings[key]}
          onClick={blurAfter(() => settings.set({ [key]: !settings[key] }))}
        >
          {label}
        </button>
      ))}
    </nav>
  );
};
