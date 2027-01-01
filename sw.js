// Keeps Pocket working offline. Your data is not here: it stays in the app's storage on the phone.
// Raise VERSION with every update so phones fetch the new files.
const VERSION = "pocket-2.24.0";
const FILES = ["./", "index.html", "app.css", "i18n.js", "i18n-more.js", "app.js", "statement.js", "crypto.js", "onetap.js", "tips.js", "wallet.js", "workout.js", "features.js", "trends.js", "home.js", "shop.js", "savings.js", "mask.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// App files: network first, asking GitHub for the newest copy every time (so updates arrive at once), the saved copy when offline. Other sites are not touched.
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
