import { INQUIRY_TOPICS } from '../data/faqsAndContactData';

export async function getInquiryTopics() {
  return INQUIRY_TOPICS;
}

export async function submitInquiry(payload) {
  if (!payload || !payload.name || !payload.topic || !payload.message) {
    return {
      sent: false,
      error: 'Missing required inquiry fields.',
    };
  }
  // Static mode: no backend endpoint connected yet.
  return {
    sent: false,
    demo: true,
    message: 'Demo mode: this message is not sent anywhere yet.',
  };
}
