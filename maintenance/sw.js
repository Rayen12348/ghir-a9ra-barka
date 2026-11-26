// Published in place of the site's offline copy while the site is paused
// ("maintenance": true in site.config.json). It replaces the old one on every device
// that has visited, so nobody keeps seeing the cached site, then removes itself.
// The kept PDFs and every student's saved data (localStorage) are left alone; the
// real offline copy comes back with the site.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('cozy-shell-')) await caches.delete(key);
    await self.registration.unregister();
  })());
});
