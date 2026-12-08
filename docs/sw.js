// Bump version together with the ?v= query strings in index.html whenever an asset changes.
const version = '14';
const cachePrefix = 'pulse-and-plates:' + self.registration.scope + ':';
const cacheName = cachePrefix + version;
const root = self.registration.scope;
const assets = new Set([
  './', './index.html', ...['styles.css', 'data.js', 'training.js', 'motion.js', 'app.js'].map(file => './' + file + '?v=' + version),
  './manifest.webmanifest', './apple-touch-icon.png', './icon-192.png', './icon-512.png', './hero.webp',
  './assets/exercises/birdDog-1.webp',
  './assets/exercises/cable-1.webp',
  './assets/exercises/cable-2.webp',
  './assets/exercises/calf-1.webp',
  './assets/exercises/curl-1.webp',
  './assets/exercises/curl-2.webp',
  './assets/exercises/fly-1.webp',
  './assets/exercises/fly-2.webp',
  './assets/exercises/hammer-1.webp',
  './assets/exercises/hammer-2.webp',
  './assets/exercises/overhead-1.webp',
  './assets/exercises/cableCurl-1.webp',
  './assets/exercises/cableCurl-2.webp',
  './assets/exercises/crunch-1.webp',
  './assets/exercises/crunch-2.webp',
  './assets/exercises/legRaise-1.webp',
  './assets/exercises/legRaise-2.webp',
  './assets/exercises/rearFly-1.webp',
  './assets/exercises/rearFly-2.webp',
  './assets/exercises/pushUp-1.webp',
  './assets/exercises/pushUp-2.webp',
  './assets/exercises/pullUp-1.webp',
  './assets/exercises/pullUp-2.webp',
  './assets/exercises/hinge-1.webp',
  './assets/exercises/incline-1.webp',
  './assets/exercises/incline-2.webp',
  './assets/exercises/lateral-1.webp',
  './assets/exercises/lateral-2.webp',
  './assets/exercises/machinePress-1.webp',
  './assets/exercises/press-1.webp',
  './assets/exercises/press-2.webp',
  './assets/exercises/pulldown-1.webp',
  './assets/exercises/pushdown-1.webp',
  './assets/exercises/row-1.webp',
  './assets/exercises/squat-1.webp',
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
