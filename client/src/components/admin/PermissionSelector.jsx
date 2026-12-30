import { useMemo, useState } from 'react';
import {
  clearVisiblePermissions,
  computePermissionCounts,
  filterPermissionCategories,
  selectVisiblePermissions,
  summarizeRolePermissionDiff,
} from './adminPermissions';

const COMPACT_BTN =
  'px-2 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-variant/60 dark:hover:bg-dark-surface-variant/40 font-label text-label-sm disabled:opacity-50';

export default function PermissionSelector({
  assignablePermissions = [],
  grantablePermissions = [],
  categories = [],
  selectedPermissions = [],
  onChange,
  assignedRole = null,
  showRoleSummary = false,
  showRestrictedDisabled = true,
  fullPage = false,
  title = 'Permissions',
  disabled = false,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedMap, setCollapsedMap] = useState({});

  const grantableSet = useMemo(() => new Set(grantablePermissions), [grantablePermissions]);
  const displayScope = showRestrictedDisabled ? assignablePermissions : grantablePermissions;
  const totalAssignableCount = assignablePermissions.length || grantablePermissions.length;

  const filteredCategories = useMemo(
    () => filterPermissionCategories(displayScope, searchQuery, categories),
    [displayScope, searchQuery, categories],
  );
  const counts = useMemo(
    () => computePermissionCounts(selectedPermissions, grantablePermissions, categories),
    [selectedPermissions, grantablePermissions, categories],
  );
  const roleDiff = useMemo(
    () => (showRoleSummary ? summarizeRolePermissionDiff(selectedPermissions, assignedRole) : null),
    [showRoleSummary, selectedPermissions, assignedRole],
  );

  const visibleGrantableCodes = useMemo(
    () =>
      filteredCategories.flatMap((cat) =>
        cat.visibleItems.map((item) => item.code).filter((code) => grantableSet.has(code)),
      ),
    [filteredCategories, grantableSet],
  );
  const selectedSet = useMemo(() => new Set(selectedPermissions), [selectedPermissions]);
  const isSearchActive = searchQuery.trim().length > 0;
  const hasRestricted = assignablePermissions.length > 0 && grantablePermissions.length < assignablePermissions.length;

  function toggleCode(code) {
    if (disabled || !grantableSet.has(code)) return;
    if (selectedSet.has(code)) {
      onChange(selectedPermissions.filter((p) => p !== code));
    } else {
      onChange([...selectedPermissions, code]);
    }
  }

  function handleExpandAll(expand) {
    const next = {};
    if (!expand) {
      for (const cat of filteredCategories) next[cat.id] = true;
    }
    setCollapsedMap(next);
  }

  return (
    <div className="space-y-2 rounded border border-light-outline-variant/80 dark:border-dark-outline-variant/80 p-3 bg-light-surface/60 dark:bg-dark-surface/40">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">{title}</p>
        <p
          data-testid="permission-overall-count"
          className="font-label text-label-sm px-2 py-0.5 rounded bg-light-primary/15 text-light-primary dark:bg-dark-primary/20 dark:text-dark-primary"
        >
          Selected Permissions: {counts.selectedCount} / {counts.totalCount}
        </p>
      </div>

      {hasRestricted && showRestrictedDisabled && (
        <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Disabled permissions are outside your authority and cannot be delegated.
        </p>
      )}

      {roleDiff && (
        <div className="rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 px-2.5 py-1.5 text-xs bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-0.5">
          {assignedRole ? (
            <>
              <p className="font-medium text-light-on-surface dark:text-dark-on-surface">
                Role: {assignedRole.name} ({roleDiff.roleDefaultCount} default) · Final Effective:{' '}
                {roleDiff.effectiveCount} / {totalAssignableCount}
              </p>
              <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {roleDiff.added.length === 0 && roleDiff.removed.length === 0
                  ? 'Matches assigned role defaults cleanly (no extra overrides).'
                  : `User overrides vs role defaults: +${roleDiff.added.length} added, -${roleDiff.removed.length} removed (effective count replaces defaults without double counting).`}
              </p>
            </>
          ) : (
            <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Custom permission assignment (no template role): Effective {roleDiff.effectiveCount} /{' '}
              {totalAssignableCount}
            </p>
          )}
        </div>
      )}

      <div className="flex items-center gap-2">
        <input
          type="search"
          aria-label="Search permissions"
          placeholder="Search permissions (e.g. news, edit, gallery, users, delete)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-2.5 py-1.5 font-body text-body-sm"
        />
        {isSearchActive && (
          <button type="button" onClick={() => setSearchQuery('')} className={COMPACT_BTN}>
            Clear
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            disabled={disabled || visibleGrantableCodes.length === 0}
            onClick={() => onChange(selectVisiblePermissions(selectedPermissions, visibleGrantableCodes))}
            className={COMPACT_BTN}
          >
            {isSearchActive ? `Select Visible (${visibleGrantableCodes.length})` : 'Select All'}
          </button>
          <button
            type="button"
            disabled={disabled || visibleGrantableCodes.length === 0}
            onClick={() => onChange(clearVisiblePermissions(selectedPermissions, visibleGrantableCodes))}
            className={COMPACT_BTN}
          >
            {isSearchActive ? `Clear Visible (${visibleGrantableCodes.length})` : 'Clear All'}
          </button>
        </div>
        {!isSearchActive && (
          <div className="flex gap-1.5">
            <button type="button" onClick={() => handleExpandAll(true)} className={COMPACT_BTN}>
              Expand All
            </button>
            <button type="button" onClick={() => handleExpandAll(false)} className={COMPACT_BTN}>
              Collapse All
            </button>
          </div>
        )}
      </div>

      <div className={fullPage ? 'space-y-3' : 'max-h-80 overflow-y-auto space-y-2 pr-1'}>
        {filteredCategories.length === 0 ? (
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant py-3 text-center">
            No permissions match "{searchQuery}".
          </p>
        ) : (
          filteredCategories.map((cat) => {
            const catCount = counts.byCategory[cat.id] || { selected: 0, total: 0 };
            const visibleGrantableInCat = cat.visibleItems.map((i) => i.code).filter((code) => grantableSet.has(code));
            const isCollapsed = !isSearchActive && Boolean(collapsedMap[cat.id]);
            return (
              <div
                key={cat.id}
                className="rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-lowest dark:bg-dark-surface-container-low"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 border-b border-light-outline-variant/40">
                  <button
                    type="button"
                    onClick={() => setCollapsedMap((prev) => ({ ...prev, [cat.id]: !prev[cat.id] }))}
                    className="flex items-center gap-1.5 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface text-left"
                  >
                    <span>{isCollapsed ? '▸' : '▾'}</span>
                    <span>
                      {cat.label}: {catCount.selected}/{catCount.total}
                    </span>
                  </button>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      disabled={disabled || visibleGrantableInCat.length === 0}
                      onClick={() => onChange(selectVisiblePermissions(selectedPermissions, visibleGrantableInCat))}
                      className="px-1.5 py-0.5 rounded text-[11px] border border-light-outline-variant/70 hover:bg-light-surface-variant/50 disabled:opacity-50"
                    >
                      Select Category
                    </button>
                    <button
                      type="button"
                      disabled={disabled || visibleGrantableInCat.length === 0}
                      onClick={() => onChange(clearVisiblePermissions(selectedPermissions, visibleGrantableInCat))}
                      className="px-1.5 py-0.5 rounded text-[11px] border border-light-outline-variant/70 hover:bg-light-surface-variant/50 disabled:opacity-50"
                    >
                      Deselect All
                    </button>
                  </div>
                </div>
                {!isCollapsed && (
                  <div
                    className={`grid gap-2 p-2.5 ${
                      fullPage ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
                    }`}
                  >
                    {cat.visibleItems.map((item) => {
                      const canGrant = grantableSet.has(item.code);
                      const checked = selectedSet.has(item.code);
                      return (
                        <label
                          key={item.code}
                          title={canGrant ? item.code : `${item.code} — Not authorized to grant`}
                          className={`flex items-start gap-2.5 rounded border p-2.5 text-xs transition-colors ${
                            canGrant
                              ? checked
                                ? 'cursor-pointer border-light-primary/60 dark:border-dark-primary/60 bg-light-primary/5 dark:bg-dark-primary/10'
                                : 'cursor-pointer border-light-outline-variant/60 dark:border-dark-outline-variant/60 hover:bg-light-surface-variant/30 dark:hover:bg-dark-surface-variant/30'
                              : 'opacity-50 cursor-not-allowed border-light-outline-variant/40 dark:border-dark-outline-variant/40'
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="mt-0.5 shrink-0"
                            disabled={disabled || !canGrant}
                            checked={checked}
                            onChange={() => toggleCode(item.code)}
                          />
                          <span className="min-w-0 space-y-0.5">
                            <span className="block font-medium text-light-on-surface dark:text-dark-on-surface">
                              {item.label} <span className="font-normal opacity-60">({item.code})</span>
                            </span>
                            {fullPage && item.description && (
                              <span className="block text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {item.description}
                              </span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
