import { SITE_ORIGIN } from '../links';
import { SURVEY_COPY } from './index';
import {
  DEFAULT_SURVEY_LOCALE,
  SURVEY_LOCALES,
  SURVEY_LOCALE_INFO,
  surveyLocalePath,
  type SurveyLocale,
} from './surveyLocales';

/** Placeholder in survey.html replaced by each locale's head tags. */
export const SURVEY_HEAD_MARKER = '<!--survey-head-->';

const HTML_OPEN_TAG = /<html\b[^>]*>/;

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function absoluteUrl(locale: SurveyLocale): string {
  return `${SITE_ORIGIN}${surveyLocalePath(locale)}`;
}

/** Head tags that differ per locale: title, description, canonical, hreflang, OG/Twitter, JSON-LD. */
export function surveyHeadTags(locale: SurveyLocale): string {
  const { meta } = SURVEY_COPY[locale];
  const info = SURVEY_LOCALE_INFO[locale];
  const url = absoluteUrl(locale);
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: meta.pageName,
    description: meta.pageDescription,
    inLanguage: info.htmlLang,
    isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
    about: { '@id': `${SITE_ORIGIN}/#organization` },
    // `<` can never close the script element early.
  }).replace(/</g, '\\u003c');

  const tags = [
    `<title>${escapeAttr(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...SURVEY_LOCALES.map(
      (alternate) =>
        `<link rel="alternate" hreflang="${SURVEY_LOCALE_INFO[alternate].htmlLang}" href="${absoluteUrl(alternate)}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${absoluteUrl(DEFAULT_SURVEY_LOCALE)}" />`,
    `<meta property="og:title" content="${escapeAttr(meta.ogTitle)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.ogDescription)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${info.ogLocale}" />`,
    ...SURVEY_LOCALES.filter((alternate) => alternate !== locale).map(
      (alternate) =>
        `<meta property="og:locale:alternate" content="${SURVEY_LOCALE_INFO[alternate].ogLocale}" />`,
    ),
    `<meta name="twitter:title" content="${escapeAttr(meta.ogTitle)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(meta.ogDescription)}" />`,
    ...(info.fontStylesheet ? [`<link href="${info.fontStylesheet}" rel="stylesheet" />`] : []),
    `<script type="application/ld+json">${jsonLd}</script>`,
  ];
  return tags.join('\n    ');
}

/**
 * Renders survey.html for a locale: sets `<html lang dir>` and swaps the head
 * marker for the locale's tags. Throws if the template lost either anchor, so
 * a broken template fails the build instead of shipping untranslated heads.
 */
export function renderSurveyHtml(template: string, locale: SurveyLocale): string {
  if (!template.includes(SURVEY_HEAD_MARKER) || !HTML_OPEN_TAG.test(template)) {
    throw new Error(`survey.html must contain <html> and ${SURVEY_HEAD_MARKER}`);
  }
  const info = SURVEY_LOCALE_INFO[locale];
  // Replacer functions: copy may contain `$`, which string replacements treat as patterns.
  return template
    .replace(HTML_OPEN_TAG, () => `<html lang="${info.htmlLang}" dir="${info.dir}">`)
    .replace(SURVEY_HEAD_MARKER, () => surveyHeadTags(locale));
}
