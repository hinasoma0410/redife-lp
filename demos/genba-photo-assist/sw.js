const CACHE_PREFIX = "redaifu-genba-photo-assist-";
const CACHE_NAME = CACHE_PREFIX + "61b963dc05a5";
const ROOT = new URL("./", self.location.href);
const ASSETS = ["./", "manifest.webmanifest", "og.png", "icon-192.png", "icon-512.png", "assets/index-CoHbXLa0.css", "assets/index-D0ulDakq.js"].map(path => new URL(path, ROOT).href);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (request.mode === "navigate") {
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(ROOT.href, response.clone());
        return response;
      } catch {
        return (await cache.match(ROOT.href)) || Response.error();
      }
    }
    return (await cache.match(request)) || fetch(request);
  })());
});
