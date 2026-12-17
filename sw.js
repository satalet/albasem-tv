const CACHE_NAME = 'albasem-tv-v3.2-shell';
const SHELL_ASSETS = ['manifest.json', 'icon-192.png', 'icon-512.png']
    .map((path) => new URL(path, self.registration.scope).href);

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(SHELL_ASSETS))
            .catch(() => {})
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(
            keys.filter((key) => key.startsWith('albasem-tv-') && key !== CACHE_NAME)
                .map((key) => caches.delete(key))
        )).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    // Only the app shell belongs in this cache, regardless of media URLs or API routes.
    if (request.method !== 'GET' || !SHELL_ASSETS.includes(request.url) || request.headers.has('range')) return;

    event.respondWith(
        caches.open(CACHE_NAME)
            .then((cache) => cache.match(request))
            .catch(() => undefined)
            .then((cached) => cached || fetch(request))
    );
});
