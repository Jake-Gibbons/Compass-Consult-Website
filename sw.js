const CACHE_VERSION = 'compass-static-v13';
let cachingEnabled = true;
const APP_SHELL_ASSETS = [
  '/offline.html',
  '/assets/icons/favicon/site.webmanifest',
  '/assets/icons/favicon/apple-touch-icon.png',
  '/assets/icons/favicon/favicon-16x16.png',
  '/assets/icons/favicon/favicon-32x32.png',
  '/assets/icons/favicon/android-chrome-192x192.png',
  '/assets/icons/favicon/android-chrome-512x512.png',
  '/assets/icons/favicon/maskable-icon-192x192.png',
  '/assets/icons/favicon/maskable-icon-512x512.png'
];

function isContentHashed(pathname) {
  return /\.[a-f0-9]{8}\.[^.]+$/i.test(pathname);
}

function isCacheableStaticAsset(requestUrl, request) {
  if (requestUrl.pathname.startsWith('/api/')) {
    return false;
  }

  // Resource originals are large. Keep them on the network instead of the offline cache.
  if (requestUrl.pathname.startsWith('/assets/resources/') && !requestUrl.pathname.startsWith('/assets/resources/_previews/')) {
    return false;
  }

  // Browsers stream video in byte ranges, which the Cache API cannot store or replay.
  if (requestUrl.pathname.startsWith('/assets/videos/')) {
    return false;
  }

  return (
    requestUrl.pathname.startsWith('/assets/') ||
    requestUrl.pathname.startsWith('/css/') ||
    requestUrl.pathname.startsWith('/js/') ||
    ['style', 'script', 'image', 'font'].includes(request.destination)
  );
}

self.addEventListener('message', (event) => {
  if (event.data?.type === 'DISABLE_CACHING') { cachingEnabled = false; event.waitUntil(caches.delete(CACHE_VERSION)); }
  if (event.data?.type === 'ENABLE_CACHING') cachingEnabled = true;
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (!cachingEnabled || event.request.method !== 'GET') {
    return;
  }

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) {
    return;
  }

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/offline.html'))
    );
    return;
  }

  if (!isCacheableStaticAsset(requestUrl, event.request)) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      const fetchOptions = isContentHashed(requestUrl.pathname) ? undefined : { cache: 'reload' };
      return fetch(event.request, fetchOptions)
        .then((networkResponse) => {
          if (networkResponse.ok) {
            const responseCopy = networkResponse.clone();
            caches.open(CACHE_VERSION).then((cache) => {
              cache.put(event.request, responseCopy);
            });
          }
          return networkResponse;
        })
        .catch(() => cachedResponse || caches.match('/offline.html'));
    })
  );
});
