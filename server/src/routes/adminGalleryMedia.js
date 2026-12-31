import { Router } from 'express';
import GalleryMedia from '../models/GalleryMedia.js';
import {
  isCloudinaryConfigured,
  uploadPhotoToCloudinary,
  uploadVideoToCloudinary,
} from '../services/cloudinaryService.js';

const PURPOSE_PERMISSIONS = {
  gallery: ['photos.create', 'photos.edit', 'gallery.create', 'gallery.edit', 'videos.create', 'videos.edit'],
  branding: ['branding.edit'],
  content: [
    'branding.edit',
    'hero.edit',
    'about.edit',
    'news.create',
    'news.edit',
    'events.create',
    'events.edit',
    'dojos.create',
    'dojos.edit',
    'gallery.create',
    'gallery.edit',
    'photos.create',
    'photos.edit',
    'achievements.create',
    'achievements.edit',
    'members.create',
    'members.edit',
    'sponsors.create',
    'sponsors.edit',
  ],
};

function hasAnyPerm(user, codes) {
  if (!user) return false;
  if (user.role === 'platform_admin') return true;
  if (!Array.isArray(user.permissions)) return false;
  return codes.some((code) => user.permissions.includes(code));
}

function parseVideoFileNameHeader(rawHeader) {
  const value = String(rawHeader || 'kdwa-video.mp4').trim() || 'kdwa-video.mp4';
  try {
    return decodeURIComponent(value);
  } catch {
    const err = new Error('Invalid X-File-Name header encoding.');
    err.statusCode = 400;
    throw err;
  }
}

export function createAdminGalleryMediaRouter({
  requireAuth,
  cloudinaryDeps = {},
  mediaStore = null,
  auditLogger = null,
} = {}) {
  const router = Router();
  const uploadFn = cloudinaryDeps.uploadPhotoToCloudinary || uploadPhotoToCloudinary;
  const uploadVideoFn = cloudinaryDeps.uploadVideoToCloudinary || uploadVideoToCloudinary;
  const isConfiguredFn = cloudinaryDeps.isCloudinaryConfigured || isCloudinaryConfigured;

  router.use(requireAuth);

  router.get('/media/cloudinary-status', (req, res) => {
    const canView = hasAnyPerm(req.user, [
      'photos.view',
      'gallery.view',
      'branding.view',
      'videos.view',
      ...PURPOSE_PERMISSIONS.content,
    ]);
    if (!canView) {
      return res.status(403).json({ error: 'Permission denied.' });
    }
    return res.json({ configured: Boolean(isConfiguredFn()) });
  });

  router.get('/media/library', async (req, res, next) => {
    try {
      const canBrowse = hasAnyPerm(req.user, ['photos.view', 'gallery.view', ...PURPOSE_PERMISSIONS.content]);
      if (!canBrowse) {
        return res.status(403).json({ error: 'Permission denied.' });
      }
      const all = mediaStore ? await mediaStore.list() : await GalleryMedia.find({}).sort({ captureDate: -1 }).lean();
      const seen = new Set();
      const items = [];
      for (const item of all) {
        const url = String(item.customThumbnailUrl || item.thumbnailUrl || item.mediaUrl || '').trim();
        const isCloudinaryImg =
          item.cloudinaryPublicId || item.thumbnailCloudinaryPublicId || url.includes('res.cloudinary.com');
        if (!url || !isCloudinaryImg || seen.has(url)) continue;
        seen.add(url);
        items.push({
          id: item.id,
          title: item.title || item.id,
          mediaUrl: url,
          cloudinaryPublicId: item.thumbnailCloudinaryPublicId || item.cloudinaryPublicId || '',
          captureDate: item.captureDate || '',
        });
      }
      return res.json({ items });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/media/upload-photo', async (req, res, next) => {
    try {
      const purpose = String(req.body?.purpose || 'gallery').trim();
      const allowedPerms = PURPOSE_PERMISSIONS[purpose] || PURPOSE_PERMISSIONS.gallery;
      if (!hasAnyPerm(req.user, allowedPerms)) {
        return res.status(403).json({ error: 'Permission denied: insufficient privileges to upload photos.' });
      }

      const uploaded = await uploadFn({
        dataUrl: req.body?.dataUrl,
        fileName: req.body?.fileName,
      });
      await auditLogger?.record({
        actor: req.user,
        action: 'media.upload',
        targetType: 'gallery-media',
        targetId: uploaded?.cloudinaryPublicId || uploaded?.mediaUrl || purpose,
        details: { purpose, mediaMeta: uploaded?.mediaMeta || {} },
      });
      return res.status(201).json(uploaded);
    } catch (err) {
      if (err?.statusCode) {
        return res.status(err.statusCode).json({ error: err.message });
      }
      return next(err);
    }
  });

  router.post('/media/upload-video', async (req, res, next) => {
    try {
      if (!hasAnyPerm(req.user, ['videos.create', 'videos.edit'])) {
        return res.status(403).json({ error: 'Permission denied: requires videos.create or videos.edit.' });
      }
      const buffer = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
      const rawMime = String(req.headers['x-mime-type'] || req.headers['content-type'] || '')
        .split(';')[0]
        .trim();
      const fileName = parseVideoFileNameHeader(req.headers['x-file-name']);

      const uploaded = await uploadVideoFn({
        buffer,
        mimeType: rawMime,
        fileName,
      });
      await auditLogger?.record({
        actor: req.user,
        action: 'media.video_upload',
        targetType: 'gallery-media',
        targetId: uploaded?.videoCloudinaryPublicId || uploaded?.videoUrl || 'video',
        details: { videoSource: 'cloudinary', videoMeta: uploaded?.videoMeta || {} },
      });
      return res.status(201).json(uploaded);
    } catch (err) {
      if (err?.statusCode) {
        return res.status(err.statusCode).json({ error: err.message });
      }
      return next(err);
    }
  });

  return router;
}
