/**
 * Helpers for 2-level Gallery Album hierarchy (Parent Album -> Sub-albums).
 */

export function buildAlbumMap(albums = []) {
  const map = new Map();
  for (const album of albums) {
    if (album?.id) map.set(album.id, album);
  }
  return map;
}

export function getEligibleParentAlbums(albums = [], editingId = '') {
  return albums.filter((album) => album && !album.parentAlbumId && album.id !== editingId);
}

export function albumHasSubAlbums(albums = [], albumId = '') {
  if (!albumId) return false;
  return albums.some((album) => album?.parentAlbumId === albumId);
}

export function groupAlbumsByParent(albums = []) {
  const topLevel = albums.filter((album) => album && !album.parentAlbumId);
  const topLevelIds = new Set(topLevel.map((album) => album.id));
  const subAlbumsByParent = new Map();

  for (const album of albums) {
    if (!album?.parentAlbumId) continue;
    const list = subAlbumsByParent.get(album.parentAlbumId) || [];
    list.push(album);
    subAlbumsByParent.set(album.parentAlbumId, list);
  }

  const groups = topLevel.map((parent) => ({
    parent,
    subAlbums: subAlbumsByParent.get(parent.id) || [],
  }));

  const orphans = albums.filter((album) => album?.parentAlbumId && !topLevelIds.has(album.parentAlbumId));
  return { groups, orphans };
}

export function formatAlbumHierarchyLabel(albumId, albumById) {
  const album = albumById?.get(albumId);
  if (!album) return albumId;
  if (!album.parentAlbumId) return album.albumName || albumId;
  const parent = albumById.get(album.parentAlbumId);
  if (!parent) return album.albumName || albumId;
  return `${parent.albumName} / ${album.albumName}`;
}

export function normalizeItemAlbumIds(item) {
  const list = Array.isArray(item?.albumIds) ? item.albumIds.filter(Boolean) : [];
  if (list.length === 0 && item?.albumId) return [item.albumId];
  return list;
}

export function flattenAlbumsForFilter(albums = []) {
  const { groups, orphans } = groupAlbumsByParent(albums);
  const options = [];
  for (const { parent, subAlbums } of groups) {
    options.push({ id: parent.id, label: parent.albumName });
    for (const sub of subAlbums) {
      options.push({ id: sub.id, label: `— ${sub.albumName}` });
    }
  }
  for (const orphan of orphans) {
    options.push({ id: orphan.id, label: orphan.albumName });
  }
  return options;
}

export function formatAlbumListSubtitle(album, albumById) {
  if (!album?.parentAlbumId) return 'Top-level';
  const parent = albumById?.get(album.parentAlbumId);
  return `Sub-album of ${parent?.albumName || album.parentAlbumId}`;
}
