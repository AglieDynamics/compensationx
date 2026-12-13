import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AGILE_DYNAMICS_URL, PLATFORM_PATH, SURVEY_PATH } from './links';

/** Which public page is rendering the chrome; decides whether section links stay in-page. */
export type LandingPageId = 'home' | 'survey';

/** Landing sections reachable from the nav, in display order. */
const SECTION_LINKS = [
  { id: 'problem', label: 'Why' },
  { id: 'products', label: 'Products' },
  { id: 'frontier', label: 'The Frontier' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'ecosystem', label: 'Ecosystem' },
] as const;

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

export function LandingNav({ page, scrolled }: { page: LandingPageId; scrolled: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  const navClass = [scrolled && 'scrolled', menuOpen && 'menu-open'].filter(Boolean).join(' ');

  return (
    <nav className={navClass || undefined}>
      <div className="nav-inner">
        <Brand page={page} onNavigate={closeMenu} />
        <div className={menuOpen ? 'nav-links open' : 'nav-links'}>
          {SECTION_LINKS.map(({ id, label }) =>
            page === 'home' ? (
              <a key={id} href={`#${id}`} onClick={closeMenu}>
                {label}
              </a>
            ) : (
              <Link key={id} to={{ pathname: '/', hash: id }} onClick={closeMenu}>
                {label}
              </Link>
            ),
          )}
          <Link
            to={SURVEY_PATH}
            className={page === 'survey' ? 'active' : undefined}
            aria-current={page === 'survey' ? 'page' : undefined}
            onClick={closeMenu}
          >
            Survey
          </Link>
          <Link className="nav-cta" to={PLATFORM_PATH} onClick={closeMenu}>
            Open the platform
          </Link>
        </div>
        <button
          className={menuOpen ? 'burger open' : 'burger'}
          aria-label="Menu"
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

export function LandingFooter({ page }: { page: LandingPageId }) {
  return (
    <footer>
      <div className="wrap foot">
        <Brand page={page} />
        <small>
          Prepared by{' '}
          <a href={AGILE_DYNAMICS_URL} target="_blank" rel="noopener noreferrer">
            Agile Dynamics
          </a>{' '}
          · Strategy &amp; Web3 Advisory · © 2026
        </small>
      </div>
    </footer>
  );
}

export function BackToTop({ show }: { show: boolean }) {
  return (
    <button
      className={show ? 'to-top show' : 'to-top'}
      aria-label="Back to top"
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
