// Önce ağ, ağ yoksa kayıtlı kopya: güncelleme gelir, internetsiz de açılır.
const C = 'sincap-1', F = ['./', 'index.html', 'style.css', 'data.js', 'videos.js', 'terms.js', 'logic.js', 'app.js', 'manifest.webmanifest', 'icon.png'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))); });
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(registration.scope)) return;
  e.respondWith(caches.open(C).then(async c => {
    try {
      const r = await fetch(e.request, { signal: AbortSignal.timeout(4000) });
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch { return (await c.match(e.request, { ignoreSearch: true })) || Response.error(); }
  }));
});
