import { useCallback, useEffect, useState } from 'react';
import { clearFormDraft, readFormDraft, writeFormDraft } from '../../hooks/useFormDraft';
import {
  createAdminItem,
  deleteAdminItem,
  listAdminCollection,
  toggleAdminItemVisibility,
  updateAdminItem,
} from '../../services/adminService';
import { getMembers } from '../../services/memberService';
import Button from '../common/Button';
import { useToast } from '../../hooks/useToast';
import AdminFieldInput from './AdminFieldInput';
import {
  albumHasSubAlbums,
  buildAlbumMap,
  formatAlbumListSubtitle,
  getEligibleParentAlbums,
} from '../../utils/galleryAlbumHierarchy';
import {
  buildCollectionPayload,
  buildInitialFormState,
  getCollectionItemStatusLabel,
  hasPermission,
  readCollectionFormValues,
} from './adminSchemas';

export default function CollectionCrudPanel({ collection, user, fieldLimits = {} }) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [membersList, setMembersList] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  const [restoredDraft, setRestoredDraft] = useState(() =>
    Boolean(readFormDraft({ userId: user?.id, scopeKey: `collection:${collection.key}:new` })),
  );
  const [formData, setFormData] = useState(
    () =>
      readFormDraft({ userId: user?.id, scopeKey: `collection:${collection.key}:new` }) ||
      buildInitialFormState(collection.fields),
  );

  const draftScope = editingId ? `collection:${collection.key}:edit:${editingId}` : `collection:${collection.key}:new`;

  const permPrefix =
    collection.key === 'gallery-media' && formData.mediaType === 'video' ? 'videos' : collection.permPrefix;
  const canCreate = hasPermission(user, `${permPrefix}.create`);
  const canEdit = hasPermission(user, `${permPrefix}.edit`);

  const refreshItems = useCallback(async () => {
    setError('');
    try {
      const data = await listAdminCollection(collection.key);
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load collection.');
    }
  }, [collection.key]);

  useEffect(() => {
    if (collection.key !== 'dojos') return undefined;
    let active = true;
    const loadMembers = hasPermission(user, 'members.view') ? () => listAdminCollection('members') : () => getMembers();
    loadMembers()
      .then((data) => {
        if (active) setMembersList(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setMembersList([]);
      });
    return () => {
      active = false;
    };
  }, [collection.key, user]);

  useEffect(() => {
    let active = true;
    listAdminCollection(collection.key)
      .then((data) => {
        if (!active) return;
        setItems(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load collection.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [collection.key]);

  function handleFieldChange(name, value) {
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      writeFormDraft({ userId: user?.id, scopeKey: draftScope, data: next, versionKey: editingId || '' });
      return next;
    });
  }

  function handleStartEdit(item) {
    const scope = `collection:${collection.key}:edit:${item.id}`;
    const saved = readFormDraft({ userId: user?.id, scopeKey: scope, versionKey: item.updatedAt || item.id });
    setEditingId(item.id);
    setRestoredDraft(Boolean(saved));
    setFormData(saved || readCollectionFormValues(collection.fields, item));
    setStatus('');
  }

  function handleResetToCreate() {
    setEditingId(null);
    setRestoredDraft(false);
    setFormData(buildInitialFormState(collection.fields));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setStatus('');
    try {
      const payload = buildCollectionPayload(collection.fields, formData);
      if (editingId) {
        await updateAdminItem(collection.key, editingId, payload);
        const msg = `Updated "${formData[collection.titleField] || editingId}".`;
        setStatus(msg);
        toast.success(msg);
      } else {
        await createAdminItem(collection.key, payload);
        const msg = `Created "${formData[collection.titleField] || 'entry'}".`;
        setStatus(msg);
        toast.success(msg);
      }
      clearFormDraft({ userId: user?.id, scopeKey: draftScope });
      setRestoredDraft(false);
      setEditingId(null);
      setFormData(buildInitialFormState(collection.fields));
      await refreshItems();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Save failed.';
      setError(msg);
      toast.error(msg);
    }
  }

  async function handleToggleVisibility(item) {
    setError('');
    try {
      await toggleAdminItemVisibility(collection.key, item.id, !item.isVisible);
      toast.success(item.isVisible ? 'Item hidden from website.' : 'Item published to website.');
      await refreshItems();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update visibility.';
      setError(msg);
      toast.error(msg);
    }
  }

  async function handleDelete(item) {
    setError('');
    try {
      await deleteAdminItem(collection.key, item.id);
      clearFormDraft({ userId: user?.id, scopeKey: `collection:${collection.key}:edit:${item.id}` });
      setConfirmDeleteId('');
      const msg = `Deleted "${item[collection.titleField] || item.id}".`;
      setStatus(msg);
      toast.success(msg);
      await refreshItems();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Delete failed.';
      setError(msg);
      toast.error(msg);
    }
  }

  const albumById = collection.key === 'gallery-albums' ? buildAlbumMap(items) : null;
  const editingAlbumHasChildren =
    collection.key === 'gallery-albums' && editingId ? albumHasSubAlbums(items, editingId) : false;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleItems = normalizedQuery
    ? items.filter(
        (item) =>
          String(item[collection.titleField] || '')
            .toLowerCase()
            .includes(normalizedQuery) ||
          String(item[collection.subtitleField] || '')
            .toLowerCase()
            .includes(normalizedQuery),
      )
    : items;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-gutter-lg">
      <div className="lg:col-span-3 space-y-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {collection.label} ({visibleItems.length})
            </h2>
            {editingId && canCreate && (
              <Button type="button" variant="primary" onClick={handleResetToCreate} className="px-3 py-1 text-label-sm">
                + Create New
              </Button>
            )}
          </div>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${collection.label.toLowerCase()}...`}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-1 font-body text-body-sm"
          />
        </div>
        {restoredDraft && (
          <div className="flex items-center justify-between gap-2 text-xs text-amber-500">
            <span>Unsaved draft restored. Re-select any un-uploaded file if needed.</span>
            <button
              type="button"
              onClick={() => {
                clearFormDraft({ userId: user?.id, scopeKey: draftScope });
                setRestoredDraft(false);
                setEditingId(null);
                setFormData(buildInitialFormState(collection.fields));
              }}
              className="hover:underline"
            >
              Discard Draft
            </button>
          </div>
        )}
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
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Loading {collection.label.toLowerCase()}...
          </p>
        ) : visibleItems.length === 0 ? (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No records found.
          </p>
        ) : (
          <ul className="space-y-gutter-sm">
            {visibleItems.map((item) => {
              const itemPerm =
                collection.key === 'gallery-media' && item.mediaType === 'video' ? 'videos' : collection.permPrefix;
              const allowEdit = hasPermission(user, `${itemPerm}.edit`);
              const allowHide = hasPermission(user, `${itemPerm}.hide`);
              const allowDelete = hasPermission(user, `${itemPerm}.delete`);
              return (
                <li
                  key={item.id}
                  className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                      {item[collection.titleField] || item.id}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {collection.key === 'gallery-albums'
                        ? formatAlbumListSubtitle(item, albumById)
                        : item[collection.subtitleField]}{' '}
                      · {getCollectionItemStatusLabel(collection.key, item)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {allowEdit && (
                      <Button
                        variant="surface"
                        onClick={() => handleStartEdit(item)}
                        className="px-3 py-1 text-label-sm"
                      >
                        Edit
                      </Button>
                    )}
                    {allowHide && (
                      <Button
                        variant="surface"
                        onClick={() => handleToggleVisibility(item)}
                        className="px-3 py-1 text-label-sm"
                      >
                        {item.isVisible === false ? 'Show' : 'Hide'}
                      </Button>
                    )}
                    {allowDelete &&
                      (confirmDeleteId === item.id ? (
                        <div className="flex gap-1">
                          <Button
                            variant="surface"
                            onClick={() => handleDelete(item)}
                            className="px-3 py-1 text-label-sm text-red-600 dark:text-red-400"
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
                          className="px-3 py-1 text-label-sm text-red-600 dark:text-red-400"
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

      {(canCreate || (editingId && canEdit)) && (
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-sm self-start"
        >
          <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            {editingId ? `Edit ${collection.label}` : `Create ${collection.label}`}
          </h3>
          {collection.key === 'dojos' && editingId && items.find((i) => i.id === editingId)?.internalCoachNote && (
            <p className="p-2 rounded bg-light-surface-container dark:bg-dark-surface-container font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Internal note: {items.find((i) => i.id === editingId)?.internalCoachNote}
            </p>
          )}
          {collection.fields.map((field) => {
            const isAlbumSelect = field.type === 'albumSelect';
            const extraOptions =
              field.type === 'memberSelect'
                ? membersList
                : isAlbumSelect
                  ? getEligibleParentAlbums(items, editingId)
                  : field.allowCustomOption
                    ? items.flatMap((item) => {
                        const val = item?.[field.name];
                        return Array.isArray(val) ? val : val ? [val] : [];
                      })
                    : [];
            const fieldConfig =
              isAlbumSelect && editingAlbumHasChildren
                ? { ...field, disabledReason: 'Cannot assign a parent while this album has sub-albums.' }
                : field;
            return (
              <AdminFieldInput
                key={field.name}
                field={fieldConfig}
                value={formData[field.name]}
                disabled={isAlbumSelect && editingAlbumHasChildren}
                extraOptions={extraOptions}
                fieldLimits={fieldLimits}
                limitScope={collection.key}
                onChange={handleFieldChange}
              />
            );
          })}
          <div className="flex gap-2 pt-2">
            <Button type="submit" variant="primary" className="px-4 py-2 text-label-md">
              {editingId ? 'Save Changes' : 'Create Entry'}
            </Button>
            {editingId && (
              <Button type="button" variant="surface" onClick={handleResetToCreate} className="px-3 py-2 text-label-md">
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
