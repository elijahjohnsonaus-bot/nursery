import sync from './sync.js';
import settings from './settings.js';
import calendar from './calendar.js';
import photos from './photos.js';
import room from './room.js';
import push from './push.js';
import ask from './ask.js';
import sound from './sound.js';
import glance from './glance.js';

// The site, as a Cloudflare Worker. The page and its files are served straight from the repo's top folder (see
// "assets" in wrangler.jsonc); only /api/ comes here. The Durable Object in store.js keeps everything shared.

export { Store } from './store.js';

const routes = { '/api/sync': sync, '/api/settings': settings, '/api/calendar': calendar, '/api/photos': photos, '/api/room': room, '/api/glance': glance, '/api/push': push, '/api/ask': ask, '/api/sound': sound };
const headers = { 'content-type': 'application/json', 'cache-control': 'no-store' };
const send = (body, status) => new Response(JSON.stringify(body), { status, headers });

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const handler = routes[pathname];
    if (handler) {
      try { return await handler(request); }
      catch (e) { console.error(pathname, e && e.stack || e); return send({ error: 'server' }, 500); }
    }
    if (pathname.startsWith('/api/')) return send({ error: 'not-found' }, 404);
    return env.ASSETS.fetch(request);
  },
};
