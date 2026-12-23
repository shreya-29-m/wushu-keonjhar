import { Router } from 'express';
import { requirePermission } from '../middleware/auth.js';
import Dojo from '../models/Dojo.js';
import DojoRequest from '../models/DojoRequest.js';

function slugifyDojoKey(name = '') {
  const base = String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${base || 'dojo'}-${Date.now().toString(36).slice(-4)}`;
}

function buildDojoRecordFromRequest(request) {
  const slug = slugifyDojoKey(request.dojoName);
  const location = request.districtLocation || 'Keonjhar';

  return {
    id: request.publishedDojoId || `dojo-${slug}`,
    key: slug,
    dojoName: request.dojoName,
    fullName: request.dojoName,
    townArea: location,
    district: location,
    headCoachId: slug,
    headCoachName: request.headCoachName,
    trainingStyles: ['Taolu'],
    morningStartTime: '',
    morningEndTime: '',
    eveningStartTime: '',
    eveningEndTime: '',
    summarySchedule: 'Taolu & Sanda',
    dojoPhoto: 'dojos/kalinga-nagar-central-dojo.webp',
    dojoAlt: `${request.dojoName} training hall`,
    fullAddress: request.fullAddress,
    nearbyLandmark: '',
    howToReach: '',
    contactPhone: request.contactPhone || '',
    contactEmail: request.email || '',
    description: request.comment || '',
    shortMapLabel: `${location} Hall`,
    mapPinPos: { left: '50%', top: '50%' },
    pinLabel: location.slice(0, 16),
    showOnDojosPage: true,
    isVisible: true,
  };
}

function createDefaultStore() {
  return {
    list: () => DojoRequest.find({}).sort({ submittedAt: -1 }).lean(),
    findById: (id) => DojoRequest.findOne({ id }).lean(),
    updateById: async (id, payload) => {
      const existing = await DojoRequest.findOne({ id }).lean();
      if (!existing) return null;
      const merged = { ...existing, ...payload, id };
      const doc = new DojoRequest(merged);
      await doc.validate();
      return DojoRequest.findOneAndUpdate({ id }, { $set: doc.toObject() }, { new: true }).lean();
    },
    setStatus: (id, { status, adminNotes, reviewedBy }) =>
      DojoRequest.findOneAndUpdate(
        { id },
        { $set: { status, adminNotes: adminNotes ?? '', reviewedBy: reviewedBy || '', reviewedAt: new Date() } },
        { new: true },
      ).lean(),
    publishToDojo: async (request) => {
      const dojoPayload = buildDojoRecordFromRequest(request);
      const savedDojo = await Dojo.findOneAndUpdate(
        { id: dojoPayload.id },
        { $set: dojoPayload },
        { new: true, upsert: true },
      ).lean();
      await DojoRequest.updateOne({ id: request.id }, { $set: { publishedDojoId: savedDojo.id } });
      return savedDojo;
    },
    deleteById: (id) => DojoRequest.findOneAndDelete({ id }).lean(),
  };
}

export function createAdminDojoRequestsRouter({
  requireAuth,
  dojoRequestStore = createDefaultStore(),
  auditLogger = null,
} = {}) {
  const router = Router();
  router.use(requireAuth);

  router.get('/dojo-requests', requirePermission('dojos.view'), async (req, res, next) => {
    try {
      return res.json(await dojoRequestStore.list());
    } catch (err) {
      return next(err);
    }
  });

  router.put('/dojo-requests/:id', requirePermission('dojos.edit'), async (req, res, next) => {
    try {
      const clean = { ...req.body };
      delete clean._id;
      delete clean.id;
      delete clean.submittedAt;
      const updated = await dojoRequestStore.updateById(req.params.id, clean);
      if (!updated) return res.status(404).json({ error: 'Dojo enquiry not found.' });
      await auditLogger?.record({
        actor: req.user,
        action: 'dojo_request.update',
        targetType: 'dojo-request',
        targetId: req.params.id,
      });
      return res.json(updated);
    } catch (err) {
      if (err?.name === 'ValidationError') return res.status(400).json({ error: err.message });
      return next(err);
    }
  });

  router.patch('/dojo-requests/:id/status', requirePermission('dojos.edit'), async (req, res, next) => {
    try {
      const status = String(req.body?.status || '');
      if (!['pending', 'reviewed', 'approved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Status must be pending, reviewed, approved, or rejected.' });
      }
      const updated = await dojoRequestStore.setStatus(req.params.id, {
        status,
        adminNotes: String(req.body?.adminNotes || '').trim(),
        reviewedBy: req.user?.email || '',
      });
      if (!updated) return res.status(404).json({ error: 'Dojo enquiry not found.' });
      await auditLogger?.record({
        actor: req.user,
        action: 'dojo_request.status',
        targetType: 'dojo-request',
        targetId: req.params.id,
        details: { status },
      });
      return res.json(updated);
    } catch (err) {
      return next(err);
    }
  });

  router.post('/dojo-requests/:id/publish', requirePermission('dojos.create'), async (req, res, next) => {
    try {
      const existing = await dojoRequestStore.findById(req.params.id);
      if (!existing) return res.status(404).json({ error: 'Dojo enquiry not found.' });
      if (existing.status !== 'approved') {
        return res.status(400).json({ error: 'Only approved dojo enquiries can be published to the website.' });
      }
      const dojo = await dojoRequestStore.publishToDojo(existing);
      await auditLogger?.record({
        actor: req.user,
        action: 'dojo_request.publish',
        targetType: 'dojo-request',
        targetId: req.params.id,
        details: { dojoId: dojo.id },
      });
      return res.status(201).json({ published: true, dojo });
    } catch (err) {
      return next(err);
    }
  });

  router.delete('/dojo-requests/:id', requirePermission('dojos.delete'), async (req, res, next) => {
    try {
      const deleted = await dojoRequestStore.deleteById(req.params.id);
      if (!deleted) return res.status(404).json({ error: 'Dojo enquiry not found.' });
      await auditLogger?.record({
        actor: req.user,
        action: 'dojo_request.delete',
        targetType: 'dojo-request',
        targetId: req.params.id,
      });
      return res.json({ deleted: true, id: req.params.id });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
