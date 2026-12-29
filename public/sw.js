// Keeps one complete copy of the game on the device, so /play opens with no internet.
// Only the game's page and its built files are kept. Nothing about the player is, and
// the parent pages and the API never pass through here.
const CACHE = "kb-play-v1", PAGE = "/play", BUILT = "/_next/static/";
const WAIT = 4000; // On a very slow connection, open the kept copy after this many ms.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith("kb-play-") && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (e.request.mode === "navigate" && url.pathname === PAGE) e.respondWith(openPage(e.request));
  else if (url.pathname.startsWith(BUILT)) e.respondWith(openFile(e.request));
});

/** The newest page when there is a connection, the kept one when there is not. */
async function openPage(request) {
  const kept = await (await caches.open(CACHE)).match(PAGE, { ignoreVary: true });
  if (!kept) return fetch(request);
  const live = fetch(request).then((r) => (r.status >= 500 ? kept : r), () => kept);
  return Promise.race([live, new Promise((done) => setTimeout(done, WAIT, kept))]);
}

/** Built files never change under the same name, so a kept one is always right. */
async function openFile(request) {
  return (await (await caches.open(CACHE)).match(request, { ignoreVary: true })) ?? fetch(request);
}

// The page sends this once the game is running: `scripts` came with the page itself,
// `files` is everything it went on to load.
self.addEventListener("message", (e) => {
  if (e.data?.type === "keep") e.waitUntil(keep(e.data));
});

async function keep({ scripts, files }) {
  const page = await fetch(PAGE, { cache: "no-store" });
  if (!page.ok || page.redirected) return;
  const html = await page.clone().text();
  // A newer version came out in the last few seconds. Keep that one on the next visit.
  if (!scripts.every((s) => html.includes(s))) return;

  const named = html.match(/\/_next\/static\/[\w./~%-]+\.\w+(\?[\w=&%.-]+)?/g) ?? [];
  const wanted = new Set([...files, ...scripts, ...named].map((f) => new URL(f, self.location.origin).href));
  const cache = await caches.open(CACHE);
  await Promise.all([...wanted].map(async (f) => (await cache.match(f, { ignoreVary: true })) || cache.add(f)));
  // The page goes in last, so it is never kept without its files.
  await cache.put(PAGE, page);
  for (const old of await cache.keys()) if (old.url.includes(BUILT) && !wanted.has(old.url)) await cache.delete(old);
}
