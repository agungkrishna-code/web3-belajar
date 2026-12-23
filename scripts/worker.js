const prefix = `bukubesar:${self.registration.scope}:`;
const cacheName = prefix + version;
const files = new Set(urls.map((url) => new URL(url, self.registration.scope).href));

async function checkFiles(repair) {
  const cache = await caches.open(cacheName);
  const saved = new Set((await cache.keys()).map((request) => request.url));
  const missing = [...files].filter((url) => !saved.has(url));
  if (!missing.length) return true;
  if (!repair) return false;
  await cache.addAll(missing.map((url) => new Request(url, { cache: 'reload' })));
  return true;
}

self.addEventListener('install', (event) => {
  event.waitUntil(checkFiles(true));
});

self.addEventListener('message', (event) => {
  const [port] = event.ports;
  if (!port || !['check', 'repair'].includes(event.data)) return;
  event.waitUntil(
    checkFiles(event.data === 'repair').then(
      (complete) => port.postMessage(complete),
      () => port.postMessage(false),
    ),
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.hash = '';
  if (event.request.mode === 'navigate') url.search = '';
  if (!files.has(url.href)) return;
  event.respondWith(
    caches.open(cacheName).then(async (cache) => (await cache.match(url.href)) || fetch(event.request)),
  );
});
