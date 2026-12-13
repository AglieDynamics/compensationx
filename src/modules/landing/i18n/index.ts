import { ar } from './ar';
import { en } from './en';
import { es } from './es';
import { zh } from './zh';
import type { SurveyCopy } from './surveyCopy';
import type { SurveyLocale } from './surveyLocales';

/** Survey page copy per locale. Kept free of React/DOM imports: vite.config.ts reads it at build time. */
export const SURVEY_COPY: Record<SurveyLocale, SurveyCopy> = { en, es, zh, ar };
