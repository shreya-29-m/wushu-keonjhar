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
