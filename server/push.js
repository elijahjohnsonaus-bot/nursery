import { env } from 'cloudflare:workers';
import { refuse, reply } from './auth.js';
import { makeVapid, sendPush } from './webpush.js';
import { getStore } from './blobs.js';

// Reminders, sent straight to the phones from this site (no other app needed).
//
// - Each phone that taps Turn on reminders sends its push subscription here, with which kinds it wants: the next
//   feed, nap and bedtime wind-downs, the weekly update and leaps, care (vaccinations and daily reminders) and
//   medicine doses.
//   Overnight ones (10 pm to 6 am) only go to phones that asked for them.
// - What to send and when is worked out on the devices, from the same entries and settings they all share, and
//   posted here as a plan whenever something changes. The newest plan wins (rev is the time of the newest change
//   it was worked out from), so a device that is behind can't replace a newer one.
// - A Durable Object alarm wakes the store at the time of the next reminder, sends it to every phone that wants it,
//   then sets itself for the one after. Each reminder is sent once (they are remembered by id for three days).
// - The VAPID keys that sign every message are made here the first time and kept in the private store.
//
//   GET  /api/push[?endpoint=URL]          { key, subs, names, sub: { prefs } | null, plan: { rev, at, next } }
//   POST /api/push { op: 'subscribe', sub: { endpoint, keys: { p256dh, auth } }, prefs, name }
//   POST /api/push { op: 'prefs', endpoint, prefs }
//   POST /api/push { op: 'unsubscribe', endpoint }
//   POST /api/push { op: 'test', endpoint }                 sends one straight away, answers with the push service's status
//   POST /api/push { op: 'plan', rev, items: [{ id, at, kind, title, body, night }] }

export const KINDS = ['feed', 'sleep', 'leap', 'care', 'med'];
const MAX_BODY = 200_000;
const MAX_ITEMS = 300;
const MAX_SUBS = 20;
const LATE = 10 * 60000;          // a reminder more than 10 minutes late is skipped, not sent
const EARLY = 20000;              // sent up to 20 seconds early, so an alarm a moment early still counts
const KEEP_SENT = 3 * 86400000;
const TTL = { feed: 1800, sleep: 1200, leap: 86400, care: 43200, med: 3600, chat: 86400, zz: 1800 };
const DEFAULT_PREFS = { feed: true, sleep: true, leap: true, care: true, med: true, chat: true, zz: true, night: false };

const stub = () => env.STORE.getByName('nursery-push', { locationHint: 'oc' });
const isStr = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max;
const B64U = /^[A-Za-z0-9_-]+$/;

function cleanPrefs(p) {
  const out = { ...DEFAULT_PREFS };
  if (p && typeof p === 'object') for (const k of Object.keys(DEFAULT_PREFS)) if (typeof p[k] === 'boolean') out[k] = p[k];
  return out;
}

function cleanSub(s) {
  if (!s || typeof s !== 'object' || !isStr(s.endpoint, 1000) || !/^https:\/\//.test(s.endpoint)) return null;
  const k = s.keys || {};
  if (!isStr(k.p256dh, 200) || !isStr(k.auth, 100) || !B64U.test(k.p256dh) || !B64U.test(k.auth)) return null;
  return { endpoint: s.endpoint, keys: { p256dh: k.p256dh, auth: k.auth } };
}

function cleanItems(list) {
  if (!Array.isArray(list)) return null;
  const out = [];
  for (const i of list.slice(0, MAX_ITEMS)) {
    if (!i || typeof i !== 'object' || !isStr(i.id, 80) || !Number.isFinite(i.at) || !KINDS.includes(i.kind) || !isStr(i.title, 80)) continue;
    const item = { id: i.id, at: Math.round(i.at), kind: i.kind, title: i.title, body: typeof i.body === 'string' ? i.body.slice(0, 240) : '', night: i.night === true };
    if (isStr(i.dose, 64)) item.dose = i.dose;   // the log entry that makes this reminder pointless
    out.push(item);
  }
  return out;
}

export default async (req) => {
  const no = await refuse(req);
  if (no) return no;
  const url = new URL(req.url);

  if (req.method === 'GET') return reply(await stub().push('info', { origin: url.origin, endpoint: url.searchParams.get('endpoint') || '' }));
  if (req.method !== 'POST') return reply({ error: 'method' }, 405);

  let body;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return reply({ error: 'too-big' }, 413);
    body = JSON.parse(text);
  } catch {
    return reply({ error: 'bad-json' }, 400);
  }
  const op = body && body.op;

  if (op === 'subscribe') {
    const sub = cleanSub(body.sub);
    if (!sub) return reply({ error: 'bad-subscription' }, 400);
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 40) : '';
    return reply(await stub().push('subscribe', { origin: url.origin, sub, prefs: cleanPrefs(body.prefs), name }));
  }
  if (op === 'prefs' || op === 'unsubscribe' || op === 'test') {
    if (!isStr(body.endpoint, 1000)) return reply({ error: 'bad-endpoint' }, 400);
    return reply(await stub().push(op, { origin: url.origin, endpoint: body.endpoint, prefs: cleanPrefs(body.prefs) }));
  }
  if (op === 'plan') {
    const items = cleanItems(body.items);
    if (!items || !Number.isFinite(body.rev)) return reply({ error: 'bad-plan' }, 400);
    return reply(await stub().push('plan', { origin: url.origin, rev: body.rev, items }));
  }
  return reply({ error: 'bad-op' }, 400);
};

// ---------- inside the Durable Object (store.js), one call at a time ----------

const enc = new TextEncoder();
const dec = new TextDecoder();
async function read(store, keys) {
  const got = await store.getMany(keys);
  const out = {};
  keys.forEach((k, i) => { out[k] = got[i] ? JSON.parse(dec.decode(got[i])) : null; });
  return out;
}
const write = (store, key, value) => store.put(key, enc.encode(JSON.stringify(value)).buffer);

export async function idOf(endpoint) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(endpoint)));
  return Array.from(h.slice(0, 10), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function vapidOf(store, origin) {
  const { vapid } = await read(store, ['vapid']);
  if (vapid) return vapid;
  const made = await makeVapid();
  made.subject = origin.startsWith('https://') ? origin : 'mailto:reminders@example.com';
  await write(store, 'vapid', made);
  return made;
}

// The next time the alarm needs to go off, or null.
function nextAt(plan, sent, now) {
  let next = null;
  for (const i of (plan && plan.items) || []) {
    if (sent[i.id] || i.at < now - LATE) continue;
    const at = Math.max(i.at - EARLY, now);
    if (next === null || at < next) next = at;
  }
  return next;
}

async function schedule(store, plan, sent) {
  const at = nextAt(plan, sent || {}, Date.now());
  await store.setAlarm(at);
  return at;
}

function wants(sub, item) {
  const p = sub.prefs || DEFAULT_PREFS;
  return p[item.kind] !== false && (!item.night || p.night === true);
}

async function deliver(vapid, sub, item) {
  try {
    const chat = item.kind === 'chat';
    return await sendPush(sub, { title: item.title, body: item.body, tag: item.kind, url: chat ? '/#chat' : '/#baby' }, vapid, vapid.subject,
      { ttl: TTL[item.kind] || 3600, urgency: chat || item.kind === 'zz' || item.kind === 'feed' || item.kind === 'sleep' || item.kind === 'med' ? 'high' : 'normal', topic: chat ? '' : item.kind });
  } catch {
    return 0;
  }
}

export async function pushOp(store, op, a) {
  if (op === 'info') {
    const vapid = await vapidOf(store, a.origin);
    const { subs, plan, sent } = await read(store, ['subs', 'plan', 'sent']);
    const list = Object.values(subs || {});
    const mine = a.endpoint ? (subs || {})[await idOf(a.endpoint)] : null;
    return {
      key: vapid.publicKey, subs: list.length, names: list.map((s) => s.name || 'A phone'),
      sub: mine ? { prefs: mine.prefs, name: mine.name } : null,
      plan: plan ? { rev: plan.rev, at: plan.at, next: nextAt(plan, sent || {}, Date.now()) } : null,
    };
  }

  if (op === 'subscribe') {
    await vapidOf(store, a.origin);
    const id = await idOf(a.sub.endpoint);
    const { subs } = await read(store, ['subs']);
    const all = subs || {};
    if (!all[id] && Object.keys(all).length >= MAX_SUBS) return { error: 'full' };
    all[id] = { ...a.sub, prefs: a.prefs, name: a.name, at: Date.now() };
    await write(store, 'subs', all);
    return { ok: true, id };
  }

  if (op === 'prefs' || op === 'unsubscribe') {
    const id = await idOf(a.endpoint);
    const { subs } = await read(store, ['subs']);
    const all = subs || {};
    if (!all[id]) return { ok: true, missing: true };
    if (op === 'prefs') all[id].prefs = a.prefs; else delete all[id];
    await write(store, 'subs', all);
    return { ok: true };
  }

  if (op === 'test') {
    const vapid = await vapidOf(store, a.origin);
    const { subs } = await read(store, ['subs']);
    const sub = (subs || {})[await idOf(a.endpoint)];
    if (!sub) return { error: 'not-subscribed' };
    const status = await deliver(vapid, sub, { kind: 'care', title: 'Reminders are on', body: 'This phone will get the reminders you ticked.' });
    if (status === 404 || status === 410) {
      const fresh = (await read(store, ['subs'])).subs || {};
      delete fresh[await idOf(a.endpoint)];
      await write(store, 'subs', fresh);
    }
    return { ok: status >= 200 && status < 300, status };
  }

  // A family chat message (chat.js): to every phone with reminders on, except the one that sent it and any that
  // have the app open right now (they see it there). Day or night, since someone wrote it on purpose.
  if (op === 'chat') {
    const { subs, vapid } = await read(store, ['subs', 'vapid']);
    if (!subs || !vapid) return { ok: true, sent: 0 };
    const skip = new Set(a.skip || []), gone = [];
    let sent = 0;
    for (const [id, sub] of Object.entries(subs)) {
      if (skip.has(id) || (sub.prefs && sub.prefs.chat === false)) continue;
      const status = await deliver(vapid, sub, { kind: 'chat', title: a.who, body: a.text.slice(0, 240) });
      if (status === 404 || status === 410) gone.push(id); else if (status >= 200 && status < 300) sent++;
    }
    if (gone.length) {
      const all = (await read(store, ['subs'])).subs || {};
      for (const id of gone) delete all[id];
      await write(store, 'subs', all);
    }
    return { ok: true, sent };
  }

  // She fell asleep or woke up (zz.js): to every phone with reminders on except the one that logged it. Overnight
  // (10 pm to 6 am) only to phones that ticked "Overnight too", like the reminders.
  if (op === 'zz') {
    const { subs, vapid } = await read(store, ['subs', 'vapid']);
    if (!subs || !vapid) return { ok: true, sent: 0 };
    const gone = [];
    let sent = 0;
    for (const [id, sub] of Object.entries(subs)) {
      const p = sub.prefs || DEFAULT_PREFS;
      if (id === a.skip || p.zz === false || (a.night && p.night !== true)) continue;
      const status = await deliver(vapid, sub, { kind: 'zz', title: a.title, body: a.body });
      if (status === 404 || status === 410) gone.push(id); else if (status >= 200 && status < 300) sent++;
    }
    if (gone.length) {
      const all = (await read(store, ['subs'])).subs || {};
      for (const id of gone) delete all[id];
      await write(store, 'subs', all);
    }
    return { ok: true, sent };
  }

  if (op === 'plan') {
    const { plan, sent } = await read(store, ['plan', 'sent']);
    if (plan && plan.rev > a.rev) return { ok: false, older: true, rev: plan.rev };
    const next = { rev: a.rev, at: Date.now(), items: a.items };
    await write(store, 'plan', next);
    const at = await schedule(store, next, sent);
    return { ok: true, next: at };
  }

  return { error: 'bad-op' };
}

// The alarm: send whatever is due, then set the alarm for the next one.
// Dose reminders repeat until the dose is logged. The phone that logs it may be closed before it can send the new
// list of reminders, so look at the log itself. If that can't be read, remind anyway.
async function loggedDoses(due) {
  const out = new Set();
  if (!due.some((i) => i.dose)) return out;
  try {
    const state = await getStore({ name: 'baby-entries', consistency: 'strong' }).get('state.json', { type: 'json' });
    for (const i of due) {
      const e = i.dose && state && state.entries && state.entries[i.dose];
      if (e && !e.deleted) out.add(i.dose);
    }
  } catch (e) { console.error('reminders: could not read the log', e && e.stack || e); }
  return out;
}

export async function pushAlarm(store) {
  const now = Date.now();
  const { plan, subs, sent, vapid } = await read(store, ['plan', 'subs', 'sent', 'vapid']);
  if (!plan || !vapid) return;
  const done = sent || {};
  const due = plan.items.filter((i) => !done[i.id] && i.at <= now + EARLY && i.at >= now - LATE);
  const gone = new Set();
  const list = Object.entries(subs || {});
  const logged = await loggedDoses(due);
  for (const item of due) {
    if (item.dose && logged.has(item.dose)) continue;
    for (const [id, sub] of list) {
      if (gone.has(id) || !wants(sub, item)) continue;
      const status = await deliver(vapid, sub, item);
      if (status === 404 || status === 410) gone.add(id);
    }
  }
  // Read again before writing: a phone may have subscribed while the messages were going out.
  const fresh = await read(store, ['sent', 'subs', 'plan']);
  const keep = {};
  for (const [id, t] of Object.entries(fresh.sent || {})) if (t > now - KEEP_SENT) keep[id] = t;
  for (const item of due) keep[item.id] = now;
  await write(store, 'sent', keep);
  if (gone.size) {
    const all = fresh.subs || {};
    for (const id of gone) delete all[id];
    await write(store, 'subs', all);
  }
  await schedule(store, fresh.plan || plan, keep);
}
