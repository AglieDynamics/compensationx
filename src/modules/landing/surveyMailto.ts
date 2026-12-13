/** One participation request, as collected by the survey registration form. */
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
}

export const SURVEY_CONSENT_TEXT =
  "I agree to be contacted about survey participation, and I understand submitted data is used only in anonymized, aggregated form under CryptoPayScale's confidentiality protocols.";

/**
 * Builds the `mailto:` URL that opens the visitor's email client with a
 * pre-filled participation request. Uses CRLF line breaks (RFC 6068) and
 * percent-encodes every component so names with `&`, `?` or `#` survive.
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
    '',
    `Consent: ${SURVEY_CONSENT_TEXT}`,
  ].join('\r\n');

  return `mailto:${inbox}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
