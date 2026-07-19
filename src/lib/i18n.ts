import { reloadAppAsync } from 'expo';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager, Platform } from 'react-native';

import en from '@/locales/en.json';
import ur from '@/locales/ur.json';

export type AppLanguage = 'ur' | 'en';

export const DEFAULT_LANGUAGE: AppLanguage = 'ur';

export function isRTL(lang: AppLanguage) {
  return lang === 'ur';
}

export function initI18n(lang: AppLanguage) {
  if (!i18n.isInitialized) {
    i18n.use(initReactI18next).init({
      resources: {
        ur: { translation: ur },
        en: { translation: en },
      },
      lng: lang,
      fallbackLng: 'ur',
      interpolation: { escapeValue: false },
      returnNull: false,
    });
  }
  return i18n;
}

/**
 * Force the native layout direction and reload the JS bundle so it applies.
 * Uses expo's reloadAppAsync (works in Expo Go, debug AND release builds —
 * Updates.reloadAsync rejects in dev). No-op on web: react-native-web never
 * re-reads I18nManager after boot, so a reload there is a pointless refresh.
 * Returns true if a reload was triggered.
 */
export async function syncNativeRTL(rtl: boolean): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (I18nManager.isRTL === rtl) return false;
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
  try {
    await reloadAppAsync('rtl-direction-change');
    return true;
  } catch {
    // Direction applies on the next cold start.
    return false;
  }
}

/**
 * Language switch: updates i18next immediately; if the layout direction
 * changes (ur ⇄ en), the app reloads on native for RTL to apply everywhere.
 */
export async function applyLanguage(lang: AppLanguage): Promise<boolean> {
  await i18n.changeLanguage(lang);
  return syncNativeRTL(isRTL(lang));
}

export default i18n;
