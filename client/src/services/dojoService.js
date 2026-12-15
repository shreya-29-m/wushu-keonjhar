import { DOJO_ALL_OVERVIEW, DOJOS } from '../data/dojosData';
import { GALLERY_ALBUMS } from '../data/galleryData';
import { fetchWithFallback } from '../lib/api';

function albumToPreviewCard(album) {
  const photosCount =
    album.photosCount ?? (album.items ? album.items.filter((i) => i.mediaType === 'photo').length : 0);
  const videosCount =
    album.videosCount ?? (album.items ? album.items.filter((i) => i.mediaType === 'video').length : 0);
  const counts = album.counts || `${photosCount} Photos · ${videosCount} ${videosCount === 1 ? 'Video' : 'Videos'}`;

  return {
    id: `preview-album-${album.id}`,
    key: album.id,
    tag: 'Album · Gallery',
    title: album.albumName,
    meta: counts,
    image: album.albumCoverPhoto,
    alt: album.albumCoverAlt || album.albumName,
    isSecondaryTag: true,
    href: `/gallery?album=${encodeURIComponent(album.id)}`,
    objectTop: false,
  };
}

export async function getDojos({ onlyDojosPage = false } = {}) {
  const qs = onlyDojosPage ? '?onlyDojosPage=true' : '';
  return fetchWithFallback(`/public/dojos${qs}`, () => {
    if (onlyDojosPage) {
      return DOJOS.filter((d) => d.showOnDojosPage);
    }
    return DOJOS;
  });
}

export async function getDojoDetailsMap() {
  const dojos = await getDojos();
  const map = { all: DOJO_ALL_OVERVIEW };
  for (const dojo of dojos) {
    const slots = [
      dojo.morningStartTime && dojo.morningEndTime ? `${dojo.morningStartTime}–${dojo.morningEndTime}` : '',
      dojo.eveningStartTime && dojo.eveningEndTime ? `${dojo.eveningStartTime}–${dojo.eveningEndTime}` : '',
    ].filter(Boolean);
    const timeText = slots.length > 0 ? slots.join(' & ') : dojo.summarySchedule || '';
    const stylesText = Array.isArray(dojo.trainingStyles) ? dojo.trainingStyles.join(' & ') : '';
    map[dojo.key] = {
      id: dojo.id,
      key: dojo.key,
      tag: `${dojo.townArea} · Head Coach: ${dojo.headCoachName}`,
      name: dojo.fullName,
      meta: [dojo.fullAddress.split(',')[0], timeText, stylesText].filter(Boolean).join(' · '),
    };
  }
  return map;
}

export async function getGalleryPreviewCards() {
  const home = await fetchWithFallback('/public/home', () => ({ galleryPreviewAlbums: GALLERY_ALBUMS.slice(0, 2) }));
  const albums = Array.isArray(home?.galleryPreviewAlbums) ? home.galleryPreviewAlbums : GALLERY_ALBUMS.slice(0, 2);
  return albums.map(albumToPreviewCard);
}

export async function getDojosAndGalleryPreview() {
  const [dojos, galleryCards] = await Promise.all([getDojos(), getGalleryPreviewCards()]);
  const dojoPreviewCards = dojos.map((dojo) => ({
    id: `preview-${dojo.id}`,
    key: dojo.key,
    tag: `Dojo · ${dojo.townArea}`,
    title: dojo.dojoName,
    meta: dojo.summarySchedule,
    image: dojo.dojoPhoto,
    alt: dojo.dojoAlt || dojo.dojoName,
    isSecondaryTag: false,
    href: `/dojos?dojo=${encodeURIComponent(dojo.id)}`,
    objectTop: false,
  }));

  return [...dojoPreviewCards.slice(0, 2), ...galleryCards, ...dojoPreviewCards.slice(2)];
}
