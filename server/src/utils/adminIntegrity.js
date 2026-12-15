import Dojo from '../models/Dojo.js';
import GalleryMedia from '../models/GalleryMedia.js';
import Member from '../models/Member.js';
import { normalizeAlbumIds } from './galleryHelpers.js';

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

export async function runBeforeDeleteIntegrity(collection, existing, stores = {}) {
  if (collection === 'gallery-albums') {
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
