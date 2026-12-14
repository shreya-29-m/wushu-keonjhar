import { GALLERY_ALBUMS, VIDEO_HIGHLIGHTS } from '../data/galleryData';
import { fetchWithFallback } from '../lib/api';

function computeLocalAlbums() {
  return GALLERY_ALBUMS.map((album) => {
    const photosCount = album.items.filter((i) => i.mediaType === 'photo').length;
    const videosCount = album.items.filter((i) => i.mediaType === 'video').length;
    return {
      ...album,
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
    return {
      media: flattened.filter((card) => {
        const okAlbum = albumId === 'all' || card.albumId === albumId;
        const okMedia = mediaType === 'all' || card.mediaType === mediaType;
        return okAlbum && okMedia;
      }),
    };
  });
  return payload?.media || [];
}

function normalizeVideoHighlight(vid) {
  return {
    ...vid,
    image: vid.image || vid.mediaUrl || '',
    alt: vid.alt || vid.title || '',
    shortTitle: vid.shortTitle || vid.title || '',
  };
}

export async function getVideoHighlights(options = {}) {
  const localHighlights = VIDEO_HIGHLIGHTS.filter((v) => v.alsoShowInHomeVideoHighlights);
  const payload = await fetchWithFallback('/public/home', () => ({ videoHighlights: localHighlights }), options);
  const items = payload?.videoHighlights || localHighlights;
  return items.map(normalizeVideoHighlight);
}
