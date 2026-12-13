import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import { UPCOMING_EVENTS } from '../data/eventsAndAchievementsData';

const EVENT_KINDS = [
  { id: 'all', label: 'All Events' },
  { id: 'championship', label: 'Championships' },
  { id: 'camp', label: 'Training Camps' },
];

const AGE_FILTERS = [
  { id: 'all', label: 'All Ages' },
  { id: 'Sub-Junior', label: 'Sub-Junior' },
  { id: 'Junior', label: 'Junior' },
  { id: 'Senior', label: 'Senior' },
  { id: 'Combined', label: 'Combined' },
];

const EVENT_META = {
  '17th Keonjhar District Championship': { kind: 'championship', age: 'Combined', cta: 'View Schedule' },
  'State Sanda Training Camp': { kind: 'camp', age: 'Senior', cta: 'Camp Guidelines' },
  'Spring Taolu Conditioning Camp': { kind: 'camp', age: 'Sub-Junior', cta: 'Register Official' },
  'Anandapur School Outreach Meet': { kind: 'championship', age: 'Junior', cta: 'Event Details' },
};

export default function EventsPage() {
  const [query, setQuery] = useState('');
  const [activeKind, setActiveKind] = useState('all');
  const [activeAge, setActiveAge] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return UPCOMING_EVENTS.filter((ev) => {
      const meta = EVENT_META[ev.title] || { kind: 'camp', age: 'Combined' };
      const okKind = activeKind === 'all' || meta.kind === activeKind;
      const okAge = activeAge === 'all' || meta.age === activeAge;
      const okQ = !q || ev.title.toLowerCase().includes(q) || ev.desc.toLowerCase().includes(q);
      return okKind && okAge && okQ;
    });
  }, [query, activeKind, activeAge]);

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
              <a
                href="#events-section"
                className="btn-3d-primary px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
              >
                Upcoming Events
              </a>
              <Link
                to="/news"
                className="btn-3d-surface px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary font-label text-label-md"
              >
                Go to District News Page
              </Link>
            </div>
          </div>

          <div id="events-section">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-md">
              Upcoming Events &amp; Camps
            </h1>

            {/* Filters */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md mb-gutter-lg">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {EVENT_KINDS.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setActiveKind(k.id)}
                    className={
                      activeKind === k.id
                        ? 'btn-3d-primary px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md'
                        : 'btn-3d-pill px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md'
                    }
                  >
                    {k.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm">
                {AGE_FILTERS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setActiveAge(a.id)}
                    className={
                      activeAge === a.id
                        ? 'btn-3d-primary px-gutter-md py-1.5 rounded bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-label-md'
                        : 'btn-3d-pill px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md'
                    }
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Event Cards */}
            <div className="flex flex-col gap-gutter-md">
              {filtered.map((ev) => {
                const meta = EVENT_META[ev.title] || { age: 'Combined', cta: ev.cta };
                return (
                  <article
                    key={ev.title}
                    className="flex flex-col md:flex-row items-stretch rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-left"
                  >
                    <div className="md:w-64 shrink-0 aspect-video md:aspect-auto overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                      <img src={ev.image} alt={ev.alt} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md flex-1">
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-gutter-sm">
                          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
                            {ev.meta}
                          </span>
                          <span className="px-2 py-0.5 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-sm">
                            {meta.age}
                          </span>
                        </div>
                        <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                          {ev.title}
                        </h2>
                        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {ev.desc}
                        </p>
                      </div>
                      <Link
                        to="/#contact"
                        className="btn-3d-surface shrink-0 inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary font-label text-label-md"
                      >
                        {meta.cta}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            {filtered.length === 0 && (
              <div className="mt-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
                <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  No events match your filters
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveKind('all');
                    setActiveAge('all');
                  }}
                  className="btn-3d-primary px-gutter-md py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
                >
                  Show All Events
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
