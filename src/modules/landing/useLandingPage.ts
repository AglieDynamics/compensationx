import { useEffect, useRef, useState } from 'react';
import { NavigationType, useNavigationType } from 'react-router-dom';

const NAV_SOLID_AFTER_PX = 40;
const BACK_TO_TOP_AFTER_PX = 600;
const LANDING_BODY_BG = '#060D1F';

export interface PageLanguage {
  /** BCP 47 tag applied to `<html lang>`. */
  lang: string;
  dir: 'ltr' | 'rtl';
}

/** Language of everything outside the localised survey page (index.html, the platform). */
const SITE_LANGUAGE: PageLanguage = { lang: 'en', dir: 'ltr' };

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Page-level behaviour shared by the public marketing pages (landing, survey):
 * document title and language, initial scroll position, nav/back-to-top scroll
 * state, smooth in-page scrolling, the dark page background, and reveal-on-scroll
 * for every `.reveal` element under the returned root ref.
 */
export function useLandingPage(title: string, language: PageLanguage = SITE_LANGUAGE) {
  const { lang, dir } = language;
  const rootRef = useRef<HTMLDivElement>(null);
  const navigationType = useNavigationType();
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);

  // The SPA shares one document across routes, so each page owns its title while mounted.
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    return () => {
      document.title = previousTitle;
    };
  }, [title]);

  // A localised page may load from its own HTML (e.g. survey-ar.html: lang="ar" dir="rtl"),
  // so reset to the site language on unmount rather than restoring what was there.
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = dir;
    return () => {
      html.lang = SITE_LANGUAGE.lang;
      html.dir = SITE_LANGUAGE.dir;
    };
  }, [lang, dir]);

  // Link navigation between pages keeps the previous page's scroll offset; start
  // at the requested section (e.g. /#ecosystem from the survey nav) or at the top.
  // Reloads and back/forward (POP) leave the browser's own restoration alone.
  // Explicitly instant: Chrome can still apply the outgoing page's cached
  // `scroll-behavior: smooth` here, turning the jump into a long animated scroll.
  useEffect(() => {
    const targetId = decodeURIComponent(window.location.hash.slice(1));
    const target = targetId ? document.getElementById(targetId) : null;
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else if (navigationType !== NavigationType.Pop) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    // Mount-only: later hash changes are in-page anchor jumps the browser handles.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > NAV_SOLID_AFTER_PX);
      setShowTop(window.scrollY > BACK_TO_TOP_AFTER_PX);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const prevScrollBehavior = html.style.scrollBehavior;
    const prevBodyBg = document.body.style.background;
    if (!prefersReducedMotion()) html.style.scrollBehavior = 'smooth';
    document.body.style.background = LANDING_BODY_BG;
    return () => {
      html.style.scrollBehavior = prevScrollBehavior;
      document.body.style.background = prevBodyBg;
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>('.reveal'));
    if (prefersReducedMotion()) {
      items.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px' },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return { rootRef, scrolled, showTop };
}
