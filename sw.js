// Offline cache for the Delftse app. scripts/build.py fills in VERSION and FILES in the published copy;
// this source copy only runs on localhost, where it always asks the network first.
const VERSION = "delftse-a24bad0f4e1b";
const FILES = ["./cards.html", "./exam-data.js", "./exam.html", "./fonts/lexend-latin-400-normal.woff2", "./fonts/lexend-latin-500-normal.woff2", "./fonts/lexend-latin-600-normal.woff2", "./fonts/unbounded-latin-500-normal.woff2", "./fonts/unbounded-latin-700-normal.woff2", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./index.html", "./lessons.html", "./manifest.webmanifest"];
const DEV = ["localhost", "127.0.0.1"].includes(self.location.hostname) && VERSION.endsWith("-dev");

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("delftse-") && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(e.request, { ignoreSearch: true });
    if (hit && !DEV) return hit;
    try {
      const res = await fetch(e.request);
      if (res.ok) e.waitUntil(cache.put(e.request, res.clone()));
      return res;
    } catch { return hit || new Response("Offline", { status: 503 }); }
  }));
});
