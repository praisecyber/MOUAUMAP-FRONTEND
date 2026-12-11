/* MOUAU Campus Map — offline service worker */
const VERSION = 'mouau-app-25';
const CACHE_NAME = 'mouau-campus-map-' + VERSION;

const CORE_ASSETS = [
  './',
  './index.html',
  './app.css?v=' + VERSION,
  './app.js?v=' + VERSION,
  './firebase-messaging-worker.js',
  './walk.css?v=' + VERSION,
  './walk.js?v=' + VERSION,
  './directory.js',
  './manifest.webmanifest',
  './logos/crest.png',
  './logos/crest-192.png',
  './logos/crest-512.png',
  // Cross-origin libraries needed so the map can boot while offline.
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];

const encodedFirebaseConfig = new URL(self.location.href).searchParams.get('firebaseConfig');
if (encodedFirebaseConfig) {
  try {
    importScripts('./firebase-messaging-worker.js');
  } catch (error) {
    console.error('Could not load Firebase Messaging support in the app service worker.', error);
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Cache each asset independently so one failure cannot abort the install.
    await Promise.all(CORE_ASSETS.map(async url => {
      try { await cache.add(url); } catch (error) { /* ignore individual failures */ }
    }));
  })());
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  // App navigations: network first, fall back to the cached shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('./index.html').then(r => r || caches.match('./')))
    );
    return;
  }

  // Same-origin assets: cache first, refresh from network in the background.
  if (sameOrigin) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      } catch (error) {
        return cached || Response.error();
      }
    })());
    return;
  }

  // Cross-origin (map tiles, fonts, CDN): serve from cache if present, else network.
  event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
});
