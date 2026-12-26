import { useState } from 'react';
import { formatIsoDateRange, isEventCompleted } from '../../utils/dateUtils';
import Button from '../common/Button';
import SiteImage from '../common/SiteImage';

export default function EventCard({ event, variant = 'compact', isExpanded, onToggle, todayIso }) {
  const [localExpanded, setLocalExpanded] = useState(false);
  const expanded = typeof isExpanded === 'boolean' ? isExpanded : localExpanded;
  const handleToggle = () => {
    if (onToggle) {
      onToggle(event.id);
    } else {
      setLocalExpanded((prev) => !prev);
    }
  };

  const completed = isEventCompleted(event, todayIso);
  const dateLabel = formatIsoDateRange(event.startDate, event.endDate);
  const typeTag = event.eventType === 'Training Camp' ? 'Camp' : event.eventType;
  const metaText = `${dateLabel} · ${typeTag}`;
  const timeRange = event.startTime ? `${event.startTime}${event.endTime ? `–${event.endTime}` : ''}` : '';
  const eventLink = `/events?event=${encodeURIComponent(event.id)}`;

  if (variant === 'horizontal') {
    const panelId = `event-panel-${event.id}`;
    return (
      <article
        id={`event-${event.id}`}
        className="flex flex-col rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-left"
      >
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="w-full flex flex-col md:flex-row items-stretch text-left cursor-pointer hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-high/50 transition-colors focus:outline-none focus:ring-2 focus:ring-light-primary"
        >
          <div className="md:w-64 shrink-0 aspect-video md:aspect-auto overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
            <SiteImage src={event.eventPhoto} alt={event.eventAlt} className="w-full h-full object-cover" />
          </div>
          <div className="p-gutter-lg flex items-center justify-between gap-gutter-md flex-1">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
                  {metaText}
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-sm">
                  {event.ageCategory}
                </span>
                {completed && (
                  <span className="px-2 py-0.5 rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-highest text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm">
                    Completed
                  </span>
                )}
              </div>
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {event.eventTitle}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {event.shortDescription}
              </p>
            </div>
            <span
              className={`material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary transition-transform duration-state-change shrink-0 ${
                expanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            >
              expand_more
            </span>
          </div>
        </button>

        {expanded && (
          <div
            id={panelId}
            className="px-gutter-lg py-gutter-md bg-light-surface-container-low dark:bg-dark-surface-container border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 grid grid-cols-1 md:grid-cols-2 gap-gutter-md"
          >
            <div>
              <p className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                Date, Time &amp; Venue
              </p>
              <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface mt-1">
                {dateLabel}
                {timeRange ? ` · ${timeRange}` : ''}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {event.venueLocation} · {event.ageCategory} ({event.eventType})
              </p>
            </div>

            {event.schedule && (
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                  Schedule &amp; Format
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  {event.schedule}
                </p>
              </div>
            )}

            {event.guidelines && (
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                  Participant Guidelines
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  {event.guidelines}
                </p>
              </div>
            )}

            {event.registrationInfo && (
              <div>
                <p className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                  Registration Details
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  {event.registrationInfo}
                </p>
              </div>
            )}
          </div>
        )}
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
          <Button variant="surface" to={eventLink} className="px-gutter-md py-1.5 text-label-md">
            {event.buttonText || 'View Details'}
          </Button>
        </footer>
      </div>
    </article>
  );
}
