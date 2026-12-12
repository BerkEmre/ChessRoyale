import { useMemo } from 'react';
import { useGameStore } from '../store/useGameStore';
import {
  formatTranslation,
  getTranslations,
  resolveLanguage,
  SupportedLanguage,
  TranslationSchema,
} from './index';

export function useTranslation(): {
  t: TranslationSchema;
  lang: SupportedLanguage;
  format: (template: string, params?: Record<string, string | number>) => string;
} {
  const languagePref = useGameStore((s) => s.language);

  return useMemo(() => {
    const lang = resolveLanguage(languagePref);
    const t = getTranslations(languagePref);
    return {
      t,
      lang,
      format: formatTranslation,
    };
  }, [languagePref]);
}
