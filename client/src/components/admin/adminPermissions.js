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

export const ALL_ASSIGNABLE_PERMISSIONS = [
  'branding.view',
  'branding.edit',
  'navbar.view',
  'navbar.edit',
  'hero.view',
  'hero.edit',
  'athletes.view',
  'athletes.edit',
  'about.view',
  'about.edit',
  'contact.view',
  'contact.edit',
  'footer.view',
  'footer.edit',
  'news.view',
  'news.create',
  'news.edit',
  'news.hide',
  'news.delete',
  'events.view',
  'events.create',
  'events.edit',
  'events.hide',
  'events.delete',
  'dojos.view',
  'dojos.create',
  'dojos.edit',
  'dojos.hide',
  'dojos.delete',
  'gallery.view',
  'gallery.create',
  'gallery.edit',
  'gallery.hide',
  'gallery.delete',
  'photos.view',
  'photos.create',
  'photos.edit',
  'photos.hide',
  'photos.delete',
  'videos.view',
  'videos.create',
  'videos.edit',
  'videos.hide',
  'videos.delete',
  'achievements.view',
  'achievements.create',
  'achievements.edit',
  'achievements.hide',
  'achievements.delete',
  'members.view',
  'members.create',
  'members.edit',
  'members.hide',
  'members.delete',
  'sponsors.view',
  'sponsors.create',
  'sponsors.edit',
  'sponsors.hide',
  'sponsors.delete',
  'faqs.view',
  'faqs.create',
  'faqs.edit',
  'faqs.hide',
  'faqs.delete',
  'testimonials.view',
  'testimonials.create',
  'testimonials.edit',
  'testimonials.hide',
  'testimonials.delete',
  'messages.view',
  'messages.delete',
  'users.view',
  'users.create',
  'users.edit',
  'users.hide',
  'users.delete',
  'roles.view',
  'roles.create',
  'roles.edit',
  'roles.delete',
  'audit.view',
];

const ACTION_LABELS = {
  view: 'View',
  create: 'Create',
  edit: 'Edit',
  hide: 'Hide / Show',
  delete: 'Delete',
};

const MODULE_LABELS = {
  branding: 'Branding',
  navbar: 'Navbar',
  hero: 'Hero',
  athletes: 'Athletes Counter',
  about: 'About',
  contact: 'Contact',
  footer: 'Footer',
  news: 'News',
  events: 'Events',
  dojos: 'Dojos',
  gallery: 'Gallery Albums',
  photos: 'Gallery Photos',
  videos: 'Gallery Videos',
  achievements: 'Achievements',
  members: 'Members',
  sponsors: 'Sponsors',
  faqs: 'FAQs',
  testimonials: 'Testimonials',
  messages: 'Contact Messages',
  users: 'User Management',
  roles: 'Role Management',
  audit: 'Audit Log',
};

const ACTION_DESCRIPTIONS = {
  view: 'View records and details in this module',
  create: 'Create and publish new entries',
  edit: 'Update existing records and settings',
  hide: 'Show or hide items on the public website',
  delete: 'Permanently remove records from this module',
};

function makePermissionItems(codes, categoryLabel) {
  return codes.map((code) => {
    const [mod, action] = code.split('.');
    const modLabel = MODULE_LABELS[mod] || mod;
    const actLabel = ACTION_LABELS[action] || action;
    return {
      code,
      module: mod,
      action,
      label: `${modLabel}: ${actLabel}`,
      description: ACTION_DESCRIPTIONS[action] || `Manage ${modLabel.toLowerCase()}`,
      searchText: `${code} ${mod} ${modLabel} ${action} ${actLabel} ${categoryLabel}`.toLowerCase(),
    };
  });
}

const RAW_CATEGORIES = [
  {
    id: 'user-accounts',
    label: 'User Accounts',
    keywords: 'users accounts admins hierarchy deactivate reset password email',
    codes: ['users.view', 'users.create', 'users.edit', 'users.hide', 'users.delete'],
  },
  {
    id: 'roles-permissions',
    label: 'Roles & Permissions',
    keywords: 'roles permissions custom assign hierarchy',
    codes: ['roles.view', 'roles.create', 'roles.edit', 'roles.delete'],
  },
  {
    id: 'website-content',
    label: 'Website Content',
    keywords: 'news events about hero faqs testimonials achievements sponsors',
    codes: [
      'about.view',
      'about.edit',
      'hero.view',
      'hero.edit',
      'news.view',
      'news.create',
      'news.edit',
      'news.hide',
      'news.delete',
      'events.view',
      'events.create',
      'events.edit',
      'events.hide',
      'events.delete',
      'achievements.view',
      'achievements.create',
      'achievements.edit',
      'achievements.hide',
      'achievements.delete',
      'faqs.view',
      'faqs.create',
      'faqs.edit',
      'faqs.hide',
      'faqs.delete',
      'testimonials.view',
      'testimonials.create',
      'testimonials.edit',
      'testimonials.hide',
      'testimonials.delete',
      'sponsors.view',
      'sponsors.create',
      'sponsors.edit',
      'sponsors.hide',
      'sponsors.delete',
    ],
  },
  {
    id: 'dojos-people',
    label: 'Dojos & People',
    keywords: 'dojos branches enquiries members committee coaches',
    codes: [
      'dojos.view',
      'dojos.create',
      'dojos.edit',
      'dojos.hide',
      'dojos.delete',
      'members.view',
      'members.create',
      'members.edit',
      'members.hide',
      'members.delete',
    ],
  },
  {
    id: 'gallery-media',
    label: 'Gallery & Media',
    keywords: 'gallery albums photos videos media cloudinary youtube',
    codes: [
      'gallery.view',
      'gallery.create',
      'gallery.edit',
      'gallery.hide',
      'gallery.delete',
      'photos.view',
      'photos.create',
      'photos.edit',
      'photos.hide',
      'photos.delete',
      'videos.view',
      'videos.create',
      'videos.edit',
      'videos.hide',
      'videos.delete',
    ],
  },
  {
    id: 'website-settings',
    label: 'Website Settings',
    keywords: 'branding navbar athletes contact footer messages enquiries inbox',
    codes: [
      'branding.view',
      'branding.edit',
      'navbar.view',
      'navbar.edit',
      'athletes.view',
      'athletes.edit',
      'contact.view',
      'contact.edit',
      'footer.view',
      'footer.edit',
      'messages.view',
      'messages.delete',
    ],
  },
  {
    id: 'audit-log',
    label: 'Audit Log',
    keywords: 'audit logs security immutable history filter',
    codes: ['audit.view'],
  },
];

export const PERMISSION_CATEGORIES = RAW_CATEGORIES.map((cat) => ({
  id: cat.id,
  label: cat.label,
  keywords: `${cat.label} ${cat.keywords}`.toLowerCase(),
  items: makePermissionItems(cat.codes, cat.label),
}));

export function filterPermissionCategories(grantablePermissions = ALL_ASSIGNABLE_PERMISSIONS, searchQuery = '') {
  const allowedSet = new Set(grantablePermissions);
  const tokens = String(searchQuery || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  return PERMISSION_CATEGORIES.map((cat) => {
    const allowedItems = cat.items.filter((item) => allowedSet.has(item.code));
    if (allowedItems.length === 0) return null;
    const visibleItems =
      tokens.length === 0
        ? allowedItems
        : allowedItems.filter((item) => tokens.every((tok) => item.searchText.includes(tok)));
    if (visibleItems.length === 0) return null;
    return { ...cat, allowedItems, visibleItems };
  }).filter(Boolean);
}

export function computePermissionCounts(selectedPermissions = [], grantablePermissions = ALL_ASSIGNABLE_PERMISSIONS) {
  const allowedSet = new Set(grantablePermissions);
  const selectedSet = new Set(selectedPermissions.filter((p) => allowedSet.has(p)));
  const byCategory = {};
  for (const cat of PERMISSION_CATEGORIES) {
    const allowedCodes = cat.items.map((item) => item.code).filter((c) => allowedSet.has(c));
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

export function canDelegatePermission(caller, permissionCode) {
  if (!caller || !permissionCode) return false;
  if (caller.role === 'platform_admin') return true;
  if (
    permissionCode.startsWith('users.') ||
    permissionCode.startsWith('roles.') ||
    permissionCode.startsWith('audit.')
  ) {
    return false;
  }
  return hasPermission(caller, permissionCode);
}

export function canAssignRoleOption(caller, role) {
  if (!caller || !role) return false;
  if (caller.role === 'platform_admin') return true;
  if (role.id === ASSOCIATION_ADMIN_ROLE_ID || role.hierarchyLevel === 'association_admin') return false;
  if ((role.isSystem || role.roleType === 'system') && role.hierarchyLevel !== 'lower_admin') return false;
  return (role.permissions || []).every((perm) => canDelegatePermission(caller, perm));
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
