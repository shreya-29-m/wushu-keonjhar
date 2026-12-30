import { useState } from 'react';
import Button from '../common/Button';

export default function RoleSummaryCard({
  role,
  assignablePermissions = [],
  categories = [],
  isPlatformCard = false,
  canEdit = false,
  canDelete = false,
  reassignTargets = [],
  onEdit,
  onDelete,
}) {
  const [showPerms, setShowPerms] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [reassignToRoleId, setReassignToRoleId] = useState('');

  const isSystem = isPlatformCard || Boolean(role.isSystem || role.roleType === 'system');
  const assignedCount = role.peopleCount ?? 0;
  const totalPerms = assignablePermissions.length || role.permissions?.length || 0;
  const rolePermSet = new Set(role.permissions || []);

  const permGroups = (Array.isArray(categories) ? categories : [])
    .map((cat) => {
      const matched = (cat.items || []).filter((i) => isPlatformCard || rolePermSet.has(i.code));
      return matched.length
        ? { label: cat.label, count: matched.length, total: cat.items.length, items: matched }
        : null;
    })
    .filter(Boolean);

  return (
    <li className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">{role.name}</p>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-label ${
                isSystem
                  ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                  : 'bg-light-primary/15 text-light-primary dark:bg-dark-primary/20 dark:text-dark-primary'
              }`}
            >
              {isPlatformCard ? 'System / Protected Top Tier' : isSystem ? 'System / Predefined' : 'Custom Role'}
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {role.description || 'Custom administrator role'}
          </p>
          <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {isPlatformCard
              ? `Permissions: All (${totalPerms} / ${totalPerms} + Platform Controls)`
              : `Assigned Users: ${assignedCount} · Permissions: ${rolePermSet.size} / ${totalPerms}`}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Button variant="surface" onClick={() => setShowPerms((v) => !v)} className="px-2.5 py-1 text-label-sm">
            {showPerms ? 'Hide Permissions' : 'View Permissions'}
          </Button>
          {!isPlatformCard && canEdit && (
            <Button variant="surface" onClick={() => onEdit(role)} className="px-2.5 py-1 text-label-sm">
              Edit Role
            </Button>
          )}
          {!isPlatformCard && !isSystem && canDelete && (
            <Button
              variant="surface"
              onClick={() => {
                if (assignedCount > 0) {
                  setReassignToRoleId(reassignTargets[0]?.id || '');
                  setConfirmDelete((v) => !v);
                } else {
                  onDelete(role.id, '');
                }
              }}
              className="px-2.5 py-1 text-label-sm text-red-600 dark:text-red-400"
            >
              Delete
            </Button>
          )}
          {isSystem && !isPlatformCard && (
            <span className="self-center font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Protected System Role
            </span>
          )}
        </div>
      </div>

      {confirmDelete && assignedCount > 0 && (
        <div className="p-2.5 rounded border border-red-400/50 bg-red-500/5 space-y-2 text-xs">
          <p className="font-medium text-red-700 dark:text-red-300">
            {assignedCount} user(s) currently have this role. Reassign them to another eligible role before deleting:
          </p>
          {reassignTargets.length === 0 ? (
            <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Create another eligible role first (or reassign those users individually on the Users page).
            </p>
          ) : (
            <div className="flex flex-wrap gap-2 items-center">
              <select
                value={reassignToRoleId}
                onChange={(e) => setReassignToRoleId(e.target.value)}
                className="flex-1 rounded border px-2 py-1 bg-light-surface dark:bg-dark-surface"
              >
                {reassignTargets.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.permissions?.length || 0} permissions)
                  </option>
                ))}
              </select>
              <Button
                variant="primary"
                onClick={() => {
                  onDelete(role.id, reassignToRoleId);
                  setConfirmDelete(false);
                }}
                className="px-2.5 py-1 text-label-sm"
              >
                Reassign & Delete
              </Button>
              <Button variant="surface" onClick={() => setConfirmDelete(false)} className="px-2 py-1 text-label-sm">
                Cancel
              </Button>
            </div>
          )}
        </div>
      )}

      {showPerms && (
        <div className="pt-2 border-t border-light-outline-variant/50 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
          {permGroups.length === 0 ? (
            <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant">No permissions selected.</p>
          ) : (
            permGroups.map((group) => (
              <div key={group.label} className="rounded px-2 py-1 bg-light-surface dark:bg-dark-surface">
                <p className="font-medium">
                  {group.label} ({group.count}/{group.total})
                </p>
                <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {group.items.map((i) => i.code).join(', ')}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </li>
  );
}
