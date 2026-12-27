import Achievement from '../models/Achievement.js';
import Dojo from '../models/Dojo.js';
import EventItem from '../models/EventItem.js';
import GalleryAlbum from '../models/GalleryAlbum.js';
import GalleryMedia from '../models/GalleryMedia.js';
import Member from '../models/Member.js';
import NewsItem from '../models/NewsItem.js';
import SiteConfig from '../models/SiteConfig.js';
import Sponsor from '../models/Sponsor.js';
import { destroyCloudinaryAsset } from '../services/cloudinaryService.js';

function collectStrings(value, acc = new Set()) {
  if (!value) return acc;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed) acc.add(trimmed);
    return acc;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, acc);
    return acc;
  }
  if (typeof value === 'object') {
    for (const val of Object.values(value)) collectStrings(val, acc);
  }
  return acc;
}

export async function isCloudinaryAssetReferenced({
  publicId = '',
  url = '',
  excludeGalleryMediaId = '',
  stores = {},
  configStore = null,
} = {}) {
  const cleanId = String(publicId || '').trim();
  const cleanUrl = String(url || '').trim();
  if (!cleanId && !cleanUrl) return false;

  try {
    const dbReady = GalleryMedia.db?.readyState === 1;
    const mediaList = stores['gallery-media']
      ? await stores['gallery-media'].list()
      : dbReady
        ? await GalleryMedia.find({}).lean()
        : [];

    for (const item of mediaList) {
      if (excludeGalleryMediaId && item.id === excludeGalleryMediaId) continue;
      const refs = collectStrings([
        item.cloudinaryPublicId,
        item.videoCloudinaryPublicId,
        item.thumbnailCloudinaryPublicId,
        item.mediaUrl,
        item.videoUrl,
        item.thumbnailUrl,
        item.customThumbnailUrl,
      ]);
      if ((cleanId && refs.has(cleanId)) || (cleanUrl && refs.has(cleanUrl))) {
        return true;
      }
    }

    const otherCollections = [
      ['news', NewsItem],
      ['events', EventItem],
      ['dojos', Dojo],
      ['achievements', Achievement],
      ['members', Member],
      ['sponsors', Sponsor],
      ['gallery-albums', GalleryAlbum],
    ];

    for (const [key, Model] of otherCollections) {
      if (!stores[key] && !dbReady) continue;
      const docs = stores[key] ? await stores[key].list() : await Model.find({}).lean();
      for (const doc of docs) {
        const refs = collectStrings(doc);
        if ((cleanId && refs.has(cleanId)) || (cleanUrl && refs.has(cleanUrl))) {
          return true;
        }
      }
    }

    if (configStore || dbReady) {
      const siteCfg = configStore ? await configStore.getConfig() : await SiteConfig.findOne({ key: 'main' }).lean();
      if (siteCfg) {
        const refs = collectStrings(siteCfg);
        if ((cleanId && refs.has(cleanId)) || (cleanUrl && refs.has(cleanUrl))) {
          return true;
        }
      }
    }

    return false;
  } catch {
    // If safe deletion cannot be guaranteed, retain the asset.
    return true;
  }
}

export async function safeDestroyCloudinaryAsset({
  publicId = '',
  url = '',
  resourceType = 'image',
  excludeGalleryMediaId = '',
  stores = {},
  configStore = null,
  destroyFn = destroyCloudinaryAsset,
} = {}) {
  const cleanId = String(publicId || '').trim();
  if (!cleanId) return { skipped: true };
  const referenced = await isCloudinaryAssetReferenced({
    publicId: cleanId,
    url,
    excludeGalleryMediaId,
    stores,
    configStore,
  });
  if (referenced) {
    return { skipped: true, retained: true };
  }
  return destroyFn({ publicId: cleanId, resourceType });
}

export async function cleanupReplacedGalleryAssets({ id, existing, updated, stores, configStore, destroyFn }) {
  const oldVideoId = String(existing.videoCloudinaryPublicId || '').trim();
  const newVideoId = String(updated?.videoCloudinaryPublicId || '').trim();
  if (oldVideoId && oldVideoId !== newVideoId) {
    await safeDestroyCloudinaryAsset({
      publicId: oldVideoId,
      url: existing.videoUrl,
      resourceType: 'video',
      excludeGalleryMediaId: id,
      stores,
      configStore,
      destroyFn,
    });
  }
  const oldThumbId = String(existing.thumbnailCloudinaryPublicId || existing.cloudinaryPublicId || '').trim();
  const newThumbId = String(updated?.thumbnailCloudinaryPublicId || updated?.cloudinaryPublicId || '').trim();
  if (oldThumbId && oldThumbId !== newThumbId) {
    await safeDestroyCloudinaryAsset({
      publicId: oldThumbId,
      url: existing.customThumbnailUrl || existing.mediaUrl,
      resourceType: 'image',
      excludeGalleryMediaId: id,
      stores,
      configStore,
      destroyFn,
    });
  }
}

export async function cleanupDeletedGalleryAssets({ id, existing, stores, configStore, destroyFn }) {
  if (existing.videoCloudinaryPublicId) {
    await safeDestroyCloudinaryAsset({
      publicId: existing.videoCloudinaryPublicId,
      url: existing.videoUrl,
      resourceType: 'video',
      excludeGalleryMediaId: id,
      stores,
      configStore,
      destroyFn,
    });
  }
  const imagePublicId = existing.thumbnailCloudinaryPublicId || existing.cloudinaryPublicId;
  if (imagePublicId && (existing.mediaProvider === 'cloudinary' || existing.thumbnailCloudinaryPublicId)) {
    await safeDestroyCloudinaryAsset({
      publicId: imagePublicId,
      url: existing.customThumbnailUrl || existing.mediaUrl,
      resourceType: 'image',
      excludeGalleryMediaId: id,
      stores,
      configStore,
      destroyFn,
    });
  }
}
