// Service worker: guarda el juego para jugar sin conexión.
// Al publicar una versión nueva, cambia CACHE para que todos la reciban.
const CACHE = 'matherhapers-v0.8.0';
const FILES = [
  './', 'index.html', 'css/style.css', 'manifest.webmanifest',
  'js/config.js', 'js/input.js', 'js/audio.js', 'js/fx.js', 'js/render.js',
  'js/fighter.js', 'js/ai.js', 'js/supers.js', 'js/stages.js', 'js/stages2.js', 'js/stages3.js', 'js/stages4.js', 'js/stages5.js', 'js/game.js', 'js/ui.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  ...['nacho','javi','alex','victor','marc','laio','david','eduardo','elias','oscar','lacoma'].flatMap(n => [`img/caras/${n}.png`, `img/caras/${n}_hit.png`, `img/caras/${n}_ko.png`]),
  'img/caras/nacho2.png', 'img/caras/eduardo2.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Primero la red (para recibir actualizaciones); si no hay conexión, la copia guardada.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
