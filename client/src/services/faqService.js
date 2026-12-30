import { FAQS } from '../data/faqsAndContactData';
import { fetchWithFallback } from '../lib/api';
import { collectOrderedUnique } from '../utils/filterUtils';
import { fetchPublicHome } from './siteConfigService';

const PREFERRED_FAQ_TOPICS = ['Admissions', 'Training & Gear', 'Competitions', 'Safety & Rules'];

export async function getFaqTopics(options = {}) {
  const faqs = await getFaqs({}, options);
  return ['All Topics', ...collectOrderedUnique(faqs, (item) => item?.topic, PREFERRED_FAQ_TOPICS)];
}

export async function getHomeFaqs(limit = 7, options = {}) {
  const payload = await fetchPublicHome(
    () => ({
      faqsPreview: FAQS.filter((f) => f.showOnHomePage).slice(0, limit),
    }),
    options,
  );
  return (payload?.faqsPreview || FAQS).slice(0, limit);
}

export async function getFaqs({ query = '', topic = 'All Topics' } = {}, options = {}) {
  const params = new URLSearchParams();
  if (topic !== 'All Topics') params.set('topic', topic);
  if (query.trim()) params.set('query', query.trim());
  const qs = params.toString();

  return fetchWithFallback(
    `/public/faqs${qs ? `?${qs}` : ''}`,
    () => {
      const q = query.trim().toLowerCase();
      return FAQS.filter((item) => {
        const okTopic = topic === 'All Topics' || item.topic === topic;
        const okQ = !q || item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
        return okTopic && okQ;
      });
    },
    options,
  );
}
