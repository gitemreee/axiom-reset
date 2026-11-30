/* AXIOM × RESET service worker — basit ve güvenli:
   gezinme = önce ağ (taze sürüm), hash'li varlıklar = önce önbellek.
   Veri localStorage'da; SW hiçbir kullanıcı verisine dokunmaz. */
const CACHE = 'axiom-reset-v2';

self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Video kısmi (Range/206) istenir; önbellekten tam yanıt vermek Safari'de oynatmayı bozar.
  if (e.request.headers.has('range') || /\.(mp4|webm)$/i.test(url.pathname)) return;

  // hash'li statik varlıklar: önce önbellek
  if (url.pathname.includes('/assets/') || url.pathname.includes('/icons/')) {
    e.respondWith(
      caches.match(e.request).then((hit) => hit ||
        fetch(e.request).then((res) => {
          if (res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
          }
          return res;
        }))
    );
    return;
  }
  // gezinme/HTML: önce ağ, çevrimdışıysa önbellek
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then((hit) => hit || caches.match('./')))
  );
});
