/* Compass Consult PWA service worker.
 * HTML is network-first so deployments are seen promptly.
 * Static same-origin assets are cache-first for resilient repeat/offline loads.
 */
const CACHE_PREFIX = "compass-consult-pwa-";
const CACHE_NAME = `${CACHE_PREFIX}v1`;
const OFFLINE_URL = "/offline.html";
let cachingEnabled = true;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(["/index.html", OFFLINE_URL]);
    // Activate immediately on first install. On upgrades, wait for the
    // user to choose "Update now" in the in-app update notice.
    if (!self.registration.active) await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
  if (event.data?.type === "DISABLE_CACHING") {
    cachingEnabled = false;
    event.waitUntil(caches.delete(CACHE_NAME));
  }
  if (event.data?.type === "ENABLE_CACHING") cachingEnabled = true;
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (!cachingEnabled || request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/.netlify/") || url.pathname.startsWith("/api/") || url.pathname === "/pwa-update.js") return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        return (await caches.match(request)) ||
          (await caches.match("/index.html")) ||
          (await caches.match(OFFLINE_URL));
      }
    })());
    return;
  }

  // Cache only browser-recognised static assets; leave data/API requests live.
  if (!["style", "script", "image", "font"].includes(request.destination)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === "basic") {
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      return cached || Response.error();
    }
  })());
});
