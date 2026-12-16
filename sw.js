/* الشفق — service worker: تثبيت سريع وعمل بدون شبكة للصفحات المحفوظة */
const CACHE = 'alshafq-2027-v1';
const PRECACHE = [
  "./",
  "index.html",
  "tours.html",
  "offers.html",
  "about.html",
  "contact.html",
  "book.html",
  "404.html",
  "assets/css/style.css",
  "assets/js/app.js",
  "assets/fonts/fonts.css",
  "assets/img/logo.png",
  "assets/img/icon-192.png",
  "assets/img/hero-georgia.webp",
  "assets/fonts/IBMPlexSansArabic-400-ar.woff2",
  "assets/fonts/IBMPlexSansArabic-600-ar.woff2",
  "assets/fonts/Alexandria-ar.woff2"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req).then((hit) => hit || caches.match('index.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
      return res;
    }).catch(() => hit))
  );
});
