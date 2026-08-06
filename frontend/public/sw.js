const CACHE_NAME = "nexusreach-cache-v1";
const urlsToCache = [
  "/",
  "/index.html",
  "/manifest.json"
];

// Install Service Worker and cache index shells
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
});

// Cache intercept and fallback resolver
self.addEventListener("fetch", (event) => {
  // Only cache GET requests
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch((err) => {
        console.warn("Fetch failed, user is offline: ", err);
      });
    })
  );
});
