// Service worker for Your Space Coast Events (installable web app).
//
// - The page, styles, logo and icons are saved on the phone, so the app opens
//   instantly and still opens with no signal.
// - Event data (data/*.csv) is always fetched fresh first ("network first");
//   the last copy is only used when the phone is offline.
// - Bump VERSION whenever index.html or the assets change, so phones pick up
//   the new version on their next visit.
const VERSION = "v6-2026-12-09";
const SHELL = `shell-${VERSION}`;
const DATA = "data";

const SHELL_FILES = [
  "/",
  "/index.html",
  "/privacy.html",
  "/terms.html",
  "/assets/logo.jpg",
  "/assets/logo-sm.png",
  "/assets/legal.css",
  "/favicon.png",
  "/apple-touch-icon.png",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

const DATA_FILES = [
  "/data/space_coast_events.csv",
  "/data/game-nights.csv",
  "/data/happy-hours.csv",
  "/data/promos.csv",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)),
      // Save the current event lists too, so even a first-time visitor's app
      // shows events when it is next opened without a signal.
      caches.open(DATA).then((c) => c.addAll(DATA_FILES)).catch(() => {}),
    ]).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== DATA).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const fresh = await fetch(request, { cache: "no-cache" });
    if (fresh.ok) cache.put(request, fresh.clone());
    return fresh;
  } catch (e) {
    const saved = await cache.match(request, { ignoreSearch: true });
    if (saved) return saved;
    throw e;
  }
}

async function cacheFirst(request) {
  const saved = await caches.match(request, { ignoreSearch: true });
  if (saved) {
    // Refresh in the background so the next visit gets any update.
    fetch(request).then((r) => { if (r.ok) caches.open(SHELL).then((c) => c.put(request, r)); }).catch(() => {});
    return saved;
  }
  return fetch(request);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // fonts, Google Forms, maps: browser default

  if (url.pathname.startsWith("/data/")) {
    event.respondWith(networkFirst(req, DATA));
  } else if (req.mode === "navigate") {
    // Pages: try the network so updates show up, fall back to the saved page.
    event.respondWith(networkFirst(req, SHELL).catch(() => caches.match("/index.html")));
  } else {
    event.respondWith(cacheFirst(req));
  }
});
