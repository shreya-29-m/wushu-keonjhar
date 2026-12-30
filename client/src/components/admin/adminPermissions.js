export const ASSOCIATION_ADMIN_ROLE_ID = 'role-association-admin';

export function hasPermission(user, code) {
  if (!user) return false;
  if (user.role === 'platform_admin') return true;
  return Array.isArray(user.permissions) && user.permissions.includes(code);
}

export function canAccessSiteConfigSection(user, section, mode = 'view') {
  if (!user || !section) return false;
  if (user.role === 'platform_admin') return true;
  if (section.platformOnly) return false;
  return hasPermission(user, mode === 'edit' ? section.editPerm : section.viewPerm);
}

export function filterPermissionCategories(grantablePermissions = [], searchQuery = '', categories = []) {
  const allowedSet = new Set(grantablePermissions);
  const tokens = String(searchQuery || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  return (Array.isArray(categories) ? categories : [])
    .map((cat) => {
      const allowedItems = (cat.items || []).filter((item) => allowedSet.has(item.code));
      if (allowedItems.length === 0) return null;
      const visibleItems =
        tokens.length === 0
          ? allowedItems
          : allowedItems.filter((item) => tokens.every((tok) => item.searchText.includes(tok)));
      if (visibleItems.length === 0) return null;
      return { ...cat, allowedItems, visibleItems };
    })
    .filter(Boolean);
}

export function computePermissionCounts(selectedPermissions = [], grantablePermissions = [], categories = []) {
  const allowedSet = new Set(grantablePermissions);
  const selectedSet = new Set(selectedPermissions.filter((p) => allowedSet.has(p)));
  const byCategory = {};
  for (const cat of Array.isArray(categories) ? categories : []) {
    const allowedCodes = (cat.items || []).map((item) => item.code).filter((c) => allowedSet.has(c));
    const selectedInCat = allowedCodes.filter((c) => selectedSet.has(c)).length;
    byCategory[cat.id] = { selected: selectedInCat, total: allowedCodes.length };
  }
  return {
    selectedCount: selectedSet.size,
    totalCount: allowedSet.size,
    byCategory,
  };
}

export function selectVisiblePermissions(currentSelected = [], visibleCodes = []) {
  const merged = new Set(currentSelected);
  for (const code of visibleCodes) merged.add(code);
  return Array.from(merged);
}

export function clearVisiblePermissions(currentSelected = [], visibleCodes = []) {
  const removeSet = new Set(visibleCodes);
  return currentSelected.filter((code) => !removeSet.has(code));
}

export function summarizeRolePermissionDiff(selectedPermissions = [], assignedRole = null) {
  const uniqueSelected = Array.from(new Set(selectedPermissions));
  if (!assignedRole) {
    return { roleDefaultCount: 0, effectiveCount: uniqueSelected.length, added: uniqueSelected, removed: [] };
  }
  const roleDefaults = Array.from(new Set(assignedRole.permissions || []));
  const roleSet = new Set(roleDefaults);
  const selectedSet = new Set(uniqueSelected);
  return {
    roleDefaultCount: roleDefaults.length,
    effectiveCount: uniqueSelected.length,
    added: uniqueSelected.filter((p) => !roleSet.has(p)),
    removed: roleDefaults.filter((p) => !selectedSet.has(p)),
  };
}

export function canDelegatePermission(caller, permissionCode, grantablePermissions = []) {
  if (!caller || !permissionCode) return false;
  if (Array.isArray(grantablePermissions) && grantablePermissions.length > 0) {
    return grantablePermissions.includes(permissionCode);
  }
  return false;
}

export function canAssignRoleOption(caller, role, grantablePermissions = []) {
  if (!caller || !role) return false;
  if (caller.role === 'platform_admin') return true;
  if (role.id === ASSOCIATION_ADMIN_ROLE_ID || role.hierarchyLevel === 'association_admin') return false;
  if ((role.isSystem || role.roleType === 'system') && role.hierarchyLevel !== 'lower_admin') return false;
  return (role.permissions || []).every((perm) => canDelegatePermission(caller, perm, grantablePermissions));
}

export function canManageTargetAccount(caller, targetUser) {
  if (!caller || !targetUser) return false;
  if (targetUser.role === 'platform_admin') return false;
  if (caller.role === 'platform_admin') return true;
  if (caller.id === targetUser.id) return false;
  if (targetUser.roleId === ASSOCIATION_ADMIN_ROLE_ID) return false;
  const held = new Set(Array.isArray(caller.permissions) ? caller.permissions : []);
  return (targetUser.permissions || []).every((perm) => held.has(perm));
}

export function canViewTargetAccount(caller, targetUser) {
  if (!caller || !targetUser) return false;
  if (caller.role === 'platform_admin') return true;
  return canManageTargetAccount(caller, targetUser);
}

export function getAdminRoleLabel(user) {
  if (!user) return 'Administrator';
  if (user.role === 'platform_admin') return 'Platform Admin';
  if (user.roleId === ASSOCIATION_ADMIN_ROLE_ID) return 'Association Admin';
  return 'Association Staff';
}
