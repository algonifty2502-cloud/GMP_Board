// Keeps the app shell available offline and on slow networks. Live data always goes to the network.
const C = 'shell-v1';
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(['/', '/motion.js', '/icon-192.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  // Every address of the app is the same page, so one stored copy serves them all.
  const key = e.request.mode === 'navigate' && /^\/($|(upcoming|open-closed|allotted-listed|watchlist|pan|calendar|notifications|account|stats|ipo|more-info|subscription|allotment)(\/|$))/.test(u.pathname) ? '/' : e.request;
  const net = fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(C).then((c) => c.put(key, copy)); }
    return r;
  });
  // The newest page wins; if the network needs more than 3 s, the stored one opens and the next start is up to date.
  const stored = () => caches.match(key);
  const late = new Promise((done) => setTimeout(done, 3000)).then(stored).then((r) => r || net);
  e.respondWith(Promise.race([net, late]).catch(() => stored().then((r) => r || net)));
});

// Messages from the server (lib/notify.js). They arrive while the app is closed, too.
self.addEventListener('push', (e) => {
  let m = {}; try { m = e.data.json(); } catch (x) { /* an empty message still has to be shown */ }
  e.waitUntil(Promise.all([
    self.registration.showNotification(m.title || 'IPO Darpan', { body: m.body || '', icon: '/icon-192.png', tag: m.tag, data: { url: m.url || '/notifications' } }),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => l.forEach((c) => c.postMessage({ note: true }))),
  ]));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const d = e.notification.data || {};
  if (d.here) { // about something done in the app: only bring it to the front, never reload it
    e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => (l.length ? l[0].focus() : self.clients.openWindow(d.url || '/')))); return;
  }
  const to = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin); if (to.origin !== self.location.origin) return;
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((l) => (l.length ? l[0].focus().then((c) => c.navigate(to.href)) : self.clients.openWindow(to.href))).catch(() => self.clients.openWindow(to.href)));
});
