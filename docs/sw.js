const cachePrefix = 'pulse-and-plates:' + self.registration.scope + ':';
const cacheName = cachePrefix + '2';
const root = self.registration.scope;
const assets = new Set([
  './', './index.html', './styles.css?v=2', './data.js?v=3', './app.js?v=3',
  './manifest.webmanifest', './apple-touch-icon.png', './icon-192.png', './icon-512.png',
  './hero.webp'
].map(file => new URL(file, root).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...assets]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(root)) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(cacheName);
      return (await cache.match(root)) || Response.error();
    }));
    return;
  }

  if (assets.has(request.url)) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      return (await cache.match(request)) || fetch(request);
    })());
  }
});
