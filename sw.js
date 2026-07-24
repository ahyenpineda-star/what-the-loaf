const CACHE_NAME = 'what-the-loaf-v2';
const urlsToCache = [
    '/what-the-loaf/',
    '/what-the-loaf/index.html',
    '/what-the-loaf/bakery.jpg',
    '/what-the-loaf/manifest.json',
    '/what-the-loaf/icon-192.png',
    '/what-the-loaf/icon-512.png'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
    );
    self.skipWaiting();
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames =>
            Promise.all(
                cacheNames.filter(name => name !== CACHE_NAME).map(name => caches.delete(name))
            )
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) return response;
                return fetch(event.request).then(fetchResponse => {
                    if (!fetchResponse || fetchResponse.status !== 200 || fetchResponse.type !== 'basic') {
                        return fetchResponse;
                    }
                    const responseToCache = fetchResponse.clone();
                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, responseToCache);
                    });
                    return fetchResponse;
                });
            })
            .catch(() => {
                if (event.request.destination === 'document') {
                    return caches.match('/what-the-loaf/index.html');
                }
            })
    );
});
