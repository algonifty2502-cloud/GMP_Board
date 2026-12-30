// Keeps the app shell available offline and on slow networks. Live data always goes to the network.
const C = 'shell-v1';
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(['/', '/motion.js', '/icon-192.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  // Every address of the app is the same page, so one stored copy serves them all.
  const key = e.request.mode === 'navigate' && /^\/($|(upcoming|open-closed|allotted-listed|watchlist|pan|ipo|more-info|subscription|allotment)(\/|$))/.test(u.pathname) ? '/' : e.request;
  const net = fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(C).then((c) => c.put(key, copy)); }
    return r;
  });
  // The newest page wins; if the network needs more than 3 s, the stored one opens and the next start is up to date.
  const stored = () => caches.match(key);
  const late = new Promise((done) => setTimeout(done, 3000)).then(stored).then((r) => r || net);
  e.respondWith(Promise.race([net, late]).catch(() => stored().then((r) => r || net)));
});
