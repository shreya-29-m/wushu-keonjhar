import Button from '../common/Button';
import { ALL_ASSIGNABLE_PERMISSIONS, ASSOCIATION_ADMIN_ROLE_ID, summarizeRolePermissionDiff } from './adminPermissions';

export default function UserAccountCard({
  account,
  currentUserId,
  assignedRole,
  manageable,
  canEdit,
  canHide,
  canDelete,
  resetId,
  resetPw,
  onStartEdit,
  onToggleReset,
  onChangeResetPw,
  onSubmitReset,
  onToggleActive,
  onDeleteUser,
}) {
  const isPlatform = account.role === 'platform_admin';
  const isAssocAdmin = account.roleId === ASSOCIATION_ADMIN_ROLE_ID;
  const roleLabel = isPlatform
    ? 'Platform Admin (System Tier)'
    : assignedRole
      ? assignedRole.isSystem
        ? `${assignedRole.name} (System Role)`
        : `${assignedRole.name} (Custom Role)`
      : isAssocAdmin
        ? 'Association Admin (System Role)'
        : 'Custom Permissions Only';

  const diff = !isPlatform ? summarizeRolePermissionDiff(account.permissions || [], assignedRole) : null;

  return (
    <li className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">{account.name}</p>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-label ${
                isPlatform
                  ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                  : isAssocAdmin
                    ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                    : 'bg-light-surface-variant text-light-on-surface-variant dark:bg-dark-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {roleLabel}
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-label ${
                account.isActive
                  ? 'bg-light-primary/15 text-light-primary dark:bg-dark-primary/20 dark:text-dark-primary'
                  : 'bg-red-500/15 text-red-700 dark:text-red-300'
              }`}
            >
              {account.isActive ? 'Active' : 'Disabled'}
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {account.email}
          </p>
          <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {isPlatform
              ? `Effective Permissions: All (${ALL_ASSIGNABLE_PERMISSIONS.length} / ${ALL_ASSIGNABLE_PERMISSIONS.length} + Platform Controls)`
              : assignedRole
                ? `Effective Permissions: ${diff.effectiveCount} / ${ALL_ASSIGNABLE_PERMISSIONS.length} · Role Defaults: ${diff.roleDefaultCount}${
                    diff.added.length || diff.removed.length
                      ? ` (+${diff.added.length} / -${diff.removed.length} overrides)`
                      : ' (matches role defaults)'
                  }`
                : `Effective Permissions: ${account.permissions?.length || 0} / ${ALL_ASSIGNABLE_PERMISSIONS.length}`}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {manageable ? (
            <>
              {canEdit && (
                <>
                  <Button variant="surface" onClick={() => onStartEdit(account)} className="px-2.5 py-1 text-label-sm">
                    Edit
                  </Button>
                  <Button
                    variant="surface"
                    onClick={() => onToggleReset(account.id)}
                    className="px-2.5 py-1 text-label-sm"
                  >
                    Reset Password
                  </Button>
                </>
              )}
              {canHide && (
                <Button variant="surface" onClick={() => onToggleActive(account)} className="px-2.5 py-1 text-label-sm">
                  {account.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              )}
              {canDelete && (
                <Button
                  variant="surface"
                  onClick={() => onDeleteUser(account)}
                  className="px-2.5 py-1 text-label-sm text-red-600 dark:text-red-400"
                >
                  Delete
                </Button>
              )}
            </>
          ) : (
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {account.id === currentUserId ? 'Current Account' : 'Protected Higher / System Account'}
            </span>
          )}
        </div>
      </div>

      {resetId === account.id && manageable && canEdit && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-light-outline-variant/60">
          <input
            type="password"
            minLength={8}
            value={resetPw}
            onChange={(e) => onChangeResetPw(e.target.value)}
            placeholder="New temporary password (8+ chars)"
            className="flex-1 rounded border px-2 py-1 text-sm bg-light-surface dark:bg-dark-surface"
          />
          <Button variant="primary" onClick={() => onSubmitReset(account.id)} className="px-3 py-1 text-label-sm">
            Save Reset
          </Button>
        </div>
      )}
    </li>
  );
}
