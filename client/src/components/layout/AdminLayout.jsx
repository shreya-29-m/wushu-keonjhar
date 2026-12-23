import { Outlet } from 'react-router-dom';
import { useBranding } from '../../hooks/useBranding';
import Button from '../common/Button';
import SiteImage from '../common/SiteImage';
import { ToastProvider } from '../common/ToastContext';

export default function AdminLayout({ isDark, onToggleTheme }) {
  const branding = useBranding({
    associationShortName: 'Keonjhar Wushu',
    associationLogo: 'home/kdwa-emblem.svg',
  });

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <header className="sticky top-0 z-40 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            {branding.associationLogo && (
              <SiteImage
                src={branding.associationLogo}
                alt={`${branding.associationShortName} logo`}
                width={36}
                height={36}
                priority
                className="w-9 h-9 rounded object-contain shrink-0"
              />
            )}
            <div className="flex flex-col leading-tight">
              <span className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                {branding.associationShortName}
              </span>
              <span className="font-label text-xs uppercase tracking-wider text-light-primary dark:text-dark-primary">
                Admin Console
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <Button
              variant="surface"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-9 h-9"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </Button>
            <Button variant="surface" to="/" className="gap-1.5 px-3 py-1.5 text-label-md">
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                arrow_back
              </span>
              <span>Go to Main Website</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <ToastProvider>
          <Outlet />
        </ToastProvider>
      </main>
    </div>
  );
}
