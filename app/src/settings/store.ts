import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { detectLocale } from '../i18n/format';
import { DEFAULTS, sanitizeSettings, type Settings } from './schema';

export type { Settings } from './schema';

type SettingsStore = Settings & { readonly set: (patch: Partial<Settings>) => void };

// localStorage until M2 moves settings into IndexedDB (Dexie).
// Do not add a persist schema number: stored data predates one, and sanitizeSettings absorbs schema changes
// without a migration.
export const useSettings = create<SettingsStore>()(
  // A fresh user starts in their browser's language; merge keeps it because `current` is the fallback.
  persist((set) => ({ ...DEFAULTS, uiLanguage: detectLocale(navigator.languages), set: (patch) => set(patch) }), {
    name: 'keyboard.settings',
    merge: (persisted, current) => ({ ...current, ...sanitizeSettings(persisted, current) }),
  }),
);
