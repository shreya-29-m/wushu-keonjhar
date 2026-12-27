import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import EventCard from '../components/cards/EventCard';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import useAsyncData from '../hooks/useAsyncData';
import { getEventFilters, getEvents } from '../services/eventService';

export default function EventsPage() {
  const [searchParams] = useSearchParams();
  const eventParam = searchParams.get('event') || '';
  const [query, setQuery] = useState('');
  const [activeKind, setActiveKind] = useState('all');
  const [activeAge, setActiveAge] = useState('all');
  const [overrides, setOverrides] = useState({});

  const expandedIds = useMemo(() => {
    const ids = new Set(
      Object.entries(overrides)
        .filter(([, isOpen]) => isOpen)
        .map(([id]) => id),
    );
    if (eventParam && overrides[eventParam] !== false) {
      ids.add(eventParam);
    }
    return Array.from(ids);
  }, [eventParam, overrides]);

  function handleToggleEvent(eventId) {
    const currentlyOpen = expandedIds.includes(eventId);
    setOverrides((prev) => ({ ...prev, [eventId]: !currentlyOpen }));
  }

  const loadFilters = useCallback(() => getEventFilters(), []);
  const {
    data: filters,
    error: filtersError,
    retry: retryFilters,
  } = useAsyncData(loadFilters, {
    eventTypes: [],
    ageCategories: [],
  });

  const loadEvents = useCallback(
    () => getEvents({ query, eventType: activeKind, ageCategory: activeAge }),
    [query, activeKind, activeAge],
  );
  const { data: filtered, loading, error, retry: retryEvents } = useAsyncData(loadEvents, []);
  const loadError = error || filtersError;

  const resetFilters = () => {
    setQuery('');
    setActiveKind('all');
    setActiveAge('all');
  };

  return (
    <div className="bg-wushu-events min-h-[70vh]">
      <SubpageBreadcrumb pageName="Events" icon="event" subtitle="Championships & Training Camps" />

      <section className="py-section">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-page-margin">
          {/* Search & Quick Nav */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-gutter-md mb-gutter-xl">
            <div className="relative flex-1 max-w-xl">
              <span
                className="material-symbols-outlined text-title-lg text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search upcoming events..."
                aria-label="Search upcoming events"
                className="w-full pl-12 pr-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Button variant="primary" href="#events-section" className="px-gutter-md py-gutter-sm text-label-md">
                Upcoming Events
              </Button>
              <Button variant="surface" to="/news" className="px-gutter-md py-gutter-sm text-label-md">
                Go to District News Page
              </Button>
            </div>
          </div>

          <div id="events-section">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-md">
              Upcoming Events &amp; Camps
            </h1>

            {/* Filters */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md mb-gutter-lg">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {filters.eventTypes.map((k) => (
                  <Button
                    key={k.id}
                    variant={activeKind === k.id ? 'primary' : 'pill'}
                    onClick={() => setActiveKind(k.id)}
                    className="px-gutter-md py-1.5 text-label-md"
                  >
                    {k.label}
                  </Button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm">
                {filters.ageCategories.map((a) => (
                  <Button
                    key={a.id}
                    variant={activeAge === a.id ? 'primary' : 'pill'}
                    onClick={() => setActiveAge(a.id)}
                    className="px-gutter-md py-1.5 text-label-md"
                  >
                    {a.label}
                  </Button>
                ))}
              </div>
            </div>

            {loadError && (
              <EmptyState
                icon="error"
                title="Unable to load events"
                description="Please check your connection and try again."
                resetLabel="Retry"
                onReset={() => {
                  if (error) retryEvents();
                  if (filtersError) retryFilters();
                }}
              />
            )}

            {loading && filtered.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Loading events...
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-md">
                {filtered.map((ev) => (
                  <EventCard
                    key={ev.id}
                    event={ev}
                    variant="horizontal"
                    isExpanded={expandedIds.includes(ev.id)}
                    onToggle={handleToggleEvent}
                  />
                ))}
              </div>
            )}

            {!loading && !error && filtered.length === 0 && (
              <EmptyState
                icon="event_busy"
                title="No events match your filters"
                resetLabel="Show All Events"
                onReset={resetFilters}
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
