import { Router } from 'express';
import Achievement from '../models/Achievement.js';
import Dojo from '../models/Dojo.js';
import EventItem from '../models/EventItem.js';
import FaqItem from '../models/FaqItem.js';
import GalleryAlbum from '../models/GalleryAlbum.js';
import GalleryMedia from '../models/GalleryMedia.js';
import Member from '../models/Member.js';
import NewsItem from '../models/NewsItem.js';
import Sponsor from '../models/Sponsor.js';
import Testimonial from '../models/Testimonial.js';

export const COLLECTION_DEFS = {
  news: { Model: NewsItem, permPrefix: 'news', sort: { publishDate: -1 } },
  events: { Model: EventItem, permPrefix: 'events', sort: { startDate: 1 } },
  dojos: { Model: Dojo, permPrefix: 'dojos', sort: { dojoName: 1 } },
  'gallery-albums': { Model: GalleryAlbum, permPrefix: 'gallery', sort: { albumName: 1 } },
  'gallery-media': { Model: GalleryMedia, permPrefix: 'photos', sort: { captureDate: -1 } },
  achievements: { Model: Achievement, permPrefix: 'achievements', sort: { athleteName: 1 } },
  members: { Model: Member, permPrefix: 'members', sort: { fullName: 1 } },
  sponsors: { Model: Sponsor, permPrefix: 'sponsors', sort: { organizationName: 1 } },
  faqs: { Model: FaqItem, permPrefix: 'faqs', sort: { displayOrder: 1 } },
  testimonials: { Model: Testimonial, permPrefix: 'testimonials', sort: { displayOrder: 1 } },
};

function hasPerm(user, code) {
  if (!user) return false;
  if (user.role === 'platform_admin') return true;
  return Array.isArray(user.permissions) && user.permissions.includes(code);
}

function createDefaultStore(Model, sort) {
  return {
    list: () => Model.find({}).sort(sort).lean(),
    findById: (id) => Model.findOne({ id }).lean(),
    create: async (payload) => {
      const doc = new Model(payload);
      await doc.validate();
      const saved = await Model.create(doc.toObject());
      return saved.toObject();
    },
    updateById: async (id, payload) => {
      const existing = await Model.findOne({ id }).lean();
      if (!existing) return null;
      const merged = { ...existing, ...payload, id };
      const doc = new Model(merged);
      await doc.validate();
      return Model.findOneAndUpdate({ id }, { $set: doc.toObject() }, { new: true }).lean();
    },
    setVisibility: (id, isVisible) =>
      Model.findOneAndUpdate({ id }, { $set: { isVisible: Boolean(isVisible) } }, { new: true }).lean(),
    deleteById: (id) => Model.findOneAndDelete({ id }).lean(),
  };
}

function sanitizePayload(body, preserveId = false) {
  if (!body || typeof body !== 'object') return {};
  const clean = { ...body };
  delete clean._id;
  delete clean.createdAt;
  delete clean.updatedAt;
  delete clean.__v;
  if (preserveId) {
    delete clean.id;
  }
  return clean;
}

function resolveMediaPerm(collectionKey, mediaType, action) {
  if (collectionKey === 'gallery-media' && mediaType === 'video') {
    return `videos.${action}`;
  }
  return `${COLLECTION_DEFS[collectionKey].permPrefix}.${action}`;
}

export function createAdminContentRouter({ requireAuth, stores = {} } = {}) {
  const router = Router();

  function getStore(collectionKey) {
    const def = COLLECTION_DEFS[collectionKey];
    if (!def) return null;
    return stores[collectionKey] || createDefaultStore(def.Model, def.sort);
  }

  router.use(requireAuth);

  router.get('/:collection', async (req, res, next) => {
    try {
      const { collection } = req.params;
      const store = getStore(collection);
      if (!store) return next();

      if (collection === 'gallery-media') {
        const canPhotos = hasPerm(req.user, 'photos.view');
        const canVideos = hasPerm(req.user, 'videos.view');
        if (!canPhotos && !canVideos) {
          return res.status(403).json({ error: 'Permission denied: requires photos.view or videos.view.' });
        }
        const items = await store.list();
        return res.json(items.filter((item) => (item.mediaType === 'video' ? canVideos : canPhotos)));
      }

      const perm = `${COLLECTION_DEFS[collection].permPrefix}.view`;
      if (!hasPerm(req.user, perm)) {
        return res.status(403).json({ error: `Permission denied: requires ${perm}.` });
      }
      const items = await store.list();
      return res.json(items);
    } catch (err) {
      return next(err);
    }
  });

  router.post('/:collection', async (req, res, next) => {
    try {
      const { collection } = req.params;
      const store = getStore(collection);
      if (!store) return next();

      const perm = resolveMediaPerm(collection, req.body?.mediaType, 'create');
      if (!hasPerm(req.user, perm)) {
        return res.status(403).json({ error: `Permission denied: requires ${perm}.` });
      }

      const payload = sanitizePayload(req.body, false);
      if (!payload.id) {
        payload.id = `${collection}-${Date.now()}`;
      }
      const created = await store.create(payload);
      return res.status(201).json(created);
    } catch (err) {
      if (err?.name === 'ValidationError') {
        return res.status(400).json({ error: err.message });
      }
      return next(err);
    }
  });

  router.put('/:collection/:id', async (req, res, next) => {
    try {
      const { collection, id } = req.params;
      const store = getStore(collection);
      if (!store) return next();

      const existing = await store.findById(id);
      if (!existing) {
        return res.status(404).json({ error: 'Record not found.' });
      }

      const perm = resolveMediaPerm(collection, existing.mediaType, 'edit');
      if (!hasPerm(req.user, perm)) {
        return res.status(403).json({ error: `Permission denied: requires ${perm}.` });
      }

      const incomingType = req.body?.mediaType;
      if (collection === 'gallery-media' && incomingType && incomingType !== existing.mediaType) {
        const targetEditPerm = resolveMediaPerm(collection, incomingType, 'edit');
        const targetCreatePerm = resolveMediaPerm(collection, incomingType, 'create');
        if (!hasPerm(req.user, targetEditPerm) || !hasPerm(req.user, targetCreatePerm)) {
          return res.status(403).json({
            error: `Permission denied: changing mediaType requires ${targetCreatePerm} and ${targetEditPerm}.`,
          });
        }
      }

      const updated = await store.updateById(id, sanitizePayload(req.body, true));
      return res.json(updated);
    } catch (err) {
      if (err?.name === 'ValidationError') {
        return res.status(400).json({ error: err.message });
      }
      return next(err);
    }
  });

  router.patch('/:collection/:id/visibility', async (req, res, next) => {
    try {
      const { collection, id } = req.params;
      const store = getStore(collection);
      if (!store) return next();

      const existing = await store.findById(id);
      if (!existing) {
        return res.status(404).json({ error: 'Record not found.' });
      }

      const perm = resolveMediaPerm(collection, existing.mediaType, 'hide');
      if (!hasPerm(req.user, perm)) {
        return res.status(403).json({ error: `Permission denied: requires ${perm}.` });
      }

      const nextVisible = req.body?.isVisible !== undefined ? Boolean(req.body.isVisible) : !existing.isVisible;
      const updated = await store.setVisibility(id, nextVisible);
      return res.json(updated);
    } catch (err) {
      return next(err);
    }
  });

  router.delete('/:collection/:id', async (req, res, next) => {
    try {
      const { collection, id } = req.params;
      const store = getStore(collection);
      if (!store) return next();

      const existing = await store.findById(id);
      if (!existing) {
        return res.status(404).json({ error: 'Record not found.' });
      }

      const perm = resolveMediaPerm(collection, existing.mediaType, 'delete');
      if (!hasPerm(req.user, perm)) {
        return res.status(403).json({ error: `Permission denied: requires ${perm}.` });
      }

      await store.deleteById(id);
      return res.json({ deleted: true, id });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
