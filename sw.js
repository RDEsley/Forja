/* FORJA — service worker: app shell em cache (cache-first), funciona offline.
   Ao mudar qualquer arquivo do app, aumente CACHE_VERSION para publicar a atualização. */
const CACHE_VERSION = 'forja-v1.6.0';
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/app.css',
    './js/core.js',
  './js/logic.js',
  './js/ui.js',
  './js/services.js',
  './js/moves.js',
  './js/views.js',
  './js/main.js',
  './fonts/fredoka-latin.woff2',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_VERSION).then((c) => c.addAll(SHELL)));
  // não chama skipWaiting aqui: a página mostra "Nova versão disponível"
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('forja-') && k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // nuvem (Supabase) sempre pela rede
  // navegação: devolve o index em cache (funciona offline e com #rotas)
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html').then((r) => r || fetch(req)));
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE_VERSION).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});

// tocar numa notificação abre/foca o app
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./#hoje');
  }));
});
