// Offline cache for the speeds & feeds web app.
// Serves from cache first so it opens instantly with no signal,
// then refreshes the cache in the background when online.
const CACHE = 'sfm-calc-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  const net = fetch(req).then(async res => {
    if (res.ok) {
      const c = await caches.open(CACHE);
      await c.put(req, res.clone());
    }
    return res;
  }).catch(() => null);

  e.waitUntil(net.then(() => {}));
  e.respondWith(
    caches.match(req, { ignoreSearch: true })
      .then(hit => hit || net.then(r => r || caches.match('./index.html')))
      .then(r => r || Response.error())
  );
});
