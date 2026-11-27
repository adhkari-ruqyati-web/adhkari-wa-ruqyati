const cachePrefix = 'adhkari-wa-ruqyati-';
const cacheName = cachePrefix + '8';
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
  if (request.method !== 'GET') return;
  if (url.origin === 'https://cdn.jsdelivr.net' &&
      /^\/npm\/pdfjs-dist@5\.4\.624\/legacy\/build\/pdf(?:\.worker)?\.mjs$/.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open('mushaf-madinah-printing');
      return await cache.match(request) || fetch(request);
    })());
    return;
  }
  if (request.destination === 'image' && url.href.startsWith(
    'https://raw.githubusercontent.com/Miftah-Fentaw/Quran-Images/cca352724b9f29e326e077ce142172ddd9006368/png/'
  )) {
    event.respondWith((async () => {
      const cache = await caches.open('mushaf-printed-pages-v1');
      return await cache.match(url.href) || fetch(request);
    })());
    return;
  }
  if (!url.href.startsWith(self.registration.scope)) return;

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
