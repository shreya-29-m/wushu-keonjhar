import { GALLERY_ALBUMS, VIDEO_HIGHLIGHTS } from '../data/galleryData';
import { fetchWithFallback } from '../lib/api';

function normalizeItemAlbumIds(item, fallbackAlbumId = '') {
  const ids = [];
  if (Array.isArray(item.albumIds)) {
    for (const raw of item.albumIds) {
      const cleaned = String(raw || '').trim();
      if (cleaned && !ids.includes(cleaned)) ids.push(cleaned);
    }
  }
  const single = String(item.albumId || fallbackAlbumId || '').trim();
  if (single && !ids.includes(single)) ids.push(single);
  return ids;
}

function collectLocalUniqueMedia() {
  const map = new Map();
  for (const album of GALLERY_ALBUMS) {
    for (const item of album.items) {
      const existing = map.get(item.id);
      const nextIds = normalizeItemAlbumIds(item, album.id);
      if (!existing) {
        map.set(item.id, { ...item, albumIds: nextIds, albumId: nextIds[0] || album.id });
      } else {
        const merged = Array.from(new Set([...existing.albumIds, ...nextIds]));
        existing.albumIds = merged;
      }
    }
  }
  return Array.from(map.values());
}

function computeLocalAlbums() {
  const allMedia = collectLocalUniqueMedia();
  return GALLERY_ALBUMS.map((album) => {
    const items = allMedia.filter((i) => i.albumIds.includes(album.id));
    const photosCount = items.filter((i) => i.mediaType === 'photo').length;
    const videosCount = items.filter((i) => i.mediaType === 'video').length;
    return {
      ...album,
      items,
      photosCount,
      videosCount,
      counts: `${photosCount} Photos · ${videosCount} ${videosCount === 1 ? 'Video' : 'Videos'}`,
    };
  });
}

export async function getAlbums() {
  const payload = await fetchWithFallback('/public/gallery', () => ({ albums: computeLocalAlbums() }));
  return payload?.albums || computeLocalAlbums();
}

export async function getGalleryMedia({ albumId = 'all', mediaType = 'all' } = {}) {
  const params = new URLSearchParams();
  if (albumId !== 'all') params.set('albumId', albumId);
  if (mediaType !== 'all') params.set('mediaType', mediaType);
  const qs = params.toString();

  const payload = await fetchWithFallback(`/public/gallery${qs ? `?${qs}` : ''}`, () => {
    const albums = computeLocalAlbums();
    const flattened = albums.flatMap((album) =>
      album.items.map((item, idx) => ({
        ...item,
        albumId: album.id,
        albumTitle: album.albumName,
        itemIndex: idx,
      })),
    );

    if (albumId !== 'all') {
      return {
        media: flattened.filter((card) => {
          const okAlbum = card.albumId === albumId;
          const okMedia = mediaType === 'all' || card.mediaType === mediaType;
          return okAlbum && okMedia;
        }),
      };
    }

    const deduped = new Map();
    for (const card of flattened) {
      if (mediaType !== 'all' && card.mediaType !== mediaType) continue;
      const existing = deduped.get(card.id);
      if (!existing) {
        deduped.set(card.id, { ...card });
      } else if (!existing.albumTitle.includes(card.albumTitle)) {
        existing.albumTitle = `${existing.albumTitle} · ${card.albumTitle}`;
      }
    }
    return { media: Array.from(deduped.values()) };
  });
  return payload?.media || [];
}

export function resolveGalleryItemImage(item) {
  if (!item) return '';
  if (item.mediaType === 'photo') {
    return item.mediaUrl || item.thumbnailUrl || item.customThumbnailUrl || '';
  }
  return item.customThumbnailUrl || item.thumbnailUrl || item.mediaUrl || '';
}

function normalizeVideoHighlight(vid) {
  const category = vid.category || '';
  const duration = vid.duration || '';
  const resolvedThumb = vid.customThumbnailUrl || vid.thumbnailUrl || vid.image || vid.mediaUrl || '';
  const videoSource = vid.videoSource || (vid.videoCloudinaryPublicId ? 'cloudinary' : vid.videoUrl ? 'youtube' : '');
  return {
    ...vid,
    videoSource,
    image: resolvedThumb,
    alt: vid.alt || vid.altText || vid.title || '',
    shortTitle: vid.shortTitle || vid.title || '',
    category,
    duration,
    meta: vid.meta || vid.shortCaption || [category, duration].filter(Boolean).join(' · '),
    desc: vid.desc || vid.shortCaption || '',
  };
}

export async function getVideoHighlights(options = {}) {
  const localHighlights = VIDEO_HIGHLIGHTS.filter((v) => v.alsoShowInHomeVideoHighlights);
  const payload = await fetchWithFallback('/public/home', () => ({ videoHighlights: localHighlights }), options);
  const items = payload?.videoHighlights || localHighlights;
  return items.map(normalizeVideoHighlight);
}
