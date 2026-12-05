
const CACHE_NAME = 'siyam-lock-screen-v1';

const APP_FILES = [
    './',
    './index.html'
];

// Install and cache main app
self.addEventListener('install', event => {

    event.waitUntil(

        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(APP_FILES);
        })

    );

    self.skipWaiting();
});

// Activate
self.addEventListener('activate', event => {

    event.waitUntil(

        caches.keys().then(cacheNames => {

            return Promise.all(

                cacheNames.map(cacheName => {

                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }

                })

            );

        })

    );

    self.clients.claim();
});

// Offline fetch handling
self.addEventListener('fetch', event => {

    const request = event.request;

    if (request.method !== 'GET') return;

    event.respondWith(

        caches.match(request).then(cachedResponse => {

            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(request).then(networkResponse => {

                if (
                    networkResponse &&
                    (networkResponse.ok || networkResponse.type === 'opaque')
                ) {

                    const responseClone = networkResponse.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(request, responseClone);
                    });

                }

                return networkResponse;

            }).catch(() => {

                if (request.mode === 'navigate') {
                    return caches.match('./index.html');
                }

            });

        })

    );

});
