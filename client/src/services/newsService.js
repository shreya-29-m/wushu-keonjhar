import { NEWS_ITEMS } from '../data/newsData';
import { fetchWithFallback } from '../lib/api';
import { getMonthKey, getMonthLabel } from '../utils/dateUtils';
import { collectOrderedUnique } from '../utils/filterUtils';
import { fetchPublicHome } from './siteConfigService';

const PREFERRED_NEWS_CATEGORIES = ['Facility', 'Training', 'Selection', 'Admissions', 'Championship', 'General'];

export async function getNewsFilters(options = {}) {
  const items = await getNews({}, options);
  const categories = [
    { id: 'all', label: 'All' },
    ...collectOrderedUnique(items, (item) => item?.category, PREFERRED_NEWS_CATEGORIES).map((cat) => ({
      id: cat,
      label: cat,
    })),
  ];

  const monthKeys = Array.from(new Set(items.map((item) => getMonthKey(item?.publishDate)).filter(Boolean))).sort(
    (a, b) => b.localeCompare(a),
  );

  const dateFilters = [
    { id: 'all', label: 'All Dates' },
    ...monthKeys.map((key) => ({ id: key, label: getMonthLabel(key) })),
  ];

  return { categories, dateFilters };
}

export async function getLatestNews(limit = null, options = {}) {
  const fallbackLimit = limit ?? 4;
  return fetchPublicHome(
    () =>
      [...NEWS_ITEMS]
        .filter((item) => item.whereToShow !== 'Live Update Only')
        .sort((a, b) => b.publishDate.localeCompare(a.publishDate))
        .slice(0, fallbackLimit),
    options,
  ).then((res) => {
    if (Array.isArray(res)) {
      return limit != null ? res.slice(0, limit) : res;
    }
    const items = res?.latestNews || [];
    return limit != null ? items.slice(0, limit) : items;
  });
}

export async function getNews({ query = '', category = 'all', month = 'all' } = {}, options = {}) {
  const params = new URLSearchParams();
  if (category !== 'all') params.set('category', category);
  if (month !== 'all') params.set('month', month);
  if (query.trim()) params.set('query', query.trim());
  const qs = params.toString();

  return fetchWithFallback(
    `/public/news${qs ? `?${qs}` : ''}`,
    () => {
      const q = query.trim().toLowerCase();
      return [...NEWS_ITEMS]
        .sort((a, b) => b.publishDate.localeCompare(a.publishDate))
        .filter((item) => {
          const okCat = category === 'all' || item.category.toLowerCase() === category.toLowerCase();
          const okMonth = month === 'all' || getMonthKey(item.publishDate) === month;
          const okQ =
            !q ||
            item.headline.toLowerCase().includes(q) ||
            item.shortSummary.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q) ||
            item.publishDate.includes(q);
          return okCat && okMonth && okQ;
        });
    },
    options,
  );
}
