import { useEffect, useRef, useState, type FormEvent } from 'react';
import { SURVEY_INBOX } from './links';
import { ALL_CYCLES_OPTION, SURVEY_CYCLES } from './surveyCycles';
import { SURVEY_CONSENT_TEXT, buildSurveyMailto, type SurveyRequest } from './surveyMailto';

const INDUSTRIES = [
  'HR Tech / SaaS',
  'Fintech',
  'Web3 / Digital Assets',
  'Professional Services',
  'Financial Services',
  'Technology — Other',
  'Other',
] as const;

const HEADCOUNT_BANDS = ['1 – 49', '50 – 149', '150 – 499', '500 – 1,999', '2,000+'] as const;

const CYCLE_OPTIONS = [
  ...SURVEY_CYCLES.map((cycle) =>
    cycle.registrationOpen ? `${cycle.edition} (registration open)` : cycle.edition,
  ),
  ALL_CYCLES_OPTION,
];

const DEFAULT_CYCLE =
  CYCLE_OPTIONS[SURVEY_CYCLES.findIndex((cycle) => cycle.registrationOpen)] ?? ALL_CYCLES_OPTION;

function readRequest(data: FormData): SurveyRequest {
  const read = (name: string): string => {
    const value = data.get(name);
    return typeof value === 'string' ? value.trim() : '';
  };
  return {
    firstName: read('first_name'),
    lastName: read('last_name'),
    jobTitle: read('job_title'),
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
 * every value the visitor typed.
 */
export function SurveyRegistrationForm() {
  const [composedHref, setComposedHref] = useState<string | null>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (composedHref) successHeadingRef.current?.focus();
  }, [composedHref]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const href = buildSurveyMailto(readRequest(new FormData(event.currentTarget)), SURVEY_INBOX);
    setComposedHref(href);
    window.location.assign(href);
  };

  return (
    <div className="form-card reveal">
      <form onSubmit={handleSubmit} hidden={composedHref !== null}>
        <h3>Participation request</h3>
        <div className="sub">Fields marked * are required.</div>
        <div className="fgrid">
          <div className="field">
            <label htmlFor="survey-first-name">First name *</label>
            <input id="survey-first-name" name="first_name" required autoComplete="given-name" />
          </div>
          <div className="field">
            <label htmlFor="survey-last-name">Last name *</label>
            <input id="survey-last-name" name="last_name" required autoComplete="family-name" />
          </div>
          <div className="field full">
            <label htmlFor="survey-job-title">Job title *</label>
            <input
              id="survey-job-title"
              name="job_title"
              required
              autoComplete="organization-title"
            />
          </div>
          <div className="field full">
            <label htmlFor="survey-email">Business email *</label>
            <input id="survey-email" name="email" type="email" required autoComplete="email" />
          </div>
          <div className="field">
            <label htmlFor="survey-organization">Organization *</label>
            <input
              id="survey-organization"
              name="organization"
              required
              autoComplete="organization"
            />
          </div>
          <div className="field">
            <label htmlFor="survey-country">Country *</label>
            <input id="survey-country" name="country" required autoComplete="country-name" />
          </div>
          <div className="field">
            <label htmlFor="survey-industry">Industry *</label>
            <select id="survey-industry" name="industry" required defaultValue="">
              <option value="" disabled>
                Select…
              </option>
              {INDUSTRIES.map((industry) => (
                <option key={industry}>{industry}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="survey-headcount">Employee headcount *</label>
            <select id="survey-headcount" name="headcount" required defaultValue="">
              <option value="" disabled>
                Select…
              </option>
              {HEADCOUNT_BANDS.map((band) => (
                <option key={band}>{band}</option>
              ))}
            </select>
          </div>
          <div className="field full">
            <label htmlFor="survey-cycle">Cycle of interest</label>
            <select id="survey-cycle" name="cycle" defaultValue={DEFAULT_CYCLE}>
              {CYCLE_OPTIONS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </div>
          <label className="consent">
            <input type="checkbox" name="consent" value="yes" required />
            <span>{SURVEY_CONSENT_TEXT} *</span>
          </label>
        </div>
        <button className="btn btn-primary" type="submit">
          Request participation →
        </button>
        <div className="form-note">
          Or write to us directly: <a href={`mailto:${SURVEY_INBOX}`}>{SURVEY_INBOX}</a>
        </div>
      </form>

      {composedHref && (
        <div className="form-success" role="status">
          <h3 ref={successHeadingRef} tabIndex={-1}>
            Request prepared ✓
          </h3>
          <p>
            Your email app has opened with the participation request addressed to{' '}
            <b>{SURVEY_INBOX}</b>. Send it, and our benchmarking team will come back to you within
            two business days.
          </p>
          <p className="form-note">
            Nothing opened? <a href={composedHref}>Open the email again</a> or write to{' '}
            <a href={`mailto:${SURVEY_INBOX}`}>{SURVEY_INBOX}</a> directly.
          </p>
          <button className="btn btn-ghost-light" type="button" onClick={() => setComposedHref(null)}>
            Edit the request
          </button>
        </div>
      )}
    </div>
  );
}
