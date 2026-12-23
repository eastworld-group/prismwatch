// Filled in by tools/offline.ts at build time. One cache per build, so files from two builds never mix.
const BASE = "/prismwatch/", FILES = ["/prismwatch/","/prismwatch/assets/index-Kh6AT5wv.js","/prismwatch/assets/game-DJWBD2vo.js","/prismwatch/assets/index-Cq3ml5vl.css","/prismwatch/manifest.webmanifest","/prismwatch/icon-180.png","/prismwatch/icon-192.png","/prismwatch/icon-512.png"], PREFIX = 'prismwatch-', CACHE = PREFIX + "bde6ab64856c", PAGE = "477f243a6f7b458a041f90ff83d782deae528cb722f0aace297177bfe63bc865";

self.addEventListener('install', (event) => {
  // "reload" skips the browser's own cache, which may still hold the last build's page.
  // If any file fails, the install fails and the old build stays in charge.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })));
    // While a new build is spreading, the server can still hand out the last build's page. Its script would be missing here.
    const page = await (await cache.match(BASE)).arrayBuffer();
    const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', page))].map((b) => b.toString(16).padStart(2, '0')).join('');
    if (hash !== PAGE) { await caches.delete(CACHE); throw new Error('The page belongs to another build. The next start tries again.'); }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key)))));
});

// The page asks for this only while it is starting, never during a run.
self.addEventListener('message', (event) => {
  if (event.data === 'use-new-version') void self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  const page = request.mode === 'navigate' && (url.pathname === BASE || url.pathname === BASE + 'index.html');
  if (!page && !FILES.includes(url.pathname)) return;
  event.respondWith(caches.open(CACHE)
    .then((cache) => cache.match(page ? BASE : url.pathname))
    .then((hit) => hit ?? fetch(request)));
});
