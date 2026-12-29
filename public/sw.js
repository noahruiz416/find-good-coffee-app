/* global GOOD_GROUNDS_RELEASE, GOOD_GROUNDS_FILES */
importScripts("./precache.js");

const scope = self.registration.scope;
const cachePrefix = "good-grounds:" + scope + ":";
const cacheName = cachePrefix + GOOD_GROUNDS_RELEASE;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const requests = GOOD_GROUNDS_FILES.map((file) =>
      new Request(new URL(file, scope), { cache: "reload" })
    );
    await cache.addAll(requests);
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(cachePrefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("message", event => {
  if (event.data !== "check-offline" || !event.ports[0]) return;
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(cacheName);
      const stored = new Set((await cache.keys()).map(request => request.url));
      event.ports[0].postMessage(GOOD_GROUNDS_FILES.every(file => stored.has(new URL(file, scope).href)));
    } catch {
      event.ports[0].postMessage(false);
    }
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const key = new URL(request.url);
    if (request.mode === "navigate") {
      // Static pages have identical content for all bookmark query strings.
      key.search = "";
      if (key.pathname.endsWith("/")) key.pathname += "index.html";
    }
    return (await cache.match(key.href)) || fetch(request);
  })());
});
