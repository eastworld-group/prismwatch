// Filled in by tools/offline.ts at build time. One cache per build, so files from two builds never mix.
const BASE = __BASE__, FILES = __FILES__, PREFIX = 'prismwatch-', CACHE = PREFIX + __VERSION__;

self.addEventListener('install', (event) => {
  // "reload" skips the browser's own cache, which may still hold the last build's page.
  // If any file fails, the install fails and the old build stays in charge.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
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
