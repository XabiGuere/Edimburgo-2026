// Funciona sin conexión: guarda la app, el mapa propio, las fuentes y las teselas que ya habéis visto.
const CACHE = "auldreekie-5";
const CORE = ["./", "index.html", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-180.png", "datos/mapa.json",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== "tiles").map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.hostname.includes("routing.openstreetmap.de") || u.hostname.includes("nominatim") || u.hostname.includes("open-meteo")) return; // siempre en vivo
  if (u.hostname.includes("tile.openstreetmap.org")) {
    e.respondWith(caches.open("tiles").then(c => c.match(req).then(r => r || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  const cacheable = u.origin === location.origin || u.hostname.includes("cdnjs") || u.hostname.includes("fonts.");
  // fuentes y librería: primero caché
  if (u.hostname.includes("fonts.gstatic") || u.hostname.includes("cdnjs")) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { if (res.ok) { const cl = res.clone(); caches.open(CACHE).then(c => c.put(req, cl)); } return res; })));
    return;
  }
  // app: primero red, si falla caché (y para la navegación, la página principal)
  e.respondWith(fetch(req).then(res => { if (res.ok && cacheable) { const cl = res.clone(); caches.open(CACHE).then(c => c.put(req, cl)); } return res; })
    .catch(() => caches.match(req).then(r => r || (req.mode === "navigate" ? caches.match("index.html").then(x => x || caches.match("./")) : undefined))));
});
