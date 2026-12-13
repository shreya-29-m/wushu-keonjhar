import { NEWS_CATEGORIES, NEWS_DATE_FILTERS, NEWS_ITEMS } from '../data/newsData';
import { getMonthKey } from '../utils/dateUtils';

export async function getNewsFilters() {
  return {
    categories: NEWS_CATEGORIES,
    dateFilters: NEWS_DATE_FILTERS,
  };
}

export async function getLatestNews(limit = 4) {
  return [...NEWS_ITEMS].sort((a, b) => b.publishDate.localeCompare(a.publishDate)).slice(0, limit);
}

export async function getNews({ query = '', category = 'all', month = 'all' } = {}) {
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
}
