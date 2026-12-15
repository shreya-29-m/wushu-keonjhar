import { Link } from 'react-router-dom';
import { formatIsoDate } from '../../utils/dateUtils';
import SiteImage from '../common/SiteImage';

export default function NewsCard({ item, variant = 'horizontal', onSelect }) {
  const metaText = `${formatIsoDate(item.publishDate)} · ${item.category}`;
  const hasPhoto = Boolean(item.coverPhoto && item.coverPhoto.trim());
  const articleHref = `/news?article=${encodeURIComponent(item.id)}`;

  if (variant === 'date-row') {
    return (
      <article className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change">
        <button
          type="button"
          onClick={() => onSelect?.(item)}
          className="w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md p-gutter-lg text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-light-primary rounded"
        >
          {hasPhoto && (
            <div className="sm:w-28 h-20 shrink-0 rounded-sm overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
              <SiteImage
                src={item.coverPhoto}
                alt={item.coverAlt || item.headline}
                className={`w-full h-full object-cover ${item.objectTop ? 'object-top' : ''}`}
              />
            </div>
          )}
          <div className="flex flex-col gap-1 flex-1">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
              {metaText}
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {item.headline}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {item.shortSummary}
            </p>
          </div>
          <span
            className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary self-end sm:self-center shrink-0"
            aria-hidden="true"
          >
            open_in_full
          </span>
        </button>
      </article>
    );
  }

  if (variant === 'grid') {
    return (
      <article className="flex flex-col rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change">
        <button
          type="button"
          onClick={() => onSelect?.(item)}
          className="w-full h-full flex flex-col text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-light-primary"
        >
          {hasPhoto && (
            <div className="aspect-video w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
              <SiteImage
                src={item.coverPhoto}
                alt={item.coverAlt || item.headline}
                className={`w-full h-full object-cover ${item.objectTop ? 'object-top' : ''}`}
              />
            </div>
          )}
          <div className="p-gutter-lg flex flex-col justify-between gap-gutter-sm flex-1 w-full">
            <div>
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
                {metaText}
              </span>
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mt-1">
                {item.headline}
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                {item.shortSummary}
              </p>
            </div>
            <span className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
              Read Article →
            </span>
          </div>
        </button>
      </article>
    );
  }

  return (
    <article className="rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change">
      <Link
        to={articleHref}
        className="flex flex-col sm:flex-row focus:outline-none focus:ring-2 focus:ring-light-primary"
      >
        {hasPhoto && (
          <div className="sm:w-52 shrink-0 aspect-video sm:aspect-auto overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
            <SiteImage
              src={item.coverPhoto}
              alt={item.coverAlt || item.headline}
              className={`w-full h-full object-cover ${item.objectTop ? 'object-top' : ''}`}
            />
          </div>
        )}
        <div className="p-gutter-lg flex flex-col justify-center gap-gutter-xs flex-1 text-left">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
            {metaText}
          </span>
          <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">{item.headline}</h3>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            {item.shortSummary}
          </p>
        </div>
      </Link>
    </article>
  );
}
