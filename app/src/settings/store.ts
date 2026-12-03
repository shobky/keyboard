import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULTS, sanitizeSettings, type Settings } from './schema';

export type { Settings } from './schema';

type SettingsStore = Settings & { readonly set: (patch: Partial<Settings>) => void };

// localStorage until M2 moves settings into IndexedDB (Dexie).
// Do not add a persist schema number: stored data predates one, and sanitizeSettings absorbs schema changes
// without a migration.
export const useSettings = create<SettingsStore>()(
  persist((set) => ({ ...DEFAULTS, set: (patch) => set(patch) }), {
    name: 'keyboard.settings',
    merge: (persisted, current) => ({ ...current, ...sanitizeSettings(persisted, current) }),
  }),
);
