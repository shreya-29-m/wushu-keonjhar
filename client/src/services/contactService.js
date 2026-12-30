import { INQUIRY_TOPICS } from '../data/faqsAndContactData';
import { apiRequest, isApiConfigured } from '../lib/api';
import { fetchPublicHome } from './siteConfigService';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_EMAIL_LENGTH = 120;

export async function getInquiryTopics(options = {}) {
  const home = await fetchPublicHome(() => null, options);
  return home?.siteConfig?.inquiryTopics || INQUIRY_TOPICS;
}

export async function submitInquiry(payload, options = {}) {
  const name = typeof payload?.name === 'string' ? payload.name.trim() : '';
  const email = typeof payload?.email === 'string' ? payload.email.trim() : '';
  const phone = typeof payload?.phone === 'string' ? payload.phone.trim() : '';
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

  if (!isApiConfigured(options.baseUrl)) {
    return {
      sent: false,
      demo: true,
      message: 'Demo mode: this message is not sent anywhere yet.',
    };
  }

  try {
    const response = await apiRequest('/contact', {
      method: 'POST',
      body: { name, email, phone, topic, message },
      ...options,
    });
    return {
      sent: Boolean(response?.sent),
      id: response?.id,
      submittedAt: response?.submittedAt,
      message: response?.message || 'Thank you! Your inquiry has been recorded by KDWA.',
    };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : 'Unable to send inquiry right now.',
    };
  }
}
