import { FAQ_TOPICS, FAQS } from '../data/faqsAndContactData';
import { fetchWithFallback } from '../lib/api';

export async function getFaqTopics() {
  return FAQ_TOPICS;
}

export async function getHomeFaqs(limit = 7) {
  const payload = await fetchWithFallback('/public/home', () => ({
    faqsPreview: FAQS.filter((f) => f.showOnHomePage).slice(0, limit),
  }));
  return (payload?.faqsPreview || FAQS).slice(0, limit);
}

export async function getFaqs({ query = '', topic = 'All Topics' } = {}) {
  const params = new URLSearchParams();
  if (topic !== 'All Topics') params.set('topic', topic);
  if (query.trim()) params.set('query', query.trim());
  const qs = params.toString();

  return fetchWithFallback(`/public/faqs${qs ? `?${qs}` : ''}`, () => {
    const q = query.trim().toLowerCase();
    return FAQS.filter((item) => {
      const okTopic = topic === 'All Topics' || item.topic === topic;
      const okQ = !q || item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
      return okTopic && okQ;
    });
  });
}
