// Réseau d'abord, copie locale si le réseau manque. Chaque appli s'enregistre avec sa propre portée.
// À chaque dépôt : augmenter ce numéro et le « ?v= » des fichiers HTML, pour que la page et ses fichiers soient de la même version.
const CACHE = 'cp-staps-22';
const FILES = ['app.css', 'app.js', 'store.js', 'config.js', 'reference.js', 'fiches.js', 'fiches/nav-1.png', 'fiches/saut-1.png', 'fiches/saut-2.png', 'fiches/grip-1.png', 'fiches/smbt-1.png', 'fiches/v30-1.png', 'fiches/sit-1.png', 'fiches/sit-2.png', 'fiches/fla-1.png', 'fiches/fla-2.png', 'lib/qrcode.js', 'icons/individuel-512.png', 'lib/firebase-app-compat.js', 'lib/firebase-auth-compat.js', 'lib/firebase-firestore-compat.js'];
self.addEventListener('install', e => {
  const page = new URL(self.registration.scope).pathname.split('/').pop();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll((page ? [page, ...FILES] : FILES).map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('cp-staps-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  // « no-cache » : demande toujours au serveur s'il a une version plus récente, pour qu'un dépôt soit visible aussitôt
  const own = u.origin === location.origin;
  e.respondWith((own ? fetch(u.href, { cache: 'no-cache' }) : fetch(e.request)).then(r => { if (r.ok) { const k = r.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
