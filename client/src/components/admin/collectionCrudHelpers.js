import { getEligibleParentAlbums } from '../../utils/galleryAlbumHierarchy';

export function filterCollectionItems(items, collection, searchQuery) {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  if (!normalizedQuery) return items;
  return items.filter(
    (item) =>
      String(item[collection.titleField] || '')
        .toLowerCase()
        .includes(normalizedQuery) ||
      String(item[collection.subtitleField] || '')
        .toLowerCase()
        .includes(normalizedQuery),
  );
}

export function getCollectionFieldExtras(field, items, membersList, editingId) {
  if (field.type === 'memberSelect') return membersList;
  if (field.type === 'albumSelect') return getEligibleParentAlbums(items, editingId);
  if (!field.allowCustomOption) return [];
  return items.flatMap((item) => {
    const val = item?.[field.name];
    return Array.isArray(val) ? val : val ? [val] : [];
  });
}

export function getCollectionFieldConfig(field, editingAlbumHasChildren) {
  if (field.type === 'albumSelect' && editingAlbumHasChildren) {
    return { ...field, disabledReason: 'Cannot assign a parent while this album has sub-albums.' };
  }
  return field;
}
