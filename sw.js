const CACHE = 'tipid-goals-v14';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
const STYLE = 'https://cdn.tailwindcss.com/3.4.17';

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILES);
  await c.put(STYLE, await fetch(STYLE, { mode: 'no-cors' }));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('tipid-goals-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.url === STYLE) {
    e.respondWith(caches.match(STYLE).then(hit => hit || fetch(req)));
  } else if (new URL(req.url).origin === location.origin) {
    // network first so updates arrive; cache when offline
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(async () => (await caches.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
  }
});
