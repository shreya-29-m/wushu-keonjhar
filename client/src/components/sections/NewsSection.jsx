import { useMemo, useState } from 'react';
import { IMAGES } from '../../data/mediaUrls';
import { NEWS_CATEGORIES, NEWS_ITEMS } from '../../data/newsAndDojosData';

export default function NewsSection() {
  const [newsQuery, setNewsQuery] = useState('');
  const [activeNewsCat, setActiveNewsCat] = useState('all');

  const filteredNews = useMemo(() => {
    const q = newsQuery.trim().toLowerCase();
    return NEWS_ITEMS.filter((item) => {
      const okCat = activeNewsCat === 'all' || item.category === activeNewsCat;
      const okQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q);
      return okCat && okQ;
    });
  }, [newsQuery, activeNewsCat]);

  return (
    <section
      id="news"
      className="relative overflow-hidden py-section bg-gradient-to-tr from-light-surface-variant/75 via-light-surface to-light-surface-container-high/75 dark:from-dark-surface-container-low dark:via-dark-surface dark:to-dark-surface-container-high"
    >
      <img
        src={IMAGES.bgForest}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.06] dark:opacity-[0.09] pointer-events-none"
      />
      <div className="relative z-10 max-w-5xl mx-auto px-gutter-lg md:px-page-margin">
        <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-gutter-sm mb-gutter-lg">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            Latest News
          </h2>
        </div>

        {/* Search Bar */}
        <div className="max-w-xl mx-auto mb-gutter-md">
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-title-lg text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-4 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="news-search"
              type="search"
              value={newsQuery}
              onChange={(e) => setNewsQuery(e.target.value)}
              placeholder="Search news (e.g. camp, carpets, squad, Barbil)..."
              aria-label="Search latest news"
              className="w-full pl-12 pr-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-gutter-sm mb-gutter-lg">
          {NEWS_CATEGORIES.map((cat) => {
            const isActive = activeNewsCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveNewsCat(cat.id)}
                className={
                  isActive
                    ? 'btn-3d-primary px-gutter-md py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md'
                    : 'btn-3d-pill px-gutter-md py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md'
                }
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Horizontal News List */}
        <div className="flex flex-col gap-gutter-md">
          {filteredNews.map((item) => (
            <article
              key={item.id}
              className="flex flex-col sm:flex-row rounded overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
            >
              <div className="sm:w-52 shrink-0 aspect-video sm:aspect-auto overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                <img
                  src={item.image}
                  alt={item.alt}
                  className={`w-full h-full object-cover ${item.objectTop ? 'object-top' : ''}`}
                />
              </div>
              <div className="p-gutter-lg flex flex-col justify-center gap-gutter-xs flex-1 text-left">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary tabular-nums">
                  {item.meta}
                </span>
                <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {item.title}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {item.summary}
                </p>
              </div>
            </article>
          ))}
        </div>

        {filteredNews.length === 0 && (
          <div className="rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm mt-gutter-md">
            <span
              className="material-symbols-outlined text-headline-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            >
              newspaper
            </span>
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              No matching news bulletins found
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Try another search keyword or reset the category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setNewsQuery('');
                setActiveNewsCat('all');
              }}
              className="btn-3d-primary mt-gutter-xs inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
            >
              Show All News
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
