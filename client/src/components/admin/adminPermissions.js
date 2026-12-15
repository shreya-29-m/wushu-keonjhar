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
];

export function canManageTargetAccount(caller, targetUser) {
  if (!caller || !targetUser) return false;
  if (targetUser.role === 'platform_admin') return false;
  if (caller.role === 'platform_admin') return true;
  if (caller.id === targetUser.id) return false;
  const held = new Set(Array.isArray(caller.permissions) ? caller.permissions : []);
  return (targetUser.permissions || []).every((perm) => held.has(perm));
}
