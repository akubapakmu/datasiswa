/* MuriaEdu Progressive Web App Service Worker */
const CACHE_VERSION = 'muriaedu-pwa-v1.0.0'
const DATA_CACHE = 'muriaedu-data-v1.0.0'

const STATIC_DATA_URLS = [
  '/data_kurikulum_dengan_cp.json',
  '/struktur_alokasi_sd.json',
  '/data_kudus_wilayah.json',
  '/data_npsn_kudus.json',
  '/data_kalender_pendidikan.json',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/manifest.json',
]

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    caches.open(DATA_CACHE).then((cache) =>
      Promise.allSettled(STATIC_DATA_URLS.map((url) => cache.add(url))),
    ),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION && key !== DATA_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Cache-first with background refresh for large reference JSON datasets & icons
  const isReferenceAsset =
    url.pathname.endsWith('.json') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/favicon.svg'

  if (isReferenceAsset) {
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        const cached = await cache.match(request)
        const networkPromise = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              cache.put(request, response.clone())
            }
            return response
          })
          .catch(() => cached)
        return cached || networkPromise
      }),
    )
    return
  }

  // Network-first for HTML/JS/CSS so Cloudflare Pages deployments reflect immediately
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok && response.type === 'basic') {
          const clone = response.clone()
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone))
        }
        return response
      })
      .catch(async () => {
        const cached = await caches.match(request)
        if (cached) return cached
        if (request.mode === 'navigate') {
          return caches.match('/index.html')
        }
        return new Response('Offline', { status: 503 })
      }),
  )
})
