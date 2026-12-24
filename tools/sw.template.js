// Filled in by tools/offline.ts at build time. One cache per build, so files from two builds never mix.
const BASE = __BASE__, FILES = __FILES__, PREFIX = 'prismwatch-', CACHE = PREFIX + __VERSION__, PAGE = __PAGE__;
// Pictures of worlds and bosses, stored when they are first shown. Their names change with their content, so every build shares them.
const LATER = __LATER__, ART = 'prismwatch-art';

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
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE && key !== ART).map((key) => caches.delete(key))))
    .then(() => caches.open(ART))
    .then(async (art) => Promise.all((await art.keys()).filter(({ url }) => !LATER.includes(new URL(url).pathname)).map((old) => art.delete(old)))));
});

// The page asks for this only on an idle Home screen.
self.addEventListener('message', (event) => {
  if (event.data === 'use-new-version') void self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  if (LATER.includes(url.pathname)) {
    event.respondWith((async () => {
      const art = await caches.open(ART), hit = await art.match(url.pathname);
      if (hit) return hit;
      const fresh = await fetch(request);
      // A full phone must not keep the picture from being shown.
      if (fresh.ok) event.waitUntil(art.put(url.pathname, fresh.clone()).catch(() => undefined));
      return fresh;
    })());
    return;
  }
  const page = request.mode === 'navigate' && (url.pathname === BASE || url.pathname === BASE + 'index.html');
  if (!page && !FILES.includes(url.pathname)) return;
  event.respondWith(caches.open(CACHE)
    .then((cache) => cache.match(page ? BASE : url.pathname))
    .then((hit) => hit ?? fetch(request)));
});
