// Works out the small summary the iPhone widget shows (see glance.js). Kept apart, with nothing imported, so it can be
// tested on its own. It follows the app: a feed (breast or bottle) is timed from when it STARTED, so the next feed is
// due one gap after the last one began, and "since last feed" counts from when it began too. A top-up (a breast feed or
// a bottle of 30 mL or less) within an hour of the one before it counts from the first.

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
const sleepLen = (e, now) => Math.max(0, (e.end || now) - (e.fell || e.start));
// Settling that never turned into sleep (still settling, or stopped before she dropped off) is awake time, so it is
// left out of every sleep figure, the same as noSleep / realSleep in index.html.
const realSleep = (e) => e.type === 'sleep' && !(e.settling && !e.fell);
// How things are counted, the same as index.html (v67): a top-up (a breast feed, or a bottle of 30 mL or less) that
// starts within an hour of the start of the feed before it is part of that feed; day sleeps with NAP_JOIN or less
// awake between them are one nap, and that stir isn't an awake time.
const NAP_JOIN = 20 * MIN;
const topUp = (e) => e.type === 'breast' || !(num(e.ml) && e.ml > 30);
function feedHeads(all) {
  const heads = new Set();
  let head = null;
  for (const e of all.filter(isFeed).sort((a, b) => a.start - b.start)) {
    if (head && e.start - head.start < HOUR && topUp(e)) continue;
    head = e; heads.add(e);
  }
  return heads;
}

function wakeBand(days) {
  if (typeof days !== 'number') return null;
  const w = Math.max(0, days) / 7;
  return WAKE.find((b) => w < b.to) || WAKE[WAKE.length - 1];
}

// Bedtime learnt from the last week of nights: the usual time the first long sleep after 5 pm starts.
function sleepLearn(all, now, off) {
  const from = now - 7 * DAY;
  const list = all.filter((e) => realSleep(e) && e.end && !e.running && e.start >= from && e.start < now)
    .sort((a, b) => a.start - b.start);
  const beds = {};
  for (const e of list) {
    const len = sleepLen(e, now), at = e.fell || e.start;
    if (hourOf(at, off) >= 17 && len >= 3 * HOUR) {
      const k = day0(at, off);
      if (!(k in beds)) beds[k] = minutesOf(at, off);
    }
  }
  const b = Object.keys(beds).map((k) => beds[k]);
  return { bed: b.length >= 3 ? median(b) : null };
}

// Her own averages, worked out the way the app's Stats tab does (statDay and sleepAvg in index.html), so the widget
// shows the same numbers as the app. A day runs from 8 am to the night's start: bedtime (Settings, else learnt, else
// 8 pm; anything before 4 pm counts as 8 pm), or earlier if she went down in the hour before it and slept on past it.
const NIGHT_TO = 8;
function sleepAvg(all, now, off, bed, learntBed) {
  let m = HHMM.test(bed) ? (+bed.slice(0, 2)) * 60 + (+bed.slice(3)) : learntBed !== null ? Math.round(learntBed / 5) * 5 : null;
  if (m === null || m < 16 * 60) m = 20 * 60;
  const sleeps = all.filter((e) => realSleep(e) && e.end && !e.running).sort((a, b) => (a.fell || a.start) - (b.fell || b.start));
  const nightStart = (d) => {
    const b = d + m * MIN;
    let f = b;
    for (const e of all) {
      if (!realSleep(e)) continue;
      const s = e.fell || e.start;
      if (s >= b - HOUR && s < f && (e.end || now) >= b + 30 * MIN) f = s;
    }
    return f;
  };
  const dayOf = (d) => {
    const morning = d + NIGHT_TO * HOUR, to = nightStart(d), gaps = [];
    let naps = 0, napSum = 0, sleep = 0, prev = null, last = null;
    for (const e of sleeps) {
      const st = e.fell || e.start;
      if (st >= morning && st < to) {
        if (last && st - last.end <= NAP_JOIN) { last.end = Math.max(last.end, e.end); napSum += sleepLen(e, now); }
        else { naps++; napSum += sleepLen(e, now); last = { end: e.end }; }
      }
      if (prev && prev.end >= morning && prev.end < to && st < to) { const g = st - prev.end; if (g > NAP_JOIN && g <= 6 * HOUR) gaps.push(g); }
      prev = e;
    }
    // Any sleep at all from the night before through the day (Stats leaves out days with none).
    const from = nightStart(d - DAY);
    for (const e of all) if (realSleep(e)) { const s = Math.max(e.fell || e.start, from), en = Math.min(e.end || now, to, now); if (en > s) sleep += en - s; }
    return { gaps, naps, napSum, sleep };
  };
  const t = day0(now, off), memo = {};
  const over = (n) => {
    const r = { days: n, gapDays: 0, gapSum: 0, gaps: [], napN: 0, napSum: 0, napDays: 0, napsSum: 0 };
    for (let i = 1; i <= n; i++) {
      const d = t - i * DAY, x = memo[d] || (memo[d] = dayOf(d));
      if (x.gaps.length) { r.gapDays++; r.gapSum += x.gaps.reduce((s, v) => s + v, 0) / x.gaps.length; r.gaps.push(...x.gaps); }
      if (x.sleep > 0) { r.napDays++; r.napsSum += x.naps; r.napN += x.naps; r.napSum += x.napSum; }
    }
    return r;
  };
  const out = { gap: null, spread: null, nap: null };
  let w = over(7);
  if (w.gaps.length < 4) { const w2 = over(14); if (w2.gaps.length >= 4) w = w2; }
  if (w.gaps.length >= 4) {
    out.gap = w.gapSum / w.gapDays;
    const mean = w.gaps.reduce((s, v) => s + v, 0) / w.gaps.length;
    out.spread = Math.sqrt(w.gaps.reduce((s, v) => s + (v - mean) * (v - mean), 0) / w.gaps.length);
  }
  let n = over(7);
  if (n.napN < 3) { const n2 = over(14); if (n2.napN >= 3) n = n2; }
  if (n.napN >= 3) out.nap = n.napSum / n.napN;
  return out;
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
  const avg = sleepAvg(all, now, off, bed, learn.bed);
  const p = { learned: avg.gap !== null, napLearned: avg.nap !== null, lo, hi };
  p.gap = avg.gap !== null ? avg.gap : mid;
  p.napLen = avg.nap !== null ? avg.nap : (days < 56 ? 45 : days < 182 ? 60 : 75) * MIN;
  const half = avg.spread !== null ? clamp(avg.spread, 10 * MIN, 30 * MIN) : (hi - lo) / 2;
  const bedMin = HHMM.test(bed) ? (+bed.slice(0, 2)) * 60 + (+bed.slice(3)) : learn.bed !== null ? Math.round(learn.bed / 5) * 5 : (days >= 84 ? 19 * 60 : null);
  p.bed = bedMin === null ? null : day0(now, off) + bedMin * MIN;
  const h = hourOf(now, off);
  p.night = p.bed !== null ? (now >= p.bed || h < 6) : (h >= 21 || h < 6);

  const sleeps = all.filter((e) => e.type === 'sleep');
  const run = sleeps.filter((e) => e.running).sort((a, b) => b.start - a.start)[0];
  let last = null;
  for (const e of sleeps) if (realSleep(e) && e.end && (!last || e.end > last.end)) last = e;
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
  p.from = p.next - half;
  p.to = p.next + half;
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
  // The feed the timing counts from, the same as the app: a feed that starts within an hour of the one before it is a
  // top-up, so the next feed and "since last feed" both count from the first of them.
  let anchor = lastFeed;
  if (lastFeed) {
    const feeds = all.filter(isFeed).sort((a, b) => b.start - a.start);
    // A top-up is a breast feed or a bottle of 30 mL or less; a bigger bottle is a feed of its own.
    for (const e of feeds) { if (e === lastFeed) continue; if (anchor.start - e.start < HOUR && topUp(anchor)) anchor = e; else break; }
  }
  const feed = lastFeed && {
    type: lastFeed.type,
    start: lastFeed.start,
    // What "since last feed" counts from: when the feed started. Widgets pasted before v55 read endedAt for that,
    // so it carries the start too, and stoppedAt has when the baby actually stopped.
    since: anchor.start,
    endedAt: anchor.start,
    stoppedAt: feedEnded(lastFeed, now),
    running: !!lastFeed.running,
    ml: lastFeed.type === 'bottle' && num(lastFeed.ml) && lastFeed.ml > 0 ? lastFeed.ml : null,
  };

  const lastSleep = newest(all, (e) => realSleep(e) || (e.type === 'sleep' && e.running));
  const sleep = lastSleep && (lastSleep.running
    ? (realSleep(lastSleep) ? { asleep: true, since: lastSleep.fell || lastSleep.start } : { asleep: false, settling: true, since: lastSleep.start })
    : { asleep: false, since: num(lastSleep.end) ? lastSleep.end : lastSleep.start });

  const lastNappy = newest(all, (e) => e.type === 'nappy');
  const nappy = lastNappy && { at: lastNappy.start, wet: !!lastNappy.wet, dirty: !!lastNappy.dirty };

  // The last 24 hours (not since 12 am), whatever the name says: widgets show it as "Last 24 h".
  const day = { feeds: 0, wet: 0, dirty: 0 }, heads = feedHeads(all);
  for (const e of all) {
    if (e.start < now - DAY) continue;
    if (heads.has(e)) day.feeds++;
    else if (e.type === 'nappy') { if (e.wet) day.wet++; if (e.dirty) day.dirty++; }
  }

  // The last 24 hours as marks along one line (the app's ribbon), for the widget's bigger sizes: sleeps as [from, to],
  // feeds and nappies by when they started, all real times. Settling isn't sleep, the same as on the ribbon.
  const last24 = { sleepMs: 0, sleeps: [], feeds: [], wet: [], dirty: [] };
  for (const e of all.slice().sort((a, b) => a.start - b.start)) {
    if (realSleep(e) && (e.running || num(e.end))) {
      const a = Math.max(e.fell || e.start, now - DAY), b = Math.min(e.running ? now : e.end, now);
      if (b > a) { last24.sleeps.push([a, e.running ? null : b]); last24.sleepMs += b - a; }   // null: still asleep
    } else if (e.start >= now - DAY) {
      if (isFeed(e)) last24.feeds.push(e.start);
      else if (e.type === 'nappy') { if (e.wet) last24.wet.push(e.start); if (e.dirty) last24.dirty.push(e.start); }
    }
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
    nextFeed: feed ? { due: anchor.start + gapMin * MIN, gapMin } : null,
    sleep,
    plan: sleepPlan({ all, now, off: num(off) && Math.abs(off) <= 840 ? off : 0, ...(age || {}) }),
    settle: settleNow(all, zplan),
    nappy,
    day,
    last24,
    room: roomOut,
    stash: stashOut,
  };
}
