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
import { isValidActionDestination, isValidHttpUrl, isValidOptionalYouTubeUrl } from '../models/validators.js';
import { destroyCloudinaryAsset, getCloudinaryConfig } from '../services/cloudinaryService.js';
import { runAfterDeleteCleanup, runBeforeDeleteIntegrity, validateMemberHierarchy } from '../utils/adminIntegrity.js';
import { safeDestroyCloudinaryAsset } from '../utils/assetSafety.js';
import { inferMediaProvider, normalizeAlbumIds, resolveVideoThumbnails } from '../utils/galleryHelpers.js';

export const COLLECTION_DEFS = {
  news: { Model: NewsItem, permPrefix: 'news', sort: { publishDate: -1 } },
  events: { Model: EventItem, permPrefix: 'events', sort: { startDate: 1 } },
  dojos: { Model: Dojo, permPrefix: 'dojos', sort: { displayOrder: 1, dojoName: 1 } },
  'gallery-albums': { Model: GalleryAlbum, permPrefix: 'gallery', sort: { createdAt: 1, albumName: 1 } },
  'gallery-media': { Model: GalleryMedia, permPrefix: 'photos', sort: { captureDate: -1 } },
  achievements: { Model: Achievement, permPrefix: 'achievements', sort: { createdAt: -1, athleteName: 1 } },
  members: { Model: Member, permPrefix: 'members', sort: { roleCategory: 1, fullName: 1 } },
  sponsors: { Model: Sponsor, permPrefix: 'sponsors', sort: { createdAt: 1, organizationName: 1 } },
  faqs: { Model: FaqItem, permPrefix: 'faqs', sort: { openByDefault: -1, displayOrder: 1 } },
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
    delete clean.isVisible;
  }
  return clean;
}

function resolveMediaPerm(collectionKey, mediaType, action) {
  if (collectionKey === 'gallery-media' && mediaType === 'video') {
    return `videos.${action}`;
  }
  return `${COLLECTION_DEFS[collectionKey].permPrefix}.${action}`;
}

function normalizeGalleryMediaPayload(payload, existing = null) {
  const merged = { ...existing, ...payload };
  const albumIds = normalizeAlbumIds(
    payload.albumIds !== undefined ? payload.albumIds : merged.albumIds,
    payload.albumIds !== undefined ? '' : merged.albumId,
  );
  const videoFields =
    merged.mediaType === 'video' ? resolveVideoThumbnails(merged, getCloudinaryConfig().cloudName) : {};
  const next = {
    ...payload,
    ...videoFields,
    albumIds,
    albumId: albumIds[0] || '',
  };
  next.mediaProvider = inferMediaProvider({ ...merged, ...next });
  return next;
}

function validateVideoPayload(payload) {
  if (payload.mediaType !== 'video') return null;
  if (payload.videoSource === 'youtube' && payload.videoUrl && !isValidOptionalYouTubeUrl(payload.videoUrl)) {
    return 'videoUrl must be an approved HTTPS YouTube URL (youtube.com, youtu.be, or youtube-nocookie.com).';
  }
  if (payload.videoSource === 'cloudinary') {
    if (!payload.videoUrl || !isValidHttpUrl(payload.videoUrl)) {
      return 'Uploaded Cloudinary video URL is required.';
    }
    if (!payload.videoCloudinaryPublicId) {
      return 'Cloudinary video public ID is required for uploaded videos.';
    }
  }
  return null;
}

export function createAdminContentRouter({
  requireAuth,
  stores = {},
  configStore = null,
  cloudinaryDeps = {},
  auditLogger = null,
} = {}) {
  const router = Router();
  const destroyAsset = cloudinaryDeps.destroyCloudinaryAsset || destroyCloudinaryAsset;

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

      let payload = sanitizePayload(req.body, false);
      const hidePerm = resolveMediaPerm(collection, req.body?.mediaType, 'hide');
      if (!hasPerm(req.user, hidePerm)) {
        delete payload.isVisible;
      }
      if (!payload.id) {
        payload.id = `${collection}-${Date.now()}`;
      }
      if (collection === 'gallery-media') {
        payload = normalizeGalleryMediaPayload(payload);
        if (payload.albumIds.length === 0) {
          return res.status(400).json({ error: 'At least one album must be assigned.' });
        }
        const videoErr = validateVideoPayload(payload);
        if (videoErr) {
          return res.status(400).json({ error: videoErr });
        }
      }
      if (collection === 'members') {
        await validateMemberHierarchy({ memberId: payload.id, payload, store });
      }
      if (
        collection === 'news' &&
        payload.actionButtonDestination !== undefined &&
        !isValidActionDestination(payload.actionButtonDestination)
      ) {
        return res
          .status(400)
          .json({ error: 'actionButtonDestination must be an internal site route or valid http(s) URL.' });
      }
      const created = await store.create(payload);
      await auditLogger?.record({
        actor: req.user,
        action: 'content.create',
        targetType: collection,
        targetId: created.id,
        details: {
          title:
            created.headline ||
            created.eventTitle ||
            created.dojoName ||
            created.athleteName ||
            created.fullName ||
            created.organizationName ||
            created.question ||
            created.personDisplayName ||
            created.albumName ||
            created.title ||
            created.id,
        },
      });
      return res.status(201).json(created);
    } catch (err) {
      if (err?.statusCode) {
        return res.status(err.statusCode).json({ error: err.message });
      }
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

      let updatePayload = sanitizePayload(req.body, true);
      if (collection === 'gallery-media') {
        updatePayload = normalizeGalleryMediaPayload(updatePayload, existing);
        if (updatePayload.albumIds.length === 0) {
          return res.status(400).json({ error: 'At least one album must be assigned.' });
        }
        const videoErr = validateVideoPayload({ ...existing, ...updatePayload });
        if (videoErr) {
          return res.status(400).json({ error: videoErr });
        }
      }
      if (collection === 'members') {
        await validateMemberHierarchy({ memberId: id, payload: { ...existing, ...updatePayload }, store });
      }
      if (
        collection === 'news' &&
        updatePayload.actionButtonDestination !== undefined &&
        !isValidActionDestination(updatePayload.actionButtonDestination)
      ) {
        return res
          .status(400)
          .json({ error: 'actionButtonDestination must be an internal site route or valid http(s) URL.' });
      }
      const updated = await store.updateById(id, updatePayload);
      if (collection === 'gallery-media') {
        const oldVideoId = String(existing.videoCloudinaryPublicId || '').trim();
        const newVideoId = String(updated?.videoCloudinaryPublicId || '').trim();
        if (oldVideoId && oldVideoId !== newVideoId) {
          await safeDestroyCloudinaryAsset({
            publicId: oldVideoId,
            url: existing.videoUrl,
            resourceType: 'video',
            excludeGalleryMediaId: id,
            stores,
            configStore,
            destroyFn: destroyAsset,
          });
        }
        const oldThumbId = String(existing.thumbnailCloudinaryPublicId || existing.cloudinaryPublicId || '').trim();
        const newThumbId = String(updated?.thumbnailCloudinaryPublicId || updated?.cloudinaryPublicId || '').trim();
        if (oldThumbId && oldThumbId !== newThumbId) {
          await safeDestroyCloudinaryAsset({
            publicId: oldThumbId,
            url: existing.customThumbnailUrl || existing.mediaUrl,
            resourceType: 'image',
            excludeGalleryMediaId: id,
            stores,
            configStore,
            destroyFn: destroyAsset,
          });
        }
      }
      await auditLogger?.record({
        actor: req.user,
        action: 'content.update',
        targetType: collection,
        targetId: id,
        details: { fieldsUpdated: Object.keys(updatePayload) },
      });
      return res.json(updated);
    } catch (err) {
      if (err?.statusCode) {
        return res.status(err.statusCode).json({ error: err.message });
      }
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
      await auditLogger?.record({
        actor: req.user,
        action: 'content.visibility',
        targetType: collection,
        targetId: id,
        details: { isVisible: nextVisible },
      });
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

      await runBeforeDeleteIntegrity(collection, existing, stores);
      await store.deleteById(id);
      if (collection === 'gallery-media') {
        if (existing.videoCloudinaryPublicId) {
          await safeDestroyCloudinaryAsset({
            publicId: existing.videoCloudinaryPublicId,
            url: existing.videoUrl,
            resourceType: 'video',
            excludeGalleryMediaId: id,
            stores,
            configStore,
            destroyFn: destroyAsset,
          });
        }
        const imagePublicId = existing.thumbnailCloudinaryPublicId || existing.cloudinaryPublicId;
        if (imagePublicId && (existing.mediaProvider === 'cloudinary' || existing.thumbnailCloudinaryPublicId)) {
          await safeDestroyCloudinaryAsset({
            publicId: imagePublicId,
            url: existing.customThumbnailUrl || existing.mediaUrl,
            resourceType: 'image',
            excludeGalleryMediaId: id,
            stores,
            configStore,
            destroyFn: destroyAsset,
          });
        }
      }
      await runAfterDeleteCleanup(collection, existing, stores);
      await auditLogger?.record({
        actor: req.user,
        action: 'content.delete',
        targetType: collection,
        targetId: id,
        details: {
          title:
            existing.headline ||
            existing.eventTitle ||
            existing.dojoName ||
            existing.athleteName ||
            existing.fullName ||
            existing.organizationName ||
            existing.question ||
            existing.personDisplayName ||
            existing.albumName ||
            existing.title ||
            id,
        },
      });
      return res.json({ deleted: true, id });
    } catch (err) {
      if (err?.statusCode) {
        return res.status(err.statusCode).json({ error: err.message });
      }
      return next(err);
    }
  });

  return router;
}
