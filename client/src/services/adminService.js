import { apiRequest, getApiBaseUrl } from '../lib/api';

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

export async function logoutAdminSession(options = {}) {
  try {
    const token = options.token ?? getStoredAdminToken();
    if (token) {
      await apiRequest('/auth/logout', { method: 'POST', ...authOptions(options) });
    }
  } catch {
    // Always clear client session token even if network fails
  } finally {
    logoutAdmin();
  }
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
  const payload = await apiRequest('/auth/change-password', {
    method: 'POST',
    body: { currentPassword, newPassword },
    ...authOptions(options),
  });
  if (payload?.token) {
    setStoredAdminToken(payload.token);
  }
  return payload;
}

export async function requestEmailChange({ currentPassword, newEmail }, options = {}) {
  return apiRequest('/auth/request-email-change', {
    method: 'POST',
    body: { currentPassword, newEmail },
    ...authOptions(options),
  });
}

export async function confirmEmailChange({ code }, options = {}) {
  return apiRequest('/auth/confirm-email-change', {
    method: 'POST',
    body: { code },
    ...authOptions(options),
  });
}

export async function listAuditLogs(params = {}, options = {}) {
  const qs = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      qs.set(key, String(val).trim());
    }
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return apiRequest(`/admin/audit-logs${suffix}`, authOptions(options));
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

export async function requestPasswordReset({ email }, options = {}) {
  return apiRequest('/auth/forgot-password/request', {
    method: 'POST',
    body: { email },
    ...options,
  });
}

export async function verifyPasswordResetCode({ email, code }, options = {}) {
  return apiRequest('/auth/forgot-password/verify', {
    method: 'POST',
    body: { email, code },
    ...options,
  });
}

export async function confirmPasswordReset({ email, code, newPassword }, options = {}) {
  return apiRequest('/auth/forgot-password/reset', {
    method: 'POST',
    body: { email, code, newPassword },
    ...options,
  });
}

export async function listAdminUsers(options = {}) {
  return apiRequest('/admin/users', authOptions(options));
}

export async function listAssignableRoles(options = {}) {
  return apiRequest('/admin/users/role-options', authOptions(options));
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

export async function getAdminPermissions(options = {}) {
  return apiRequest('/admin/permissions', authOptions(options));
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
  const { reassignToRoleId, ...rest } = options;
  const query = reassignToRoleId ? `?reassignToRoleId=${encodeURIComponent(reassignToRoleId)}` : '';
  return apiRequest(`/admin/roles/${encodeURIComponent(id)}${query}`, {
    method: 'DELETE',
    ...authOptions(rest),
  });
}

export async function getCloudinaryStatus(options = {}) {
  return apiRequest('/admin/media/cloudinary-status', authOptions(options));
}

export async function getAdminMediaLibrary(options = {}) {
  return apiRequest('/admin/media/library', authOptions(options));
}

export async function uploadAdminPhoto({ dataUrl, fileName, purpose = 'gallery', folder = '' }, options = {}) {
  try {
    return await apiRequest('/admin/media/upload-photo', {
      method: 'POST',
      body: { dataUrl, fileName, purpose, folder },
      timeoutMs: 120000,
      ...authOptions(options),
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error('Photo upload timed out. Please try again with a smaller image or stable connection.');
    }
    throw err;
  }
}

export async function uploadAdminVideo({ file, folder = '' }, options = {}) {
  const apiBase = getApiBaseUrl(options.baseUrl);
  if (!apiBase) {
    throw new Error('VITE_API_URL is not configured.');
  }
  const token = options.token ?? getStoredAdminToken();
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? 120000;
  const controller = typeof AbortController !== 'undefined' && timeoutMs > 0 ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  let response;
  try {
    response = await fetchImpl(`${apiBase}/admin/media/upload-video`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        'Content-Type': file?.type || 'application/octet-stream',
        'X-Mime-Type': file?.type || '',
        'X-File-Name': encodeURIComponent(file?.name || 'kdwa-video.mp4'),
        ...(folder ? { 'X-Folder': folder } : {}),
      },
      body: file,
      ...(controller ? { signal: controller.signal } : {}),
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error('Video upload timed out. Please try again with a smaller file or stable connection.');
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload?.error || `Video upload failed (${response.status})`);
  }
  return payload;
}
