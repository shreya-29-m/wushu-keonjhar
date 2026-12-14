import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAsyncData } from '../../hooks/useAsyncData';
import { getAnnouncements, getBranding, getNavigationLinks } from '../../services/siteConfigService';
import { formatIsoShortRange } from '../../utils/dateUtils';
import NavLink from '../common/NavLink';
import SiteImage from '../common/SiteImage';

export default function Navbar({ isDark, onToggleTheme, onShare }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tickerPaused, setTickerPaused] = useState(() =>
    typeof window !== 'undefined' ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) : false,
  );
  const moreWrapRef = useRef(null);
  const { pathname, hash } = useLocation();

  const { data: branding } = useAsyncData(getBranding, {
    associationShortName: 'Keonjhar Wushu',
    associationSubtitle: 'District Association',
    associationLogo: 'home/kdwa-emblem.svg',
  });
  const { data: navLinks } = useAsyncData(getNavigationLinks, { primary: [], more: [] });
  const { data: announcements } = useAsyncData(getAnnouncements, []);

  const isMoreActive = pathname === '/achievements' || pathname === '/faqs' || pathname === '/contact';

  useEffect(() => {
    function handleOutsideClick(e) {
      if (moreWrapRef.current && !moreWrapRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') setMoreOpen(false);
    }
    document.addEventListener('click', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  function isLinkActive(to) {
    if (to === '/') return pathname === '/' && hash !== '#about';
    if (to.startsWith('/#')) return pathname === '/' && hash === to.slice(1);
    return pathname === to;
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-gradient-to-r from-light-surface-container-lowest/95 via-light-surface-container-low/95 to-light-surface-container-lowest/95 dark:from-dark-surface-container-lowest/95 dark:via-dark-surface-container-low/95 dark:to-dark-surface-container-lowest/95 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="flex items-center justify-between gap-gutter-md py-gutter-md">
            {/* Association Logo */}
            <Link to="/" className="flex items-center gap-gutter-sm shrink-0">
              {branding.associationLogo ? (
                <SiteImage
                  src={branding.associationLogo}
                  alt={`${branding.associationShortName} emblem`}
                  priority
                  className="w-10 h-10 rounded object-contain shrink-0"
                />
              ) : (
                <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-gradient-to-br from-light-primary to-light-primary-container dark:from-dark-primary dark:to-dark-inverse-primary text-light-on-primary dark:text-dark-on-primary">
                  <svg
                    viewBox="0 0 32 32"
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <circle cx="16" cy="16" r="12" />
                    <path d="M10 21 L16 9 L22 21 M12 17 H20" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}
              <span className="flex flex-col text-left">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface leading-none">
                  {branding.associationShortName}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {branding.associationSubtitle}
                </span>
              </span>
            </Link>

            {/* Locked Single-Row Desktop Navigation */}
            <nav aria-label="Primary" className="hidden xl:flex items-center justify-center gap-gutter-md">
              {navLinks.primary.map((link) => (
                <NavLink key={link.id} to={link.to} active={isLinkActive(link.to)} variant="desktop">
                  {link.label}
                </NavLink>
              ))}

              {/* More Dropdown: Achievements, FAQs, Contact */}
              <div ref={moreWrapRef} className="relative">
                <button
                  type="button"
                  aria-expanded={moreOpen}
                  aria-controls="nav-more-menu"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMoreOpen((prev) => !prev);
                  }}
                  className={`btn-3d-pill inline-flex items-center gap-1 px-gutter-sm py-gutter-xs rounded font-label text-label-lg transition-colors duration-state-change ${
                    isMoreActive
                      ? 'text-light-primary dark:text-dark-primary bg-light-surface-variant/60 dark:bg-dark-surface-variant/60'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary'
                  }`}
                >
                  <span>More</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    expand_more
                  </span>
                </button>
                {moreOpen && (
                  <div
                    id="nav-more-menu"
                    className="absolute right-0 mt-2 w-48 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-lg py-1 z-50 text-left"
                  >
                    {navLinks.more.map((item) => (
                      <NavLink
                        key={item.id}
                        to={item.to}
                        active={isLinkActive(item.to)}
                        variant="dropdown"
                        onClick={() => setMoreOpen(false)}
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            {/* Utility Actions: Theme Toggle & Share */}
            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                className="btn-3d-surface inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  {isDark ? 'light_mode' : 'dark_mode'}
                </span>
              </button>

              <button
                type="button"
                onClick={onShare}
                className="btn-3d-surface inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  share
                </span>
                <span>Share</span>
              </button>

              <button
                type="button"
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav"
                aria-label="Open navigation menu"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="btn-3d-surface xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  {mobileOpen ? 'close' : 'menu'}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Nav Drawer */}
          {mobileOpen && (
            <nav
              id="mobile-nav"
              aria-label="Mobile Navigation"
              className="xl:hidden pb-gutter-md pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant"
            >
              <div className="grid grid-cols-3 gap-gutter-sm text-center">
                {navLinks.primary.map((link) => (
                  <NavLink
                    key={link.id}
                    to={link.to}
                    active={isLinkActive(link.to)}
                    variant="mobile"
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>
              <details className="mt-gutter-sm pt-gutter-sm border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-center">
                <summary className="py-gutter-xs font-label text-label-md text-light-primary dark:text-dark-primary cursor-pointer list-none">
                  More (Achievements · FAQs · Contact)
                </summary>
                <div className="grid grid-cols-3 gap-gutter-sm pt-gutter-xs">
                  {navLinks.more.map((item) => (
                    <NavLink
                      key={item.id}
                      to={item.to}
                      active={isLinkActive(item.to)}
                      variant="mobile"
                      onClick={() => setMobileOpen(false)}
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              </details>
            </nav>
          )}
        </div>
      </header>

      {/* Front Announcements Running Ticker */}
      <div
        id="announcement-ticker"
        aria-label="Announcements Ticker"
        className={`news-ticker-wrap ${tickerPaused ? 'news-ticker-paused' : ''} w-full bg-gradient-to-r from-pine-overlay via-light-primary-container to-pine-overlay dark:from-dark-surface-container-lowest dark:via-pine-overlay dark:to-dark-surface-container-lowest text-light-on-primary border-b border-light-on-primary/15 dark:border-dark-outline-variant overflow-hidden`}
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex items-center gap-gutter-md py-gutter-xs">
          <Link
            to="/news"
            className="shrink-0 inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded-sm bg-light-inverse-primary text-pine-overlay font-label text-label-sm uppercase tracking-wider"
          >
            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
              campaign
            </span>
            <span>Announcements</span>
          </Link>
          <div className="flex-1 overflow-hidden">
            <div className="animate-news-ticker items-center">
              {[false, true].map((isDup) => (
                <div
                  key={isDup ? 'dup-track' : 'main-track'}
                  className="shrink-0 flex items-center gap-gutter-xl pr-gutter-xl"
                >
                  {announcements.map((item) => (
                    <span
                      key={`${isDup ? 'dup' : 'main'}-${item.id}`}
                      className="inline-flex items-center gap-gutter-xl"
                    >
                      <Link
                        to={item.href || '/#news'}
                        aria-hidden={isDup || undefined}
                        tabIndex={isDup ? -1 : undefined}
                        className="inline-flex items-center gap-gutter-sm font-body text-body-sm text-light-on-primary hover:text-light-inverse-primary underline-offset-4 hover:underline transition-colors duration-state-change whitespace-nowrap"
                      >
                        <span className="font-label text-label-sm text-light-inverse-primary uppercase">
                          {formatIsoShortRange(item.startDate, item.endDate)}
                        </span>
                        <span>{item.text}</span>
                      </Link>
                      <span className="text-light-inverse-primary/60" aria-hidden="true">
                        •
                      </span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setTickerPaused((prev) => !prev)}
            aria-pressed={tickerPaused}
            aria-label={tickerPaused ? 'Resume announcements ticker' : 'Pause announcements ticker'}
            className="shrink-0 inline-flex items-center gap-1 px-gutter-sm py-1 rounded-sm border border-light-on-primary/35 bg-pine-overlay/60 text-light-on-primary hover:bg-pine-overlay font-label text-label-sm uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-light-inverse-primary"
          >
            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
              {tickerPaused ? 'play_arrow' : 'pause'}
            </span>
            <span className="hidden sm:inline">{tickerPaused ? 'Play' : 'Pause'}</span>
          </button>
        </div>
      </div>
    </>
  );
}
