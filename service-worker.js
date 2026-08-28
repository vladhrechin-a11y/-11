const CACHE_NAME = 'pidtrymka-table-v2';
const BASE = self.registration.scope;
const APP_SHELL = [
  '',
  'index.html',
  'app.html',
  'manifest.json',
  'offline-data.js',
  'service-worker.js',
  'icon-192.png',
  'icon-512.png',
  'app-icon.png',
  'photos/A - 2.2 - 1.webp',
  'photos/A - 2.2.webp',
  'photos/A - 3.1.webp',
  'photos/A - 4.1.webp',
  'photos/A - 5.1.webp',
  'photos/А - 1.2.webp',
].map(path => new URL(path, BASE).href);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
  })());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);

  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request);
    if (cached) return cached;

    try {
      const response = await fetch(event.request);
      if (response && response.ok) {
        cache.put(event.request, response.clone());
      }
      return response;
    } catch (_) {
      if (event.request.mode === 'navigate') {
        return cache.match(new URL('app.html', BASE).href)
          || cache.match(new URL('index.html', BASE).href);
      }
      return new Response('Немає з’єднання.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
