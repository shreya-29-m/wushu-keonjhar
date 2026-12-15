const ALLOWED_INTERNAL_PATHS = new Set([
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

export function classifyActionDestination(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || /[\s\\]/.test(trimmed) || trimmed.startsWith('//')) {
    return null;
  }

  if (trimmed.startsWith('/')) {
    const basePath = trimmed.split(/[?#]/)[0] || '/';
    return ALLOWED_INTERNAL_PATHS.has(basePath) ? { kind: 'internal', to: trimmed } : null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return { kind: 'external', href: trimmed };
    }
  } catch {
    return null;
  }
  return null;
}
