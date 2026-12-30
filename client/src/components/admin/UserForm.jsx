import Button from '../common/Button';
import PermissionSelector from './PermissionSelector';

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-1.5 font-body text-body-sm';

export default function UserForm({
  editingId,
  canCreate,
  restoredDraft,
  form,
  setForm,
  filteredRoleOptions,
  assignedFormRole,
  permState,
  onRoleChange,
  onSubmit,
  onStartCreate,
  onDiscardDraft,
  onCancel,
}) {
  const { assignablePermissions, grantablePermissions: grantablePerms, categories } = permState;
  return (
    <form
      onSubmit={onSubmit}
      className="lg:col-span-6 p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-title text-title-md">{editingId ? 'Edit Admin User' : 'Create Admin User'}</h3>
        {editingId && canCreate && (
          <Button type="button" variant="surface" onClick={onStartCreate} className="px-2.5 py-1 text-label-sm">
            + Create User
          </Button>
        )}
        {restoredDraft && (
          <button type="button" onClick={onDiscardDraft} className="text-xs text-amber-500 hover:underline">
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
            onChange={(e) => onRoleChange(e.target.value)}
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
        <div role="alert" className="flex items-center justify-between gap-2 text-xs text-red-600 dark:text-red-400">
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
          <Button type="button" variant="surface" onClick={onCancel} className="px-3 py-1.5 text-label-md">
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
