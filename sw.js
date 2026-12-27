// Lets the app open with no signal (on a phone, in a lift, in the car park), and shows the reminders the site sends.
// The page is asked for from the network first, so a new version published on GitHub lands straight away. If the
// network is slow (one bar of signal), the copy kept on the phone opens instead of a blank screen, and the page is told
// if a newer version turned up in the meantime so it can swap over by itself. Anything under /api/ (the baby's entries,
// settings, calendar, photos) is never cached here: the app keeps its own copy of the entries and sends anything new
// when the signal is back.
const CACHE = 'nursery-shell-v3';
const PATIENCE = 1500;   // how long to wait for the network before opening the copy on the phone
let slowUntil = 0;       // just found out the signal is bad: don't wait again for the page's other files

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
  e.respondWith(answer(e, req));
});

const tagOf = (res) => ((res && (res.headers.get('etag') || res.headers.get('last-modified'))) || '').replace(/^W\//, '');

async function answer(e, req) {
  const cache = await caches.open(CACHE);
  const path = new URL(req.url).pathname;
  const page = req.mode === 'navigate' && (path === '/' || path === '/index.html');
  // Every address of the page (?day, ?source=...) is the same page.
  const key = page ? './' : req;
  const held = await cache.match(key);
  let usedHeld = false;
  const net = fetch(req).then(async (res) => {
    if (held && res.status >= 500) { usedHeld = true; return held; }   // the site is having a moment: open the copy
    // Kept first, then shown, so a page that arrives in dribs and drabs counts as slow too.
    if (res.status === 200 && (!page || !res.redirected)) {
      const newer = page && usedHeld && tagOf(res) && tagOf(res) !== tagOf(held);
      await cache.put(key, res.clone()).catch(() => {});
      if (newer) for (const c of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) c.postMessage({ newer: true, tag: tagOf(res) });
    }
    return res;
  });
  if (!held) return net.catch(async () => (await cache.match('./')) || Response.error());
  e.waitUntil(net.catch(() => {}));
  return Promise.race([
    net.catch(() => { usedHeld = true; return held; }),
    new Promise((done) => setTimeout(() => { usedHeld = true; if (page) slowUntil = Date.now() + 10000; done(held); }, Date.now() < slowUntil && !page ? 0 : PATIENCE)),
  ]);
}

// A reminder from the site (server/push.js): show it. One of each kind at a time, so a newer next-feed reminder
// replaces an older one.
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Nursery', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Nursery', {
    body: d.body || '', tag: d.tag || 'nursery', renotify: true, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url || './#baby' }
  }));
});

// Tapping a reminder opens the app on the Baby page, or a chat message on the chat (or brings it to the front if it is already open).
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || './#baby', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) {
      if (c.url.startsWith(self.location.origin)) {
        c.postMessage({ go: /#chat/.test(target) ? 'chat' : 'baby' });   // the open app switches to the Baby page (or opens the chat) without reloading
        return c.focus();
      }
    }
    return self.clients.openWindow(target);
  }));
});
