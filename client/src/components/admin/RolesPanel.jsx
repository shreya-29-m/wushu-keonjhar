import { useCallback, useEffect, useState } from 'react';
import useAdminPermissions from '../../hooks/useAdminPermissions';
import { clearFormDraft, readFormDraft, writeFormDraft } from '../../hooks/useFormDraft';
import { createAdminRole, deleteAdminRole, listAdminRoles, updateAdminRole } from '../../services/adminService';
import Button from '../common/Button';
import { useToast } from '../../hooks/useToast';
import { canAssignRoleOption, canDelegatePermission, hasPermission } from './adminPermissions';
import RoleForm from './RoleForm';
import RoleSummaryCard from './RoleSummaryCard';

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
      <RoleForm
        editingRole={editingRole}
        restoredDraft={restoredDraft}
        error={error}
        form={form}
        setForm={setForm}
        effectiveSummary={effectiveSummary}
        permState={permState}
        onDiscardDraft={discardDraft}
        onCancel={() => closeForm(true)}
        onSubmit={handleSaveRole}
      />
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
