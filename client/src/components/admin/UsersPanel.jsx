import { useCallback, useEffect, useState } from 'react';
import {
  adminResetUserPassword,
  createAdminUser,
  deleteAdminUser,
  listAdminRoles,
  listAdminUsers,
  toggleAdminUserActive,
  updateAdminUser,
} from '../../services/adminService';
import Button from '../common/Button';
import { ALL_ASSIGNABLE_PERMISSIONS, canManageTargetAccount, hasPermission } from './adminSchemas';

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-1.5 font-body text-body-sm';

export default function UsersPanel({ user }) {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [editingId, setEditingId] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', roleId: '', permissions: [] });
  const [resetId, setResetId] = useState('');
  const [resetPw, setResetPw] = useState('');

  const canCreate = hasPermission(user, 'users.create');
  const canEdit = hasPermission(user, 'users.edit');
  const canHide = hasPermission(user, 'users.hide');
  const canDelete = hasPermission(user, 'users.delete');
  const grantablePerms = ALL_ASSIGNABLE_PERMISSIONS.filter((p) => hasPermission(user, p));

  const refresh = useCallback(async () => {
    setError('');
    try {
      const [uList, rList] = await Promise.all([
        listAdminUsers(),
        hasPermission(user, 'roles.view') ? listAdminRoles() : Promise.resolve([]),
      ]);
      setUsers(Array.isArray(uList) ? uList : []);
      setRoles(Array.isArray(rList) ? rList : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin users.');
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    Promise.all([listAdminUsers(), hasPermission(user, 'roles.view') ? listAdminRoles() : Promise.resolve([])])
      .then(([uList, rList]) => {
        if (!active) return;
        setUsers(Array.isArray(uList) ? uList : []);
        setRoles(Array.isArray(rList) ? rList : []);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load admin users.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  function togglePerm(perm) {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter((p) => p !== perm)
        : [...prev.permissions, perm],
    }));
  }

  async function handleSaveUser(e) {
    e.preventDefault();
    setError('');
    setStatus('');
    try {
      if (editingId) {
        await updateAdminUser(editingId, {
          name: form.name,
          email: form.email,
          roleId: form.roleId,
          permissions: form.permissions,
        });
        setStatus('Admin user updated.');
      } else {
        await createAdminUser(form);
        setStatus('Admin user created.');
      }
      setEditingId('');
      setForm({ name: '', email: '', password: '', roleId: '', permissions: [] });
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save user.');
    }
  }

  async function handleResetPassword(targetId) {
    setError('');
    setStatus('');
    try {
      await adminResetUserPassword(targetId, resetPw);
      setResetId('');
      setResetPw('');
      setStatus('Temporary password updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <div className="lg:col-span-7 space-y-gutter-sm">
        <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Admin Users ({users.length})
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
          <p className="font-body text-body-sm">Loading admin users...</p>
        ) : (
          <ul className="space-y-gutter-sm">
            {users.map((u) => {
              const manageable = canManageTargetAccount(user, u);
              return (
                <li
                  key={u.id}
                  className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {u.name} {u.role === 'platform_admin' ? '· Platform Admin' : ''}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {u.email} · {u.isActive ? 'Active' : 'Disabled'} ·{' '}
                        {u.role === 'platform_admin'
                          ? 'All Permissions'
                          : `${u.permissions?.length || 0} permission(s)`}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {manageable ? (
                        <>
                          {canEdit && (
                            <>
                              <Button
                                variant="surface"
                                onClick={() => {
                                  setEditingId(u.id);
                                  setForm({
                                    name: u.name,
                                    email: u.email,
                                    password: '',
                                    roleId: u.roleId || '',
                                    permissions: [...(u.permissions || [])],
                                  });
                                }}
                                className="px-2.5 py-1 text-label-sm"
                              >
                                Edit
                              </Button>
                              <Button
                                variant="surface"
                                onClick={() => setResetId(resetId === u.id ? '' : u.id)}
                                className="px-2.5 py-1 text-label-sm"
                              >
                                Reset Password
                              </Button>
                            </>
                          )}
                          {canHide && (
                            <Button
                              variant="surface"
                              onClick={() =>
                                toggleAdminUserActive(u.id, !u.isActive)
                                  .then(refresh)
                                  .catch((e) => setError(e.message))
                              }
                              className="px-2.5 py-1 text-label-sm"
                            >
                              {u.isActive ? 'Disable' : 'Enable'}
                            </Button>
                          )}
                          {canDelete && (
                            <Button
                              variant="surface"
                              onClick={() =>
                                deleteAdminUser(u.id)
                                  .then(refresh)
                                  .catch((e) => setError(e.message))
                              }
                              className="px-2.5 py-1 text-label-sm text-red-600 dark:text-red-400"
                            >
                              Delete
                            </Button>
                          )}
                        </>
                      ) : (
                        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {u.id === user.id ? 'Current Account' : 'Protected Account'}
                        </span>
                      )}
                    </div>
                  </div>

                  {resetId === u.id && manageable && canEdit && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-light-outline-variant/60">
                      <input
                        type="password"
                        minLength={8}
                        value={resetPw}
                        onChange={(e) => setResetPw(e.target.value)}
                        placeholder="New temporary password (8+ chars)"
                        className="flex-1 rounded border px-2 py-1 text-sm bg-light-surface dark:bg-dark-surface"
                      />
                      <Button
                        variant="primary"
                        onClick={() => handleResetPassword(u.id)}
                        className="px-3 py-1 text-label-sm"
                      >
                        Save Reset
                      </Button>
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
          onSubmit={handleSaveUser}
          className="lg:col-span-5 p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-sm"
        >
          <h3 className="font-title text-title-md">{editingId ? 'Edit Admin User' : 'Create District Admin User'}</h3>
          <input
            type="text"
            required
            placeholder="Full Name *"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className={INPUT_CLASS}
          />
          <input
            type="email"
            required
            placeholder="Email Address *"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className={INPUT_CLASS}
          />
          {!editingId && (
            <input
              type="password"
              required
              minLength={8}
              placeholder="Initial Temporary Password (8+ chars) *"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className={INPUT_CLASS}
            />
          )}
          {roles.length > 0 && (
            <select
              value={form.roleId}
              onChange={(e) => setForm((f) => ({ ...f, roleId: e.target.value }))}
              className={INPUT_CLASS}
            >
              <option value="">Custom Permissions Only</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  Role: {r.name}
                </option>
              ))}
            </select>
          )}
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
              {editingId ? 'Save Changes' : 'Create User'}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="surface"
                onClick={() => {
                  setEditingId('');
                  setForm({ name: '', email: '', password: '', roleId: '', permissions: [] });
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
