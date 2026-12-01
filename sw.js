// Funciona sin conexión: guarda la app y las teselas del mapa que ya habéis visto.
const CACHE = "auldreekie-1";
const CORE = ["./", "index.html", "manifest.webmanifest", "icon.svg",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== "tiles").map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (u.hostname.includes("routing.openstreetmap.de")) return; // rutas siempre en vivo
  if (u.hostname.includes("tile.openstreetmap.org")) {
    e.respondWith(caches.open("tiles").then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  // app: primero red, si falla caché
  e.respondWith(fetch(e.request).then(res => { if (res.ok && (u.origin === location.origin || u.hostname.includes("cdnjs") || u.hostname.includes("fonts."))) { const cl = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cl)); } return res; }).catch(() => caches.match(e.request)));
});
