import { normalizeItemAlbumIds } from '../../utils/galleryAlbumHierarchy';

export function emptyMediaDraft(defaultType = 'photo') {
  return {
    mediaType: defaultType,
    albumIds: [],
    title: '',
    altText: '',
    captureDate: new Date().toISOString().slice(0, 10),
    shortCaption: '',
    mediaUrl: '',
    mediaProvider: 'local',
    cloudinaryPublicId: '',
    cloudinaryAssetId: '',
    videoSource: 'youtube',
    videoUrl: '',
    videoCloudinaryPublicId: '',
    videoCloudinaryAssetId: '',
    thumbnailUrl: '',
    generatedThumbnailUrl: '',
    customThumbnailUrl: '',
    thumbnailCloudinaryPublicId: '',
    thumbnailCloudinaryAssetId: '',
    shortTitle: '',
    duration: '',
    category: '',
    desc: '',
  };
}

export function buildMediaEditDraft(item) {
  const inferredSource =
    item.videoSource || (item.videoCloudinaryPublicId ? 'cloudinary' : item.videoUrl ? 'youtube' : 'youtube');
  return {
    mediaType: item.mediaType || 'photo',
    albumIds: normalizeItemAlbumIds(item),
    title: item.title || '',
    altText: item.altText || '',
    captureDate: item.captureDate || '',
    shortCaption: item.shortCaption || '',
    mediaUrl: item.mediaUrl || '',
    mediaProvider: item.mediaProvider || 'local',
    cloudinaryPublicId: item.cloudinaryPublicId || '',
    cloudinaryAssetId: item.cloudinaryAssetId || '',
    videoSource: inferredSource,
    videoUrl: item.videoUrl || '',
    videoCloudinaryPublicId: item.videoCloudinaryPublicId || '',
    videoCloudinaryAssetId: item.videoCloudinaryAssetId || '',
    thumbnailUrl: item.thumbnailUrl || item.mediaUrl || '',
    generatedThumbnailUrl: item.generatedThumbnailUrl || (!item.customThumbnailUrl ? item.mediaUrl || '' : ''),
    customThumbnailUrl: item.customThumbnailUrl || '',
    thumbnailCloudinaryPublicId: item.thumbnailCloudinaryPublicId || '',
    thumbnailCloudinaryAssetId: item.thumbnailCloudinaryAssetId || '',
    shortTitle: item.shortTitle || '',
    duration: item.duration || '',
    category: item.category || '',
    desc: item.desc || '',
  };
}

export function filterGalleryMediaItems(items, albumFilter, searchQuery) {
  const q = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    const assigned = normalizeItemAlbumIds(item);
    const okAlbum = albumFilter === 'all' || assigned.includes(albumFilter);
    const okSearch =
      !q ||
      String(item.title || '')
        .toLowerCase()
        .includes(q) ||
      String(item.shortCaption || '')
        .toLowerCase()
        .includes(q);
    return okAlbum && okSearch;
  });
}
