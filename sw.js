const CACHE_NAME = 'log-latihan-v7';
const PRECACHE_URLS = [
  './',
  './index.html',
  './dashboard.html',
  './database.html',
  './riwayat.html',
  './explore.html',
  './motivasi.html',
  './shared.js',
  './shared.css',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(
        PRECACHE_URLS.map((u) =>
          fetch(u, { cache: 'reload' }).then((res) => {
            if (res && res.ok && !res.redirected) {
              return cache.put(u, res);
            }
          }).catch(() => {})
        )
      ))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  // Jangan pernah cache request API eksternal (Google Apps Script, Wger, ZenQuotes)
  if (url.origin !== self.location.origin) {
    return;
  }

  // Cache-first untuk ikon & gambar lokal
  if (/\.(png|jpg|jpeg|svg|webp|ico)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached && !cached.redirected) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok && !res.redirected) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // Stale-While-Revalidate untuk HTML, JS, CSS, JSON; jangan pernah kembalikan respons redirect
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const validCached = cached && !cached.redirected ? cached : null;
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok && !res.redirected) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => validCached || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));

      if (validCached) {
        event.waitUntil(networkFetch);
        return validCached;
      }
      return networkFetch;
    })
  );
});
