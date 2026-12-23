/* Lina Siete Stories v2 — Minimal Cache-First Offline Service Worker */
const CACHE_NAME = 'lina-siete-v2-cache-1';
const CORE_ASSETS = [
  'v2.html',
  'manifest.json',
  'v2/sprites.js',
  'v2/world_hero_block.js',
  'v2/story_ch1.js',
  'v2/ui.js',
  'v2/engine.js',
  'assets/jusselia_16bit_3x3.png?v=ref1',
  'assets/spencer_16bit_3x3.png?v=ref1',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((resp) => {
        if (resp && resp.ok && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      }).catch(() => cached);
    })
  );
});
