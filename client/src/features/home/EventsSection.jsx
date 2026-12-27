import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAsyncData } from '../../hooks/useAsyncData';
import { useCarousel } from '../../hooks/useCarousel';
import { getCalendarMonths, getUpcomingEvents } from '../../services/eventService';
import EventCard from '../../components/cards/EventCard';
import Button from '../../components/common/Button';
import SectionError from '../../components/common/SectionError';
import SectionHeading from '../../components/common/SectionHeading';

export default function EventsSection() {
  const [calIdx, setCalIdx] = useState(0);
  const [selectedDay, setSelectedDay] = useState(null);
  const eventsCarousel = useCarousel();

  const { data: calendarMonths, error: calError, retry: retryCalendar } = useAsyncData(getCalendarMonths, []);
  const { data: upcomingEvents, error: eventsError, retry: retryEvents } = useAsyncData(getUpcomingEvents, []);
  const loadError = calError || eventsError;

  const currentMonth = calendarMonths[calIdx] || null;

  const activeCalendarEvents = useMemo(() => {
    if (!currentMonth) return [];
    const slot =
      selectedDay !== null
        ? currentMonth.events[selectedDay]
        : currentMonth.events[Object.keys(currentMonth.events)[0]];
    if (!slot) return [];
    return Array.isArray(slot) ? slot : [slot];
  }, [currentMonth, selectedDay]);

  return (
    <section id="events" className="relative overflow-hidden py-section bg-pine-overlay">
      <div
        className="absolute inset-0 bg-gradient-to-br from-pine-overlay/95 via-light-primary-container/90 to-pine-overlay/95 dark:from-dark-surface-container-lowest/95 dark:via-pine-overlay/90 dark:to-dark-surface-container-low/95"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
        <SectionHeading title="Upcoming Events & Calendar" light />

        {loadError && (
          <SectionError
            message="Unable to load upcoming events."
            onRetry={() => {
              if (eventsError) retryEvents();
              if (calError) retryCalendar();
            }}
            light
            className="mb-gutter-lg"
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Left: Compact Interactive Event Calendar */}
          {currentMonth && (
            <aside
              aria-label="Event Calendar"
              className="lg:col-span-4 flex flex-col gap-gutter-md rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg text-light-on-surface dark:text-dark-on-surface"
            >
              <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
                <Button
                  variant="pill"
                  aria-label="Previous month"
                  onClick={() => {
                    setCalIdx((prev) => (prev - 1 + calendarMonths.length) % calendarMonths.length);
                    setSelectedDay(null);
                  }}
                  className="w-9 h-9 text-light-primary dark:text-dark-primary"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_left
                  </span>
                </Button>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {currentMonth.label}
                </h3>
                <Button
                  variant="pill"
                  aria-label="Next month"
                  onClick={() => {
                    setCalIdx((prev) => (prev + 1) % calendarMonths.length);
                    setSelectedDay(null);
                  }}
                  className="w-9 h-9 text-light-primary dark:text-dark-primary"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_right
                  </span>
                </Button>
              </div>

              <div>
                <div className="grid grid-cols-7 gap-1 text-center font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pb-gutter-xs">
                  <span>Su</span>
                  <span>Mo</span>
                  <span>Tu</span>
                  <span>We</span>
                  <span>Th</span>
                  <span>Fr</span>
                  <span>Sa</span>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center font-body text-body-sm tabular-nums">
                  {Array.from({ length: currentMonth.startDay }).map((_, idx) => (
                    <span key={`blank-${currentMonth.monthKey}-${idx}`} />
                  ))}
                  {Array.from({ length: currentMonth.days }).map((_, idx) => {
                    const dayNum = idx + 1;
                    const slot = currentMonth.events[dayNum];
                    const dayEvents = Array.isArray(slot) ? slot : slot ? [slot] : [];
                    const hasEvent = dayEvents.length > 0;
                    const isSelected = selectedDay === dayNum;
                    return (
                      <button
                        key={`${currentMonth.monthKey}-${dayNum}`}
                        type="button"
                        aria-label={
                          hasEvent
                            ? `${dayNum} ${currentMonth.label} (${dayEvents.length} ${dayEvents.length === 1 ? 'event' : 'events'})`
                            : `${dayNum} ${currentMonth.label}`
                        }
                        onClick={() => setSelectedDay(dayNum)}
                        className={`${
                          hasEvent
                            ? 'py-1 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm'
                            : 'py-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                        } ${isSelected ? 'ring-2 ring-light-secondary dark:ring-dark-secondary' : ''}`}
                      >
                        {dayNum}
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeCalendarEvents.length > 0 ? (
                <div className="mt-auto flex flex-col gap-gutter-xs max-h-48 overflow-y-auto">
                  {activeCalendarEvents.map((calEvent) => (
                    <Link
                      key={calEvent.id}
                      to={calEvent.eventId ? `/events?event=${encodeURIComponent(calEvent.eventId)}` : '/events'}
                      className="block rounded bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-md border border-light-outline-variant/60 dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary text-center transition-colors"
                    >
                      <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                        {calEvent.meta}
                      </span>
                      <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mt-0.5">
                        {calEvent.title}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {calEvent.loc}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                selectedDay !== null && (
                  <div className="mt-auto rounded bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-md border border-light-outline-variant/60 dark:border-dark-outline-variant text-center">
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      No events scheduled for this date.
                    </p>
                  </div>
                )
              )}
            </aside>
          )}

          {/* Right: Upcoming Events Panel */}
          <div className="lg:col-span-8 min-w-0 flex flex-col justify-between gap-gutter-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded p-gutter-lg border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-center justify-between gap-gutter-md pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-primary dark:text-dark-primary">
                  Upcoming Schedule
                </span>
                <Link
                  to="/events"
                  className="font-label text-label-sm text-light-secondary dark:text-dark-secondary hover:underline"
                >
                  All Events →
                </Link>
              </div>
              {upcomingEvents.length > 0 && (
                <div className="flex items-center gap-gutter-xs">
                  <Button
                    variant="pill"
                    onClick={eventsCarousel.handlePrev}
                    aria-label="Previous upcoming events"
                    className="w-9 h-9 text-light-primary dark:text-dark-primary"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      chevron_left
                    </span>
                  </Button>
                  <Button
                    variant="pill"
                    onClick={eventsCarousel.handleNext}
                    aria-label="Next upcoming events"
                    className="w-9 h-9 text-light-primary dark:text-dark-primary"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      chevron_right
                    </span>
                  </Button>
                </div>
              )}
            </div>

            {upcomingEvents.length > 0 ? (
              <div
                ref={eventsCarousel.trackRef}
                onMouseEnter={eventsCarousel.pauseAuto}
                onMouseLeave={eventsCarousel.resumeAuto}
                onFocus={eventsCarousel.pauseAuto}
                onBlur={eventsCarousel.resumeAuto}
                className="flex gap-gutter-md overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar items-stretch flex-1"
              >
                {upcomingEvents.map((ev) => (
                  <EventCard key={ev.id} event={ev} variant="compact" />
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-gutter-xl px-gutter-md rounded bg-light-surface-container-low/50 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant">
                <span
                  className="material-symbols-outlined text-headline-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs"
                  aria-hidden="true"
                >
                  event_busy
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No events planned right now.{' '}
                  <Link
                    to="/events"
                    className="font-label text-light-secondary dark:text-dark-secondary hover:underline"
                  >
                    See past events
                  </Link>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
