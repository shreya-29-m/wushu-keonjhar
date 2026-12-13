import { formatIsoDateRange } from '../../utils/dateUtils';
import Button from '../common/Button';
import SiteImage from '../common/SiteImage';

export default function EventCard({ event, variant = 'compact' }) {
  const dateLabel = formatIsoDateRange(event.startDate, event.endDate);
  const typeTag = event.eventType === 'Training Camp' ? 'Camp' : event.eventType;
  const metaText = `${dateLabel} · ${typeTag}`;

  if (variant === 'horizontal') {
    return (
      <article className="flex flex-col md:flex-row items-stretch rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-left">
        <div className="md:w-64 shrink-0 aspect-video md:aspect-auto overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
          <SiteImage src={event.eventPhoto} alt={event.eventAlt} className="w-full h-full object-cover" />
        </div>
        <div className="p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md flex-1">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
                {metaText}
              </span>
              <span className="px-2 py-0.5 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-sm">
                {event.ageCategory}
              </span>
            </div>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {event.eventTitle}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {event.shortDescription}
            </p>
          </div>
          <Button
            variant="surface"
            to={event.buttonDestination}
            className="shrink-0 px-gutter-md py-gutter-sm text-label-md"
          >
            {event.buttonText}
          </Button>
        </div>
      </article>
    );
  }

  return (
    <article className="shrink-0 w-full md:w-[calc(50%-8px)] snap-start flex flex-col rounded overflow-hidden bg-light-surface-container-low/50 dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center">
      <div className="h-36 w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
        <SiteImage src={event.eventPhoto} alt={event.eventAlt} className="w-full h-full object-cover" />
      </div>
      <div className="p-gutter-md flex flex-col items-center justify-between gap-gutter-sm flex-1">
        <div className="flex flex-col items-center gap-1">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
            {metaText}
          </span>
          <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface text-balance">
            {event.eventTitle}
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            {event.shortDescription}
          </p>
        </div>
        <footer>
          <Button variant="surface" to={event.buttonDestination} className="px-gutter-md py-1.5 text-label-md">
            {event.buttonText}
          </Button>
        </footer>
      </div>
    </article>
  );
}
