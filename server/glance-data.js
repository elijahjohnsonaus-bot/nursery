// Works out the small summary the iPhone widget shows (see glance.js). Kept apart, with nothing imported, so it can be
// tested on its own. It follows the app: a feed (breast or bottle) is timed from when it STARTED, so the next feed is
// due one gap after the last one began, and "since last feed" counts from when the baby last stopped feeding.

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

const isFeed = (e) => e.type === 'breast' || e.type === 'bottle';
const num = (v) => typeof v === 'number' && Number.isFinite(v);

// When the baby last stopped feeding (the same rule the app uses).
function feedEnded(e, now) {
  if (e.running) return e.paused && num(e.pausedAt) ? e.pausedAt : now;
  if (e.type === 'breast' && num(e.end) && e.pauseMs === undefined) {
    // A feed saved before Pause existed: if its side timers add up to far less than start to finish, it was over when they stopped.
    const on = (e.leftMs || 0) + (e.rightMs || 0);
    if (on > 0 && e.end - e.start - on > 10 * MIN) return e.start + on;
  }
  return num(e.end) ? e.end : e.start;
}

const newest = (list, test) => {
  let best = null;
  for (const e of list) if (test(e) && (!best || e.start > best.start)) best = e;
  return best;
};


// ---- sleep: the same plan the app's sleep strip shows (sleepPlan in index.html), so the widget can say it the same way.
// Awake times by age in weeks (to = up to that age), minutes. Keep in step with WAKE in guide.js (a test checks they match).
export const WAKE = [
  { to: 4, lo: 35, hi: 60 }, { to: 8, lo: 45, hi: 75 }, { to: 12, lo: 60, hi: 90 }, { to: 16, lo: 75, hi: 120 },
  { to: 26, lo: 105, hi: 150 }, { to: 39, lo: 120, hi: 180 }, { to: 52, lo: 150, hi: 240 }, { to: 78, lo: 180, hi: 300 },
  { to: 999, lo: 300, hi: 360 },
];
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const YMD = /^(\d{4})-(\d{2})-(\d{2})$/;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const median = (a) => {
  if (!a.length) return null;
  const s = a.slice().sort((x, y) => x - y), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
// The phone's own clock decides what is day and night, so everything local works on the time shifted by off minutes
// (east of UTC, such as 660 for Sydney in summer) and is read with the UTC getters.
const shifted = (ms, off) => new Date(ms + off * MIN);
const hourOf = (ms, off) => shifted(ms, off).getUTCHours();
const minutesOf = (ms, off) => { const d = shifted(ms, off); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
const day0 = (ms, off) => Math.floor((ms + off * MIN) / DAY) * DAY - off * MIN;   // the real time of local midnight
const dayTime = (ms, off) => { const h = hourOf(ms, off); return h >= 6 && h < 19; };
const sleepLen = (e, now) => Math.max(0, (e.end || now) - (e.fell || e.start));

function wakeBand(days) {
  if (typeof days !== 'number') return null;
  const w = Math.max(0, days) / 7;
  return WAKE.find((b) => w < b.to) || WAKE[WAKE.length - 1];
}

// The last week of sleeps: the usual awake time between daytime sleeps, the usual nap, and the usual bedtime.
function sleepLearn(all, now, off) {
  const from = now - 7 * DAY;
  const list = all.filter((e) => e.type === 'sleep' && e.end && !e.running && e.start >= from && e.start < now)
    .sort((a, b) => a.start - b.start);
  const gaps = [], naps = [], beds = {};
  for (let i = 0; i < list.length; i++) {
    const e = list[i], len = sleepLen(e, now), at = e.fell || e.start;
    if (dayTime(at, off) && len >= 10 * MIN && len <= 4 * HOUR) naps.push(len);
    if (i > 0 && dayTime(list[i - 1].end, off)) {
      const g = at - list[i - 1].end;
      if (g >= 15 * MIN && g <= 6 * HOUR) gaps.push(g);
    }
    if (hourOf(at, off) >= 17 && len >= 3 * HOUR) {
      const k = day0(at, off);
      if (!(k in beds)) beds[k] = minutesOf(at, off);
    }
  }
  const b = Object.keys(beds).map((k) => beds[k]);
  return { gap: gaps.length >= 4 ? median(gaps) : null, nap: naps.length >= 3 ? median(naps) : null, bed: b.length >= 3 ? median(b) : null };
}

// state: awake, asleep, settling or unknown. Null when the baby's age isn't set (no awake times to go by).
export function sleepPlan({ all, now, off = 0, dob = '', due = '', basis = 'due', bed = '' }) {
  const ymd = (v) => (typeof v === 'string' && YMD.test(v) ? v : '');
  const d1 = ymd(dob), d2 = ymd(due), from = basis !== 'birth' && d2 ? d2 : d1;
  if (!from) return null;
  const [y, m, d] = from.split('-').map(Number);
  const days = Math.round((day0(now, off) + off * MIN - Date.UTC(y, m - 1, d)) / DAY);
  const band = wakeBand(days);
  const learn = sleepLearn(all, now, off), lo = band.lo * MIN, hi = band.hi * MIN, mid = (lo + hi) / 2;
  const p = { learned: !!learn.gap, lo, hi };
  p.gap = learn.gap ? clamp(learn.gap * 0.6 + mid * 0.4, lo * 0.85, hi * 1.15) : mid;
  p.napLen = learn.nap || (days < 56 ? 45 : days < 182 ? 60 : 75) * MIN;
  const bedMin = HHMM.test(bed) ? (+bed.slice(0, 2)) * 60 + (+bed.slice(3)) : learn.bed !== null ? Math.round(learn.bed / 5) * 5 : (days >= 84 ? 19 * 60 : null);
  p.bed = bedMin === null ? null : day0(now, off) + bedMin * MIN;
  const h = hourOf(now, off);
  p.night = p.bed !== null ? (now >= p.bed || h < 6) : (h >= 21 || h < 6);

  const sleeps = all.filter((e) => e.type === 'sleep');
  const run = sleeps.filter((e) => e.running).sort((a, b) => b.start - a.start)[0];
  let last = null;
  for (const e of sleeps) if (e.end && (!last || e.end > last.end)) last = e;
  if (run) {
    p.state = run.settling ? 'settling' : 'asleep';
    p.since = run.fell || run.start;
    p.began = run.start;
    if (!p.night) p.wake = p.since + p.napLen;
    return p;
  }
  if (!last || now - last.end > 12 * HOUR) { p.state = 'unknown'; return p; }
  p.state = 'awake';
  p.woke = last.end;
  p.next = last.end + p.gap;
  p.wind = p.next - 10 * MIN;
  if (p.bed !== null && !p.night) {
    const room = p.bed - p.next - p.napLen - p.gap;
    if (room < -30 * MIN) { p.naps = 0; p.bedNext = true; }
    else p.naps = 1 + Math.max(0, Math.floor(room / (p.gap + p.napLen)));
  }
  return p;
}

// ---- the settling timer from the Sleep plan (zpPhase in index.html), so the Lock Screen can show the next check.
// Waits for Supported Accelerated, in seconds. Keep in step with ZP_SETS in index.html.
export const ZP_SETS = { std: [30, 60, 120, 180, 240], slow: [30, 60, 90, 120, 150, 180, 210, 240], long: [120, 240, 360, 480, 600] };
const ZP_NAMES = { sa: 'Supported Accelerated', qf: 'Quick Fade', sf: 'Slow Fade' };
export function settleNow(all, zplan) {
  const e = all.filter((x) => x.type === 'sleep' && x.running && x.settling).sort((a, b) => b.start - a.start)[0];
  if (!e) return null;
  const t = e.zt && typeof e.zt === 'object' ? e.zt : {}, m = ZP_NAMES[t.m] ? t.m : ZP_NAMES[e.zm] ? e.zm : '';
  const at = num(t.at) ? t.at : e.start;
  let phase = 'settling', len = 0;
  if (m === 'sa') {
    const w = ZP_SETS[zplan && zplan.set] || ZP_SETS.std, i = Number.isInteger(t.i) && t.i >= 0 ? t.i : 0;
    phase = t.ph === 'wait' ? 'wait' : t.ph === 'cuddle' ? 'cuddle' : 'go';
    len = phase === 'wait' ? w[Math.min(i, w.length - 1)] * 1000 : phase === 'cuddle' ? 2 * MIN : 0;
  } else if (m === 'qf') {
    phase = t.ph === 'cuddle' ? 'cuddle' : 'pat';
    len = (phase === 'cuddle' ? 2 : 10) * MIN;
  }
  // phaseEnds: when the wait, pat or cuddle is up (null when nothing is timed, such as "go in now" or Slow Fade).
  return { method: m, name: m ? ZP_NAMES[m] : '', since: e.start, phase, phaseAt: at, phaseEnds: len ? at + len : null, checks: num(t.ck) ? t.ck : 0 };
}

// entries: every entry held (an object of id -> entry, or an array). gap: minutes between feeds. stash: the batches.
// room: { temp, hum, at } or null. off: the phone's minutes east of UTC. age: { dob, due, basis, bed } from the settings.
export function buildGlance({ entries, gap, baby, stash, room, now, off, age, zplan }) {
  const all = (Array.isArray(entries) ? entries : Object.values(entries || {}))
    .filter((e) => e && typeof e === 'object' && !e.deleted && num(e.start) && e.start > 0 && e.start <= now + MIN);

  const gapMin = num(gap) && gap >= 30 && gap <= 720 ? Math.round(gap) : 180;

  const lastFeed = newest(all, isFeed);
  const feed = lastFeed && {
    type: lastFeed.type,
    start: lastFeed.start,
    endedAt: feedEnded(lastFeed, now),
    running: !!lastFeed.running,
    ml: lastFeed.type === 'bottle' && num(lastFeed.ml) && lastFeed.ml > 0 ? lastFeed.ml : null,
  };

  const lastSleep = newest(all, (e) => e.type === 'sleep');
  const sleep = lastSleep && (lastSleep.running
    ? { asleep: true, since: lastSleep.start }
    : { asleep: false, since: num(lastSleep.end) ? lastSleep.end : lastSleep.start });

  const lastNappy = newest(all, (e) => e.type === 'nappy');
  const nappy = lastNappy && { at: lastNappy.start, wet: !!lastNappy.wet, dirty: !!lastNappy.dirty };

  const day = { feeds: 0, wet: 0, dirty: 0 };
  for (const e of all) {
    if (e.start < now - DAY) continue;
    if (isFeed(e)) day.feeds++;
    else if (e.type === 'nappy') { if (e.wet) day.wet++; if (e.dirty) day.dirty++; }
  }

  let stashOut = null;
  if (Array.isArray(stash)) {
    let ml = 0;
    let bags = 0;
    for (const b of stash) {
      if (b && num(b.ml) && num(b.n)) { ml += b.ml * b.n; bags += b.n; }
    }
    if (bags > 0) stashOut = { ml, bags };
  }

  const roomOut = room && num(room.temp) && num(room.at)
    ? { temp: room.temp, hum: num(room.hum) ? room.hum : null, age: Math.max(0, now - room.at) }
    : null;

  return {
    now,
    baby: typeof baby === 'string' && baby.trim() ? baby.trim().slice(0, 40) : '',
    feed,
    nextFeed: feed ? { due: feed.start + gapMin * MIN, gapMin } : null,
    sleep,
    plan: sleepPlan({ all, now, off: num(off) && Math.abs(off) <= 840 ? off : 0, ...(age || {}) }),
    settle: settleNow(all, zplan),
    nappy,
    day,
    room: roomOut,
    stash: stashOut,
  };
}
