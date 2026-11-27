// Hoop Squad offline cache. The cache name changes with every build, so a new version replaces the old one.
const CACHE = 'hoop-squad-5fb62188';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];
// cache: 'reload' skips the browser's HTTP cache (GitHub Pages lets it keep files 10 minutes), so a new build
// never gets filed with an old copy. The page is downloaded once and stored under both of its addresses.
const fresh = (f) => fetch(new Request(f, { cache: 'reload' })).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r; });
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all([
    fresh('./index.html').then((r) => Promise.all([c.put('./', r.clone()), c.put('./index.html', r)])),
    ...FILES.filter((f) => f !== './' && f !== './index.html').map((f) => fresh(f).then((r) => c.put(f, r))),
  ])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('hoop-squad-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true })
    .then((hit) => hit || fetch(e.request).catch(() => caches.match('./index.html'))));
});
