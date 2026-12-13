// Offline shell. Bump VERSION whenever the precache list changes; the old
// cache is deleted on activate, so a deploy never mixes two data versions.
const VERSION = "nippon-1";
const CACHE = `nihongo-${VERSION}`;

const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/nihongo.css",
  "../css/styles.css",
  "./js/app.js",
  "./js/engine.js",
  "./js/kana.js",
  "./js/vocab.js",
  "./js/phrases.js",
  "./js/verbs.js",
  "./js/reader.js",
  "./js/store.js",
  "./data/kanji-strokes.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("nihongo-") && key !== CACHE).map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

async function put(request, response) {
  if (!response || !response.ok || response.type === "opaque") return;
  const cache = await caches.open(CACHE);
  await cache.put(request, response.clone());
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;

  // Navigations: try the network, fall back to the cached shell.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => { put(request, response); return response; })
        .catch(async () => (await caches.match("./index.html")) || (await caches.match("./"))),
    );
    return;
  }

  // Assets: cache first, refresh in the background (stale-while-revalidate).
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => { put(request, response); return response; })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
