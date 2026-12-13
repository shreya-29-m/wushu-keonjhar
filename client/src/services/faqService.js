import { FAQ_TOPICS, FAQS } from '../data/faqsAndContactData';

export async function getFaqTopics() {
  return FAQ_TOPICS;
}

export async function getHomeFaqs(limit = 7) {
  return FAQS.filter((f) => f.showOnHomePage).slice(0, limit);
}

export async function getFaqs({ query = '', topic = 'All Topics' } = {}) {
  const q = query.trim().toLowerCase();
  return FAQS.filter((item) => {
    const okTopic = topic === 'All Topics' || item.topic === topic;
    const okQ = !q || item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
    return okTopic && okQ;
  });
}
