const CACHE_NAME = 'offline-exam-planner-v1';

// We explicitly list the files we want to be cached offline
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './styles.css',
    './app.js',
    './manifest.json',
    './icon.svg',
    // Pre-cache the dummy PDFs provided in the testing repo:
    './pdfs/10th%20class/10_English_Textbook.pdf',
    './pdfs/10th%20class/10_Telugu_Studymaterial.pdf',
    './pdfs/10th%20class/10_Telugu_Textbook.pdf',
    // Cache fonts and icons used by the app to ensure true offline support:
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
    'https://unpkg.com/@phosphor-icons/web'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
        .then(cache => {
            console.log('[Service Worker] Caching all vital assets');
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
        .then(response => {
            // Return the cached version if we find one
            if (response) {
                return response;
            }
            
            // Otherwise, fetch from the network
            return fetch(event.request).then(networkResponse => {
                // To allow dynamically caching future PDFs while offline, we can intercept and cache PDFs here.
                if (event.request.url.endsWith('.pdf')) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, responseClone);
                    });
                }
                return networkResponse;
            }).catch(() => {
                // If both the cache and network fail (offline and not cached),
                // we could return a custom offline fallback here.
                console.warn('[Service Worker] Fetch failed; returning offline fallback if applicable.');
            });
        })
    );
});

self.addEventListener('activate', event => {
    // Delete older versions of the cache when a new service worker is activated
    const cacheWhiteList = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheWhiteList.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});
