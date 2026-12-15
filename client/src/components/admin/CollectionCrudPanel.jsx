import { useCallback, useEffect, useState } from 'react';
import {
  createAdminItem,
  deleteAdminItem,
  listAdminCollection,
  toggleAdminItemVisibility,
  updateAdminItem,
} from '../../services/adminService';
import Button from '../common/Button';
import AdminFieldInput from './AdminFieldInput';
import { buildCollectionPayload, buildInitialFormState, hasPermission, readCollectionFormValues } from './adminSchemas';

export default function CollectionCrudPanel({ collection, user }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  const [formData, setFormData] = useState(() => buildInitialFormState(collection.fields));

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
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleStartEdit(item) {
    setEditingId(item.id);
    setFormData(readCollectionFormValues(collection.fields, item));
    setStatus('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setStatus('');
    try {
      const payload = buildCollectionPayload(collection.fields, formData);
      if (editingId) {
        await updateAdminItem(collection.key, editingId, payload);
        setStatus(`Updated "${formData[collection.titleField] || editingId}".`);
      } else {
        await createAdminItem(collection.key, payload);
        setStatus(`Created "${formData[collection.titleField] || 'entry'}".`);
      }
      setEditingId(null);
      setFormData(buildInitialFormState(collection.fields));
      await refreshItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    }
  }

  async function handleToggleVisibility(item) {
    setError('');
    try {
      await toggleAdminItemVisibility(collection.key, item.id, !item.isVisible);
      await refreshItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update visibility.');
    }
  }

  async function handleDelete(item) {
    setError('');
    try {
      await deleteAdminItem(collection.key, item.id);
      setConfirmDeleteId('');
      setStatus(`Deleted "${item[collection.titleField] || item.id}".`);
      await refreshItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  }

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
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            {collection.label} ({visibleItems.length})
          </h2>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${collection.label.toLowerCase()}...`}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-1 font-body text-body-sm"
          />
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
                      {item[collection.subtitleField]} · {item.isVisible === false ? 'Hidden' : 'Visible'}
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
          {collection.fields.map((field) => (
            <AdminFieldInput key={field.name} field={field} value={formData[field.name]} onChange={handleFieldChange} />
          ))}
          <div className="flex gap-2 pt-2">
            <Button type="submit" variant="primary" className="px-4 py-2 text-label-md">
              {editingId ? 'Save Changes' : 'Create Entry'}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="surface"
                onClick={() => {
                  setEditingId(null);
                  setFormData(buildInitialFormState(collection.fields));
                }}
                className="px-3 py-2 text-label-md"
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
