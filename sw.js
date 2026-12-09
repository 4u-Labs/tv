const CACHE_PREFIX = 'tv-retro-';
const CACHE_VERSION = 'v2.5.2';
const CACHE_NAME = `${CACHE_PREFIX}${CACHE_VERSION}`;
const AI_CACHE_NAME = 'tv-retro-ai-v1';

const APP_SHELL = [
  './',
  './index.html',
  './landing.html',
  './css/styles.css?v=2.5.2',
  './css/landing.css?v=2.5.2',
  './js/app.js?v=2.5.2',
  './js/i18n.js?v=2.5.2',
  './js/modal-a11y.js?v=2.5.2',
  './js/pwa.js?v=2.5.2',
  './js/catalog.js?v=2.5.2',
  './js/search-engine.js?v=2.5.2',
  './js/search-data.js?v=2.5.2',
  './js/semantic-client.js?v=2.5.2',
  './js/semantic-worker.js?v=2.5.2',
  './js/audio.js?v=2.5.2',
  './data/semantic-index.json',
  './data/semantic-index.bin',
  './assets/tv-vcr.webp?v=2.5.2',
  './assets/tv-vcr.png?v=2.5.2',
  './icon-192.png',
  './icon-512.png',
  './favicon.ico',
  './favicon-32x32.png',
  './favicon-16x16.png',
  './manifest.webmanifest'
];

function isCacheableResponse(res) {
  return Boolean(res && res.ok && (res.type === 'basic' || res.type === 'default'));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME && k !== AI_CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const scopePath = new URL('./', self.location.href).pathname;
  if (!url.pathname.startsWith(scopePath)) return;

  const isNavigate = event.request.mode === 'navigate';
  const isCodeOrDoc =
    isNavigate ||
    /\.(html|css|js|webmanifest)$/i.test(url.pathname) ||
    url.pathname.endsWith('/');

  if (isCodeOrDoc) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (isCacheableResponse(res)) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(async () => {
          const exact = await caches.match(event.request);
          if (exact) return exact;
          if (isNavigate) {
            const indexUrl = new URL('./index.html', self.location.href).href;
            const rootUrl = new URL('./', self.location.href).href;
            return (await caches.match(indexUrl)) || (await caches.match(rootUrl));
          }
          return caches.match(event.request, { ignoreSearch: true });
        })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (isCacheableResponse(res)) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      });
    })
  );
});
