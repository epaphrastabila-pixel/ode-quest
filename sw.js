// Offline support: network-first (always get the newest version when online), cache fallback when offline.
const CACHE = 'odequest-v30';
const FILES = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'assets/icon.svg',
  'js/app.js', 'js/content/index.js', 'js/content/world1.js', 'js/content/world2.js', 'js/content/world3.js', 'js/content/world4.js', 'js/content/world5.js', 'js/content/world6.js', 'js/content/world7.js', 'js/content/world8.js', 'js/content/world9.js', 'js/content/world10.js', 'js/content/world11.js', 'js/content/coe253/d1.js', 'js/content/coe253/d2.js', 'js/content/coe253/d3.js', 'js/content/coe253/d4.js', 'js/content/coe253/d5.js', 'js/content/coe253/d6.js', 'js/content/coe253/d7.js', 'js/content/coe253/d8.js', 'js/content/coe253/d9.js', 'js/content/coe253/gens.js', 'js/content/coe281/c1.js', 'js/content/coe281/c2.js', 'js/content/coe281/c3.js', 'js/content/coe281/c4.js', 'js/content/coe281/c5.js', 'js/content/coe281/c6.js', 'js/content/coe281/c7.js', 'js/content/coe281/c8.js', 'js/content/coe281/c9.js', 'js/content/coe281/c10.js', 'js/content/coe281/c11.js', 'js/content/coe281/kit.js', 'js/engine/c.js', 'js/engine/badges.js', 'js/content/maps.js', 'js/modes/map.js', 'js/ui/icons.js', 'js/ui/art.js', 'js/modes/map3d.js', 'js/ui/characters.js', 'js/net/tutor.js', 'js/modes/breadboard.js', 'js/modes/simlab.js', 'fonts/inter-latin-wght-normal.woff2', 'js/engine/circuit.js', 'js/engine/semi.js', 'js/content/ee271/gens.js', 'js/content/ee271/e1.js', 'js/content/ee271/e2.js', 'js/content/ee271/e3.js', 'js/content/ee271/e4.js', 'js/content/ee271/e5.js', 'js/content/ee271/e6.js', 'js/content/ee271/e7.js', 'js/content/ee271/e8.js', 'js/content/ee271/e9.js', 'js/content/ee271/e10.js', 'js/modes/code.js', 'js/selftest.js', 'js/ui/thumbs.js', 'js/ui/leader.js', 'js/ui/firstrun.js', 'js/ui/dashviz.js', 'js/ui/companion.js', 'js/ui/levelpath.js', 'js/ui/village.js', 'js/content/stories.js',
  'js/engine/tex.js', 'js/engine/expr.js', 'js/engine/plot.js', 'js/engine/store.js', 'js/engine/sfx.js', 'js/engine/discrete.js',
  'js/modes/steps.js', 'js/modes/runner.js', 'js/modes/flashcards.js', 'js/modes/duel.js',
  'js/net/config.js', 'js/net/supa.js', 'js/net/online.js'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
