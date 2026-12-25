import { Router } from 'express';
import { createRateLimiter } from '../middleware/rateLimit.js';
import ContactMessage from '../models/ContactMessage.js';
import SiteConfig from '../models/SiteConfig.js';
import { BASELINE_SITE_CONFIG } from '../seed/baselineConfigData.js';

const NAME_RE = /^[\p{L}][\p{L}\s.'-]{1,79}$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

export function resolveInquiryTopics(config) {
  if (!config || !Array.isArray(config.inquiryTopics)) {
    return BASELINE_SITE_CONFIG.inquiryTopics;
  }
  return config.inquiryTopics;
}

async function defaultGetTopics() {
  const config = await SiteConfig.findOne({ singletonKey: 'default' }).select('inquiryTopics').lean();
  return resolveInquiryTopics(config);
}

function buildAllowedTopics(topics) {
  if (!Array.isArray(topics)) return new Set();
  return new Set(
    topics
      .map((t) => (typeof t === 'string' ? t : t?.value))
      .map((v) => String(v ?? '').trim())
      .filter(Boolean),
  );
}

function normalizePayload(body = {}) {
  const visitorName = String(body.visitorName ?? body.name ?? '').trim();
  const visitorEmail = String(body.visitorEmail ?? body.email ?? '').trim();
  const visitorPhone = String(body.visitorPhone ?? body.phone ?? '').trim();
  const inquiryTopic = String(body.inquiryTopic ?? body.topic ?? '').trim();
  const messageBody = String(body.messageBody ?? body.message ?? '').trim();
  return { visitorName, visitorEmail, visitorPhone, inquiryTopic, messageBody };
}

function validateContactPayload({ visitorName, visitorEmail, visitorPhone, inquiryTopic, messageBody }, allowedTopics) {
  if (!visitorName || !NAME_RE.test(visitorName)) {
    return 'Enter a valid name (2–80 characters).';
  }
  if (!visitorEmail || visitorEmail.length > 120 || !EMAIL_RE.test(visitorEmail)) {
    return 'Please enter a valid email address.';
  }
  if (visitorPhone && (visitorPhone.length > 15 || !PHONE_RE.test(visitorPhone))) {
    return 'Enter a valid 10-digit Indian mobile number.';
  }
  if (!inquiryTopic || !allowedTopics.has(inquiryTopic)) {
    return 'Please select a valid inquiry topic.';
  }
  if (!messageBody || messageBody.length < 10 || messageBody.length > 1000) {
    return 'Message must contain 10–1000 characters.';
  }
  return null;
}

export function createContactRouter({
  createMessage = (data) => ContactMessage.create(data),
  getTopics = defaultGetTopics,
  rateLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 5 }),
} = {}) {
  const router = Router();

  router.post('/', rateLimiter, async (req, res, next) => {
    try {
      const normalized = normalizePayload(req.body);
      const topics = await getTopics();
      const allowedTopics = buildAllowedTopics(topics);
      const validationError = validateContactPayload(normalized, allowedTopics);
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      const saved = await createMessage({
        ...normalized,
        visitorEmail: normalized.visitorEmail.toLowerCase(),
      });

      return res.status(201).json({
        sent: true,
        id: saved._id || saved.id,
        submittedAt: saved.submittedAt || new Date().toISOString(),
        message: 'Thank you! Your inquiry has been recorded by KDWA.',
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
