import { ADMIN_COLLECTIONS } from './adminCollectionSchemas';
import {
  ALL_ASSIGNABLE_PERMISSIONS,
  canAccessSiteConfigSection,
  canManageTargetAccount,
  hasPermission,
} from './adminPermissions';
import { SITE_CONFIG_SECTIONS } from './siteConfigSchemas';

export {
  ADMIN_COLLECTIONS,
  ALL_ASSIGNABLE_PERMISSIONS,
  SITE_CONFIG_SECTIONS,
  canAccessSiteConfigSection,
  canManageTargetAccount,
  hasPermission,
};

function readNestedValue(obj, path) {
  if (!obj || typeof obj !== 'object') return undefined;
  if (!path.includes('.')) return obj[path];
  return path.split('.').reduce((acc, part) => (acc && typeof acc === 'object' ? acc[part] : undefined), obj);
}

function writeNestedValue(target, path, value) {
  if (!path.includes('.')) {
    target[path] = value;
    return;
  }
  const [parent, child] = path.split('.');
  if (!target[parent] || typeof target[parent] !== 'object') {
    target[parent] = {};
  }
  target[parent][child] = value;
}

export function buildInitialFormState(fields) {
  const initial = {};
  for (const field of fields) {
    if (field.type === 'checkbox') {
      initial[field.name] = Boolean(field.defaultValue);
    } else if (field.type === 'checkboxGroup') {
      initial[field.name] = Array.isArray(field.defaultValue) ? [...field.defaultValue] : [];
    } else if (field.type === 'lines') {
      initial[field.name] = Array.isArray(field.defaultValue) ? [...field.defaultValue] : [];
    } else if (field.type === 'number') {
      initial[field.name] = field.defaultValue ?? '';
    } else if (field.defaultValue !== undefined) {
      initial[field.name] = field.defaultValue;
    } else {
      initial[field.name] = field.type === 'select' && field.options?.length ? field.options[0] : '';
    }
  }
  return initial;
}

export function readCollectionFormValues(fields, item) {
  const populated = buildInitialFormState(fields);
  for (const field of fields) {
    const val = readNestedValue(item, field.name);
    if (val !== undefined && val !== null) {
      populated[field.name] = val;
    }
  }
  return populated;
}

export function buildCollectionPayload(fields, formData) {
  const payload = {};
  for (const field of fields) {
    const raw = formData[field.name];
    if (field.type === 'number') {
      if (raw === '' || raw === null || raw === undefined) {
        if (field.nullableNumber) {
          writeNestedValue(payload, field.name, null);
        } else if (!field.omitEmptyNumber) {
          writeNestedValue(payload, field.name, 0);
        }
      } else {
        writeNestedValue(payload, field.name, Number(raw));
      }
    } else {
      writeNestedValue(payload, field.name, raw);
    }
  }
  return payload;
}

export const ADMIN_TAB_GROUPS = [
  { key: 'content', label: 'Website Content' },
  { key: 'directory', label: 'Dojos & People' },
  { key: 'gallery', label: 'Gallery' },
  { key: 'admin', label: 'Settings & Access' },
];

const COLLECTION_GROUP_MAP = {
  news: 'content',
  events: 'content',
  achievements: 'content',
  testimonials: 'content',
  faqs: 'content',
  dojos: 'directory',
  members: 'directory',
  sponsors: 'directory',
  'gallery-albums': 'gallery',
  'gallery-media': 'gallery',
};

export function getVisibleAdminTabs(user) {
  const tabs = [];
  if (hasPermission(user, 'about.view')) {
    tabs.push({ id: 'about-page', label: 'About Page', icon: 'info', kind: 'about-page', group: 'content' });
  }
  const COLLECTION_ICONS = {
    news: 'newspaper',
    events: 'event',
    achievements: 'emoji_events',
    testimonials: 'format_quote',
    faqs: 'help',
    dojos: 'location_on',
    members: 'groups',
    sponsors: 'handshake',
    'gallery-albums': 'photo_library',
    'gallery-media': 'perm_media',
  };
  for (const col of ADMIN_COLLECTIONS) {
    const canView =
      col.key === 'gallery-media'
        ? hasPermission(user, 'photos.view') || hasPermission(user, 'videos.view')
        : hasPermission(user, `${col.permPrefix}.view`);
    if (canView) {
      tabs.push({
        id: col.key,
        label: col.label,
        icon: COLLECTION_ICONS[col.key] || 'article',
        kind: 'collection',
        group: COLLECTION_GROUP_MAP[col.key] || 'content',
        collection: col,
      });
    }
  }
  if (hasPermission(user, 'dojos.view')) {
    tabs.push({
      id: 'dojo-requests',
      label: 'Dojo Enquiries',
      icon: 'storefront',
      kind: 'dojo-requests',
      group: 'directory',
    });
  }
  if (user?.role === 'platform_admin' || SITE_CONFIG_SECTIONS.some((sec) => hasPermission(user, sec.viewPerm))) {
    tabs.push({
      id: 'site-config',
      label: 'Website Settings',
      icon: 'tune',
      kind: 'site-config',
      group: 'admin',
    });
  }
  if (hasPermission(user, 'messages.view')) {
    tabs.push({
      id: 'messages',
      label: 'Contact Messages',
      icon: 'mail',
      kind: 'messages',
      group: 'admin',
    });
  }
  if (hasPermission(user, 'users.view')) {
    tabs.push({
      id: 'users',
      label: 'Users',
      icon: 'manage_accounts',
      kind: 'users',
      group: 'admin',
    });
  }
  if (hasPermission(user, 'roles.view')) {
    tabs.push({
      id: 'roles',
      label: 'Roles',
      icon: 'admin_panel_settings',
      kind: 'roles',
      group: 'admin',
    });
  }
  if (hasPermission(user, 'audit.view')) {
    tabs.push({
      id: 'audit-log',
      label: 'Audit Log',
      icon: 'history',
      kind: 'audit-log',
      group: 'admin',
    });
  }
  return tabs;
}

export function isDojoCompleteForDisplay(dojo) {
  const hasCoach = Boolean(String(dojo?.headCoachId || '').trim());
  const hasPhoto = Boolean(String(dojo?.dojoPhoto || '').trim());
  const hasMapPin = Boolean(String(dojo?.shortMapLabel || '').trim());
  const hasStyles = Array.isArray(dojo?.trainingStyles) && dojo.trainingStyles.length > 0;
  return hasCoach && hasPhoto && hasMapPin && hasStyles;
}

export function getCollectionItemStatusLabel(collectionKey, item) {
  if (item?.isVisible === false) {
    if (collectionKey === 'dojos' && !isDojoCompleteForDisplay(item)) {
      return 'Hidden, needs details';
    }
    return 'Hidden';
  }
  return 'Visible';
}
