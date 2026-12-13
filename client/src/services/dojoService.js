import { DOJO_ALL_OVERVIEW, DOJOS, GALLERY_PREVIEW_CARDS } from '../data/dojosData';

export async function getDojos({ onlyDojosPage = false } = {}) {
  if (onlyDojosPage) {
    return DOJOS.filter((d) => d.showOnDojosPage);
  }
  return DOJOS;
}

export async function getDojoDetailsMap() {
  const map = { all: DOJO_ALL_OVERVIEW };
  for (const dojo of DOJOS) {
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
  const dojoPreviewCards = DOJOS.map((dojo) => ({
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

  // Preserve original carousel order: 2 dojos, 2 gallery previews, 2 dojos
  return [...dojoPreviewCards.slice(0, 2), ...GALLERY_PREVIEW_CARDS, ...dojoPreviewCards.slice(2)];
}
