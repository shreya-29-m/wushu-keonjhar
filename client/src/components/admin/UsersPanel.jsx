import { useCallback, useEffect, useMemo, useState } from 'react';
import useAdminPermissions from '../../hooks/useAdminPermissions';
import { clearFormDraft, readFormDraft, writeFormDraft } from '../../hooks/useFormDraft';
import {
  adminResetUserPassword,
  createAdminUser,
  deleteAdminUser,
  listAdminRoles,
  listAdminUsers,
  listAssignableRoles,
  toggleAdminUserActive,
  updateAdminUser,
} from '../../services/adminService';
import Button from '../common/Button';
import { useToast } from '../../hooks/useToast';
import { canAssignRoleOption, canManageTargetAccount, hasPermission } from './adminPermissions';
import PermissionSelector from './PermissionSelector';
import UserAccountCard from './UserAccountCard';

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-1.5 font-body text-body-sm';

const INITIAL_FORM = { name: '', email: '', password: '', roleId: '', permissions: [] };

export default function UsersPanel({ user, permissionsCatalog = null }) {
  const toast = useToast();
  const permState = useAdminPermissions(permissionsCatalog, user);
  const { assignablePermissions, grantablePermissions: grantablePerms, categories } = permState;
  const resetDraft = () => {
    clearFormDraft({ userId: user?.id, scopeKey: draftScope });
    setRestoredDraft(false);
    setEditingId('');
    setForm(INITIAL_FORM);
  };
  const [users, setUsers] = useState([]);
  const [assignableRoles, setAssignableRoles] = useState([]);
  const [allRoles, setAllRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [editingId, setEditingId] = useState('');
  const [restoredDraft, setRestoredDraft] = useState(() =>
    Boolean(readFormDraft({ userId: user?.id, scopeKey: 'user-create' })),
  );
  const [form, setForm] = useState(() => {
    const saved = readFormDraft({ userId: user?.id, scopeKey: 'user-create' });
    return saved ? { ...INITIAL_FORM, ...saved, password: '' } : INITIAL_FORM;
  });
  const [resetId, setResetId] = useState('');
  const [resetPw, setResetPw] = useState('');

  const canCreate = hasPermission(user, 'users.create');
  const canEdit = hasPermission(user, 'users.edit');
  const canHide = hasPermission(user, 'users.hide');
  const canDelete = hasPermission(user, 'users.delete');
  const grantableSet = useMemo(() => new Set(grantablePerms), [grantablePerms]);

  const draftScope = editingId ? `user-edit:${editingId}` : 'user-create';

  useEffect(() => {
    if (form.name || form.email || form.roleId || form.permissions.length > 0) {
      writeFormDraft({ userId: user?.id, scopeKey: draftScope, data: form, versionKey: editingId });
    }
  }, [form, user?.id, draftScope, editingId]);

  const roleMap = useMemo(() => {
    const map = new Map();
    for (const r of allRoles) map.set(r.id, r);
    for (const r of assignableRoles) map.set(r.id, r);
    return map;
  }, [allRoles, assignableRoles]);

  const filteredRoleOptions = useMemo(
    () => assignableRoles.filter((r) => canAssignRoleOption(user, r, grantablePerms)),
    [assignableRoles, user, grantablePerms],
  );

  const refresh = useCallback(async () => {
    setError('');
    try {
      const [uList, rOptions, rFull] = await Promise.all([
        listAdminUsers(),
        canCreate || canEdit ? listAssignableRoles().catch(() => []) : Promise.resolve([]),
        hasPermission(user, 'roles.view') ? listAdminRoles().catch(() => []) : Promise.resolve([]),
      ]);
      setUsers(Array.isArray(uList) ? uList : []);
      setAssignableRoles(Array.isArray(rOptions) ? rOptions : []);
      setAllRoles(Array.isArray(rFull) ? rFull : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin users.');
    }
  }, [user, canCreate, canEdit]);

  useEffect(() => {
    let active = true;
    Promise.all([
      listAdminUsers(),
      canCreate || canEdit ? listAssignableRoles().catch(() => []) : Promise.resolve([]),
      hasPermission(user, 'roles.view') ? listAdminRoles().catch(() => []) : Promise.resolve([]),
    ])
      .then(([uList, rOptions, rFull]) => {
        if (!active) return;
        setUsers(Array.isArray(uList) ? uList : []);
        setAssignableRoles(Array.isArray(rOptions) ? rOptions : []);
        setAllRoles(Array.isArray(rFull) ? rFull : []);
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
  }, [user, canCreate, canEdit]);

  function handleRoleChange(nextRoleId) {
    const selected = roleMap.get(nextRoleId);
    const nextPerms = selected ? (selected.permissions || []).filter((p) => grantableSet.has(p)) : [];
    setForm((prev) => ({ ...prev, roleId: nextRoleId, permissions: nextPerms }));
  }

  function handleStartEdit(account) {
    setError('');
    setStatus('');
    setEditingId(account.id);
    const saved = readFormDraft({ userId: user?.id, scopeKey: `user-edit:${account.id}`, versionKey: account.id });
    setRestoredDraft(Boolean(saved));
    setForm(
      saved
        ? { ...INITIAL_FORM, ...saved, password: '' }
        : {
            name: account.name,
            email: account.email,
            password: '',
            roleId: account.roleId || '',
            permissions: [...(account.permissions || [])],
          },
    );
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
        const msg = 'Admin user updated.';
        setStatus(msg);
        toast.success(msg);
      } else {
        await createAdminUser(form);
        const msg = 'Admin user created with temporary password.';
        setStatus(msg);
        toast.success(msg);
      }
      clearFormDraft({ userId: user?.id, scopeKey: draftScope });
      setRestoredDraft(false);
      setEditingId('');
      setForm(INITIAL_FORM);
      await refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save user.';
      setError(msg);
      toast.error(msg);
    }
  }

  async function handleResetPassword(targetId) {
    setError('');
    setStatus('');
    try {
      await adminResetUserPassword(targetId, resetPw);
      setResetId('');
      setResetPw('');
      const msg = 'Temporary password updated.';
      setStatus(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reset password.';
      setError(msg);
      toast.error(msg);
    }
  }

  const assignedFormRole = form.roleId ? roleMap.get(form.roleId) || null : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <div className="lg:col-span-6 space-y-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Admin Users ({users.length})
          </h2>
          <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Hierarchy: Platform Admin → Association Admin → Custom Roles
          </p>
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
          <p className="font-body text-body-sm">Loading admin users...</p>
        ) : users.length === 0 ? (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No lower-level user accounts within your management scope yet.
          </p>
        ) : (
          <ul className="space-y-gutter-sm">
            {users.map((u) => (
              <UserAccountCard
                key={u.id}
                account={u}
                currentUserId={user.id}
                assignedRole={u.roleId ? roleMap.get(u.roleId) || null : null}
                assignablePermissions={assignablePermissions}
                manageable={canManageTargetAccount(user, u)}
                canEdit={canEdit}
                canHide={canHide}
                canDelete={canDelete}
                resetId={resetId}
                resetPw={resetPw}
                onStartEdit={handleStartEdit}
                onToggleReset={(id) => setResetId((prev) => (prev === id ? '' : id))}
                onChangeResetPw={setResetPw}
                onSubmitReset={handleResetPassword}
                onToggleActive={(acc) =>
                  toggleAdminUserActive(acc.id, !acc.isActive)
                    .then(() => {
                      toast.success(acc.isActive ? 'Account deactivated.' : 'Account activated.');
                      return refresh();
                    })
                    .catch((err) => {
                      setError(err.message);
                      toast.error(err.message);
                    })
                }
                onDeleteUser={(acc) =>
                  deleteAdminUser(acc.id)
                    .then(() => {
                      toast.success('Admin user deleted.');
                      return refresh();
                    })
                    .catch((err) => {
                      setError(err.message);
                      toast.error(err.message);
                    })
                }
              />
            ))}
          </ul>
        )}
      </div>

      {(canCreate || editingId) && (
        <form
          onSubmit={handleSaveUser}
          className="lg:col-span-6 p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-title text-title-md">{editingId ? 'Edit Admin User' : 'Create Admin User'}</h3>
            {editingId && canCreate && (
              <Button
                type="button"
                variant="surface"
                onClick={() => {
                  setEditingId('');
                  setRestoredDraft(false);
                  setForm(INITIAL_FORM);
                }}
                className="px-2.5 py-1 text-label-sm"
              >
                + Create User
              </Button>
            )}
            {restoredDraft && (
              <button
                type="button"
                onClick={() => {
                  clearFormDraft({ userId: user?.id, scopeKey: draftScope });
                  setRestoredDraft(false);
                  setForm(INITIAL_FORM);
                }}
                className="text-xs text-amber-500 hover:underline"
              >
                Draft restored · Discard
              </button>
            )}
          </div>
          <div className="space-y-2">
            <label className="block space-y-1">
              <span className="font-label text-label-sm">Full Name *</span>
              <input
                type="text"
                required
                maxLength={permState.fieldLimits?.users?.name}
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className={INPUT_CLASS}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-label text-label-sm">Email Address *</span>
              <input
                type="email"
                required
                maxLength={permState.fieldLimits?.users?.email}
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className={INPUT_CLASS}
              />
            </label>
            {!editingId && (
              <label className="block space-y-1">
                <span className="font-label text-label-sm">Initial Temporary Password (8+ chars) *</span>
                <input
                  type="password"
                  required
                  minLength={permState.fieldLimits?.users?.password?.min ?? 8}
                  placeholder="Initial Temporary Password"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  className={INPUT_CLASS}
                />
              </label>
            )}
            <label className="block space-y-1">
              <span className="font-label text-label-sm">Role Type</span>
              <select
                aria-label="Role Type"
                value={form.roleId}
                onChange={(e) => handleRoleChange(e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">Custom Permissions Only (No Role Template)</option>
                {filteredRoleOptions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.isSystem ? 'Predefined' : 'Custom'}) — {r.permissions?.length || 0} permissions
                  </option>
                ))}
              </select>
            </label>
          </div>
          {permState.error && (
            <div
              role="alert"
              className="flex items-center justify-between gap-2 text-xs text-red-600 dark:text-red-400"
            >
              <span>{permState.error}</span>
              <Button type="button" variant="surface" onClick={permState.retry} className="px-2.5 py-1 text-label-sm">
                Retry
              </Button>
            </div>
          )}
          <PermissionSelector
            title="User Permissions"
            assignablePermissions={assignablePermissions}
            grantablePermissions={grantablePerms}
            categories={categories}
            disabled={permState.loading || Boolean(permState.error)}
            selectedPermissions={form.permissions}
            assignedRole={assignedFormRole}
            showRoleSummary
            onChange={(nextPermissions) => setForm((f) => ({ ...f, permissions: nextPermissions }))}
          />
          <div className="flex gap-2">
            <Button type="submit" variant="primary" className="px-4 py-1.5 text-label-md">
              {editingId ? 'Save Changes' : 'Create User'}
            </Button>
            {editingId && (
              <Button type="button" variant="surface" onClick={resetDraft} className="px-3 py-1.5 text-label-md">
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
