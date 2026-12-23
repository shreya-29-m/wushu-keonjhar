const SENSITIVE_FIELD_RE = /(password|recoverykey|token|verificationcode|^code$)/i;
const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;

export function sanitizeDraftData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
  const clean = {};
  for (const [key, val] of Object.entries(data)) {
    if (SENSITIVE_FIELD_RE.test(key)) continue;
    clean[key] = val;
  }
  return clean;
}

export function buildDraftStorageKey(userId, scopeKey) {
  return `kdwa-draft:${userId || 'anon'}:${scopeKey}`;
}

export function readFormDraft({ userId, scopeKey, versionKey = '', ttlMs = DEFAULT_TTL_MS, now = Date.now() }) {
  if (typeof window === 'undefined' || !scopeKey) return null;
  try {
    const raw = window.localStorage?.getItem(buildDraftStorageKey(userId, scopeKey));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.updatedAt && now - parsed.updatedAt > ttlMs) {
      window.localStorage?.removeItem(buildDraftStorageKey(userId, scopeKey));
      return null;
    }
    if (versionKey && parsed.versionKey && parsed.versionKey !== versionKey) {
      window.localStorage?.removeItem(buildDraftStorageKey(userId, scopeKey));
      return null;
    }
    return parsed.data || null;
  } catch {
    return null;
  }
}

export function writeFormDraft({ userId, scopeKey, data, versionKey = '', now = Date.now() }) {
  if (typeof window === 'undefined' || !scopeKey) return false;
  try {
    const sanitized = sanitizeDraftData(data);
    window.localStorage?.setItem(
      buildDraftStorageKey(userId, scopeKey),
      JSON.stringify({ data: sanitized, versionKey, updatedAt: now }),
    );
    return true;
  } catch {
    return false;
  }
}

export function clearFormDraft({ userId, scopeKey }) {
  if (typeof window === 'undefined' || !scopeKey) return;
  try {
    window.localStorage?.removeItem(buildDraftStorageKey(userId, scopeKey));
  } catch {
    // Ignore storage restrictions
  }
}
