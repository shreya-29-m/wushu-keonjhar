import { getGeneratedVideoThumbnailUrl } from '../services/cloudinaryService.js';

export function normalizeAlbumIds(albumIds, albumId) {
  const list = [];
  if (Array.isArray(albumIds)) {
    for (const raw of albumIds) {
      const cleaned = String(raw || '').trim();
      if (cleaned && !list.includes(cleaned)) {
        list.push(cleaned);
      }
    }
  }
  const single = String(albumId || '').trim();
  if (single && !list.includes(single)) {
    list.push(single);
  }
  return list;
}

export function inferVideoSource(item = {}) {
  if (item.mediaType !== 'video') return '';
  const explicit = String(item.videoSource || '').trim();
  if (explicit === 'youtube' || explicit === 'cloudinary') return explicit;
  if (
    item.videoCloudinaryPublicId ||
    /^https:\/\/res\.cloudinary\.com\/.+\/video\/upload\//i.test(item.videoUrl || '')
  ) {
    return 'cloudinary';
  }
  if (item.videoUrl) return 'youtube';
  return '';
}

export function resolveVideoThumbnails(item = {}, cloudName = '') {
  if (item.mediaType !== 'video') return {};
  const videoSource = inferVideoSource(item);
  const generated =
    getGeneratedVideoThumbnailUrl({
      videoSource,
      videoUrl: item.videoUrl,
      videoCloudinaryPublicId: item.videoCloudinaryPublicId,
      cloudName,
    }) ||
    String(item.generatedThumbnailUrl || '').trim() ||
    (!item.customThumbnailUrl ? String(item.mediaUrl || '').trim() : '');

  const custom = String(item.customThumbnailUrl || '').trim();
  const active = custom || generated || String(item.thumbnailUrl || '').trim() || String(item.mediaUrl || '').trim();

  return {
    videoSource,
    generatedThumbnailUrl: generated,
    customThumbnailUrl: custom,
    thumbnailUrl: active,
    mediaUrl: active || String(item.mediaUrl || '').trim(),
  };
}

export function inferMediaProvider(item = {}) {
  if (item.mediaType === 'video') {
    const videoSource = inferVideoSource(item);
    if (videoSource === 'cloudinary') return 'cloudinary';
    if (videoSource === 'youtube') return 'youtube';
  }
  if (item.cloudinaryPublicId || String(item.mediaUrl || '').includes('res.cloudinary.com')) {
    return 'cloudinary';
  }
  const explicit = String(item.mediaProvider || '').trim();
  if (['local', 'cloudinary', 'youtube', 'external'].includes(explicit)) {
    return explicit;
  }
  if (item.mediaType === 'video' && item.videoUrl) {
    return 'youtube';
  }
  if (/^https?:\/\//i.test(String(item.mediaUrl || ''))) {
    return 'external';
  }
  return 'local';
}
