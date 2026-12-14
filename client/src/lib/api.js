const DEFAULT_TIMEOUT_MS = 8000;

export function getApiBaseUrl(overrideUrl) {
  const raw = overrideUrl !== undefined ? overrideUrl : import.meta.env?.VITE_API_URL || '';
  return String(raw).trim().replace(/\/+$/, '');
}

export function isApiConfigured(overrideUrl) {
  return Boolean(getApiBaseUrl(overrideUrl));
}

export async function apiRequest(
  path,
  { method = 'GET', body, token, headers = {}, fetchImpl = globalThis.fetch, baseUrl, signal } = {},
) {
  const apiBase = getApiBaseUrl(baseUrl);
  if (!apiBase) {
    throw new Error('VITE_API_URL is not configured.');
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('Fetch API is unavailable.');
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const requestHeaders = { ...headers };
  if (body !== undefined && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }
  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const controller = !signal && typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS) : null;

  try {
    const response = await fetchImpl(`${apiBase}${normalizedPath}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: signal || controller?.signal,
    });

    const contentType = response.headers?.get?.('content-type') || '';
    const payload = contentType.includes('application/json') ? await response.json() : await response.text();

    if (!response.ok) {
      const errorMessage =
        (typeof payload === 'object' && payload !== null && (payload.error || payload.message)) ||
        `Request failed with status ${response.status}`;
      const error = new Error(errorMessage);
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}

export async function fetchWithFallback(path, fallbackLoader, options = {}) {
  if (!isApiConfigured(options.baseUrl)) {
    return fallbackLoader();
  }

  try {
    return await apiRequest(path, options);
  } catch (err) {
    if (options.onFallback) {
      options.onFallback(err);
    }
    return fallbackLoader();
  }
}
