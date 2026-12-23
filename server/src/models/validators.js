export const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_24H_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const ALLOWED_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

export function isValidOptionalIsoDate(value) {
  return !value || ISO_DATE_RE.test(value);
}

export function isValidOptionalTime(value) {
  return !value || TIME_24H_RE.test(value);
}

export function isValidHttpUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const ALLOWED_INTERNAL_ACTION_PATHS = new Set([
  '/',
  '/about',
  '/news',
  '/events',
  '/dojos',
  '/gallery',
  '/achievements',
  '/members',
  '/faqs',
  '/contact',
]);

export function isValidActionDestination(value) {
  if (value === undefined || value === null) return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (/[\s\\]/.test(trimmed) || trimmed.startsWith('//')) {
    return false;
  }
  if (trimmed.startsWith('/')) {
    const basePath = trimmed.split(/[?#]/)[0] || '/';
    return ALLOWED_INTERNAL_ACTION_PATHS.has(basePath);
  }
  return isValidHttpUrl(trimmed);
}

export function extractYouTubeVideoId(value) {
  if (!value || typeof value !== 'string') return null;

  let parsed;
  try {
    parsed = new URL(value.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') return null;
  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(host)) return null;

  let videoId = null;
  if (host === 'youtu.be') {
    videoId = parsed.pathname.slice(1).split('/')[0];
  } else if (parsed.pathname === '/watch') {
    videoId = parsed.searchParams.get('v');
  } else if (parsed.pathname.startsWith('/embed/') || parsed.pathname.startsWith('/shorts/')) {
    videoId = parsed.pathname.split('/')[2];
  }
  return videoId && YOUTUBE_ID_RE.test(videoId) ? videoId : null;
}

export function isValidOptionalYouTubeUrl(value) {
  if (!value) return true;
  return Boolean(extractYouTubeVideoId(value));
}
