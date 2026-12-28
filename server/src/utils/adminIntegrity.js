import mongoose from 'mongoose';
import Dojo from '../models/Dojo.js';
import GalleryAlbum from '../models/GalleryAlbum.js';
import GalleryMedia from '../models/GalleryMedia.js';
import Member from '../models/Member.js';
import { normalizeAlbumIds, normalizeParentAlbumId } from './galleryHelpers.js';

export function isDojoCompleteForDisplay(dojo) {
  const hasCoach = Boolean(String(dojo?.headCoachId || '').trim());
  const hasPhoto = Boolean(String(dojo?.dojoPhoto || '').trim());
  const hasMapPin = Boolean(String(dojo?.shortMapLabel || '').trim());
  const hasStyles = Array.isArray(dojo?.trainingStyles) && dojo.trainingStyles.length > 0;
  return hasCoach && hasPhoto && hasMapPin && hasStyles;
}

export async function validateDojoForSave({ payload, existing = null, stores = {} }) {
  delete payload.headCoachName;
  const merged = existing ? { ...existing, ...payload } : { ...payload };
  const willBeVisible = merged.isVisible !== false;
  const coachId = String(merged.headCoachId || '').trim();

  if (coachId) {
    const membersList = stores.members ? await stores.members.list() : await Member.find({}).lean();
    const matchedMember = membersList.find((m) => m.id === coachId);
    if (!matchedMember) {
      const err = new Error('Selected Head Coach must be an existing Member.');
      err.statusCode = 400;
      throw err;
    }
    if (matchedMember._id && mongoose.isValidObjectId(matchedMember._id)) {
      payload.headCoach = matchedMember._id;
    }
  }

  if (willBeVisible && !isDojoCompleteForDisplay(merged)) {
    const err = new Error(
      'Complete Head Coach, training styles, photo, and map pin details before making this dojo visible.',
    );
    err.statusCode = 400;
    throw err;
  }
}

export async function validateMemberHierarchy({ memberId = '', payload, store }) {
  const reportsTo = payload.reportsTo ? String(payload.reportsTo).trim() : null;
  if (!reportsTo) {
    if (payload.roleCategory === 'Executive Board' && typeof store?.list === 'function') {
      const all = await store.list();
      const otherRoot = all.find((m) => m.id !== memberId && m.roleCategory === 'Executive Board' && !m.reportsTo);
      if (otherRoot) {
        const err = new Error(
          `Only one Executive Board head can have Reports To empty (${otherRoot.fullName} is already at the top).`,
        );
        err.statusCode = 400;
        throw err;
      }
    }
    return;
  }

  if (memberId && reportsTo === memberId) {
    const err = new Error('A member cannot report to themselves.');
    err.statusCode = 400;
    throw err;
  }

  if (typeof store?.list !== 'function') return;
  const members = await store.list();
  const parentMap = new Map(members.map((m) => [m.id, m.reportsTo || null]));

  let cursor = reportsTo;
  const visited = new Set(memberId ? [memberId] : []);
  while (cursor) {
    if (visited.has(cursor)) {
      const err = new Error('Hierarchy loop detected: Reports To cannot form a cycle.');
      err.statusCode = 400;
      throw err;
    }
    visited.add(cursor);
    cursor = parentMap.get(cursor) || null;
  }
}

export async function validateGalleryAlbumForSave({ albumId = '', payload, existing = null, store }) {
  const hasIncomingParent = payload.parentAlbumId !== undefined;
  const rawParent = hasIncomingParent ? payload.parentAlbumId : existing?.parentAlbumId;
  const parentAlbumId = normalizeParentAlbumId(rawParent);
  if (hasIncomingParent) {
    payload.parentAlbumId = parentAlbumId;
  }

  const effectiveId = String(albumId || existing?.id || payload.id || '').trim();
  const albums = typeof store?.list === 'function' ? await store.list() : await GalleryAlbum.find({}).lean();

  if (!parentAlbumId) return;

  if (effectiveId && parentAlbumId === effectiveId) {
    const err = new Error('An album cannot be its own parent.');
    err.statusCode = 400;
    throw err;
  }

  const parent = albums.find((a) => a.id === parentAlbumId);
  if (!parent) {
    const err = new Error('Selected Parent Album does not exist.');
    err.statusCode = 400;
    throw err;
  }

  if (normalizeParentAlbumId(parent.parentAlbumId)) {
    const err = new Error('Nested sub-albums beyond 2 levels are not supported. Select a top-level Parent Album.');
    err.statusCode = 400;
    throw err;
  }

  if (effectiveId && albums.some((a) => normalizeParentAlbumId(a.parentAlbumId) === effectiveId)) {
    const err = new Error('Cannot set a Parent Album on an album that already has sub-albums.');
    err.statusCode = 400;
    throw err;
  }
}

export async function runBeforeDeleteIntegrity(collection, existing, stores = {}) {
  if (collection === 'gallery-albums') {
    const albumList = stores['gallery-albums']
      ? await stores['gallery-albums'].list()
      : await GalleryAlbum.find({ parentAlbumId: existing.id }).lean();
    const childCount = albumList.filter((a) => normalizeParentAlbumId(a.parentAlbumId) === existing.id).length;
    if (childCount > 0) {
      const err = new Error(
        `Cannot delete album "${existing.albumName}" because ${childCount} sub-album(s) belong to it. Delete or reassign them first.`,
      );
      err.statusCode = 409;
      throw err;
    }

    const mediaList = stores['gallery-media']
      ? await stores['gallery-media'].list()
      : await GalleryMedia.find({ $or: [{ albumIds: existing.id }, { albumId: existing.id }] }).lean();
    const count = mediaList.filter((m) => normalizeAlbumIds(m.albumIds, m.albumId).includes(existing.id)).length;
    if (count > 0) {
      const err = new Error(
        `Cannot delete album "${existing.albumName}" because ${count} item(s) are assigned to it. Reassign or remove them first.`,
      );
      err.statusCode = 409;
      throw err;
    }
    return;
  }

  if (collection === 'members') {
    const dojosList = stores.dojos ? await stores.dojos.list() : await Dojo.find({ headCoachId: existing.id }).lean();
    const ledDojo = dojosList.find((d) => d.headCoachId === existing.id);
    if (ledDojo) {
      const err = new Error(`This person is Head Coach of ${ledDojo.dojoName}. Pick a new Head Coach first.`);
      err.statusCode = 409;
      throw err;
    }
  }
}

export async function runAfterDeleteCleanup(collection, existing, stores = {}) {
  if (collection === 'dojos') {
    if (stores.members && typeof stores.members.list === 'function') {
      const allMembers = await stores.members.list();
      for (const m of allMembers) {
        if (m.assignedDojo === existing.id || m.assignedDojo === existing.key) {
          await stores.members.updateById(m.id, { assignedDojo: null, dojoRef: null });
        }
      }
    } else {
      await Member.updateMany(
        { $or: [{ assignedDojo: existing.id }, { assignedDojo: existing.key }] },
        { $set: { assignedDojo: null, dojoRef: null } },
      );
    }
    return;
  }

  if (collection === 'members') {
    if (stores.members && typeof stores.members.list === 'function') {
      const allMembers = await stores.members.list();
      for (const m of allMembers) {
        if (m.reportsTo === existing.id) {
          await stores.members.updateById(m.id, { reportsTo: null, reportsToMember: null });
        }
      }
    } else {
      await Member.updateMany({ reportsTo: existing.id }, { $set: { reportsTo: null, reportsToMember: null } });
    }
  }
}
