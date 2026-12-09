export function buildHref(basePath, { level, origin, page } = {}) {
  const params = new URLSearchParams();
  if (level) params.set('level', level);
  if (origin) params.set('origin', origin);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}