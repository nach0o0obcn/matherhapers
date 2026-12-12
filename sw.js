/* Offline shell scoped to this copy of Matherhapers on GitHub Pages. */
const VERSION = '0.7.1';
const ROOT = new URL('./', self.registration.scope);
const PREFIX = 'matherhapers:' + ROOT.pathname + ':';
const CACHE = PREFIX + VERSION;
const entry = new URL('index.html', ROOT).href;
const scripts = ['css/style.css', ...['config','input','audio','render','fighter','ai','supers','stages','game','ui','app-shell'].map(n => 'js/' + n + '.js')];
const manifest = 'manifest.webmanifest';
const portraits = ['nacho','javi','alex','victor','marc','laio','david','eduardo','elias','oscar','lacoma','nacho2','eduardo2']
  .flatMap(n => ['', '_hit', '_ko'].map(s => 'img/caras/' + n + s + '.png'));
const relative = [
  'index.html', ...scripts, manifest,
  ...[...scripts, manifest].map(p => p + '?v=' + VERSION),
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  ...portraits.map(p => p + '?v=' + VERSION),
];
const files = relative.map(p => new URL(p, ROOT).href);
const whitelist = new Set(files);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(
    files.map(url => new Request(url, { cache: 'reload' }))
  )));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  if (request.mode === 'navigate' && (url.pathname === ROOT.pathname || url.pathname === new URL(entry).pathname)) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: 'no-cache' });
        if (response.ok) return response;
      } catch { /* use the version bundled with this worker */ }
      return (await (await caches.open(CACHE)).match(entry)) || Response.error();
    })());
  } else if (whitelist.has(url.href)) {
    event.respondWith((async () => (await (await caches.open(CACHE)).match(request)) || fetch(request))());
  }
});
