const VERSION = 'v1' // bump this whenever you change this file
const STATIC = `static-${VERSION}`
const PAGES = `pages-${VERSION}`
const OFFLINE = '/offline'

// Pages that show personal data, plus the API: never stored, always from the network.
const PRIVATE = [
  '/api', '/dashboard', '/projects', '/applications', '/saved',
  '/review', '/mock', '/stories', '/plan', '/weak', '/me','/coach',
]
const isPrivate = (path) => PRIVATE.some((p) => path === p || path.startsWith(p + '/'))

async function trim(cache, max) {
  const keys = await cache.keys()
  if (keys.length > max) {
    await cache.delete(keys[0])
    await trim(cache, max)
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PAGES).then((c) => c.add(OFFLINE)).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== STATIC && k !== PAGES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

// The page asks us to forget saved pages (e.g. on sign-out)
self.addEventListener('message', (event) => {
  if (event.data === 'clear-pages') {
    event.waitUntil(
      caches.delete(PAGES).then(() => caches.open(PAGES)).then((c) => c.add(OFFLINE)),
    )
  }
})

async function cacheFirst(req) {
  const cache = await caches.open(STATIC)
  const hit = await cache.match(req)
  if (hit) return hit
  const res = await fetch(req)
  if (res.ok) {
    cache.put(req, res.clone())
    trim(cache, 300)
  }
  return res
}

async function networkFirst(req) {
  const cache = await caches.open(PAGES)
  try {
    const res = await fetch(req)
    if (res.ok && !res.redirected) {
      cache.put(req, res.clone())
      trim(cache, 80)
    }
    return res
  } catch {
    return (await cache.match(req)) || (await cache.match(OFFLINE)) || Response.error()
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  if (isPrivate(url.pathname)) return // leave it to the browser

  // build output has hashed file names, so cache-first is safe
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(cacheFirst(req))
    return
  }
  // page loads: network first, then the last saved copy, then the offline page
  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req))
  }
})