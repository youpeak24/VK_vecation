// Minimal service worker: makes the site installable (PWA). It does not cache,
// so visitors always get the latest deployed version.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
