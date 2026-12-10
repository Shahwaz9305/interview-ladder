export function parseFilters(sp = {}) {
  return { level: sp.level || '', origin: sp.origin || '' }
}

export function filterItems(list, { level, origin }) {
  return list.filter(
    (x) =>
      (!level || x.level === level) &&
      (!origin || (x.origin || 'manual') === origin)
  )
}

export function byLevel(list, level) {
  return level ? list.filter((x) => x.level === level) : list
}

export function byOrigin(list, origin) {
  return origin ? list.filter((x) => (x.origin || 'manual') === origin) : list
}