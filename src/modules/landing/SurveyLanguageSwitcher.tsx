import { useNavigate } from 'react-router-dom';
import {
  SURVEY_LOCALES,
  SURVEY_LOCALE_INFO,
  isSurveyLocale,
  surveyLocalePath,
  type SurveyLocale,
} from './i18n/surveyLocales';

/**
 * Survey language picker. A native select keeps it keyboard- and screen-reader
 * friendly and uses the platform picker on mobile; crawlers discover the
 * language versions through the hreflang links in each locale's head.
 */
export function SurveyLanguageSwitcher({ locale, label }: { locale: SurveyLocale; label: string }) {
  const navigate = useNavigate();

  return (
    <label className="lang-switch">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
      </svg>
      <select
        aria-label={label}
        value={locale}
        onChange={(event) => {
          const next = event.target.value;
          if (isSurveyLocale(next)) navigate(surveyLocalePath(next));
        }}
      >
        {SURVEY_LOCALES.map((code) => (
          <option key={code} value={code} lang={SURVEY_LOCALE_INFO[code].htmlLang}>
            {SURVEY_LOCALE_INFO[code].nativeName}
          </option>
        ))}
      </select>
    </label>
  );
}
