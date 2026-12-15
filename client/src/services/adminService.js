import { apiRequest } from '../lib/api';

const TOKEN_STORAGE_KEY = 'kdwa-admin-token';

export function getStoredAdminToken() {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage?.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredAdminToken(token) {
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      window.localStorage?.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage?.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage restrictions
  }
}

export function logoutAdmin() {
  setStoredAdminToken('');
}

function authOptions(options = {}) {
  return {
    token: options.token ?? getStoredAdminToken(),
    ...options,
  };
}

export async function loginAdmin({ email, password }, options = {}) {
  const payload = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
    ...options,
  });
  if (payload?.token) {
    setStoredAdminToken(payload.token);
  }
  return payload;
}

export async function getCurrentAdmin(options = {}) {
  return apiRequest('/auth/me', authOptions(options));
}

export async function changeAdminPassword({ currentPassword, newPassword }, options = {}) {
  return apiRequest('/auth/change-password', {
    method: 'POST',
    body: { currentPassword, newPassword },
    ...authOptions(options),
  });
}

export async function getAdminSiteConfig(options = {}) {
  return apiRequest('/admin/site-config', authOptions(options));
}

export async function updateAdminSiteConfigSection(section, payload, options = {}) {
  return apiRequest(`/admin/site-config/${section}`, {
    method: 'PUT',
    body: payload,
    ...authOptions(options),
  });
}

export async function listAdminCollection(collection, options = {}) {
  return apiRequest(`/admin/${collection}`, authOptions(options));
}

export async function createAdminItem(collection, payload, options = {}) {
  return apiRequest(`/admin/${collection}`, {
    method: 'POST',
    body: payload,
    ...authOptions(options),
  });
}

export async function updateAdminItem(collection, id, payload, options = {}) {
  return apiRequest(`/admin/${collection}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
    ...authOptions(options),
  });
}

export async function toggleAdminItemVisibility(collection, id, isVisible, options = {}) {
  return apiRequest(`/admin/${collection}/${encodeURIComponent(id)}/visibility`, {
    method: 'PATCH',
    body: { isVisible },
    ...authOptions(options),
  });
}

export async function deleteAdminItem(collection, id, options = {}) {
  return apiRequest(`/admin/${collection}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    ...authOptions(options),
  });
}

export async function listAdminMessages(options = {}) {
  return apiRequest('/admin/messages', authOptions(options));
}

export async function deleteAdminMessage(id, options = {}) {
  return apiRequest(`/admin/messages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    ...authOptions(options),
  });
}

export async function listAdminDojoRequests(options = {}) {
  return apiRequest('/admin/dojo-requests', authOptions(options));
}

export async function updateAdminDojoRequest(id, payload, options = {}) {
  return apiRequest(`/admin/dojo-requests/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
    ...authOptions(options),
  });
}

export async function reviewAdminDojoRequest(id, { status, adminNotes = '' }, options = {}) {
  return apiRequest(`/admin/dojo-requests/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { status, adminNotes },
    ...authOptions(options),
  });
}

export async function publishAdminDojoRequest(id, options = {}) {
  return apiRequest(`/admin/dojo-requests/${encodeURIComponent(id)}/publish`, {
    method: 'POST',
    ...authOptions(options),
  });
}

export async function deleteAdminDojoRequest(id, options = {}) {
  return apiRequest(`/admin/dojo-requests/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    ...authOptions(options),
  });
}

export async function recoverPlatformAdminPassword({ email, recoveryKey, newPassword }, options = {}) {
  return apiRequest('/auth/platform-recovery', {
    method: 'POST',
    body: { email, recoveryKey, newPassword },
    ...options,
  });
}

export async function listAdminUsers(options = {}) {
  return apiRequest('/admin/users', authOptions(options));
}

export async function createAdminUser(payload, options = {}) {
  return apiRequest('/admin/users', { method: 'POST', body: payload, ...authOptions(options) });
}

export async function updateAdminUser(id, payload, options = {}) {
  return apiRequest(`/admin/users/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
    ...authOptions(options),
  });
}

export async function toggleAdminUserActive(id, isActive, options = {}) {
  return apiRequest(`/admin/users/${encodeURIComponent(id)}/visibility`, {
    method: 'PATCH',
    body: { isActive },
    ...authOptions(options),
  });
}

export async function adminResetUserPassword(id, newPassword, options = {}) {
  return apiRequest(`/admin/users/${encodeURIComponent(id)}/reset-password`, {
    method: 'POST',
    body: { newPassword },
    ...authOptions(options),
  });
}

export async function deleteAdminUser(id, options = {}) {
  return apiRequest(`/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE', ...authOptions(options) });
}

export async function listAdminRoles(options = {}) {
  return apiRequest('/admin/roles', authOptions(options));
}

export async function createAdminRole(payload, options = {}) {
  return apiRequest('/admin/roles', { method: 'POST', body: payload, ...authOptions(options) });
}

export async function updateAdminRole(id, payload, options = {}) {
  return apiRequest(`/admin/roles/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
    ...authOptions(options),
  });
}

export async function deleteAdminRole(id, options = {}) {
  return apiRequest(`/admin/roles/${encodeURIComponent(id)}`, { method: 'DELETE', ...authOptions(options) });
}

export async function getCloudinaryStatus(options = {}) {
  return apiRequest('/admin/media/cloudinary-status', authOptions(options));
}

export async function uploadAdminPhoto({ dataUrl, fileName, purpose = 'gallery', folder = '' }, options = {}) {
  return apiRequest('/admin/media/upload-photo', {
    method: 'POST',
    body: { dataUrl, fileName, purpose, folder },
    ...authOptions(options),
  });
}
