import sync from './sync.js';
import settings from './settings.js';
import calendar from './calendar.js';
import photos from './photos.js';
import room from './room.js';
import push from './push.js';
import ask from './ask.js';
import glance from './glance.js';
import { passOk } from './auth.js';

// The site, as a Cloudflare Worker. The page and its files are served straight from the repo's top folder (see
// "assets" in wrangler.jsonc); only /api/ comes here. The Durable Object in store.js keeps everything shared.

export { Store } from './store.js';

const routes = { '/api/sync': sync, '/api/settings': settings, '/api/calendar': calendar, '/api/photos': photos, '/api/room': room, '/api/glance': glance, '/api/push': push, '/api/ask': ask };
const headers = { 'content-type': 'application/json', 'cache-control': 'no-store' };
const send = (body, status) => new Response(JSON.stringify(body), { status, headers });
// Which version of the page is live, read out of the page itself (its VERSION line) the first time, so an app that's
// been left open can tell there's a newer one and swap to it by itself (index.html, checkForUpdate).
let live = '';
async function version(request, env) {
  if (!live) {
    try { live = (/var VERSION = '([^']+)'/.exec(await (await env.ASSETS.fetch(new URL('/', request.url))).text()) || [])[1] || ''; }
    catch (e) { live = ''; }
  }
  return live ? send({ version: live }, 200) : send({ error: 'unknown' }, 503);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    // The Echo remote: one open connection per screen to the Durable Object below, which passes each message to
    // the others (store.js, the Echo remote). A Worker request only when a screen connects, not per message.
    // The family chat works the same way, in a Durable Object of its own (store.js, the family chat).
    if (pathname === '/api/remote' || pathname === '/api/chat') {
      if (request.headers.get('Upgrade') !== 'websocket') return send({ error: 'websocket-only' }, 426);
      if (!passOk(url.searchParams.get('pass'))) return send({ error: 'passcode' }, 401);
      return env.STORE.getByName(pathname === '/api/chat' ? 'nursery-chat' : 'nursery-remote', { locationHint: 'oc' }).fetch(request);
    }
    if (pathname === '/api/version') return version(request, env);
    const handler = routes[pathname];
    if (handler) {
      try { return await handler(request); }
      catch (e) { console.error(pathname, e && e.stack || e); return send({ error: 'server' }, 500); }
    }
    if (pathname.startsWith('/api/')) return send({ error: 'not-found' }, 404);
    return env.ASSETS.fetch(request);
  },
};
