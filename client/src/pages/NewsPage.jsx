import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import NewsCard from '../components/cards/NewsCard';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import SubpageBreadcrumb from '../components/layout/SubpageBreadcrumb';
import NewsArticleModal from '../components/news/NewsArticleModal';
import useAsyncData from '../hooks/useAsyncData';
import { getLatestNews, getNews, getNewsFilters } from '../services/newsService';

export default function NewsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [activeMonth, setActiveMonth] = useState('all');
  const articleParam = searchParams.get('article') || '';

  const loadAllNews = useCallback(() => getNews(), []);
  const { data: allNews, error: errorAllNews, retry: retryAllNews } = useAsyncData(loadAllNews, []);

  const selectedArticle = useMemo(() => {
    if (!articleParam) return null;
    return allNews.find((item) => item.id === articleParam) || null;
  }, [allNews, articleParam]);

  function handleOpenArticle(article) {
    const next = new URLSearchParams(searchParams);
    next.set('article', article.id);
    setSearchParams(next, { replace: true });
  }

  function handleCloseArticle() {
    if (searchParams.has('article')) {
      const next = new URLSearchParams(searchParams);
      next.delete('article');
      setSearchParams(next, { replace: true });
    }
  }

  const loadFilters = useCallback(() => getNewsFilters(), []);
  const {
    data: filters,
    error: errorFilters,
    retry: retryFilters,
  } = useAsyncData(loadFilters, {
    categories: [],
    dateFilters: [],
  });

  const loadDateNews = useCallback(() => getNews({ query, month: activeMonth }), [query, activeMonth]);
  const { data: dateNews, loading: loadingDate, error: errorDate, retry: retryDate } = useAsyncData(loadDateNews, []);

  const loadLatest = useCallback(async () => {
    const all = await getLatestNews(3);
    const q = query.trim().toLowerCase();
    return all.filter(
      (item) =>
        !q ||
        item.headline.toLowerCase().includes(q) ||
        item.shortSummary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }, [query]);
  const {
    data: latestNews,
    loading: loadingLatest,
    error: errorLatest,
    retry: retryLatest,
  } = useAsyncData(loadLatest, []);

  const loadError = errorDate || errorLatest || errorAllNews || errorFilters;

  const totalVisible = dateNews.length + latestNews.length;
  const isLoading = loadingDate || loadingLatest;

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
              <Button variant="surface" href="#date-wise-news" className="px-gutter-md py-gutter-sm text-label-md">
                Date-Wise News
              </Button>
              <Button variant="surface" href="#latest-news" className="px-gutter-md py-gutter-sm text-label-md">
                Latest News
              </Button>
              <Button variant="surface" to="/events" className="px-gutter-md py-gutter-sm text-label-md">
                Go to Events Page
              </Button>
            </div>
          </div>

          {loadError && (
            <EmptyState
              icon="error"
              title="Unable to load district news"
              description="Please check your connection and try again."
              resetLabel="Retry"
              onReset={() => {
                if (errorDate) retryDate();
                if (errorLatest) retryLatest();
                if (errorAllNews) retryAllNews();
                if (errorFilters) retryFilters();
              }}
            />
          )}

          {/* Date-Wise News */}
          <div id="date-wise-news" className="mb-section">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md mb-gutter-lg">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                Date-Wise News
              </h1>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {filters.dateFilters.map((m) => (
                  <Button
                    key={m.id}
                    variant={activeMonth === m.id ? 'primary' : 'pill'}
                    onClick={() => setActiveMonth(m.id)}
                    className="px-gutter-md py-1.5 text-label-md"
                  >
                    {m.label}
                  </Button>
                ))}
              </div>
            </div>

            {isLoading && dateNews.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Loading news bulletins...
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-md">
                {dateNews.map((item) => (
                  <NewsCard key={item.id} item={item} variant="date-row" onSelect={handleOpenArticle} />
                ))}
              </div>
            )}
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
              {latestNews.map((item) => (
                <NewsCard key={item.id} item={item} variant="grid" onSelect={handleOpenArticle} />
              ))}
            </div>
          </div>

          {!isLoading && !loadError && totalVisible === 0 && (
            <EmptyState
              icon="newspaper"
              title="No matching news found"
              resetLabel="Show All News"
              onReset={() => {
                setQuery('');
                setActiveMonth('all');
              }}
            />
          )}
        </div>
      </section>

      <NewsArticleModal article={selectedArticle} onClose={handleCloseArticle} />
    </div>
  );
}
