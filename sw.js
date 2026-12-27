// Lets the page open without internet: the newest copy if there is internet, otherwise the kept one.
const KEEP = "page-1", LIST = ["./", "list.bin", "icon.png"];
addEventListener("install", (e) => { skipWaiting(); e.waitUntil(caches.open(KEEP).then((c) => c.addAll(LIST))); });
addEventListener("activate", (e) => e.waitUntil(clients.claim()));
addEventListener("fetch", (e) => {
  const u = new URL(e.request.url), name = u.pathname.slice(new URL("./", location).pathname.length); if (e.request.method !== "GET" || u.origin !== location.origin || !["", "index.html", "list.bin", "icon.png"].includes(name)) return;
  const kept = async () => (await caches.open(KEEP)).match(name === "index.html" || !name ? "./" : name), late = new Promise((r) => setTimeout(r, 5000));
  const fresh = fetch(e.request).then(async (r) => { if (r.ok) await (await caches.open(KEEP)).put(name === "index.html" || !name ? "./" : name, r.clone()); return r; });
  e.respondWith((async () => { const r = await Promise.race([fresh.catch(() => null), late]); return r || (await kept()) || fresh; })());
});
