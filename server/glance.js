import { getStore } from './blobs.js';
import { refuse, reply } from './auth.js';
import { buildGlance } from './glance-data.js';

// A small read-only summary for a Home Screen widget (the iPhone Scriptable widget in widget/): the last feed, when
// the next one is due, sleep, the last nappy, today's counts, the room temperature and the freezer stash.
//
// - Open unless NURSERY_PASSCODE is set, like everything else here. If it is set, the widget sends it in an
//   x-nursery-pass header (it is one line at the top of the widget script).
// - It only reads. It never changes anything.
//
//   GET /api/glance?off=660  ->  { now, baby, feed, nextFeed, sleep, plan, settle, nappy, day, last24, room, stash }   (see glance-data.js)
//   off is the phone's minutes east of UTC; plan is the sleep plan the app's sleep strip shows; settle is the settling
//   timer from the Sleep plan while she is being settled (null otherwise); last24 is her sleeps, feeds and nappies as
//   times, for the 24 hour strip on the bigger widget sizes.

const held = async (s, k) => {
  const e = await s.get('k/' + k, { type: 'json' });
  return e && typeof e === 'object' ? e.v : undefined;
};

export default async (req) => {
  const no = await refuse(req);
  if (no) return no;
  if (req.method !== 'GET') return reply({ error: 'method' }, 405);

  const sync = getStore({ name: 'baby-entries', consistency: 'strong' });
  const set = getStore({ name: 'nursery-settings', consistency: 'strong' });
  const room = getStore({ name: 'nursery-room', consistency: 'strong' });

  const [state, gap, baby, stash, latest, power, dob, due, basis, bed, zplan] = await Promise.all([
    sync.get('state.json', { type: 'json' }),
    held(set, 'pip.gapDay'),
    held(set, 'pip.baby'),
    held(set, 'pip.stash'),
    room.get('latest.json', { type: 'json' }),
    room.get('on.json', { type: 'json' }),
    held(set, 'pip.dob'),
    held(set, 'pip.due'),
    held(set, 'pip.basis'),
    held(set, 'pip.bed'),
    held(set, 'pip.zplan'),
  ]);
  // The widget says where it is (minutes east of UTC) so day and night are the phone's, not the server's.
  const off = parseInt(new URL(req.url).searchParams.get('off'), 10);

  return reply(buildGlance({
    entries: state && state.entries,
    gap, baby, stash, room: power && power.on ? latest : null, now: Date.now(), off,
    age: { dob, due, basis, bed }, zplan,
  }));
};
