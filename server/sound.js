import { getStore } from './blobs.js';
import { refuse, reply } from './auth.js';

// The sound player's remote control. Any screen can start or stop a sound, change the volume or set the timer,
// and the nursery screen (the Echo) asks for the state every few seconds and plays what it says. Only the wanted
// state is kept here (what should be playing, how loud, when it stops); the sound itself is made on the Echo.
//
// - Open unless NURSERY_PASSCODE is set, like everything else here.
// - The stop time is worked out here from a length in milliseconds, and the reply carries the server's clock
//   (`now`), so a screen with a wrong clock still stops at the right moment.
// - A sound whose stop time has passed counts as stopped, even if nothing told the server.
// - The Echo asks with ?speaker=1, which leaves a note of when it last did, so a phone can say whether the Echo
//   is there to hear it (`speakerAge`, in milliseconds, or null if it never has).
//
//   GET  /api/sound                 ->  { s, now, speakerAge }
//   GET  /api/sound?speaker=1       ->  the same, and notes that a speaker is listening
//   POST /api/sound  { type?, volume?, timer?, ms?, play?, by? }  ->  { s, now, speakerAge }
//        type: white pink brown shush ocean heart. volume: 0 to 100. timer: 30 60 120 morning never.
//        play: true starts it, false stops it. ms: how long from now until it stops (0 for never), sent with
//        play: true, and with timer to change the stop time of a sound that is already playing.

const TYPES = ['white', 'pink', 'brown', 'shush', 'ocean', 'heart'];
const TIMERS = ['30', '60', '120', 'morning', 'never'];
const MAX_MS = 24 * 3600 * 1000;
const MAX_BODY = 1000;
const SEEN_EVERY = 30 * 1000;      // how often the speaker's note is rewritten

const store = () => getStore({ name: 'nursery-sound', consistency: 'strong' });
const STATE = 'state.json';
const SEEN = 'seen.json';

const fresh = () => ({ rev: 0, playing: false, type: 'brown', volume: 30, timer: '60', endsAt: 0, by: '', at: 0 });

async function read(s) {
  const v = await s.get(STATE, { type: 'json' });
  return v && typeof v === 'object' ? { ...fresh(), ...v } : fresh();
}

function view(v, seen, now) {
  const playing = !!v.playing && !(v.endsAt && now >= v.endsAt);
  return {
    s: { rev: v.rev, playing, type: v.type, volume: v.volume, timer: v.timer, endsAt: playing ? v.endsAt : 0, by: v.by },
    now,
    speakerAge: seen && Number.isFinite(seen.at) ? Math.max(0, now - seen.at) : null,
  };
}

export default async (req) => {
  const no = await refuse(req);
  if (no) return no;

  const s = store();
  const now = Date.now();

  if (req.method === 'GET') {
    const url = new URL(req.url);
    let seen = await s.get(SEEN, { type: 'json' });
    if (url.searchParams.get('speaker') === '1' && (!seen || !Number.isFinite(seen.at) || now - seen.at > SEEN_EVERY)) {
      seen = { at: now };
      await s.setJSON(SEEN, seen);
    }
    return reply(view(await read(s), seen, now));
  }
  if (req.method !== 'POST') return reply({ error: 'method' }, 405);

  let b;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return reply({ error: 'too-big' }, 413);
    b = JSON.parse(text);
  } catch {
    return reply({ error: 'bad-json' }, 400);
  }
  if (!b || typeof b !== 'object') return reply({ error: 'bad-json' }, 400);

  const v = await read(s);
  const wasPlaying = !!v.playing && !(v.endsAt && now >= v.endsAt);
  if (b.type !== undefined) {
    if (!TYPES.includes(b.type)) return reply({ error: 'bad-type' }, 400);
    v.type = b.type;
  }
  if (b.volume !== undefined) {
    if (typeof b.volume !== 'number' || !Number.isFinite(b.volume)) return reply({ error: 'bad-volume' }, 400);
    v.volume = Math.max(0, Math.min(100, Math.round(b.volume)));
  }
  if (b.timer !== undefined) {
    if (!TIMERS.includes(b.timer)) return reply({ error: 'bad-timer' }, 400);
    v.timer = b.timer;
  }
  const ms = typeof b.ms === 'number' && Number.isFinite(b.ms) ? Math.max(0, Math.min(MAX_MS, Math.round(b.ms))) : null;
  if (b.play === true) {
    v.playing = true;
    v.endsAt = ms ? now + ms : 0;
  } else if (b.play === false) {
    v.playing = false;
    v.endsAt = 0;
  } else if (b.timer !== undefined && ms !== null && wasPlaying) {
    v.endsAt = ms ? now + ms : 0;
  } else if (!wasPlaying) {
    v.playing = false;
    v.endsAt = 0;
  }
  if (typeof b.by === 'string') v.by = b.by.slice(0, 40);
  v.rev += 1;
  v.at = now;
  await s.setJSON(STATE, v);
  return reply(view(v, await s.get(SEEN, { type: 'json' }), now));
};
