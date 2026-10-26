// Service worker: guarda la app para que abra sin conexión. Los datos van por store.js.
const CACHE = "hodie-v1";
const SHELL = ["./", "index.html", "css/app.css", "config.js", "js/app.js", "js/store.js", "js/macros.js", "js/food.js", "js/hevy.js", "js/catalog.js", "js/thumb.js", "js/life.js", "js/words.js",
  "manifest.webmanifest", "icons/icon.svg", "icons/icon-180.png"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.pathname.startsWith("/api/") || url.hostname.endsWith("supabase.co") || url.hostname.includes("openfoodfacts")) return;
  // Red primero (siempre la última versión); si no hay red, lo guardado
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
