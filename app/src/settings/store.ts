import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LayoutMode } from '../input/adapter';

export type Settings = {
  readonly layoutMode: LayoutMode;
  readonly blockOnError: boolean;
  readonly backspace: boolean;
  readonly showKeyboard: boolean;
};

type SettingsStore = Settings & { readonly set: (patch: Partial<Settings>) => void };

const DEFAULTS: Settings = { layoutMode: 'native', blockOnError: true, backspace: true, showKeyboard: true };

// localStorage until M2 moves settings into IndexedDB (Dexie).
export const useSettings = create<SettingsStore>()(
  persist((set) => ({ ...DEFAULTS, set: (patch) => set(patch) }), { name: 'keyboard.settings' }),
);
