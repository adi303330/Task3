const CACHE_NAME = 'daily-task-scheduler-v5'; // Incremented cache name
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json', // Add manifest to ensure it's available for installation
  '/index.tsx',
  '/icon-192x192.png',
  '/icon-512x512.png',
  '/pic1.jpeg',
  '/pic2.jpeg',
  '/pic3.jpeg',
  '/pic4.jpeg',
  '/pic5.jpeg',
  '/pic6.jpeg',
  '/pic7.jpeg',
  'https://cdn.tailwindcss.com',
];

// Install event: open cache and add app shell to it
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Install');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Caching all: app shell and content');
      // Using a simplified asset list to make installation more reliable.
      // Other assets will be cached at runtime by the 'fetch' event handler.
      return cache.addAll(ASSETS_TO_CACHE);
    }).catch(error => {
      console.error('[Service Worker] Caching failed during install', error);
    })
  );
});

// Fetch event: stale-while-revalidate strategy
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.match(event.request).then((cachedResponse) => {
        const fetchPromise = fetch(event.request).then((networkResponse) => {
          // Check if we received a valid response
          if (networkResponse && networkResponse.status === 200) {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        }).catch(error => {
            console.warn('[Service Worker] Fetch failed, returning cached response if available.', error);
        });
        
        // Return cached response immediately if it exists, otherwise wait for network
        return cachedResponse || fetchPromise;
      });
    })
  );
});

// Activate event: remove old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (CACHE_NAME !== cacheName) {
            console.log('[Service Worker] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  console.log('[Service Worker] Notification click Received.');
  event.notification.close();
  event.waitUntil(
    clients.matchAll({
      type: "window"
    }).then((clientList) => {
      for (const client of clientList) {
        if (client.url === '/' && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});
