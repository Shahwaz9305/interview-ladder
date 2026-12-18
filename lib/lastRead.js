const KEY = 'interview-ladder-last-read'
const EVENT = 'interview-ladder-last-read-change'

export function saveLastRead(entry) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entry))
    window.dispatchEvent(new Event(EVENT))
  } catch {
    /* storage blocked */
  }
}

export function clearLastRead() {
  try {
    localStorage.removeItem(KEY)
    window.dispatchEvent(new Event(EVENT))
  } catch {
    /* storage blocked */
  }
}

export function subscribeLastRead(cb) {
  window.addEventListener(EVENT, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener('storage', cb)
  }
}

// the snapshot is the raw string, so it is stable between renders
export function readLastRead() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

// only accept a same-site path, because the value comes from localStorage
export function parseLastRead(raw) {
  try {
    const o = JSON.parse(raw)
    if (o && typeof o.id === 'string' && typeof o.path === 'string' && /^\/(?!\/)/.test(o.path)) return o
  } catch {
    /* not valid */
  }
  return null
}