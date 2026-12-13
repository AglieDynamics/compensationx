import type { ChromeCopy } from '../chromeCopy';

/*
 * Survey page copy schema. Repeated items are keyed by stable ids (not arrays)
 * so the compiler rejects a locale that misses one, and React keys stay stable
 * across language switches.
 *
 * Spacing convention: strings that are rendered next to markup (bold leads,
 * accents, links, the inbox address) carry their own leading/trailing spaces.
 * Components never insert spaces, so languages written without spaces between
 * words (Chinese) or with different punctuation read naturally.
 */

export const HERO_STAT_IDS = ['organizations', 'cycles', 'sectors', 'cost'] as const;
export type HeroStatId = (typeof HERO_STAT_IDS)[number];

/** Stat figures are identical in every language; only their labels are translated. */
export const HERO_STAT_VALUES: Record<HeroStatId, string> = {
  organizations: '150+',
  cycles: '4×',
  sectors: '10',
  cost: '$0',
};

export const PRACTICE_IDS = [
  'salary',
  'bonus',
  'increases',
  'structure',
  'hiring',
  'turnover',
  'transparency',
  'digitalAssets',
] as const;
export type PracticeId = (typeof PRACTICE_IDS)[number];

export const BENEFIT_IDS = ['dashboard', 'percentile', 'competitiveness', 'workbooks', 'methodology'] as const;
export type BenefitId = (typeof BENEFIT_IDS)[number];

export const STEP_IDS = ['register', 'template', 'validate', 'access'] as const;
export type StepId = (typeof STEP_IDS)[number];

export const CONFIDENTIALITY_IDS = ['aggregated', 'thresholds', 'ownership'] as const;
export type ConfidentialityId = (typeof CONFIDENTIALITY_IDS)[number];

/** 2027 editions in display order; `registrationOpen` drives the status pill and default cycle. */
export const SURVEY_CYCLES = [
  { id: 'q1', registrationOpen: true },
  { id: 'q2', registrationOpen: false },
  { id: 'q3', registrationOpen: false },
  { id: 'q4', registrationOpen: false },
] as const;
export type CycleId = (typeof SURVEY_CYCLES)[number]['id'];

export const INDUSTRY_IDS = [
  'hrTech',
  'fintech',
  'web3',
  'professionalServices',
  'financialServices',
  'technologyOther',
  'other',
] as const;
export type IndustryId = (typeof INDUSTRY_IDS)[number];

/** Headcount bands read the same in every language. */
export const HEADCOUNT_BANDS = ['1 – 49', '50 – 149', '150 – 499', '500 – 1,999', '2,000+'] as const;

export const FORM_FIELD_IDS = [
  'firstName',
  'lastName',
  'jobTitle',
  'email',
  'organization',
  'country',
  'industry',
  'headcount',
  'cycle',
] as const;
export type FormFieldId = (typeof FORM_FIELD_IDS)[number];

export interface TitledText {
  title: string;
  text: string;
}

/** A sentence with an emphasised (gradient) phrase: `lead` + `accent` + `trail`. */
export interface AccentedTitle {
  lead: string;
  accent: string;
  trail: string;
}

export interface SurveyCopy {
  /** Head tags for the locale's HTML entry and the client-side document title. */
  meta: {
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
    /** schema.org WebPage name and description. */
    pageName: string;
    pageDescription: string;
  };
  chrome: ChromeCopy;
  /** Accessible name of the language switcher. */
  languageLabel: string;
  hero: {
    tag: string;
    title: AccentedTitle;
    sub: string;
    ctaPrimary: string;
    ctaSecondary: string;
    stats: Record<HeroStatId, string>;
  };
  about: { eyebrow: string; title: string; lede: string; takeaway: string };
  coverage: {
    eyebrow: string;
    title: string;
    lede: string;
    practices: Record<PracticeId, TitledText>;
  };
  receive: {
    eyebrow: string;
    title: string;
    /** Rendered as `<b>{lead}</b>{text}`. */
    benefits: Record<BenefitId, { lead: string; text: string }>;
    imageAlt: string;
  };
  timing: {
    eyebrow: string;
    title: string;
    lede: string;
    /** Accessible name of the horizontally scrollable table region. */
    regionLabel: string;
    columns: { edition: string; collection: string; published: string; status: string };
    cycles: Record<CycleId, { edition: string; collection: string; published: string; status: string }>;
  };
  how: {
    eyebrow: string;
    title: string;
    steps: Record<StepId, TitledText>;
    confidentiality: Record<ConfidentialityId, TitledText>;
  };
  participate: {
    eyebrow: string;
    title: string;
    lede: string;
    clientNoteLead: string;
    clientNoteText: string;
    takeaway: string;
  };
  form: {
    title: string;
    requiredNote: string;
    /** Field labels without the required marker; the form appends ` *`. */
    fields: Record<FormFieldId, string>;
    selectPlaceholder: string;
    industries: Record<IndustryId, string>;
    /** Appended to the edition name of the cycle that is open for registration. */
    registrationOpenSuffix: string;
    allCycles: string;
    consent: string;
    submit: string;
    directPrefix: string;
    success: {
      title: string;
      /** Rendered as `{bodyBeforeInbox}<inbox>{bodyAfterInbox}`. */
      bodyBeforeInbox: string;
      bodyAfterInbox: string;
      /** Rendered as `{retryPrefix}<reopen link>{retryMiddle}<inbox link>{retrySuffix}`. */
      retryPrefix: string;
      retryLink: string;
      retryMiddle: string;
      retrySuffix: string;
      edit: string;
    };
  };
  finalCta: {
    title: AccentedTitle;
    text: string;
    primary: string;
    secondary: string;
  };
}
