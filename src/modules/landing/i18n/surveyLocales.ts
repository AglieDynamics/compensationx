import { SURVEY_PATH } from '../links';

/** Languages the survey page is published in; English is the default at `/survey`. */
export const SURVEY_LOCALES = ['en', 'es', 'zh', 'ar'] as const;
export type SurveyLocale = (typeof SURVEY_LOCALES)[number];

export const DEFAULT_SURVEY_LOCALE: SurveyLocale = 'en';

export interface SurveyLocaleInfo {
  /** BCP 47 tag for `<html lang>` and hreflang. */
  htmlLang: string;
  dir: 'ltr' | 'rtl';
  /** Open Graph locale (language_TERRITORY). */
  ogLocale: string;
  /** Name of the language in that language, as shown in the switcher. */
  nativeName: string;
  /** English name, written into the participation email for the team. */
  englishName: string;
  /** Web font for scripts the base Latin fonts do not cover; loaded only for this locale. */
  fontStylesheet?: string;
}

export const SURVEY_LOCALE_INFO: Record<SurveyLocale, SurveyLocaleInfo> = {
  en: { htmlLang: 'en', dir: 'ltr', ogLocale: 'en_US', nativeName: 'English', englishName: 'English' },
  es: { htmlLang: 'es', dir: 'ltr', ogLocale: 'es_ES', nativeName: 'Español', englishName: 'Spanish' },
  // Simplified Chinese on system CJK fonts: Google Fonts is unreachable from mainland China.
  zh: {
    htmlLang: 'zh-Hans',
    dir: 'ltr',
    ogLocale: 'zh_CN',
    nativeName: '简体中文',
    englishName: 'Chinese (Simplified)',
  },
  ar: {
    htmlLang: 'ar',
    dir: 'rtl',
    ogLocale: 'ar_AR',
    nativeName: 'العربية',
    englishName: 'Arabic',
    fontStylesheet:
      'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap',
  },
};

export function isSurveyLocale(value: string | undefined): value is SurveyLocale {
  return (SURVEY_LOCALES as readonly string[]).includes(value ?? '');
}

/** Public path of the survey page in a locale: `/survey` for English, `/survey/<code>` otherwise. */
export function surveyLocalePath(locale: SurveyLocale): string {
  return locale === DEFAULT_SURVEY_LOCALE ? SURVEY_PATH : `${SURVEY_PATH}/${locale}`;
}

/** Built HTML entry served for a locale's path (see vite.config.ts and vercel.json). */
export function surveyLocaleHtmlFile(locale: SurveyLocale): string {
  return locale === DEFAULT_SURVEY_LOCALE ? 'survey.html' : `survey-${locale}.html`;
}
