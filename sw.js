// Ishara service worker: the whole app (page, AI engine, models, word network) works offline after the first visit.
const V = 'ishara-7d1d7a3a14';
const CORE = ["./", "index.html", "manifest.webmanifest", "mp/vision_bundle.mjs", "mp/wasm/vision_wasm_internal.js", "mp/wasm/vision_wasm_internal.wasm", "mp/wasm/vision_wasm_nosimd_internal.js", "mp/wasm/vision_wasm_nosimd_internal.wasm", "models/hand_landmarker.task", "models/pose_landmarker_lite.task", "models/face_landmarker.task", "data/pack.json", "data/model.json", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-any-192.png", "icons/icon-any-512.png", "icons/icon-maskable-192.png", "icons/icon-maskable-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ishara-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    // page: network first (fresh version), cache when offline; assets: cache first
    if (r.mode === 'navigate') { e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put('./', c)); return res; }).catch(() => caches.match('./'))); return; }
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; })));
  }
});
