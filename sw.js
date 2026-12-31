const CACHE_NAME = 'coach-pwa-v7.1-final-20261231-1p';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './data/core_insurers.json',
  './data/silbi_nhis.json',
  './data/auto_fire_ilbaek.json',
  './data/dict_edu.json',
  './data/med_noin_health_complete.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then((c) => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-First: 온라인 시 항상 최신 버전·자료를 받아 캐시 갱신, 오프라인 시 캐시 사용
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const reqUrl = new URL(e.request.url);
  if (reqUrl.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-store' })
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
