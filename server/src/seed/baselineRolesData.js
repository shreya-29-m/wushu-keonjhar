import { ASSIGNABLE_PERMISSION_CODES } from '../middleware/auth.js';

export const ASSOCIATION_ADMIN_ROLE_ID = 'role-association-admin';
export const CONTENT_EDITOR_ROLE_ID = 'role-content-editor';
export const GALLERY_MANAGER_ROLE_ID = 'role-gallery-manager';

export const RESERVED_ROLE_NAMES = new Set([
  'platform_admin',
  'platform admin',
  'association_admin',
  'association admin',
]);

// Association Admin defaults to scoped website content, gallery, directory, visitor-message,
// and bounded team/role management permissions. Server hierarchy rules still block delegating
// users.*/roles.* permissions, assigning Association Admin, or touching Platform Admin controls.
export const ASSOCIATION_ADMIN_DEFAULT_PERMISSIONS = Array.from(ASSIGNABLE_PERMISSION_CODES);

export const PREDEFINED_SYSTEM_ROLES = [
  {
    id: ASSOCIATION_ADMIN_ROLE_ID,
    name: 'Association Admin',
    description:
      'Manages website content, dojos, events, gallery, achievements, members, visitor messages, and lower-level team roles/users within hierarchy limits.',
    isSystem: true,
    roleType: 'system',
    hierarchyLevel: 'association_admin',
    permissions: ASSOCIATION_ADMIN_DEFAULT_PERMISSIONS,
  },
  {
    id: CONTENT_EDITOR_ROLE_ID,
    name: 'Content Editor',
    description:
      'Predefined lower-level role for managing Hero, About, News, Events, Achievements, FAQs, and Testimonials.',
    isSystem: true,
    roleType: 'system',
    hierarchyLevel: 'lower_admin',
    permissions: [
      'hero.view',
      'hero.edit',
      'about.view',
      'about.edit',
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
    ],
  },
  {
    id: GALLERY_MANAGER_ROLE_ID,
    name: 'Gallery Manager',
    description: 'Predefined lower-level role for managing gallery albums, photo uploads, and video highlights.',
    isSystem: true,
    roleType: 'system',
    hierarchyLevel: 'lower_admin',
    permissions: [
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
];
