import { getStore } from './blobs.js';
import { refuse, reply } from './auth.js';

// Shared settings for the nursery screen, so the Echo, a laptop and a phone all agree.
//
// - Open by default, so any device that opens the site shares the same settings with nothing to enter.
//   Add NURSERY_PASSCODE as a secret on the Worker to lock it.
// - Only the settings listed in RULES can be stored, and each must look right.
// - Every setting is kept on its own, with the time the server last saw it change. Two devices saving
//   different settings at the same moment therefore never overwrite each other, and two saving the same
//   one simply leaves the later save. Devices compare these server times only, so a wrong clock on one
//   device cannot cause trouble.
// - The baby's settings are named pip.something. Pip was the first name of the baby tracker, and the
//   names were kept so nothing already saved had to move.

const MAX_BODY = 20000;

const isStr = (v, max) => typeof v === 'string' && v.length <= max;
const isNum = (v, lim) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= lim;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const BAGS = ['0.2', '1.0', '2.5', '3.5'];
const SLIDE_SECS = [5, 10, 20, 30, 60];   // seconds each photo stays up in the slideshow
const isDate = (v) => v === '' || (typeof v === 'string' && DATE.test(v));

// What can be shared, and what each value has to look like.
export const RULES = {
  place: (v) => !!v && typeof v === 'object' && isStr(v.name, 120) && isNum(v.lat, 90) && isNum(v.lon, 180),
  nightFrom: (v) => typeof v === 'string' && HHMM.test(v),
  nightTo: (v) => typeof v === 'string' && HHMM.test(v),
  offset: (v) => isNum(v, 40),
  slideSecs: (v) => SLIDE_SECS.includes(v),
  // The private ntfy.sh topic a phone uses to run the Echo's sound machine (index.html, the Echo remote).
  sndTopic: (v) => v === '' || (typeof v === 'string' && /^[a-z0-9]{24,48}$/.test(v)),
  bags: (v) => !!v && typeof v === 'object' && !Array.isArray(v) &&
    Object.keys(v).every((k) => BAGS.includes(k) && typeof v[k] === 'boolean') && Object.values(v).some(Boolean),
  'pip.dob': isDate,
  // The due date, and whether leaps, the weekly guide, sleep and growth go by it ('due') or by the birthday ('birth').
  'pip.due': isDate,
  'pip.basis': (v) => v === 'due' || v === 'birth',
  'pip.sex': (v) => v === '' || v === 'girl' || v === 'boy',   // which WHO growth chart to use
  'pip.baby': (v) => isStr(v, 40),
  'pip.wet': (v) => Number.isInteger(v) && v >= 0 && v <= 20,
  'pip.dirty': (v) => Number.isInteger(v) && v >= 0 && v <= 20,
  'pip.guide': (v) => typeof v === 'boolean',
  // Next feed: minutes between feeds by day, the longer gap after the last feed before nightAt, and nightAt.
  'pip.gapDay': (v) => Number.isInteger(v) && v >= 30 && v <= 720,
  'pip.gapNight': (v) => Number.isInteger(v) && v >= 30 && v <= 720,
  'pip.nightAt': (v) => typeof v === 'string' && HHMM.test(v),
  // Sleep: a bedtime to aim for ('' lets the app work it out from the sleeps logged).
  'pip.bed': (v) => v === '' || (typeof v === 'string' && HHMM.test(v)),
  // Daily care reminders, such as vitamin D at 9 am: up to 8 of { name, at }.
  'pip.daily': (v) => Array.isArray(v) && v.length <= 8 &&
    v.every((r) => r && typeof r === 'object' && isStr(r.name, 40) && r.name.trim() && typeof r.at === 'string' && HHMM.test(r.at) &&
      // Optional: the dose, whether it sits with the medicine taper card (med), and the bottle in use { ml, opened }.
      (r.dose === undefined || isStr(r.dose, 30)) && (r.med === undefined || typeof r.med === 'boolean') &&
      (r.bottle === undefined || (!!r.bottle && typeof r.bottle === 'object' && isNum(r.bottle.ml, 500) && r.bottle.ml > 0 && typeof r.bottle.opened === 'string' && DATE.test(r.bottle.opened) &&
        (r.bottle.dpm === undefined || (isNum(r.bottle.dpm, 60) && r.bottle.dpm >= 5)))) &&
      // Drops in each dose, for working out what's left in the bottle.
      (r.drops === undefined || (isNum(r.drops, 60) && r.drops > 0))),
  // The freezer stash: up to 60 batches of { ml in each bag, n bags, d the day they were frozen }, and where they are kept.
  'pip.stash': (v) => Array.isArray(v) && v.length <= 60 &&
    v.every((b) => b && typeof b === 'object' && Number.isInteger(b.ml) && b.ml >= 10 && b.ml <= 500 &&
      Number.isInteger(b.n) && b.n >= 1 && b.n <= 99 && typeof b.d === 'string' && DATE.test(b.d)),
  'pip.stashStore': (v) => v === 'deep' || v === 'fridge' || v === 'box',
  // The medicine taper: the plan, its times, the bottle and any extensions. The doses themselves are entries.
  'pip.wean': (v) => !!v && typeof v === 'object' && !Array.isArray(v) && typeof v.on === 'boolean' && JSON.stringify(v).length < 4000,
  // The sleep plan in the Sleep tab: its choices (rhythm, settling approach, phrase, swaddle and night feed steps).
  'pip.zplan': (v) => !!v && typeof v === 'object' && !Array.isArray(v) && typeof v.on === 'boolean' && JSON.stringify(v).length < 4000,
  // The milestones in Stats: { id: 'y20261222' }, Yes (y), Starting (s) or Not yet (n) and the day it was answered.
  'pip.ms': (v) => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length <= 200 &&
    Object.entries(v).every(([k, x]) => /^[a-z]-[a-z0-9]{1,14}$/.test(k) && typeof x === 'string' && /^[ysn](\d{8})?$/.test(x)),
};

const blobKey = (k) => 'k/' + k;
const store = () => getStore({ name: 'nursery-settings', consistency: 'strong' });

// A stored entry is only believed if it still looks right.
function readEntry(k, e) {
  return e && typeof e === 'object' && Number.isFinite(e.at) && RULES[k](e.v) ? { v: e.v, at: e.at } : null;
}

const KEYS = Object.keys(RULES);

async function readAll(s) {
  const found = await Promise.all(KEYS.map(async (k) => [k, readEntry(k, await s.get(blobKey(k), { type: 'json' }))]));
  const keys = {};
  for (const [k, e] of found) if (e) keys[k] = e;
  return keys;
}

export default async (req) => {
  const no = await refuse(req);
  if (no) return no;

  const s = store();
  const open = !process.env.NURSERY_PASSCODE;

  if (req.method === 'GET') return reply({ keys: await readAll(s), open, now: Date.now() });
  if (req.method !== 'POST') return reply({ error: 'method' }, 405);

  let body;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return reply({ error: 'too-big' }, 413);
    body = JSON.parse(text);
  } catch {
    return reply({ error: 'bad-json' }, 400);
  }

  const changes = [];
  if (body && body.changes && typeof body.changes === 'object') {
    for (const [k, v] of Object.entries(body.changes)) {
      if (KEYS.includes(k) && RULES[k](v)) changes.push([k, v]);
    }
  }

  await Promise.all(changes.map(async ([k, v]) => {
    // Always later than what is there, so devices that already saw the old one notice the change.
    const held = readEntry(k, await s.get(blobKey(k), { type: 'json' }));
    await s.setJSON(blobKey(k), { v, at: Math.max(Date.now(), held ? held.at + 1 : 0) });
  }));

  return reply({ keys: await readAll(s), open, now: Date.now() });
};
