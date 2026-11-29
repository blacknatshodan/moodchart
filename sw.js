const NOMBRE_CACHE = "moodchart-v1";

// Lista exacta de archivos que la app necesita para funcionar offline
const ARCHIVOS_ESTATICOS = [
  "./",
  "./index.html",
  "./css/styles.css",
  "./js/app.js",
  "./manifest.json",
  "./icon.svg",
  "https://cdn.jsdelivr.net/npm/chart.js"
];

// 1. Instalación: guardamos los archivos en Cache Storage
self.addEventListener("install", function (evento) {
  evento.waitUntil(
    caches.open(NOMBRE_CACHE).then(function (cache) {
      return cache.addAll(ARCHIVOS_ESTATICOS);
    })
  );
});

// 2. Activación: limpiamos versiones antiguas de caché si cambiamos NOMBRE_CACHE
self.addEventListener("activate", function (evento) {
  evento.waitUntil(
    caches.keys().then(function (nombresGuardados) {
      return Promise.all(
        nombresGuardados.map(function (nombre) {
          if (nombre !== NOMBRE_CACHE) {
            return caches.delete(nombre);
          }
        })
      );
    })
  );
});

// 3. Intercepción de red: respondemos desde caché si existe, o vamos a internet
self.addEventListener("fetch", function (evento) {
  evento.respondWith(
    caches.match(evento.request).then(function (respuestaEnCache) {
      return respuestaEnCache || fetch(evento.request);
    })
  );
});