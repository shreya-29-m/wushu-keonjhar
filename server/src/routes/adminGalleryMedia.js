import { Router } from 'express';
import { isCloudinaryConfigured, uploadPhotoToCloudinary } from '../services/cloudinaryService.js';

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

export function createAdminGalleryMediaRouter({ requireAuth, cloudinaryDeps = {} } = {}) {
  const router = Router();
  const uploadFn = cloudinaryDeps.uploadPhotoToCloudinary || uploadPhotoToCloudinary;
  const isConfiguredFn = cloudinaryDeps.isCloudinaryConfigured || isCloudinaryConfigured;

  router.use(requireAuth);

  router.get('/media/cloudinary-status', (req, res) => {
    const canView = hasAnyPerm(req.user, ['photos.view', 'gallery.view', 'branding.view', 'videos.view']);
    if (!canView) {
      return res.status(403).json({ error: 'Permission denied.' });
    }
    return res.json({ configured: Boolean(isConfiguredFn()) });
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
        folder: req.body?.folder,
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
