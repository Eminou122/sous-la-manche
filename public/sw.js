/* Sous la Manche service worker.
 * This file is a template: `npm run build` (scripts/generate-precache-manifest.ts) writes dist/sw.js with
 * VERSION and PRECACHE filled in, so every change to the built resources changes these bytes and the
 * browser detects the new version. Served from public/ unprocessed, it precaches nothing.
 */
const VERSION = 'dev' /* __SLM_VERSION__ */
const PRECACHE = [] /* __SLM_PRECACHE__ */

const CACHE_PREFIX = 'slm-precache-'
const CACHE_NAME = CACHE_PREFIX + VERSION
const SHELL = '/index.html'
// Network-only: never answered from a cache.
const NETWORK_ONLY = ['/probe.txt', '/sw.js']

// Expected Content-Type fragment per extension. A precached file whose type does not match
// (typically an HTML fallback served for a missing asset) is rejected instead of cached.
const EXPECTED_TYPES = {
  '.html': 'text/html',
  '.js': 'javascript',
  '.mjs': 'javascript',
  '.css': 'text/css',
  '.json': 'json',
  '.webmanifest': 'manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain',
}

function expectedType(pathname) {
  const match = /\.[a-z0-9]+$/i.exec(pathname)
  return match ? EXPECTED_TYPES[match[0].toLowerCase()] : undefined
}

function isValidPrecacheResponse(url, response) {
  if (!response || response.status !== 200 || response.type === 'opaque' || response.redirected) return false
  const expected = expectedType(new URL(url, 'https://local.invalid').pathname)
  if (!expected) return false // unknown extension: refuse rather than guess
  const contentType = (response.headers.get('content-type') || '').toLowerCase()
  return contentType.includes(expected)
}

// Must match the SPA rewrite in vercel.json (checked by tests/unit/routing.test.ts).
function isAppRoute(pathname) {
  return !/^\/(assets|images|icons)\//.test(pathname) && !pathname.includes('.')
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME)
      try {
        await Promise.all(
          PRECACHE.map(async (url) => {
            const response = await fetch(url, { cache: 'reload' })
            if (!isValidPrecacheResponse(url, response)) {
              throw new Error(`Precache refused ${url}: ${response.status} ${response.headers.get('content-type')}`)
            }
            await cache.put(url, response)
          }),
        )
      } catch (error) {
        // An incomplete cache must never look ready: drop it and fail the install.
        await caches.delete(CACHE_NAME)
        throw error
      }
    })(),
  )
  // No skipWaiting() here: an update waits until the page asks for it (never during a crossing).
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key)))
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('message', (event) => {
  const type = event.data && event.data.type
  if (type === 'GET_PRECACHE_INFO' && event.ports[0]) {
    event.ports[0].postMessage({ version: VERSION, cacheName: CACHE_NAME, urls: PRECACHE })
  } else if (type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || NETWORK_ONLY.includes(url.pathname)) return

  if (request.mode === 'navigate' && isAppRoute(url.pathname)) {
    // App shell: every client route is the same index.html, served from the precache.
    event.respondWith(caches.match(SHELL, { cacheName: CACHE_NAME }).then((cached) => cached || fetch(request)))
    return
  }
  event.respondWith(caches.match(url.pathname, { cacheName: CACHE_NAME }).then((cached) => cached || fetch(request)))
})
