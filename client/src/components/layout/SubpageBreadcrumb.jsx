import { Link } from 'react-router-dom';

export default function SubpageBreadcrumb({ pageName, icon, subtitle }) {
  return (
    <div className="bg-light-surface-container-low/90 dark:bg-dark-surface-container-lowest/90 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-sm flex items-center justify-between gap-gutter-md">
        <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs font-label text-label-md">
          <Link
            to="/"
            className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors duration-state-change"
          >
            Home
          </Link>
          <span className="text-light-outline dark:text-dark-outline" aria-hidden="true">
            /
          </span>
          <span className="inline-flex items-center gap-1.5 px-gutter-sm py-0.5 rounded bg-light-primary/10 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary">
            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
              {icon}
            </span>
            <span>{pageName}</span>
          </span>
        </nav>

        {subtitle && (
          <span className="hidden sm:inline font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
