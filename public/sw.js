/**
 * NP BOT HUB Service Worker
 * Supports PWA installability without storing personal data or directory payloads in Cache Storage.
 * Directory queries require an active internet connection.
 */

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Always use network for live directory and navigation; never cache personal or dynamic data.
  if (event.request.method !== 'GET') return;
  event.respondWith(fetch(event.request));
});
