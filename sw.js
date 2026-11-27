const cachePrefix = 'adhkari-wa-ruqyati-';
const cacheName = cachePrefix + '5';
const assets = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './mushaf-text.gz'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(cachePrefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch {
        return await caches.match('./', {cacheName}) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    return await caches.match(request, {cacheName}) || fetch(request);
  })());
});
