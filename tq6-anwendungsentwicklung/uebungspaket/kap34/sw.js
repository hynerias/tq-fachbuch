const LAGER = "hansen-v3";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(LAGER).then((c) => c.addAll(["/offline.html"])));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((alle) =>
    Promise.all(alle.filter((n) => n !== LAGER).map((n) => caches.delete(n)))));
});
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;            // nur ganze Seiten
  e.respondWith(fetch(e.request).catch(() => caches.match("/offline.html")));
});
