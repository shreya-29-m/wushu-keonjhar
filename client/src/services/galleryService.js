import { GALLERY_ALBUMS, VIDEO_HIGHLIGHTS } from '../data/galleryData';

export async function getAlbums() {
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

export async function getGalleryMedia({ albumId = 'all', mediaType = 'all' } = {}) {
  const albums = await getAlbums();
  const flattened = albums.flatMap((album) =>
    album.items.map((item, idx) => ({
      ...item,
      albumId: album.id,
      albumTitle: album.albumName,
      itemIndex: idx,
    })),
  );
  return flattened.filter((card) => {
    const okAlbum = albumId === 'all' || card.albumId === albumId;
    const okMedia = mediaType === 'all' || card.mediaType === mediaType;
    return okAlbum && okMedia;
  });
}

export async function getVideoHighlights() {
  return VIDEO_HIGHLIGHTS.filter((v) => v.alsoShowInHomeVideoHighlights);
}
