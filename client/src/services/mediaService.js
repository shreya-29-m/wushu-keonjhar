const IMAGE_BASE_URL = (import.meta.env.VITE_IMAGE_BASE_URL || '/images').replace(/\/+$/, '');

/**
 * Resolves a relative image path (e.g. 'home/hero-taolu-group.webp')
 * against VITE_IMAGE_BASE_URL (defaulting to '/images').
 */
export function getImageUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const normalized = path.replace(/^\/+/, '');
  if (normalized.startsWith('images/')) {
    return `${IMAGE_BASE_URL}/${normalized.slice('images/'.length)}`;
  }
  return `${IMAGE_BASE_URL}/${normalized}`;
}
