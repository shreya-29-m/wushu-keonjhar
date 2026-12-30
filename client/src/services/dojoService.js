import { DOJO_ALL_OVERVIEW, DOJOS } from '../data/dojosData';
import { GALLERY_ALBUMS } from '../data/galleryData';
import { MEMBERS } from '../data/membersData';
import { fetchWithFallback } from '../lib/api';
import { fetchPublicHome } from './siteConfigService';

function resolveFallbackDojos(onlyDojosPage = false) {
  const memberById = new Map(MEMBERS.map((m) => [m.id, m]));
  const list = onlyDojosPage ? DOJOS.filter((d) => d.showOnDojosPage) : DOJOS;
  return list.map((d) => ({
    ...d,
    headCoachName: d.headCoachId ? memberById.get(d.headCoachId)?.fullName || '' : '',
  }));
}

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
  return fetchWithFallback(`/public/dojos${qs}`, () => resolveFallbackDojos(onlyDojosPage));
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
      tag: dojo.headCoachName ? `${dojo.townArea} · Head Coach: ${dojo.headCoachName}` : dojo.townArea,
      name: dojo.fullName,
      meta: [dojo.fullAddress.split(',')[0], timeText, stylesText].filter(Boolean).join(' · '),
    };
  }
  return map;
}

export function selectTopLevelPreviewAlbums(albums = GALLERY_ALBUMS) {
  return albums.filter((a) => a && !a.parentAlbumId && a.isVisible !== false).slice(0, 2);
}

export async function getGalleryPreviewCards(options = {}) {
  const fallbackAlbums = selectTopLevelPreviewAlbums(GALLERY_ALBUMS);
  const home = await fetchPublicHome(() => ({ galleryPreviewAlbums: fallbackAlbums }), options);
  const albums = Array.isArray(home?.galleryPreviewAlbums) ? home.galleryPreviewAlbums : fallbackAlbums;
  return albums.map(albumToPreviewCard);
}
