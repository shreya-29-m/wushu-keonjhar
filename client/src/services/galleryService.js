import { GALLERY_ALBUMS, VIDEO_HIGHLIGHTS } from '../data/galleryData';
import { fetchWithFallback } from '../lib/api';
import { fetchPublicHome } from './siteConfigService';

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

function normalizeParentAlbumId(parentAlbumId) {
  const cleaned = String(parentAlbumId || '').trim();
  return cleaned || null;
}

function collectLocalUniqueMedia(sourceAlbums = GALLERY_ALBUMS) {
  const map = new Map();
  for (const album of sourceAlbums) {
    for (const item of album.items || []) {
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

function buildDirectAlbumEntry(album, allMedia) {
  const seen = new Set();
  const items = [];
  for (const item of allMedia) {
    if (seen.has(item.id) || !item.albumIds.includes(album.id)) continue;
    seen.add(item.id);
    items.push(item);
  }
  const photosCount = items.filter((i) => i.mediaType === 'photo').length;
  const videosCount = items.filter((i) => i.mediaType === 'video').length;
  return {
    ...album,
    items,
    photosCount,
    videosCount,
    counts: `${photosCount} Photos · ${videosCount} ${videosCount === 1 ? 'Video' : 'Videos'}`,
  };
}

export function computeLocalAlbums(sourceAlbums = GALLERY_ALBUMS) {
  const allMedia = collectLocalUniqueMedia(sourceAlbums);
  const visible = sourceAlbums
    .filter((a) => a && a.isVisible !== false)
    .map((a) => ({ ...a, parentAlbumId: normalizeParentAlbumId(a.parentAlbumId) }));
  const visibleTopIds = new Set(visible.filter((a) => !a.parentAlbumId).map((a) => a.id));
  const hierarchyAlbums = visible.filter((a) => !a.parentAlbumId || visibleTopIds.has(a.parentAlbumId));

  const subAlbumsByParent = new Map();
  for (const album of hierarchyAlbums) {
    if (!album.parentAlbumId) continue;
    const entry = buildDirectAlbumEntry(album, allMedia);
    const list = subAlbumsByParent.get(album.parentAlbumId) || [];
    list.push(entry);
    subAlbumsByParent.set(album.parentAlbumId, list);
  }

  return hierarchyAlbums.map((album) => {
    if (album.parentAlbumId) {
      return { ...buildDirectAlbumEntry(album, allMedia), subAlbumIds: [], subAlbums: [] };
    }
    const children = subAlbumsByParent.get(album.id) || [];
    const relevantIds = new Set([album.id, ...children.map((c) => c.id)]);
    const seen = new Set();
    const items = [];
    for (const item of allMedia) {
      if (seen.has(item.id) || !item.albumIds.some((id) => relevantIds.has(id))) continue;
      seen.add(item.id);
      items.push(item);
    }
    const photosCount = items.filter((i) => i.mediaType === 'photo').length;
    const videosCount = items.filter((i) => i.mediaType === 'video').length;
    return {
      ...album,
      items,
      photosCount,
      videosCount,
      counts: `${photosCount} Photos · ${videosCount} ${videosCount === 1 ? 'Video' : 'Videos'}`,
      subAlbumIds: children.map((c) => c.id),
      subAlbums: children.map((c) => ({
        id: c.id,
        albumName: c.albumName,
        albumCoverPhoto: c.albumCoverPhoto,
        albumCoverAlt: c.albumCoverAlt || c.albumName,
        parentAlbumId: c.parentAlbumId,
        photosCount: c.photosCount,
        videosCount: c.videosCount,
        counts: c.counts,
      })),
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
  const payload = await fetchPublicHome(() => ({ videoHighlights: localHighlights }), options);
  const items = payload?.videoHighlights || localHighlights;
  return items.map(normalizeVideoHighlight);
}
