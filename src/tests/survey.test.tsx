import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Landing } from '@/modules/landing/Landing';
import { Survey } from '@/modules/landing/Survey';
import { SURVEY_INBOX, SURVEY_PATH } from '@/modules/landing/links';
import { SURVEY_COPY } from '@/modules/landing/i18n';
import { SURVEY_CYCLES } from '@/modules/landing/i18n/surveyCopy';
import { SURVEY_HEAD_MARKER, renderSurveyHtml } from '@/modules/landing/i18n/surveyHead';
import {
  SURVEY_LOCALES,
  SURVEY_LOCALE_INFO,
  surveyLocalePath,
} from '@/modules/landing/i18n/surveyLocales';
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
  language: 'Arabic (ar)',
  consent: SURVEY_COPY.ar.form.consent,
};

describe('buildSurveyMailto', () => {
  it('addresses the inbox and encodes subject and body as URL components', () => {
    const href = buildSurveyMailto(REQUEST, 'team@example.com');
    const url = new URL(href);

    expect(url.protocol).toBe('mailto:');
    expect(url.pathname).toBe('team@example.com');
    // `&`, `#` and `?` in the organization must not break the query string.
    expect(href).not.toContain('Smith & Sons');
    expect(url.searchParams.get('subject')).toBe('Survey participation request — Smith & Sons #1?');
  });

  it('lists every field on its own CRLF line, with the language and the consent as shown', () => {
    const body = new URL(buildSurveyMailto(REQUEST, 'team@example.com')).searchParams.get('body');
    const lines = body?.split('\r\n') ?? [];

    expect(lines).toContain('Name: Ana Novak');
    expect(lines).toContain('Business email: ana@example.com');
    expect(lines).toContain('Organization: Smith & Sons #1?');
    expect(lines).toContain('Employee headcount: 150 – 499');
    expect(lines).toContain('Cycle of interest: Q1 2027 Edition (registration open)');
    expect(lines).toContain('Language: Arabic (ar)');
    // Non-Latin consent text survives percent-encoding intact.
    expect(lines).toContain(`Consent: ${SURVEY_COPY.ar.form.consent}`);
  });
});

describe('survey dictionaries', () => {
  /** Paths of empty strings, except accent trails, which are legitimately empty. */
  function emptyStrings(value: unknown, path: string): string[] {
    if (typeof value === 'string') return value.trim() || path.endsWith('.trail') ? [] : [path];
    if (value && typeof value === 'object') {
      return Object.entries(value).flatMap(([key, child]) => emptyStrings(child, `${path}.${key}`));
    }
    return [];
  }

  it.each(SURVEY_LOCALES)('%s has no blank strings', (locale) => {
    expect(emptyStrings(SURVEY_COPY[locale], locale)).toEqual([]);
  });

  it('points Arabic call-to-action arrows in the reading direction', () => {
    expect(JSON.stringify(SURVEY_COPY.ar)).not.toContain('→');
  });
});

describe('renderSurveyHtml', () => {
  const TEMPLATE = `<!doctype html><html lang="en"><head>${SURVEY_HEAD_MARKER}</head><body></body></html>`;

  it('sets lang/dir and the locale head, with hreflang alternates for every language', () => {
    const html = renderSurveyHtml(TEMPLATE, 'ar');

    expect(html).toContain('<html lang="ar" dir="rtl">');
    expect(html).toContain(`<title>${SURVEY_COPY.ar.meta.title}</title>`);
    expect(html).toContain('<link rel="canonical" href="https://cryptopayscale.io/survey/ar" />');
    for (const locale of SURVEY_LOCALES) {
      expect(html).toContain(
        `hreflang="${SURVEY_LOCALE_INFO[locale].htmlLang}" href="https://cryptopayscale.io${surveyLocalePath(locale)}"`,
      );
    }
    expect(html).toContain('hreflang="x-default" href="https://cryptopayscale.io/survey"');
    expect(html).toContain('<meta property="og:locale" content="ar_AR" />');
    expect(html).toContain('<meta property="og:locale:alternate" content="en_US" />');
    expect(html).toContain(SURVEY_LOCALE_INFO.ar.fontStylesheet);
    expect(html).not.toContain(SURVEY_HEAD_MARKER);
  });

  it('keeps English at /survey and leaves other locales’ fonts out', () => {
    const html = renderSurveyHtml(TEMPLATE, 'en');

    expect(html).toContain('<html lang="en" dir="ltr">');
    expect(html).toContain('<link rel="canonical" href="https://cryptopayscale.io/survey" />');
    expect(html).not.toContain('IBM+Plex+Sans+Arabic');
  });

  it('fails loudly when the template lost its head marker', () => {
    expect(() => renderSurveyHtml('<html><head></head></html>', 'es')).toThrow(SURVEY_HEAD_MARKER);
  });
});

describe('marketing pages', () => {
  // jsdom has no IntersectionObserver; reduced motion makes the reveal effect skip it.
  // Nor does it implement scrolling, which redirects trigger (scroll to top on REPLACE).
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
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

  function renderSurveyAt(path: string) {
    return render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/survey/:locale?" element={<Survey />} />
        </Routes>
      </MemoryRouter>,
    );
  }

  it.each(SURVEY_LOCALES)('renders the %s survey with its language, direction and every cycle', (locale) => {
    const copy = SURVEY_COPY[locale];
    const info = SURVEY_LOCALE_INFO[locale];
    const { container } = renderSurveyAt(surveyLocalePath(locale));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(copy.hero.title.accent);
    expect(document.title).toBe(copy.meta.title);
    expect(document.documentElement).toHaveAttribute('lang', info.htmlLang);
    expect(document.documentElement).toHaveAttribute('dir', info.dir);
    expect(container.querySelector('.cps')).toHaveAttribute('dir', info.dir);

    const table = screen.getByRole('table');
    for (const { id } of SURVEY_CYCLES) {
      expect(within(table).getByRole('rowheader', { name: copy.timing.cycles[id].edition })).toBeInTheDocument();
    }
    expect(screen.getByRole('combobox', { name: copy.languageLabel })).toHaveValue(locale);
    expect(screen.getByRole('link', { name: copy.chrome.survey })).toHaveAttribute(
      'href',
      surveyLocalePath(locale),
    );
  });

  it('submits English option values from a translated form', () => {
    renderSurveyAt('/survey/ar');

    const industry = screen.getByLabelText(new RegExp(SURVEY_COPY.ar.form.fields.industry));
    const fintech = within(industry).getByRole('option', { name: SURVEY_COPY.ar.form.industries.fintech });
    expect(fintech).toHaveValue('Fintech');
    expect(screen.getByLabelText(new RegExp(SURVEY_COPY.ar.form.fields.cycle))).toHaveValue(
      'Q1 2027 Edition (registration open)',
    );
    expect(screen.getByLabelText(new RegExp(SURVEY_COPY.ar.form.fields.email))).toHaveAttribute('dir', 'ltr');
    expect(screen.getAllByRole('link', { name: SURVEY_INBOX })[0]).toHaveAttribute(
      'href',
      `mailto:${SURVEY_INBOX}`,
    );
  });

  it.each(['/survey/en', '/survey/fr'])('redirects %s to the English page', (path) => {
    renderSurveyAt(path);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(SURVEY_COPY.en.hero.title.accent);
  });

  it('switches language in place from the nav switcher', () => {
    renderSurveyAt(SURVEY_PATH);
    fireEvent.change(screen.getByRole('combobox', { name: SURVEY_COPY.en.languageLabel }), {
      target: { value: 'zh' },
    });

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(SURVEY_COPY.zh.hero.title.accent);
    expect(document.documentElement).toHaveAttribute('lang', 'zh-Hans');
  });

  it('restores the site language when leaving a right-to-left page', () => {
    const { unmount } = renderSurveyAt('/survey/ar');
    expect(document.documentElement).toHaveAttribute('dir', 'rtl');

    unmount();
    expect(document.documentElement).toHaveAttribute('lang', 'en');
    expect(document.documentElement).toHaveAttribute('dir', 'ltr');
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
