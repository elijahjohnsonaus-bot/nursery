// Lets the app open with no signal (on a phone, in a lift, in the car park), and shows the reminders the site sends.
// The page is always fetched from the network first, so a new version published on GitHub lands straight away. The
// cache is only the fallback. Anything under /api/ (the baby's entries, settings, calendar, photos) is never cached
// here: the app keeps its own copy of the entries and sends anything new when the signal is back.
const CACHE = 'nursery-shell-v2';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(['./', './guide.js', './manifest.json', './icon-192.png', './icon-180.png']))
    .catch(() => {})
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./')))
  );
});

// A reminder from the site (server/push.js): show it. One of each kind at a time, so a newer next-feed reminder
// replaces an older one.
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Nursery', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Nursery', {
    body: d.body || '', tag: d.tag || 'nursery', renotify: true, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url || './#baby' }
  }));
});

// Tapping a reminder opens the app on the Baby page (or brings it to the front if it is already open).
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || './#baby', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) {
      if (c.url.startsWith(self.location.origin)) {
        c.postMessage({ go: 'baby' });   // the open app switches to the Baby page without reloading
        return c.focus();
      }
    }
    return self.clients.openWindow(target);
  }));
});
