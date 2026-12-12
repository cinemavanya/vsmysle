const CACHE = "vsmysle-site";
const RELEASE = "4671028f0ce5708b";
const ASSETS = ["./", "stol/", "assets/fb.js", "assets/logo.webp", "assets/fonts/GolosText-normal-400-700-cyrillic.woff2", "assets/fonts/GolosText-normal-400-700-latin.woff2", "assets/fonts/RobotoCondensed-normal-500-800-cyrillic.woff2", "assets/fonts/RobotoCondensed-normal-500-800-latin.woff2", "assets/fonts/ShantellSans-normal-400-700-cyrillic.woff2", "assets/fonts/ShantellSans-normal-400-700-latin.woff2", "assets/fonts/name-AmaticSC.woff2", "assets/fonts/name-Caveat.woff2", "assets/fonts/name-Lobster.woff2", "assets/fonts/name-MarckScript.woff2", "assets/fonts/name-PixelifySans.woff2", "assets/fonts/name-RubikBubbles.woff2", "assets/fonts/name-RubikWetPaint.woff2", "assets/fonts/name-Unbounded.woff2"].map(p => new URL(p, self.registration.scope).href);
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(url => new Request(url, {cache:"reload"})))).catch(() => {}));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("message", e => {
  if (e.data === "vsmysle:release") e.source?.postMessage({event:"vsmysle:release",release:RELEASE});
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  url.search = ""; url.hash = "";
  if (url.pathname.endsWith("/index.html")) url.pathname = url.pathname.slice(0, -10);
  if (!ASSETS.includes(url.href)) return; // JSON базы обновляется отдельно, его не кэшируем в SW
  const key = url.href;
  const response = fetch(r, {cache:"no-cache"});
  e.waitUntil(response.then(res => {
    if (!res.ok) return;
    const clone = res.clone();
    return caches.open(CACHE).then(c => c.put(key, clone));
  }).catch(() => {}));
  e.respondWith(response.catch(() => caches.open(CACHE).then(c => c.match(key)).then(hit => hit || Response.error())));
});
