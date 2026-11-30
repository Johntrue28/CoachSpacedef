import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';

import { en } from './en';
import { es } from './es';
import { nl } from './nl';

export const languages = ['en', 'es', 'nl'] as const;
export type Language = (typeof languages)[number];

/** Each language is named in its own language, whatever the interface language is. */
export const languageNames: Record<Language, string> = { en: 'English', es: 'Español', nl: 'Nederlands' };

/** Locale used to format dates and times for each interface language. */
export const dateLocale: Record<Language, string> = { en: 'en-GB', es: 'es-ES', nl: 'nl-NL' };

const storageKey = 'coachspace.language';

function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (languages as readonly string[]).includes(value);
}

/** The device language if the app has it, otherwise English (D-005, D-026). */
function deviceLanguage(): Language {
  try {
    const code = getLocales()[0]?.languageCode;
    return isLanguage(code) ? code : 'en';
  } catch {
    return 'en';
  }
}

const i18n = createInstance();

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, es: { translation: es }, nl: { translation: nl } },
  lng: deviceLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

/** Applies the language chosen earlier on this device, if any. Call once at start-up. */
export async function restoreLanguage(): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(storageKey);
    if (isLanguage(saved) && saved !== i18n.language) await i18n.changeLanguage(saved);
  } catch {
    // Storage can be unavailable (private browsing): keep the device language.
  }
}

/** Changes the interface language and remembers it on this device. */
export async function setLanguage(language: Language): Promise<void> {
  await i18n.changeLanguage(language);
  try {
    await AsyncStorage.setItem(storageKey, language);
  } catch {
    // Not remembered, but the change still applies for this session.
  }
}

/** The interface language. A hook, so screens update when the language changes. */
export function useLanguage(): Language {
  const { i18n: instance } = useTranslation();
  return isLanguage(instance.language) ? instance.language : 'en';
}

export default i18n;
