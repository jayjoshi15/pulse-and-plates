// Bump version together with the ?v= query strings in index.html whenever an asset changes.
const version = '41';
const cachePrefix = 'pulse-and-plates:' + self.registration.scope + ':';
const cacheName = cachePrefix + version;
const root = self.registration.scope;
const toUrls = list => list.map(file => new URL(file, root).href);

// Core shell, scripts, styles, 32 exercise posters and 42 small square thumbnails (~1.1 MB total)
// precache atomically during install so updates finish quickly even on cellular connections.
const coreAssets = toUrls([
  './', './index.html', ...['styles.css', 'data.js', 'training.js', 'figure.js', 'athlete3d.js', 'app.js'].map(file => './' + file + '?v=' + version),
  './manifest.webmanifest', './apple-touch-icon.png', './icon-192.png', './icon-512.png',
  './assets/figures/birdDog.webp',
  './assets/figures/cable.webp',
  './assets/figures/cableCurl.webp',
  './assets/figures/cableFly.webp',
  './assets/figures/calf.webp',
  './assets/figures/crunch.webp',
  './assets/figures/curl.webp',
  './assets/figures/fly.webp',
  './assets/figures/gluteBridge.webp',
  './assets/figures/hammer.webp',
  './assets/figures/hinge.webp',
  './assets/figures/incline.webp',
  './assets/figures/kneeRaise.webp',
  './assets/figures/lateral.webp',
  './assets/figures/legPress.webp',
  './assets/figures/legRaise.webp',
  './assets/figures/machinePress.webp',
  './assets/figures/overhead.webp',
  './assets/figures/pecDeck.webp',
  './assets/figures/plank.webp',
  './assets/figures/press.webp',
  './assets/figures/pullUp.webp',
  './assets/figures/pulldown.webp',
  './assets/figures/pushUp.webp',
  './assets/figures/pushdown.webp',
  './assets/figures/rearFly.webp',
  './assets/figures/reverseFly.webp',
  './assets/figures/row.webp',
  './assets/figures/seatedLateral.webp',
  './assets/figures/smithPress.webp',
  './assets/figures/splitSquat.webp',
  './assets/figures/squat.webp',
  './assets/meals/thumbs/acharitofu.webp',
  './assets/meals/thumbs/bhurji.webp',
  './assets/meals/thumbs/chaased.webp',
  './assets/meals/thumbs/chaat.webp',
  './assets/meals/thumbs/chanadahi.webp',
  './assets/meals/thumbs/chilla.webp',
  './assets/meals/thumbs/chole.webp',
  './assets/meals/thumbs/cocoa.webp',
  './assets/meals/thumbs/crispquinoa.webp',
  './assets/meals/thumbs/dahibowl.webp',
  './assets/meals/thumbs/dalpaneer.webp',
  './assets/meals/thumbs/edamamedahi.webp',
  './assets/meals/thumbs/gingerquinoa.webp',
  './assets/meals/thumbs/kadai.webp',
  './assets/meals/thumbs/kadhi.webp',
  './assets/meals/thumbs/khaman.webp',
  './assets/meals/thumbs/khichdikadhi.webp',
  './assets/meals/thumbs/lassi.webp',
  './assets/meals/thumbs/lemonquinoa.webp',
  './assets/meals/thumbs/lobia.webp',
  './assets/meals/thumbs/magpaneer.webp',
  './assets/meals/thumbs/mango.webp',
  './assets/meals/thumbs/masoor.webp',
  './assets/meals/thumbs/masoorchilla.webp',
  './assets/meals/thumbs/milknuts.webp',
  './assets/meals/thumbs/mintquinoa.webp',
  './assets/meals/thumbs/mixeddal.webp',
  './assets/meals/thumbs/moong.webp',
  './assets/meals/thumbs/moongchilla.webp',
  './assets/meals/thumbs/nutsdahi.webp',
  './assets/meals/thumbs/nutstopup.webp',
  './assets/meals/thumbs/oats.webp',
  './assets/meals/thumbs/palak.webp',
  './assets/meals/thumbs/paratha.webp',
  './assets/meals/thumbs/peas.webp',
  './assets/meals/thumbs/pepper.webp',
  './assets/meals/thumbs/ragi.webp',
  './assets/meals/thumbs/rajma.webp',
  './assets/meals/thumbs/tametapaneer.webp',
  './assets/meals/thumbs/tawa.webp',
  './assets/meals/thumbs/tikka.webp',
  './assets/meals/thumbs/toorchilla.webp',
]);

// Full 800 x 800 meal photos and the 3D rigged human athlete bundle warm in resilient chunks so install stays fast.
const mealFullAssets = toUrls([
  './assets/athlete.glb',
  './vendor/three.module.min.js',
  './vendor/GLTFLoader.js',
  './vendor/BufferGeometryUtils.js',
  './vendor/meshopt_decoder.module.js',
  './assets/meals/acharitofu.webp',
  './assets/meals/bhurji.webp',
  './assets/meals/chaased.webp',
  './assets/meals/chaat.webp',
  './assets/meals/chanadahi.webp',
  './assets/meals/chilla.webp',
  './assets/meals/chole.webp',
  './assets/meals/cocoa.webp',
  './assets/meals/crispquinoa.webp',
  './assets/meals/dahibowl.webp',
  './assets/meals/dalpaneer.webp',
  './assets/meals/edamamedahi.webp',
  './assets/meals/gingerquinoa.webp',
  './assets/meals/kadai.webp',
  './assets/meals/kadhi.webp',
  './assets/meals/khaman.webp',
  './assets/meals/khichdikadhi.webp',
  './assets/meals/lassi.webp',
  './assets/meals/lemonquinoa.webp',
  './assets/meals/lobia.webp',
  './assets/meals/magpaneer.webp',
  './assets/meals/mango.webp',
  './assets/meals/masoor.webp',
  './assets/meals/masoorchilla.webp',
  './assets/meals/milknuts.webp',
  './assets/meals/mintquinoa.webp',
  './assets/meals/mixeddal.webp',
  './assets/meals/moong.webp',
  './assets/meals/moongchilla.webp',
  './assets/meals/nutsdahi.webp',
  './assets/meals/nutstopup.webp',
  './assets/meals/oats.webp',
  './assets/meals/palak.webp',
  './assets/meals/paratha.webp',
  './assets/meals/peas.webp',
  './assets/meals/pepper.webp',
  './assets/meals/ragi.webp',
  './assets/meals/rajma.webp',
  './assets/meals/tametapaneer.webp',
  './assets/meals/tawa.webp',
  './assets/meals/tikka.webp',
  './assets/meals/toorchilla.webp',
]);

const assets = new Set([...coreAssets, ...mealFullAssets]);

async function warmBatch(cache, urls) {
  for (let i = 0; i < urls.length; i += 6) {
    await Promise.allSettled(urls.slice(i, i + 6).map(async url => {
      if (await cache.match(url)) return;
      const response = await fetch(new Request(url, { cache: 'reload' }));
      if (response.ok) await cache.put(url, response);
    }));
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(coreAssets.map(url => new Request(url, { cache: 'reload' })));
    await warmBatch(cache, mealFullAssets);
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
      const hit = await cache.match(request);
      if (hit) return hit;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })());
  }
});
