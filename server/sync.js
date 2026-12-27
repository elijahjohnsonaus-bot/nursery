import { env } from 'cloudflare:workers';
import { refuse, reply, jsonHeaders } from './auth.js';

// The baby tracker's data (feeds, bottles, nappies, sleep, pumping, growth, medicine, moods, temperatures,
// vaccinations, firsts, play, notes), shared by the Echo, a laptop and every phone.
//
// - Open unless NURSERY_PASSCODE is set on the Worker, which locks it (like everything else here).
// - Every entry has an id. An incoming entry wins only if it is strictly newer (its `updated` time) than
//   the copy held here, so sending the same entry twice is harmless and the newest edit wins.
// - The server numbers each change (`srv`). A device asks for everything after the last number it saw.
// - The device keeps an outbox and only clears an entry once the id comes back in `ack`, so nothing is
//   lost on a dropped connection.
//
//   GET  /api/sync?since=N      { seq, entries: [changed after N], ack: [] }
//   GET  /api/sync?health       { ok: true }
//   POST /api/sync              body { since, entries: [...] }  ->  { seq, entries, ack: [ids held] }

const MAX_BODY = 2_000_000;
const MAX_ENTRIES = 500;

// The list lives in the 'baby-entries' Durable Object (store.js), which does the merging and the answer itself.
const store = () => env.STORE.getByName('baby-entries', { locationHint: 'oc' });
const answer = (text) => new Response(text, { status: 200, headers: jsonHeaders });

function sanitise(e) {
  if (!e || typeof e !== 'object' || Array.isArray(e)) return null;
  if (typeof e.id !== 'string' || e.id.length < 6 || e.id.length > 64) return null;
  if (typeof e.type !== 'string' || e.type.length > 24) return null;
  const out = {};
  for (const [k, v] of Object.entries(e)) {
    if (k === 'srv') continue; // the server owns this field
    out[k] = typeof v === 'string' && v.length > 2000 ? v.slice(0, 2000) : v;
  }
  if (typeof out.updated !== 'number' || !Number.isFinite(out.updated)) out.updated = Date.now();
  return out;
}

export default async (req) => {
  const no = await refuse(req);
  if (no) return no;

  if (req.method === 'GET') {
    const url = new URL(req.url);
    if (url.searchParams.get('health') !== null) return reply({ ok: true });
    return answer(await store().syncEntries(Number(url.searchParams.get('since') || 0) || 0, []));
  }

  if (req.method !== 'POST') return reply({ error: 'method' }, 405);

  let body;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return reply({ error: 'too-big' }, 413);
    body = JSON.parse(text);
  } catch {
    return reply({ error: 'bad-json' }, 400);
  }

  const since = Number(body && body.since) || 0;
  const incoming = body && Array.isArray(body.entries) ? body.entries.map(sanitise).filter(Boolean).slice(0, MAX_ENTRIES) : [];

  // Who sent this, for the asleep and woke-up notifications (zz.js): the phone's push address (so it is skipped),
  // its "Logged as" name and its minutes east of UTC.
  const b = body || {};
  const meta = {
    ep: typeof b.ep === 'string' && /^https:\/\//.test(b.ep) && b.ep.length <= 1000 ? b.ep : '',
    who: typeof b.by === 'string' ? b.by.replace(/\s+/g, ' ').trim().slice(0, 40) : '',
    off: Number.isInteger(b.off) && Math.abs(b.off) <= 840 ? b.off : null,
  };

  return answer(await store().syncEntries(since, incoming, incoming.length ? meta : null));
};
