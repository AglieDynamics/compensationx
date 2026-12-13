import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { SURVEY_COPY } from './i18n';
import {
  BENEFIT_IDS,
  CONFIDENTIALITY_IDS,
  HERO_STAT_IDS,
  HERO_STAT_VALUES,
  PRACTICE_IDS,
  STEP_IDS,
  SURVEY_CYCLES,
  type AccentedTitle,
} from './i18n/surveyCopy';
import {
  DEFAULT_SURVEY_LOCALE,
  SURVEY_LOCALE_INFO,
  isSurveyLocale,
  surveyLocalePath,
  type SurveyLocale,
} from './i18n/surveyLocales';
import { BackToTop, LandingFooter, LandingNav } from './LandingChrome';
import { PLATFORM_PATH, SURVEY_PATH } from './links';
import { SurveyLanguageSwitcher } from './SurveyLanguageSwitcher';
import { SurveyRegistrationForm } from './SurveyRegistrationForm';
import { useLandingPage } from './useLandingPage';
import './landing.css';
import './survey.css';

/** Two-digit ordinal used as the card kicker ("01", "02", …). */
function ordinal(index: number): string {
  return String(index + 1).padStart(2, '0');
}

function Accented({ title }: { title: AccentedTitle }) {
  return (
    <>
      {title.lead}
      <span className="accent">{title.accent}</span>
      {title.trail}
    </>
  );
}

/**
 * Loads a locale's web font when the visitor switches to it client-side; the
 * locale's own HTML entry already links it for direct visits.
 */
function useFontStylesheet(href: string | undefined) {
  useEffect(() => {
    if (!href || document.querySelector(`link[rel="stylesheet"][href="${href}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }, [href]);
}

/**
 * Route entry for `/survey/:locale?`. English lives at `/survey`, so `/survey/en`
 * and unknown codes redirect there.
 */
export function Survey() {
  const { locale } = useParams();
  if (locale === undefined) return <SurveyPage locale={DEFAULT_SURVEY_LOCALE} />;
  if (!isSurveyLocale(locale) || locale === DEFAULT_SURVEY_LOCALE) {
    return <Navigate to={SURVEY_PATH} replace />;
  }
  return <SurveyPage locale={locale} />;
}

/**
 * Global Compensation Benchmark Survey — public participation invitation.
 * Port of CryptoPayScale_Survey_Page.html onto the landing's design system
 * (scoped under `.cps`); copy comes from ./i18n, page-specific rules from survey.css.
 */
function SurveyPage({ locale }: { locale: SurveyLocale }) {
  const copy = SURVEY_COPY[locale];
  const info = SURVEY_LOCALE_INFO[locale];
  const { rootRef, scrolled, showTop } = useLandingPage(copy.meta.title, {
    lang: info.htmlLang,
    dir: info.dir,
  });
  useFontStylesheet(info.fontStylesheet);

  return (
    <div className="cps" ref={rootRef} lang={info.htmlLang} dir={info.dir}>
      <LandingNav
        page="survey"
        scrolled={scrolled}
        copy={copy.chrome}
        surveyPath={surveyLocalePath(locale)}
        extra={<SurveyLanguageSwitcher locale={locale} label={copy.languageLabel} />}
      />

      <header id="top" className="survey-hero">
        <div className="hero-decor" />
        <div className="hero-grid" />
        <div className="hero-inner">
          <div className="hero-tag">{copy.hero.tag}</div>
          <h1>
            <Accented title={copy.hero.title} />
          </h1>
          <p className="hero-sub">{copy.hero.sub}</p>
          <div className="hero-ctas">
            <a className="btn btn-primary" href="#participate">
              {copy.hero.ctaPrimary}
            </a>
            <a className="btn btn-ghost" href="#coverage">
              {copy.hero.ctaSecondary}
            </a>
          </div>
          <div className="hero-stats">
            {HERO_STAT_IDS.map((id) => (
              <div className="hstat" key={id}>
                {/* Figures like "150+" keep their left-to-right order inside RTL text. */}
                <div className="big">
                  <span dir="ltr">{HERO_STAT_VALUES[id]}</span>
                </div>
                <div className="lbl">{copy.hero.stats[id]}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* ============ ABOUT THE STUDY ============ */}
      <section className="tint" id="about">
        <div className="wrap">
          <div className="reveal">
            <div className="eyebrow">{copy.about.eyebrow}</div>
            <h2 className="sec-title">{copy.about.title}</h2>
            <p className="sec-lede">{copy.about.lede}</p>
          </div>
          <div className="takeaway reveal">{copy.about.takeaway}</div>
        </div>
      </section>

      {/* ============ COVERED PRACTICES ============ */}
      <section id="coverage">
        <div className="wrap">
          <div className="reveal">
            <div className="eyebrow">{copy.coverage.eyebrow}</div>
            <h2 className="sec-title">{copy.coverage.title}</h2>
            <p className="sec-lede">{copy.coverage.lede}</p>
          </div>
          <div className="cover-grid">
            {PRACTICE_IDS.map((id, index) => (
              <div className="cov reveal" key={id}>
                <div className="k">{ordinal(index)}</div>
                <h4>{copy.coverage.practices[id].title}</h4>
                <p>{copy.coverage.practices[id].text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ WHAT YOU RECEIVE ============ */}
      <section className="dark">
        <div className="wrap">
          <div className="reveal">
            <div className="eyebrow">{copy.receive.eyebrow}</div>
            <h2 className="sec-title">{copy.receive.title}</h2>
          </div>
          <div className="recv">
            <ul className="reveal">
              {BENEFIT_IDS.map((id) => (
                <li key={id}>
                  <span>
                    <b>{copy.receive.benefits[id].lead}</b>
                    {copy.receive.benefits[id].text}
                  </span>
                </li>
              ))}
            </ul>
            <div className="shot glow reveal">
              <img
                src="/landing/product.png"
                alt={copy.receive.imageAlt}
                width={1400}
                height={1050}
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ============ TIMING ============ */}
      <section className="tint" id="timing">
        <div className="wrap">
          <div className="reveal">
            <div className="eyebrow">{copy.timing.eyebrow}</div>
            <h2 className="sec-title">{copy.timing.title}</h2>
            <p className="sec-lede">{copy.timing.lede}</p>
          </div>
          {/* Scrolls horizontally on narrow screens, so it must be keyboard-reachable. */}
          <div
            className="cycles-wrap reveal"
            role="region"
            aria-label={copy.timing.regionLabel}
            tabIndex={0}
          >
            <table className="cycles">
              <thead>
                <tr>
                  <th scope="col">{copy.timing.columns.edition}</th>
                  <th scope="col">{copy.timing.columns.collection}</th>
                  <th scope="col">{copy.timing.columns.published}</th>
                  <th scope="col">{copy.timing.columns.status}</th>
                </tr>
              </thead>
              <tbody>
                {SURVEY_CYCLES.map(({ id, registrationOpen }) => {
                  const cycle = copy.timing.cycles[id];
                  return (
                    <tr key={id}>
                      <th scope="row">{cycle.edition}</th>
                      <td>{cycle.collection}</td>
                      <td>{cycle.published}</td>
                      <td>
                        <span className={registrationOpen ? 'pill open' : 'pill'}>{cycle.status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS + CONFIDENTIALITY ============ */}
      <section className="dark" id="how">
        <div className="wrap">
          <div className="reveal">
            <div className="eyebrow">{copy.how.eyebrow}</div>
            <h2 className="sec-title">{copy.how.title}</h2>
          </div>
          <ol className="steps">
            {STEP_IDS.map((id, index) => (
              <li className="stp reveal" key={id}>
                <div className="dot" aria-hidden="true">
                  {index + 1}
                </div>
                <h4>{copy.how.steps[id].title}</h4>
                <p>{copy.how.steps[id].text}</p>
              </li>
            ))}
          </ol>
          <div className="conf">
            {CONFIDENTIALITY_IDS.map((id) => (
              <div className="cf reveal" key={id}>
                <h4>{copy.how.confidentiality[id].title}</h4>
                <p>{copy.how.confidentiality[id].text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ REGISTER ============ */}
      <section id="participate" className="tint">
        <div className="wrap">
          <div className="form-wrap">
            <div className="reveal">
              <div className="eyebrow">{copy.participate.eyebrow}</div>
              <h2 className="sec-title">{copy.participate.title}</h2>
              <p className="sec-lede">{copy.participate.lede}</p>
              <p className="sec-lede client-note">
                <b>{copy.participate.clientNoteLead}</b>
                {copy.participate.clientNoteText}
              </p>
              <div className="takeaway">{copy.participate.takeaway}</div>
            </div>
            <SurveyRegistrationForm locale={locale} />
          </div>
        </div>
      </section>

      {/* ============ FINAL CTA ============ */}
      <section className="dark cta-final">
        <div className="wrap reveal">
          <h2>
            <Accented title={copy.finalCta.title} />
          </h2>
          <p>{copy.finalCta.text}</p>
          <div className="hero-ctas">
            <a className="btn btn-primary" href="#participate">
              {copy.finalCta.primary}
            </a>
            <Link className="btn btn-ghost" to={PLATFORM_PATH}>
              {copy.finalCta.secondary}
            </Link>
          </div>
        </div>
      </section>

      <LandingFooter page="survey" copy={copy.chrome} />
      <BackToTop show={showTop} label={copy.chrome.backToTop} />
    </div>
  );
}
