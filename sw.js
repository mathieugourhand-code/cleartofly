/* ClearToFly – service worker : l'application s'ouvre même hors réseau (les cartes, elles, demandent une connexion) */
const CACHE = 'cleartofly-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png', './icone-180.png',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://unpkg.com/@geoman-io/leaflet-geoman-free@2.17.0/dist/leaflet-geoman.css', 'https://unpkg.com/@geoman-io/leaflet-geoman-free@2.17.0/dist/leaflet-geoman.min.js',
  'https://unpkg.com/@turf/turf@6.5.0/turf.min.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Page de l'application : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
  if (u.origin === location.origin){
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
    return;
  }
  // Bibliothèques : cache d'abord
  if (u.hostname === 'unpkg.com') e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
