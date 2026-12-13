import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Landing } from '@/modules/landing/Landing';
import { Survey } from '@/modules/landing/Survey';
import { SURVEY_INBOX, SURVEY_PATH } from '@/modules/landing/links';
import { SURVEY_CYCLES } from '@/modules/landing/surveyCycles';
import { buildSurveyMailto, type SurveyRequest } from '@/modules/landing/surveyMailto';

const REQUEST: SurveyRequest = {
  firstName: 'Ana',
  lastName: 'Novak',
  jobTitle: 'Head of Total Rewards',
  email: 'ana@example.com',
  organization: 'Smith & Sons #1?',
  country: 'Serbia',
  industry: 'Fintech',
  headcount: '150 – 499',
  cycle: 'Q1 2027 Edition (registration open)',
};

describe('buildSurveyMailto', () => {
  it('addresses the inbox and encodes subject and body as URL components', () => {
    const href = buildSurveyMailto(REQUEST, 'team@example.com');
    const url = new URL(href);

    expect(url.protocol).toBe('mailto:');
    expect(url.pathname).toBe('team@example.com');
    // `&`, `#` and `?` in the organization must not break the query string.
    expect(href).not.toContain('Smith & Sons');
    expect(url.searchParams.get('subject')).toBe(
      'Survey participation request — Smith & Sons #1?',
    );
  });

  it('lists every field on its own CRLF-separated line', () => {
    const body = new URL(buildSurveyMailto(REQUEST, 'team@example.com')).searchParams.get('body');
    const lines = body?.split('\r\n') ?? [];

    expect(lines).toContain('Name: Ana Novak');
    expect(lines).toContain('Job title: Head of Total Rewards');
    expect(lines).toContain('Business email: ana@example.com');
    expect(lines).toContain('Organization: Smith & Sons #1?');
    expect(lines).toContain('Employee headcount: 150 – 499');
    expect(lines).toContain('Cycle of interest: Q1 2027 Edition (registration open)');
    expect(lines.some((line) => line.startsWith('Consent: I agree'))).toBe(true);
  });
});

describe('marketing pages', () => {
  // jsdom has no IntersectionObserver; reduced motion makes the reveal effect skip it.
  beforeEach(() => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query.includes('prefers-reduced-motion'),
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }) as unknown as MediaQueryList,
    );
  });
  afterEach(() => vi.restoreAllMocks());

  it('renders the survey page with every cycle, the form, and an active Survey nav link', () => {
    render(
      <MemoryRouter initialEntries={[SURVEY_PATH]}>
        <Survey />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Global Compensation Benchmark Survey',
    );
    expect(document.title).toContain('Global Compensation Benchmark Survey');

    const table = screen.getByRole('table');
    for (const cycle of SURVEY_CYCLES) {
      expect(within(table).getByRole('rowheader', { name: cycle.edition })).toBeInTheDocument();
    }

    expect(screen.getByLabelText(/Business email/)).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText(/Cycle of interest/)).toHaveValue(
      'Q1 2027 Edition (registration open)',
    );
    expect(screen.getByRole('link', { name: SURVEY_INBOX })).toHaveAttribute(
      'href',
      `mailto:${SURVEY_INBOX}`,
    );

    const surveyNavLink = screen.getByRole('link', { name: 'Survey' });
    expect(surveyNavLink).toHaveAttribute('aria-current', 'page');
    // Section links leave the survey page for the landing's anchors.
    expect(screen.getByRole('link', { name: 'Ecosystem' })).toHaveAttribute('href', '/#ecosystem');
  });

  it('links the landing nav and ecosystem banner to the survey page', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Landing />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Survey' })).toHaveAttribute('href', SURVEY_PATH);
    expect(screen.getByRole('link', { name: /Now enrolling/ })).toHaveAttribute('href', SURVEY_PATH);
    // In-page anchors stay plain hashes on the landing itself.
    expect(screen.getByRole('link', { name: 'Ecosystem' })).toHaveAttribute('href', '#ecosystem');
  });
});
