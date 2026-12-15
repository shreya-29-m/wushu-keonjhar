import { useCallback, useEffect, useState } from 'react';
import { createAdminRole, deleteAdminRole, listAdminRoles, updateAdminRole } from '../../services/adminService';
import Button from '../common/Button';
import { ALL_ASSIGNABLE_PERMISSIONS, hasPermission } from './adminSchemas';

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-1.5 font-body text-body-sm';

export default function RolesPanel({ user }) {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [editingId, setEditingId] = useState('');
  const [form, setForm] = useState({ name: '', description: '', permissions: [] });

  const canCreate = hasPermission(user, 'roles.create');
  const canEdit = hasPermission(user, 'roles.edit');
  const canDelete = hasPermission(user, 'roles.delete');
  const grantablePerms = ALL_ASSIGNABLE_PERMISSIONS.filter((p) => hasPermission(user, p));

  const refresh = useCallback(async () => {
    setError('');
    try {
      const list = await listAdminRoles();
      setRoles(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load roles.');
    }
  }, []);

  useEffect(() => {
    let active = true;
    listAdminRoles()
      .then((list) => {
        if (!active) return;
        setRoles(Array.isArray(list) ? list : []);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load roles.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function togglePerm(perm) {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter((p) => p !== perm)
        : [...prev.permissions, perm],
    }));
  }

  async function handleSaveRole(e) {
    e.preventDefault();
    setError('');
    setStatus('');
    try {
      if (editingId) {
        await updateAdminRole(editingId, form);
        setStatus('Role updated.');
      } else {
        await createAdminRole(form);
        setStatus('Role created.');
      }
      setEditingId('');
      setForm({ name: '', description: '', permissions: [] });
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save role.');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <div className="lg:col-span-7 space-y-gutter-sm">
        <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Roles ({roles.length})
        </h2>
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
          <p className="font-body text-body-sm">Loading roles...</p>
        ) : roles.length === 0 ? (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No custom roles created yet.
          </p>
        ) : (
          <ul className="space-y-gutter-sm">
            {roles.map((r) => {
              const canManageRole = (r.permissions || []).every((p) => hasPermission(user, p));
              return (
                <li
                  key={r.id}
                  className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-title text-title-md">{r.name}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {r.description || 'Custom CMS role'} · {r.peopleCount ?? 0} user(s) · {r.permissions?.length || 0}{' '}
                      permission(s)
                    </p>
                  </div>
                  {canManageRole && (
                    <div className="flex gap-2">
                      {canEdit && (
                        <Button
                          variant="surface"
                          onClick={() => {
                            setEditingId(r.id);
                            setForm({
                              name: r.name,
                              description: r.description || '',
                              permissions: [...(r.permissions || [])],
                            });
                          }}
                          className="px-2.5 py-1 text-label-sm"
                        >
                          Edit
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          variant="surface"
                          onClick={() =>
                            deleteAdminRole(r.id)
                              .then(refresh)
                              .catch((e) => setError(e.message))
                          }
                          className="px-2.5 py-1 text-label-sm text-red-600 dark:text-red-400"
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {(canCreate || editingId) && (
        <form
          onSubmit={handleSaveRole}
          className="lg:col-span-5 p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-sm"
        >
          <h3 className="font-title text-title-md">{editingId ? 'Edit Role' : 'Create Role'}</h3>
          <input
            type="text"
            required
            placeholder="Role Name *"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className={INPUT_CLASS}
          />
          <input
            type="text"
            placeholder="Description (Optional)"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className={INPUT_CLASS}
          />
          <div className="max-h-48 overflow-y-auto grid grid-cols-2 gap-1 p-2 rounded border border-light-outline-variant/60">
            {grantablePerms.map((perm) => (
              <label key={perm} className="flex items-center gap-1.5 text-xs cursor-pointer">
                <input type="checkbox" checked={form.permissions.includes(perm)} onChange={() => togglePerm(perm)} />
                <span>{perm}</span>
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="primary" className="px-4 py-1.5 text-label-md">
              {editingId ? 'Save Role' : 'Create Role'}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="surface"
                onClick={() => {
                  setEditingId('');
                  setForm({ name: '', description: '', permissions: [] });
                }}
                className="px-3 py-1.5 text-label-md"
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
