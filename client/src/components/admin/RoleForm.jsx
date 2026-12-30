import Button from '../common/Button';
import PermissionSelector from './PermissionSelector';

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-2 font-body text-body-sm';

export default function RoleForm({
  editingRole,
  restoredDraft,
  error,
  form,
  setForm,
  effectiveSummary,
  permState,
  onDiscardDraft,
  onCancel,
  onSubmit,
}) {
  const { assignablePermissions, grantablePermissions: grantablePerms, categories } = permState;
  return (
    <form onSubmit={onSubmit} className="space-y-gutter-md">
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
            <button type="button" onClick={onDiscardDraft} className="text-xs text-amber-500 hover:underline mr-2">
              Draft restored · Discard
            </button>
          )}
          <Button type="button" variant="surface" onClick={onCancel} className="px-3.5 py-1.5 text-label-md">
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
          <Button type="button" variant="surface" onClick={onCancel} className="px-3.5 py-1.5 text-label-md">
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
