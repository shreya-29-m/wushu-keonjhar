import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import { NEWS_ITEMS } from '../data/newsAndDojosData';

const DATE_MONTHS = [
  { id: 'all', label: 'All Dates' },
  { id: '2026-12', label: 'Dec 2026' },
  { id: '2026-11', label: 'Nov 2026' },
  { id: '2026-10', label: 'Oct 2026' },
];

const NEWS_MONTH_MAP = {
  'winter-camp': { month: '2026-12', dateLabel: '04 Dec 2026', cta: 'View Photos', to: '/gallery' },
  'iwuf-carpets': { month: '2026-11', dateLabel: '18 Nov 2026', cta: 'Visit Dojo', to: '/dojos' },
  'state-squad': { month: '2026-11', dateLabel: '02 Nov 2026', cta: 'View Medalists', to: '/achievements' },
  'girls-batch': { month: '2026-10', dateLabel: '08 Oct 2026', cta: 'Dojo Timings', to: '/dojos' },
};

export default function NewsPage() {
  const [query, setQuery] = useState('');
  const [activeMonth, setActiveMonth] = useState('all');

  const q = query.trim().toLowerCase();

  const dateNews = useMemo(
    () =>
      NEWS_ITEMS.filter((item) => {
        const meta = NEWS_MONTH_MAP[item.id] || { month: '2026-11' };
        const okMonth = activeMonth === 'all' || meta.month === activeMonth;
        const okQ =
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.meta.toLowerCase().includes(q);
        return okMonth && okQ;
      }),
    [activeMonth, q],
  );

  const latestNews = useMemo(
    () =>
      NEWS_ITEMS.slice(0, 3).filter(
        (item) =>
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.meta.toLowerCase().includes(q),
      ),
    [q],
  );

  const totalVisible = dateNews.length + latestNews.length;

  return (
    <div className="bg-wushu-news min-h-[70vh]">
      <SubpageBreadcrumb pageName="News" icon="newspaper" subtitle="Date-Wise & Latest Bulletins" />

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
                placeholder="Search district news..."
                aria-label="Search district news"
                className="w-full pl-12 pr-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <a
                href="#date-wise-news"
                className="btn-3d-surface px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md"
              >
                Date-Wise News
              </a>
              <a
                href="#latest-news"
                className="btn-3d-surface px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md"
              >
                Latest News
              </a>
              <Link
                to="/events"
                className="btn-3d-surface px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary font-label text-label-md"
              >
                Go to Events Page
              </Link>
            </div>
          </div>

          {/* Date-Wise News */}
          <div id="date-wise-news" className="mb-section">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md mb-gutter-lg">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Date-Wise News
              </h1>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {DATE_MONTHS.map((m) => {
                  const isActive = activeMonth === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveMonth(m.id)}
                      className={
                        isActive
                          ? 'btn-3d-primary px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md'
                          : 'btn-3d-pill px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md'
                      }
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {dateNews.map((item) => {
                const extra = NEWS_MONTH_MAP[item.id] || {
                  dateLabel: 'Nov 2026',
                  cta: 'View Gallery',
                  to: '/gallery',
                };
                return (
                  <article
                    key={item.id}
                    className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-gutter-md p-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-left"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
                        {extra.dateLabel} · {item.category}
                      </span>
                      <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                        {item.title}
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.summary}
                      </p>
                    </div>
                    <Link
                      to={extra.to}
                      className="btn-3d-surface shrink-0 inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary font-label text-label-md"
                    >
                      {extra.cta}
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Latest News */}
          <div id="latest-news">
            <div className="flex items-center justify-between gap-gutter-md mb-gutter-lg">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Latest News
              </h2>
              <span className="px-gutter-sm py-1 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant text-light-primary dark:text-dark-primary font-label text-label-sm uppercase tracking-wider">
                Newest First
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
              {latestNews.map((item) => {
                const extra = NEWS_MONTH_MAP[item.id] || { cta: 'Read Report', to: '/gallery' };
                return (
                  <article
                    key={item.id}
                    className="flex flex-col rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-left"
                  >
                    <div className="aspect-video w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                      <img
                        src={item.image}
                        alt={item.alt}
                        className={`w-full h-full object-cover ${item.objectTop ? 'object-top' : ''}`}
                      />
                    </div>
                    <div className="p-gutter-lg flex flex-col justify-between gap-gutter-sm flex-1">
                      <div>
                        <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
                          {item.meta}
                        </span>
                        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mt-1">
                          {item.title}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                          {item.summary}
                        </p>
                      </div>
                      <Link
                        to={extra.to}
                        className="btn-3d-surface self-start inline-flex items-center justify-center px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary font-label text-label-md"
                      >
                        {extra.cta}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {totalVisible === 0 && (
            <div className="mt-gutter-xl rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-headline-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              >
                newspaper
              </span>
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                No matching news found
              </h3>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveMonth('all');
                }}
                className="btn-3d-primary px-gutter-md py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
              >
                Show All News
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
