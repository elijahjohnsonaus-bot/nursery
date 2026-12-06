// Works out the small summary the iPhone widget shows (see glance.js). Kept apart, with nothing imported, so it can be
// tested on its own. It follows the app: a feed (breast or bottle) is timed from when it STARTED, so the next feed is
// due one gap after the last one began, and "since last feed" counts from when the baby last stopped feeding.

const MIN = 60 * 1000;
const DAY = 24 * 60 * MIN;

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

// entries: every entry held (an object of id -> entry, or an array). gap: minutes between feeds. stash: the batches.
// room: { temp, hum, at } or null.
export function buildGlance({ entries, gap, baby, stash, room, now }) {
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
    nappy,
    day,
    room: roomOut,
    stash: stashOut,
  };
}
