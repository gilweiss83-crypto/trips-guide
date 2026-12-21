/* Kraków trip journal — service worker.
   Offline-first app shell so the itinerary, bookings and recommendations
   work on the plane and around Kraków without a connection.
   Map tiles are runtime-cached with a cap; they still need a connection
   the first time an area is viewed. */

const VERSION = '20261221b';
const SHELL_CACHE = 'krakow-shell-' + VERSION;
const RUNTIME_CACHE = 'krakow-runtime-' + VERSION;
const TILE_CACHE = 'krakow-tiles';
const TILE_LIMIT = 160;

/* Keep the ?v= queries in sync with index.html cache-busting. */
const APP_SHELL = [
  './',
  './index.html',
  './style.css?v=' + VERSION,
  './app.js?v=' + VERSION,
  './itinerary.js?v=' + VERSION,
  './trip.js?v=' + VERSION,
  './assets/leaflet.css',
  './assets/leaflet.js',
  './instagram.json',
  './manifest.webmanifest',
  './icon.svg',
  './credits.html'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      /* Cache each file on its own so one failure cannot block install. */
      .then(cache => Promise.allSettled(APP_SHELL.map(url => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key !== SHELL_CACHE && key !== RUNTIME_CACHE && key !== TILE_CACHE)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function trimCache(cacheName, limit) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= limit) return;
  /* Oldest first: Cache Storage keeps insertion order. */
  await Promise.all(keys.slice(0, keys.length - limit).map(key => cache.delete(key)));
}

async function networkFirst(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put('./index.html', response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match('./index.html', { ignoreSearch: true }) ||
      await cache.match('./', { ignoreSearch: true });
    if (cached) return cached;
    throw error;
  }
}

async function staleWhileRevalidate(request) {
  const runtime = await caches.open(RUNTIME_CACHE);
  const shell = await caches.open(SHELL_CACHE);
  /* Runtime first: it holds revalidated copies; shell is the precache. */
  const cached = await runtime.match(request) || await shell.match(request);
  const network = fetch(request)
    .then(response => {
      if (response.ok || response.type === 'opaque') {
        runtime.put(request, response.clone());
      }
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

async function tileCacheFirst(request) {
  const cache = await caches.open(TILE_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok || response.type === 'opaque') {
    await cache.put(request, response.clone());
    trimCache(TILE_CACHE, TILE_LIMIT);
  }
  return response;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }

  if (url.hostname === 'tile.openstreetmap.org') {
    event.respondWith(tileCacheFirst(request));
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  /* Other cross-origin GETs (none expected): network, cache as fallback. */
  event.respondWith(
    fetch(request).catch(() => caches.match(request))
  );
});
