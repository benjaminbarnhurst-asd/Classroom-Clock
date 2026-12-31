
const CACHE_NAME = "classroom-clock-158";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css?v=152",
    "./legacy.css?v=152",
    "./clock.bundle.js?v=154",
    "./manifest.webmanifest?v=152",
    "./updates.js?v=158",
    "./diagnostics.js?v=158"
];

// Download files for offline operation.
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES_TO_CACHE);
        })
    );
});

// Remove previous versions of the clock cache.
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys
                    .filter(key =>
                        key.startsWith("classroom-clock-") &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

// Load the clock from offline storage.
self.addEventListener("fetch", event => {
    if (
        event.request.method !== "GET" ||
        !event.request.url.startsWith(self.registration.scope)
    ) {
        return;
    }

    event.respondWith(
        caches.open(CACHE_NAME).then(cache => {
            if (event.request.mode === "navigate") {
                return cache.match("./index.html");
            }

            return cache.match(event.request).then(cached => {
                return cached || fetch(event.request);
            });
        })
    );
});
// Activate an update when requested.
self.addEventListener("message", event => {
    if (event.data && event.data.type === "SKIP_WAITING") {
        event.waitUntil(self.skipWaiting());
    }
});