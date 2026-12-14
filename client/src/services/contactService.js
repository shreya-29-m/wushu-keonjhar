import { INQUIRY_TOPICS } from '../data/faqsAndContactData';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_EMAIL_LENGTH = 120;

export async function getInquiryTopics() {
  return INQUIRY_TOPICS;
}

export async function submitInquiry(payload) {
  const name = typeof payload?.name === 'string' ? payload.name.trim() : '';
  const email = typeof payload?.email === 'string' ? payload.email.trim() : '';
  const topic = typeof payload?.topic === 'string' ? payload.topic.trim() : '';
  const message = typeof payload?.message === 'string' ? payload.message.trim() : '';

  if (!name || !email || !topic || !message) {
    return {
      sent: false,
      error: 'Missing required inquiry fields.',
    };
  }

  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return {
      sent: false,
      error: 'Please enter a valid email address.',
    };
  }

  // Static mode: no backend endpoint connected yet.
  return {
    sent: false,
    demo: true,
    message: 'Demo mode: this message is not sent anywhere yet.',
  };
}
