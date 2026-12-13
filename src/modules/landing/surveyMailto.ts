/**
 * One participation request, as collected by the survey registration form.
 * Select values (industry, headcount, cycle) are the English option values in
 * every language, so the team always receives the same vocabulary.
 */
export interface SurveyRequest {
  firstName: string;
  lastName: string;
  jobTitle: string;
  email: string;
  organization: string;
  country: string;
  industry: string;
  headcount: string;
  cycle: string;
  /** Page language the visitor used, e.g. "Spanish (es)" — the team replies in it. */
  language: string;
  /** Consent statement exactly as shown to the visitor, in their language. */
  consent: string;
}

/**
 * Builds the `mailto:` URL that opens the visitor's email client with a
 * pre-filled participation request. Labels stay in English for the team; uses
 * CRLF line breaks (RFC 6068) and percent-encodes every component so names
 * with `&`, `?` or `#` and non-Latin scripts survive.
 */
export function buildSurveyMailto(request: SurveyRequest, inbox: string): string {
  const subject = `Survey participation request — ${request.organization}`;
  const body = [
    'Participation request — CryptoPayScale Global Compensation Benchmark Survey',
    '',
    `Name: ${request.firstName} ${request.lastName}`,
    `Job title: ${request.jobTitle}`,
    `Business email: ${request.email}`,
    `Organization: ${request.organization}`,
    `Country: ${request.country}`,
    `Industry: ${request.industry}`,
    `Employee headcount: ${request.headcount}`,
    `Cycle of interest: ${request.cycle}`,
    `Language: ${request.language}`,
    '',
    `Consent: ${request.consent}`,
  ].join('\r\n');

  return `mailto:${inbox}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
