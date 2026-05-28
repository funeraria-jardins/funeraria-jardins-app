const CACHE_NAME = 'jardins-v1';
const STATIC_ASSETS = ['/'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(STATIC_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/api/')) return; // network-only para API
  if (event.request.mode === 'navigate') {
    // Network-first para navegação
    event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
    return;
  }
  // Cache-first para assets
  event.respondWith(caches.match(event.request).then(r => r || fetch(event.request).then(res => {
    const clone = res.clone();
    caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
    return res;
  })));
});