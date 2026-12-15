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

export function inferMediaProvider(item = {}) {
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
