import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

import type { AppLanguage } from '@/lib/i18n';
import { DEFAULT_LANGUAGE } from '@/lib/i18n';

// AsyncStorage throws in environments without a backing store (Node-side
// static render of the web build). Settings must degrade to defaults, never
// crash — so every storage op is swallowed on failure.
const safeStorage: StateStorage = {
  getItem: async (key) => {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: async (key, value) => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      /* non-persistent session */
    }
  },
  removeItem: async (key) => {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

export type ThemePref = 'system' | 'light' | 'dark';

type SettingsState = {
  language: AppLanguage;
  themePref: ThemePref;
  onboarded: boolean;
  hydrated: boolean;
  setLanguage: (lang: AppLanguage) => void;
  setThemePref: (pref: ThemePref) => void;
  setOnboarded: () => void;
  setHydrated: () => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      language: DEFAULT_LANGUAGE,
      themePref: 'system',
      onboarded: false,
      hydrated: false,
      setLanguage: (language) => set({ language }),
      setThemePref: (themePref) => set({ themePref }),
      setOnboarded: () => set({ onboarded: true }),
      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: 'fikarnot-settings',
      storage: createJSONStorage(() => safeStorage),
      partialize: ({ language, themePref, onboarded }) => ({ language, themePref, onboarded }),
      // Fires on success AND on storage error — either way the app must not
      // sit on the splash screen forever; defaults are fine.
      onRehydrateStorage: (state) => () => {
        state.setHydrated();
      },
    },
  ),
);
