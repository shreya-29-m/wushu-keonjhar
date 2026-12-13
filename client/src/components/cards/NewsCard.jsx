import { formatIsoDate } from '../../utils/dateUtils';
import Button from '../common/Button';
import SiteImage from '../common/SiteImage';

export default function NewsCard({ item, variant = 'horizontal' }) {
  const metaText = `${formatIsoDate(item.publishDate)} · ${item.category}`;

  if (variant === 'date-row') {
    return (
      <article className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-gutter-md p-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-left">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
            {metaText}
          </span>
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">{item.headline}</h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {item.shortSummary}
          </p>
        </div>
        {item.actionButtonText && item.actionButtonDestination && (
          <Button
            variant="surface"
            to={item.actionButtonDestination}
            className="shrink-0 px-gutter-md py-gutter-sm text-label-md"
          >
            {item.actionButtonText}
          </Button>
        )}
      </article>
    );
  }

  if (variant === 'grid') {
    return (
      <article className="flex flex-col rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-left">
        <div className="aspect-video w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
          <SiteImage
            src={item.coverPhoto}
            alt={item.coverAlt}
            className={`w-full h-full object-cover ${item.objectTop ? 'object-top' : ''}`}
          />
        </div>
        <div className="p-gutter-lg flex flex-col justify-between gap-gutter-sm flex-1">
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
          {item.actionButtonText && item.actionButtonDestination && (
            <Button
              variant="surface"
              to={item.actionButtonDestination}
              className="self-start px-gutter-md py-1.5 text-label-md"
            >
              {item.actionButtonText}
            </Button>
          )}
        </div>
      </article>
    );
  }

  return (
    <article className="flex flex-col sm:flex-row rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
      <div className="sm:w-52 shrink-0 aspect-video sm:aspect-auto overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
        <SiteImage
          src={item.coverPhoto}
          alt={item.coverAlt}
          className={`w-full h-full object-cover ${item.objectTop ? 'object-top' : ''}`}
        />
      </div>
      <div className="p-gutter-lg flex flex-col justify-center gap-gutter-xs flex-1 text-left">
        <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
          {metaText}
        </span>
        <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">{item.headline}</h3>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
          {item.shortSummary}
        </p>
      </div>
    </article>
  );
}
