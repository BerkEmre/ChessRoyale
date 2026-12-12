import { I18nManager, Platform, Settings } from 'react-native';
import {
  LanguagePreference,
  SupportedLanguage,
  TRANSLATIONS,
  TranslationSchema,
} from './translations';

export type { LanguagePreference, SupportedLanguage, TranslationSchema };

function getDeviceLocaleTag(): string {
  try {
    if (Platform.OS === 'ios') {
      const appleLanguages = Settings.get('AppleLanguages');
      if (
        Array.isArray(appleLanguages) &&
        typeof appleLanguages[0] === 'string' &&
        appleLanguages[0].length > 0
      ) {
        return appleLanguages[0];
      }
      const appleLocale = Settings.get('AppleLocale');
      if (typeof appleLocale === 'string' && appleLocale.length > 0) {
        return appleLocale;
      }
    }

    const i18nLocale = I18nManager.getConstants?.().localeIdentifier;
    if (typeof i18nLocale === 'string' && i18nLocale.length > 0) {
      return i18nLocale;
    }

    const intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
    if (typeof intlLocale === 'string' && intlLocale.length > 0) {
      return intlLocale;
    }
  } catch {
    // Fall back to English below
  }
  return 'en';
}

export function detectDeviceLanguage(): SupportedLanguage {
  const raw = getDeviceLocaleTag().toLowerCase();
  const code = raw.split(/[-_]/)[0];
  if (code === 'tr' || code === 'es' || code === 'de' || code === 'en') {
    return code;
  }
  return 'en';
}

export function resolveLanguage(
  pref: LanguagePreference | string | undefined
): SupportedLanguage {
  if (pref === 'en' || pref === 'tr' || pref === 'es' || pref === 'de') {
    return pref;
  }
  return detectDeviceLanguage();
}

export function formatTranslation(
  template: string,
  params?: Record<string, string | number>
): string {
  if (!params) return template;
  return Object.entries(params).reduce(
    (acc, [key, value]) => acc.replaceAll(`{${key}}`, String(value)),
    template
  );
}

export function getTranslations(pref: LanguagePreference): TranslationSchema {
  return TRANSLATIONS[resolveLanguage(pref)];
}
