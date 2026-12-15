export function collectOrderedUnique(items, extractor, preferredOrder = []) {
  const seen = new Set();
  for (const item of Array.isArray(items) ? items : []) {
    const val = String(extractor(item) || '').trim();
    if (val) seen.add(val);
  }
  const ordered = [];
  for (const preferred of preferredOrder) {
    if (seen.has(preferred)) {
      ordered.push(preferred);
      seen.delete(preferred);
    }
  }
  for (const remaining of Array.from(seen).sort((a, b) => a.localeCompare(b))) {
    ordered.push(remaining);
  }
  return ordered;
}
