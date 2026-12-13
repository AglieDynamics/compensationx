import { useEffect, useRef, useState, type FormEvent } from 'react';
import { SURVEY_COPY } from './i18n';
import {
  HEADCOUNT_BANDS,
  INDUSTRY_IDS,
  SURVEY_CYCLES,
  type CycleId,
  type FormFieldId,
  type SurveyCopy,
} from './i18n/surveyCopy';
import { DEFAULT_SURVEY_LOCALE, SURVEY_LOCALE_INFO, type SurveyLocale } from './i18n/surveyLocales';
import { SURVEY_INBOX } from './links';
import { buildSurveyMailto, type SurveyRequest } from './surveyMailto';

/** Option values are always the English copy, so every request uses one vocabulary. */
const VALUE_COPY = SURVEY_COPY[DEFAULT_SURVEY_LOCALE];

/** Edition name, flagged when its registration is open (e.g. "Q1 2027 Edition (registration open)"). */
function cycleOptionText(copy: SurveyCopy, id: CycleId, registrationOpen: boolean): string {
  const { edition } = copy.timing.cycles[id];
  return registrationOpen ? `${edition}${copy.form.registrationOpenSuffix}` : edition;
}

const DEFAULT_CYCLE_VALUE = (() => {
  const open = SURVEY_CYCLES.find((cycle) => cycle.registrationOpen);
  return open ? cycleOptionText(VALUE_COPY, open.id, true) : VALUE_COPY.form.allCycles;
})();

/** Input name attribute per field, as read back from FormData. */
const FIELD_NAMES: Record<FormFieldId, string> = {
  firstName: 'first_name',
  lastName: 'last_name',
  jobTitle: 'job_title',
  email: 'email',
  organization: 'organization',
  country: 'country',
  industry: 'industry',
  headcount: 'headcount',
  cycle: 'cycle',
};

function readFields(data: FormData): Record<FormFieldId, string> {
  const read = (id: FormFieldId): string => {
    const value = data.get(FIELD_NAMES[id]);
    return typeof value === 'string' ? value.trim() : '';
  };
  return {
    firstName: read('firstName'),
    lastName: read('lastName'),
    jobTitle: read('jobTitle'),
    email: read('email'),
    organization: read('organization'),
    country: read('country'),
    industry: read('industry'),
    headcount: read('headcount'),
    cycle: read('cycle'),
  };
}

/**
 * Participation request form. Native constraint validation gates submission;
 * a valid request opens the visitor's email client addressed to SURVEY_INBOX.
 * The form is hidden (not unmounted) on success so "Edit the request" keeps
 * every value the visitor typed — including across a language switch.
 */
export function SurveyRegistrationForm({ locale }: { locale: SurveyLocale }) {
  const copy = SURVEY_COPY[locale];
  const { form } = copy;
  const [composedHref, setComposedHref] = useState<string | null>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (composedHref) successHeadingRef.current?.focus();
  }, [composedHref]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const request: SurveyRequest = {
      ...readFields(new FormData(event.currentTarget)),
      language: `${SURVEY_LOCALE_INFO[locale].englishName} (${locale})`,
      consent: form.consent,
    };
    const href = buildSurveyMailto(request, SURVEY_INBOX);
    setComposedHref(href);
    window.location.assign(href);
  };

  const label = (id: FormFieldId, required = true) =>
    required ? `${form.fields[id]} *` : form.fields[id];
  const inbox = <bdi>{SURVEY_INBOX}</bdi>;

  return (
    <div className="form-card reveal">
      <form onSubmit={handleSubmit} hidden={composedHref !== null}>
        <h3>{form.title}</h3>
        <div className="sub">{form.requiredNote}</div>
        <div className="fgrid">
          <div className="field">
            <label htmlFor="survey-first-name">{label('firstName')}</label>
            <input id="survey-first-name" name={FIELD_NAMES.firstName} required autoComplete="given-name" />
          </div>
          <div className="field">
            <label htmlFor="survey-last-name">{label('lastName')}</label>
            <input id="survey-last-name" name={FIELD_NAMES.lastName} required autoComplete="family-name" />
          </div>
          <div className="field full">
            <label htmlFor="survey-job-title">{label('jobTitle')}</label>
            <input
              id="survey-job-title"
              name={FIELD_NAMES.jobTitle}
              required
              autoComplete="organization-title"
            />
          </div>
          <div className="field full">
            <label htmlFor="survey-email">{label('email')}</label>
            {/* Addresses are left-to-right in every script. */}
            <input
              id="survey-email"
              name={FIELD_NAMES.email}
              type="email"
              dir="ltr"
              required
              autoComplete="email"
            />
          </div>
          <div className="field">
            <label htmlFor="survey-organization">{label('organization')}</label>
            <input
              id="survey-organization"
              name={FIELD_NAMES.organization}
              required
              autoComplete="organization"
            />
          </div>
          <div className="field">
            <label htmlFor="survey-country">{label('country')}</label>
            <input id="survey-country" name={FIELD_NAMES.country} required autoComplete="country-name" />
          </div>
          <div className="field">
            <label htmlFor="survey-industry">{label('industry')}</label>
            <select id="survey-industry" name={FIELD_NAMES.industry} required defaultValue="">
              <option value="" disabled>
                {form.selectPlaceholder}
              </option>
              {INDUSTRY_IDS.map((id) => (
                <option key={id} value={VALUE_COPY.form.industries[id]}>
                  {form.industries[id]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="survey-headcount">{label('headcount')}</label>
            <select id="survey-headcount" name={FIELD_NAMES.headcount} required defaultValue="">
              <option value="" disabled>
                {form.selectPlaceholder}
              </option>
              {HEADCOUNT_BANDS.map((band) => (
                <option key={band} value={band}>
                  {band}
                </option>
              ))}
            </select>
          </div>
          <div className="field full">
            <label htmlFor="survey-cycle">{label('cycle', false)}</label>
            <select id="survey-cycle" name={FIELD_NAMES.cycle} defaultValue={DEFAULT_CYCLE_VALUE}>
              {SURVEY_CYCLES.map(({ id, registrationOpen }) => (
                <option key={id} value={cycleOptionText(VALUE_COPY, id, registrationOpen)}>
                  {cycleOptionText(copy, id, registrationOpen)}
                </option>
              ))}
              <option value={VALUE_COPY.form.allCycles}>{form.allCycles}</option>
            </select>
          </div>
          <label className="consent">
            <input type="checkbox" name="consent" value="yes" required />
            <span>{form.consent} *</span>
          </label>
        </div>
        <button className="btn btn-primary" type="submit">
          {form.submit}
        </button>
        <div className="form-note">
          {form.directPrefix}
          <a href={`mailto:${SURVEY_INBOX}`}>{inbox}</a>
        </div>
      </form>

      {composedHref && (
        <div className="form-success" role="status">
          <h3 ref={successHeadingRef} tabIndex={-1}>
            {form.success.title}
          </h3>
          <p>
            {form.success.bodyBeforeInbox}
            <b>{inbox}</b>
            {form.success.bodyAfterInbox}
          </p>
          <p className="form-note">
            {form.success.retryPrefix}
            <a href={composedHref}>{form.success.retryLink}</a>
            {form.success.retryMiddle}
            <a href={`mailto:${SURVEY_INBOX}`}>{inbox}</a>
            {form.success.retrySuffix}
          </p>
          <button className="btn btn-ghost-light" type="button" onClick={() => setComposedHref(null)}>
            {form.success.edit}
          </button>
        </div>
      )}
    </div>
  );
}
