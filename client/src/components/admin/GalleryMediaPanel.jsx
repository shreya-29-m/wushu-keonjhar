import { useCallback, useEffect, useMemo, useState } from 'react';
import { clearFormDraft, readFormDraft, writeFormDraft } from '../../hooks/useFormDraft';
import {
  createAdminItem,
  deleteAdminItem,
  getCloudinaryStatus,
  listAdminCollection,
  toggleAdminItemVisibility,
  updateAdminItem,
} from '../../services/adminService';
import Button from '../common/Button';
import SiteImage from '../common/SiteImage';
import { useToast } from '../../hooks/useToast';
import {
  buildAlbumMap,
  flattenAlbumsForFilter,
  formatAlbumHierarchyLabel,
  normalizeItemAlbumIds,
} from '../../utils/galleryAlbumHierarchy';
import GalleryMediaForm from './GalleryMediaForm';
import { hasPermission } from './adminSchemas';

function emptyDraft(defaultType = 'photo') {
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

export default function GalleryMediaPanel({ user, fieldLimits = {} }) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [cloudinaryReady, setCloudinaryReady] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [albumFilter, setAlbumFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  const [editingId, setEditingId] = useState('');

  const canPhotosCreate = hasPermission(user, 'photos.create');
  const canPhotosEdit = hasPermission(user, 'photos.edit');
  const canVideosCreate = hasPermission(user, 'videos.create');
  const canVideosEdit = hasPermission(user, 'videos.edit');

  const defaultMediaType = canPhotosCreate || !canVideosCreate ? 'photo' : 'video';
  const [draft, setDraft] = useState(
    () => readFormDraft({ userId: user?.id, scopeKey: 'gallery-media:new' }) || emptyDraft(defaultMediaType),
  );
  const mediaDraftScope = editingId ? `gallery-media:edit:${editingId}` : 'gallery-media:new';

  useEffect(() => {
    if (draft.title || draft.shortCaption || draft.mediaUrl || draft.videoUrl) {
      writeFormDraft({ userId: user?.id, scopeKey: mediaDraftScope, data: draft, versionKey: editingId || '' });
    }
  }, [draft, user?.id, mediaDraftScope, editingId]);

  const albumById = useMemo(() => buildAlbumMap(albums), [albums]);
  const albumFilterOptions = useMemo(() => flattenAlbumsForFilter(albums), [albums]);

  const loadAll = useCallback(async () => {
    setError('');
    try {
      const [mediaList, albumList, cldStatus] = await Promise.all([
        listAdminCollection('gallery-media'),
        hasPermission(user, 'gallery.view') ? listAdminCollection('gallery-albums') : Promise.resolve([]),
        getCloudinaryStatus().catch(() => ({ configured: false })),
      ]);
      setItems(Array.isArray(mediaList) ? mediaList : []);
      setAlbums(Array.isArray(albumList) ? albumList : []);
      setCloudinaryReady(Boolean(cldStatus?.configured));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load gallery media.');
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    Promise.all([
      listAdminCollection('gallery-media'),
      hasPermission(user, 'gallery.view') ? listAdminCollection('gallery-albums') : Promise.resolve([]),
      getCloudinaryStatus().catch(() => ({ configured: false })),
    ])
      .then(([mediaList, albumList, cldStatus]) => {
        if (!active) return;
        setItems(Array.isArray(mediaList) ? mediaList : []);
        setAlbums(Array.isArray(albumList) ? albumList : []);
        setCloudinaryReady(Boolean(cldStatus?.configured));
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load gallery media.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const visibleItems = useMemo(() => {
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
  }, [items, albumFilter, searchQuery]);

  function handleToggleAlbum(albumId) {
    setDraft((prev) => {
      const exists = prev.albumIds.includes(albumId);
      return {
        ...prev,
        albumIds: exists ? prev.albumIds.filter((id) => id !== albumId) : [...prev.albumIds, albumId],
      };
    });
  }

  function handleStartEdit(item) {
    setEditingId(item.id);
    setConfirmDeleteId('');
    setStatus('');
    setError('');
    const inferredSource =
      item.videoSource || (item.videoCloudinaryPublicId ? 'cloudinary' : item.videoUrl ? 'youtube' : 'youtube');
    setDraft({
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
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setStatus('');
    if (draft.albumIds.length === 0) {
      setError('Select at least one album to assign this item.');
      return;
    }
    const payload = { ...draft, albumId: draft.albumIds[0] };
    try {
      if (editingId) {
        await updateAdminItem('gallery-media', editingId, payload);
        const msg = `Updated "${draft.title}" across ${draft.albumIds.length} album(s).`;
        setStatus(msg);
        toast.success(msg);
      } else {
        await createAdminItem('gallery-media', payload);
        const msg = `Saved "${draft.title}" to ${draft.albumIds.length} album(s).`;
        setStatus(msg);
        toast.success(msg);
      }
      clearFormDraft({ userId: user?.id, scopeKey: mediaDraftScope });
      setEditingId('');
      setDraft(emptyDraft(defaultMediaType));
      await loadAll();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save media item.';
      setError(msg);
      toast.error(msg);
    }
  }

  const showForm = editingId
    ? draft.mediaType === 'video'
      ? canVideosEdit
      : canPhotosEdit
    : canPhotosCreate || canVideosCreate;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <div className="lg:col-span-7 space-y-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Photos & Videos ({visibleItems.length})
          </h2>
          {cloudinaryReady !== null && (
            <span className="font-mono text-xs px-2 py-0.5 rounded border border-light-outline-variant dark:border-dark-outline-variant">
              Cloudinary: {cloudinaryReady ? 'Connected' : 'Env vars not set'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or caption..."
            className="flex-1 min-w-[180px] rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-1.5 font-body text-body-sm"
          />
          <select
            aria-label="Filter media by album"
            value={albumFilter}
            onChange={(e) => setAlbumFilter(e.target.value)}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-1.5 font-body text-body-sm"
          >
            <option value="all">All Albums</option>
            {albumFilterOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p role="alert" className="font-body text-body-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        {status && (
          <p role="status" className="font-body text-body-sm text-light-primary dark:text-dark-primary">
            {status}
          </p>
        )}

        {loading ? (
          <p className="font-body text-body-sm">Loading gallery media...</p>
        ) : visibleItems.length === 0 ? (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No media items found.
          </p>
        ) : (
          <ul className="space-y-gutter-sm">
            {visibleItems.map((item) => {
              const permPrefix = item.mediaType === 'video' ? 'videos' : 'photos';
              const albumLabels = normalizeItemAlbumIds(item)
                .map((id) => formatAlbumHierarchyLabel(id, albumById))
                .join(', ');
              return (
                <li
                  key={item.id}
                  className="p-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-16 h-12 rounded overflow-hidden shrink-0 bg-pine-overlay">
                      <SiteImage
                        src={item.mediaUrl}
                        alt={item.altText || item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
                        {item.title}
                      </p>
                      <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.mediaType} · {item.mediaProvider === 'cloudinary' ? 'Cloudinary' : 'Local'} ·{' '}
                        {item.isVisible === false ? 'Hidden' : 'Visible'}
                      </p>
                      <p className="font-label text-xs text-light-primary dark:text-dark-primary truncate">
                        Albums: {albumLabels || 'Unassigned'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {hasPermission(user, `${permPrefix}.edit`) && (
                      <Button
                        variant="surface"
                        onClick={() => handleStartEdit(item)}
                        className="px-2.5 py-1 text-label-sm"
                      >
                        Edit
                      </Button>
                    )}
                    {hasPermission(user, `${permPrefix}.hide`) && (
                      <Button
                        variant="surface"
                        onClick={() =>
                          toggleAdminItemVisibility('gallery-media', item.id, item.isVisible === false)
                            .then(loadAll)
                            .catch((e) => setError(e.message))
                        }
                        className="px-2.5 py-1 text-label-sm"
                      >
                        {item.isVisible === false ? 'Show' : 'Hide'}
                      </Button>
                    )}
                    {hasPermission(user, `${permPrefix}.delete`) &&
                      (confirmDeleteId === item.id ? (
                        <div className="flex gap-1">
                          <Button
                            variant="surface"
                            onClick={() =>
                              deleteAdminItem('gallery-media', item.id)
                                .then(() => {
                                  setConfirmDeleteId('');
                                  setStatus(`Deleted "${item.title}".`);
                                  return loadAll();
                                })
                                .catch((e) => setError(e.message))
                            }
                            className="px-2.5 py-1 text-label-sm text-red-600 dark:text-red-400"
                          >
                            Confirm Delete
                          </Button>
                          <Button
                            variant="surface"
                            onClick={() => setConfirmDeleteId('')}
                            className="px-2 py-1 text-label-sm"
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="surface"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="px-2.5 py-1 text-label-sm text-red-600 dark:text-red-400"
                        >
                          Delete
                        </Button>
                      ))}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {showForm && (
        <GalleryMediaForm
          draft={draft}
          setDraft={setDraft}
          albums={albums}
          editingId={editingId}
          fieldLimits={fieldLimits}
          canPhotosCreate={canPhotosCreate}
          canPhotosEdit={canPhotosEdit}
          canVideosCreate={canVideosCreate}
          canVideosEdit={canVideosEdit}
          onToggleAlbum={handleToggleAlbum}
          onSubmit={handleSave}
          onCancelEdit={() => {
            setEditingId('');
            setDraft(emptyDraft(defaultMediaType));
          }}
        />
      )}
    </div>
  );
}
