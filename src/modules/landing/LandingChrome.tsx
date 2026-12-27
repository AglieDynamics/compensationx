import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ENGLISH_CHROME_COPY, LANDING_SECTION_IDS, type ChromeCopy } from './chromeCopy';
import { AGILE_DYNAMICS_URL, JOB_BENCHMARK_PATH, PLATFORM_PATH, SURVEY_PATH } from './links';

/** Which public page is rendering the chrome; decides whether section links stay in-page. */
export type LandingPageId = 'home' | 'survey';

function Brand({ page, onNavigate }: { page: LandingPageId; onNavigate?: () => void }) {
  const lockup = (
    <>
      <img src="/landing/logo.png" alt="CryptoPayScale logo" />
      <span className="word">
        Crypto<span>PayScale</span>
      </span>
    </>
  );
  return page === 'home' ? (
    <a href="#top" className="brand" onClick={onNavigate}>
      {lockup}
    </a>
  ) : (
    <Link to="/" className="brand" onClick={onNavigate}>
      {lockup}
    </Link>
  );
}

interface LandingNavProps {
  page: LandingPageId;
  scrolled: boolean;
  copy?: ChromeCopy;
  /** Target of the Survey link; the localised survey page points it at its own language. */
  surveyPath?: string;
  /** Extra control rendered before the platform CTA (e.g. the survey language switcher). */
  extra?: ReactNode;
}

export function LandingNav({
  page,
  scrolled,
  copy = ENGLISH_CHROME_COPY,
  surveyPath = SURVEY_PATH,
  extra,
}: LandingNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  const navClass = [scrolled && 'scrolled', menuOpen && 'menu-open'].filter(Boolean).join(' ');

  return (
    <nav className={navClass || undefined}>
      <div className="nav-inner">
        <Brand page={page} onNavigate={closeMenu} />
        <div className={menuOpen ? 'nav-links open' : 'nav-links'}>
          {LANDING_SECTION_IDS.map((id) =>
            page === 'home' ? (
              <a key={id} href={`#${id}`} onClick={closeMenu}>
                {copy.sections[id]}
              </a>
            ) : (
              <Link key={id} to={{ pathname: '/', hash: id }} onClick={closeMenu}>
                {copy.sections[id]}
              </Link>
            ),
          )}
          <Link
            to={surveyPath}
            className={page === 'survey' ? 'active' : undefined}
            aria-current={page === 'survey' ? 'page' : undefined}
            onClick={closeMenu}
          >
            {copy.survey}
          </Link>
          <a href={JOB_BENCHMARK_PATH} onClick={closeMenu}>
            {copy.jobBenchmark}
          </a>
          {extra}
          <Link className="nav-cta" to={PLATFORM_PATH} onClick={closeMenu}>
            {copy.openPlatform}
          </Link>
        </div>
        <button
          className={menuOpen ? 'burger open' : 'burger'}
          aria-label={copy.menu}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </nav>
  );
}

export function LandingFooter({
  page,
  copy = ENGLISH_CHROME_COPY,
}: {
  page: LandingPageId;
  copy?: ChromeCopy;
}) {
  return (
    <footer>
      <div className="wrap foot">
        <Brand page={page} />
        <small>
          {copy.footerPreparedBy}{' '}
          <a href={AGILE_DYNAMICS_URL} target="_blank" rel="noopener noreferrer">
            Agile Dynamics
          </a>{' '}
          {/* Isolated so mixed-script taglines (e.g. Arabic + "Web3") don't reorder with the year. */}
          · <bdi>{copy.footerTagline}</bdi> · <bdi>©&nbsp;2026</bdi>
        </small>
      </div>
    </footer>
  );
}

export function BackToTop({ show, label = ENGLISH_CHROME_COPY.backToTop }: { show: boolean; label?: string }) {
  return (
    <button
      className={show ? 'to-top show' : 'to-top'}
      aria-label={label}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
