import { useCallback, useEffect, useState } from 'react';
import useAdminPermissions from '../../hooks/useAdminPermissions';
import { clearFormDraft, readFormDraft, writeFormDraft } from '../../hooks/useFormDraft';
import { createAdminRole, deleteAdminRole, listAdminRoles, updateAdminRole } from '../../services/adminService';
import Button from '../common/Button';
import { useToast } from '../../hooks/useToast';
import { canAssignRoleOption, canDelegatePermission, hasPermission } from './adminPermissions';
import PermissionSelector from './PermissionSelector';
import RoleSummaryCard from './RoleSummaryCard';

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-2 font-body text-body-sm';

const INITIAL_FORM = { name: '', description: '', permissions: [] };

export default function RolesPanel({ user, defaultShowForm = false, permissionsCatalog = null }) {
  const toast = useToast();
  const permState = useAdminPermissions(permissionsCatalog, user);
  const { assignablePermissions, grantablePermissions: grantablePerms, categories } = permState;
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [editingRole, setEditingRole] = useState(null);
  const [restoredDraft, setRestoredDraft] = useState(() =>
    Boolean(readFormDraft({ userId: user?.id, scopeKey: 'role-create' })),
  );
  const [showForm, setShowForm] = useState(
    () => defaultShowForm || Boolean(readFormDraft({ userId: user?.id, scopeKey: 'role-create' })),
  );
  const [form, setForm] = useState(() => readFormDraft({ userId: user?.id, scopeKey: 'role-create' }) || INITIAL_FORM);

  const canCreate = hasPermission(user, 'roles.create');
  const canEdit = hasPermission(user, 'roles.edit');
  const canDelete = hasPermission(user, 'roles.delete');
  const platformReferenceRole = {
    id: 'platform-admin-tier',
    name: 'Platform Admin',
    description: 'Highest server-controlled tier with full system access, platform settings, and recovery authority.',
    isSystem: true,
    roleType: 'system',
    permissions: assignablePermissions,
  };

  const draftScope = editingRole ? `role-edit:${editingRole.id}` : 'role-create';
  const draftVersion = editingRole?.updatedAt || editingRole?.id || '';

  useEffect(() => {
    if (showForm && (form.name || form.description || form.permissions.length > 0)) {
      writeFormDraft({ userId: user?.id, scopeKey: draftScope, data: form, versionKey: draftVersion });
    }
  }, [showForm, form, user?.id, draftScope, draftVersion]);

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

  function startCreateRole() {
    const savedDraft = readFormDraft({ userId: user?.id, scopeKey: 'role-create' });
    setEditingRole(null);
    setRestoredDraft(Boolean(savedDraft));
    setForm(savedDraft || INITIAL_FORM);
    setShowForm(true);
  }

  function startEditRole(roleDoc) {
    const scope = `role-edit:${roleDoc.id}`;
    const savedDraft = readFormDraft({
      userId: user?.id,
      scopeKey: scope,
      versionKey: roleDoc.updatedAt || roleDoc.id,
    });
    setEditingRole(roleDoc);
    setRestoredDraft(Boolean(savedDraft));
    setForm(
      savedDraft || {
        name: roleDoc.name,
        description: roleDoc.description || '',
        permissions: [...(roleDoc.permissions || [])],
      },
    );
    setShowForm(true);
  }

  function closeForm(clearSaved = true) {
    if (clearSaved) {
      clearFormDraft({ userId: user?.id, scopeKey: draftScope });
      setRestoredDraft(false);
    }
    setEditingRole(null);
    setForm(INITIAL_FORM);
    setShowForm(false);
  }

  function discardDraft() {
    clearFormDraft({ userId: user?.id, scopeKey: draftScope });
    setRestoredDraft(false);
    if (editingRole) {
      setForm({
        name: editingRole.name,
        description: editingRole.description || '',
        permissions: [...(editingRole.permissions || [])],
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }

  async function handleSaveRole(e) {
    e.preventDefault();
    setError('');
    setStatus('');
    try {
      if (editingRole) {
        await updateAdminRole(editingRole.id, form);
        const msg = 'Role updated successfully.';
        setStatus(msg);
        toast.success(msg);
      } else {
        await createAdminRole(form);
        const msg = 'Role created successfully.';
        setStatus(msg);
        toast.success(msg);
      }
      closeForm(true);
      await refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save role.';
      setError(msg);
      toast.error(msg);
    }
  }

  async function handleDeleteRole(roleId, reassignToRoleId = '') {
    setError('');
    setStatus('');
    try {
      await deleteAdminRole(roleId, reassignToRoleId ? { reassignToRoleId } : {});
      clearFormDraft({ userId: user?.id, scopeKey: `role-edit:${roleId}` });
      if (editingRole?.id === roleId) closeForm(true);
      const msg = reassignToRoleId ? 'Users reassigned and custom role deleted.' : 'Custom role deleted.';
      setStatus(msg);
      toast.success(msg);
      await refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to delete role.';
      setError(msg);
      toast.error(msg);
    }
  }

  const systemRoles = roles.filter((r) => r.isSystem || r.roleType === 'system');
  const customRoles = roles.filter((r) => !r.isSystem && r.roleType !== 'system');
  const selectedSet = new Set(form.permissions || []);
  const effectiveSummary = categories
    .map((cat) => {
      const count = (cat.items || []).filter((i) => selectedSet.has(i.code)).length;
      return count > 0 ? `${cat.label}: ${count}` : null;
    })
    .filter(Boolean);

  if (showForm && (canCreate || editingRole)) {
    return (
      <form onSubmit={handleSaveRole} className="space-y-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <p className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Roles & Permissions &gt; {editingRole ? `Edit ${editingRole.name}` : 'Add Role'}
            </p>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {editingRole ? `Edit Role: ${editingRole.name}` : 'Create Custom Role'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {restoredDraft && (
              <button type="button" onClick={discardDraft} className="text-xs text-amber-500 hover:underline mr-2">
                Draft restored · Discard
              </button>
            )}
            <Button
              type="button"
              variant="surface"
              onClick={() => closeForm(true)}
              className="px-3.5 py-1.5 text-label-md"
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="px-4 py-1.5 text-label-md">
              {editingRole ? 'Save Role' : 'Create Role'}
            </Button>
          </div>
        </div>

        {error && (
          <p role="alert" className="font-body text-body-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low">
          <label className="block space-y-1">
            <span className="font-label text-label-sm">Role Name *</span>
            <input
              type="text"
              required
              maxLength={permState.fieldLimits?.roles?.name}
              disabled={Boolean(editingRole?.isSystem)}
              placeholder="e.g. News Editor, Gallery Manager"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className={INPUT_CLASS}
            />
            {editingRole?.isSystem && (
              <span className="block text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Predefined system role name cannot be renamed.
              </span>
            )}
          </label>
          <label className="block space-y-1">
            <span className="font-label text-label-sm">Description (Optional)</span>
            <input
              type="text"
              maxLength={permState.fieldLimits?.roles?.description}
              placeholder="Describe the purpose and scope of this role"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className={INPUT_CLASS}
            />
          </label>
        </div>

        <PermissionSelector
          title="Role Permissions"
          fullPage
          assignablePermissions={assignablePermissions}
          grantablePermissions={grantablePerms}
          categories={categories}
          disabled={permState.loading || Boolean(permState.error)}
          selectedPermissions={form.permissions}
          onChange={(nextPermissions) => setForm((f) => ({ ...f, permissions: nextPermissions }))}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low">
          <div className="space-y-0.5 text-xs">
            <p className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
              Effective Permissions Summary: {form.permissions.length} / {grantablePerms.length} delegatable
            </p>
            <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {effectiveSummary.length > 0 ? effectiveSummary.join(' · ') : 'No permissions selected yet.'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="surface"
              onClick={() => closeForm(true)}
              className="px-3.5 py-1.5 text-label-md"
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="px-4 py-1.5 text-label-md">
              {editingRole ? 'Save Role' : 'Create Role'}
            </Button>
          </div>
        </div>
      </form>
    );
  }

  const permProps = { assignablePermissions, categories };
  return (
    <div className="space-y-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Roles & Permissions ({roles.length})
          </h2>
          <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total assignable permissions: {assignablePermissions.length}
          </p>
        </div>
        {canCreate && (
          <Button type="button" variant="primary" onClick={startCreateRole} className="px-4 py-2 text-label-md">
            + Add Role
          </Button>
        )}
      </div>
      {permState.error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 text-body-sm text-red-600 dark:text-red-400"
        >
          <span>{permState.error}</span>
          <Button type="button" variant="surface" onClick={permState.retry} className="px-3 py-1 text-label-sm">
            Retry
          </Button>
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
        <p className="font-body text-body-sm">Loading roles...</p>
      ) : (
        <div className="space-y-gutter-md">
          {(user.role === 'platform_admin' || systemRoles.length > 0) && (
            <div className="space-y-gutter-sm">
              <h3 className="font-label text-label-md uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Predefined System Roles
              </h3>
              <ul className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-sm">
                {user.role === 'platform_admin' && (
                  <RoleSummaryCard role={platformReferenceRole} {...permProps} isPlatformCard />
                )}
                {systemRoles.map((r) => (
                  <RoleSummaryCard
                    key={r.id}
                    role={r}
                    {...permProps}
                    canEdit={canEdit && user.role === 'platform_admin'}
                    onEdit={startEditRole}
                  />
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-gutter-sm">
            <h3 className="font-label text-label-md uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Custom Roles ({customRoles.length})
            </h3>
            {customRoles.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No custom roles created yet. Click &ldquo;+ Add Role&rdquo; to create one.
              </p>
            ) : (
              <ul className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-sm">
                {customRoles.map((r) => {
                  const canManageRole = (r.permissions || []).every((p) =>
                    canDelegatePermission(user, p, grantablePerms),
                  );
                  const reassignTargets = roles.filter(
                    (other) => other.id !== r.id && canAssignRoleOption(user, other, grantablePerms),
                  );
                  const permProps = { assignablePermissions, categories };
                  return (
                    <RoleSummaryCard
                      key={r.id}
                      role={r}
                      {...permProps}
                      canEdit={canEdit && canManageRole}
                      canDelete={canDelete && canManageRole}
                      reassignTargets={reassignTargets}
                      onEdit={startEditRole}
                      onDelete={handleDeleteRole}
                    />
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
