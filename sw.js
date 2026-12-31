// Service worker de SpeakerPro Reader (vite.config.ts lo completa al compilar).
// Primero la copia guardada: la app abre al instante y sin internet, aunque el wifi del salón falle.
// Cuando hay una versión nueva, el navegador la baja en segundo plano y se usa al volver a abrir la app.
const CACHE = "spr-53ecb169bbfa";
const FILES = ["./","./index.html","./assets/index-D1DpdmWD.js","./assets/index-c0qsRdTp.css","./assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2","./assets/inter-latin-wght-normal-B-_oQOMI.woff2","./fonts/LICENSE-Inter.txt","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./manifest.webmanifest"];

// Al guardar la versión nueva, cada archivo se baja de internet y no de la memoria del navegador: GitHub Pages
// deja guardar las páginas 10 minutos (max-age=600) y, sin esto, el caché nuevo se quedaba con la página vieja.
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const hit = (await c.match(req, { ignoreSearch: true })) || (req.mode === "navigate" ? await c.match("./") : undefined);
      return hit || fetch(req);
    })
  );
});
