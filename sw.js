// Réseau d'abord, copie locale si la connexion est absente ou trop lente.
const CACHE = 'culture-kaffrine-v1';
const BASE = ['./', 'style.css', 'js/app.js', 'js/outils.js', 'manifest.webmanifest', 'icones/icone.svg',
  'polices/gabarito.woff2', 'polices/source-sans-3.woff2',
  ...['centre', 'evenements', 'artistes', 'patrimoine', 'ferack'].map((n) => `contenu/${n}.json`)];

self.addEventListener('install', (e) => e.waitUntil(
  caches.open(CACHE).then((c) => c.addAll(BASE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((noms) => Promise.all(noms.filter((n) => n.startsWith('culture-kaffrine-') && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const reseau = fetch(request, { cache: 'no-cache' }).then(async (r) => {
    if (r.status === 200) await (await caches.open(CACHE)).put(request, r.clone());
    return r;
  });
  e.waitUntil(reseau.catch(() => {}));
  e.respondWith((async () => {
    const copie = await caches.match(request, { ignoreSearch: request.mode === 'navigate' });
    if (!copie) return reseau;
    const delai = new Promise((ok) => setTimeout(ok, 3000, copie));
    return Promise.race([reseau.then((r) => (r.ok ? r : copie), () => copie), delai]);
  })());
});
