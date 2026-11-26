/* Bulgarian Handbook: offline support.
   - The app page (index.html) is fetched NETWORK-FIRST: online users always get the latest deploy;
     the saved copy is used only offline, or when the network has not answered within 3 seconds.
   - Only the precached icons and the manifest are served from the cache and revalidated in the background each time
     they are used (stale-while-revalidate), so a changed icon shows up one use later.
   - Nothing here reads or writes localStorage or IndexedDB: saved progress is never touched.
   Bump VERSION (today's date) only when you change THIS file (its PRECACHE list or its logic).
   A normal deploy of index.html or of an icon needs no bump. */
const VERSION = '2026-11-26';
const CACHE = 'bgh-' + VERSION;
const SHELL_KEY = './';
const PRECACHE = [SHELL_KEY, 'manifest.webmanifest', 'apple-touch-icon.png', 'favicon.ico',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
const SCOPE = new URL('./', self.location).pathname;   // '/' on Netlify
const ASSETS = new Set(PRECACHE.filter(u => u !== SHELL_KEY).map(u => new URL(u, self.location).pathname));   // the only paths cached
const SHELL = new Set([SCOPE, SCOPE + 'index.html']);   // the only page this worker serves
const NETWORK_TIMEOUT_MS = 3000;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('bgh-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => caches.open(CACHE))
      .then(cache => cache.keys().then(reqs => Promise.all(reqs
        .filter(q => !ASSETS.has(new URL(q.url).pathname) && !SHELL.has(new URL(q.url).pathname))   // drop copies cached by older versions
        .map(q => cache.delete(q)))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    if (SHELL.has(url.pathname)) event.respondWith(appShell(event));
    return;                                             // any other page (404 etc.) goes to the network
  }
  if (url.pathname === new URL('sw.js', self.location).pathname) return;
  if (ASSETS.has(url.pathname)) event.respondWith(staleWhileRevalidate(event));   // everything else: network, untouched
});

async function appShell(event) {
  const cache = await caches.open(CACHE);
  const network = fetch(event.request).then(res => {
    if (res.ok && res.type === 'basic') cache.put(SHELL_KEY, res.clone());
    return res;
  });
  event.waitUntil(network.then(() => {}, () => {}));   // a slow download still refreshes the saved copy
  const timeout = new Promise(resolve => setTimeout(resolve, NETWORK_TIMEOUT_MS));
  try {
    const res = await Promise.race([network, timeout]);
    if (res && res.ok) return res;                      // network answered in time: latest deploy
  } catch (e) { /* offline */ }
  return (await cache.match(SHELL_KEY)) || network;     // offline, slow or server error: last good copy
}

async function staleWhileRevalidate(event) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(event.request, { ignoreSearch: true });
  // cache: 'no-cache' = always revalidate with the server (a cheap 304 when unchanged), never a stale HTTP-cache copy
  const network = fetch(new Request(event.request, { cache: 'no-cache' })).then(res => {
    if (res.ok && res.type === 'basic') cache.put(event.request, res.clone());
    return res;
  });
  if (hit) { event.waitUntil(network.then(() => {}, () => {})); return hit; }
  return network;
}
