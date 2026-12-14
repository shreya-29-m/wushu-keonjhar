import { DOJO_ALL_OVERVIEW, DOJOS, GALLERY_PREVIEW_CARDS } from '../data/dojosData';
import { fetchWithFallback } from '../lib/api';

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
    map[dojo.key] = {
      id: dojo.id,
      key: dojo.key,
      tag: `${dojo.townArea} · Head Coach: ${dojo.headCoachName}`,
      name: dojo.fullName,
      meta: `${dojo.fullAddress.split(',')[0]} · ${dojo.morningStartTime ? `${dojo.morningStartTime}–${dojo.morningEndTime} & ` : ''}${dojo.eveningStartTime}–${dojo.eveningEndTime} · ${dojo.trainingStyles.join(' & ')}`,
    };
  }
  return map;
}

export async function getDojosAndGalleryPreview() {
  const dojos = await getDojos();
  const dojoPreviewCards = dojos.map((dojo) => ({
    id: `preview-${dojo.id}`,
    key: dojo.key,
    tag: `Dojo · ${dojo.townArea}`,
    title: dojo.dojoName,
    meta: dojo.summarySchedule,
    image: dojo.dojoPhoto,
    alt: dojo.dojoAlt,
    isSecondaryTag: false,
    href: '/#contact',
    objectTop: false,
  }));

  return [...dojoPreviewCards.slice(0, 2), ...GALLERY_PREVIEW_CARDS, ...dojoPreviewCards.slice(2)];
}
