import { Router } from 'express';
import { createRateLimiter } from '../middleware/rateLimit.js';
import DojoRequest from '../models/DojoRequest.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

function normalizeDojoRequestPayload(body = {}) {
  return {
    id: `dojo-req-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    status: 'pending',
    dojoName: String(body.dojoName || '').trim(),
    districtLocation: String(body.districtLocation || '').trim(),
    fullAddress: String(body.fullAddress || '').trim(),
    headCoachName: String(body.headCoachName || '').trim(),
    contactPhone: String(body.contactPhone || '').trim(),
    email: String(body.email || '')
      .trim()
      .toLowerCase(),
    comment: String(body.comment || '').trim(),
  };
}

function validateEnquiryFields(payload) {
  if (!payload.dojoName) return 'Dojo name is required.';
  if (!payload.districtLocation) return 'District / location is required.';
  if (!payload.fullAddress) return 'Full address is required.';
  if (!payload.headCoachName) return 'Head coach name is required.';
  if (!PHONE_RE.test(payload.contactPhone)) {
    return 'Enter a valid 10-digit Indian contact number.';
  }
  if (payload.email && (payload.email.length > 120 || !EMAIL_RE.test(payload.email))) {
    return 'Please enter a valid email address.';
  }
  if (payload.comment.length > 500) {
    return 'Comment must be 500 characters or fewer.';
  }
  return null;
}

export function createDojoRequestsRouter({
  createRequest = async (data) => {
    const doc = new DojoRequest(data);
    await doc.validate();
    return (await DojoRequest.create(doc.toObject())).toObject();
  },
  rateLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 5 }),
} = {}) {
  const router = Router();

  router.post('/', rateLimiter, async (req, res, next) => {
    try {
      const normalized = normalizeDojoRequestPayload(req.body);
      const validationError = validateEnquiryFields(normalized);
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      const saved = await createRequest(normalized);
      return res.status(201).json({
        submitted: true,
        id: saved.id,
        status: saved.status || 'pending',
        submittedAt: saved.submittedAt || new Date().toISOString(),
        message: 'Thank you! Your dojo enquiry has been submitted for KDWA admin review.',
      });
    } catch (err) {
      if (err?.name === 'ValidationError') {
        return res.status(400).json({ error: err.message });
      }
      return next(err);
    }
  });

  return router;
}
