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
  {
    method = 'GET',
    body,
    token,
    headers = {},
    fetchImpl = globalThis.fetch,
    baseUrl,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  } = {},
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

  const needsController = typeof AbortController !== 'undefined' && (Boolean(signal) || timeoutMs > 0);
  const controller = needsController ? new AbortController() : null;
  let onExternalAbort = null;
  let timeoutId = null;

  if (controller && signal) {
    if (signal.aborted) {
      controller.abort(signal.reason);
    } else {
      onExternalAbort = () => controller.abort(signal.reason);
      signal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }
  if (controller && timeoutMs > 0 && !controller.signal.aborted) {
    timeoutId = setTimeout(() => {
      controller.abort(new DOMException('Request timed out.', 'AbortError'));
    }, timeoutMs);
  }

  try {
    const response = await fetchImpl(`${apiBase}${normalizedPath}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller ? controller.signal : signal,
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
    if (signal && onExternalAbort) {
      signal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function fetchWithFallback(path, fallbackLoader, options = {}) {
  if (!isApiConfigured(options.baseUrl)) {
    return fallbackLoader();
  }

  return apiRequest(path, options);
}
