import { useCallback, useState } from 'react';
import Button from '../../components/common/Button';
import { useAsyncData } from '../../hooks/useAsyncData';
import { getLatestNews, getNews, getNewsFilters } from '../../services/newsService';
import NewsCard from '../../components/cards/NewsCard';
import EmptyState from '../../components/common/EmptyState';
import SectionError from '../../components/common/SectionError';
import SectionHeading from '../../components/common/SectionHeading';

export default function NewsSection() {
  const [newsQuery, setNewsQuery] = useState('');
  const [activeNewsCat, setActiveNewsCat] = useState('all');

  const { data: filters, error: filtersError, retry: retryFilters } = useAsyncData(getNewsFilters, { categories: [] });
  const hasActiveFilter = Boolean(newsQuery.trim()) || activeNewsCat !== 'all';
  const loadNews = useCallback(
    () => (hasActiveFilter ? getNews({ query: newsQuery, category: activeNewsCat }) : getLatestNews()),
    [hasActiveFilter, newsQuery, activeNewsCat],
  );
  const { data: filteredNews, loading, error, retry: retryNews } = useAsyncData(loadNews, []);
  const loadError = error || filtersError;

  return (
    <section
      id="news"
      className="relative overflow-hidden py-section bg-gradient-to-tr from-light-surface-variant/75 via-light-surface to-light-surface-container-high/75 dark:from-dark-surface-container-low dark:via-dark-surface dark:to-dark-surface-container-high"
    >
      <div className="relative z-10 max-w-5xl mx-auto px-gutter-lg md:px-page-margin">
        <SectionHeading title="Latest News" className="mb-gutter-lg" />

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
          {filters.categories.map((cat) => {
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

        {loadError ? (
          <SectionError
            message="Unable to load latest news right now."
            onRetry={() => {
              if (error) retryNews();
              if (filtersError) retryFilters();
            }}
          />
        ) : loading ? (
          <p className="text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant py-gutter-lg">
            Loading news...
          </p>
        ) : (
          <div className="flex flex-col gap-gutter-md">
            {filteredNews.map((item) => (
              <NewsCard key={item.id} item={item} variant="horizontal" />
            ))}
          </div>
        )}

        {!loading && !loadError && filteredNews.length === 0 && (
          <EmptyState
            icon="newspaper"
            title="No matching news bulletins found"
            description="Browse all district news bulletins on the dedicated News page."
            resetLabel="Show All News"
            resetTo="/news"
          />
        )}

        <div className="flex justify-center mt-gutter-xl">
          <Button variant="surface" to="/news" className="px-gutter-lg py-gutter-sm text-label-md">
            Show All News →
          </Button>
        </div>
      </div>
    </section>
  );
}
