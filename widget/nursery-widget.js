// Nursery widget for Scriptable (iPhone).
//
// Says it the way the app does: how long since the last feed and when the next one is due, and how long she has been
// awake or asleep and when the next sleep is due. Under that: the last nappy, today's nappies, the room temperature
// and the freezer stash. It goes dark and amber at night, like the app. It only reads, from your own nursery site's
// /api/glance. Tap the widget to open the app.
//
// The times are worked out each time the widget refreshes. The script asks iOS to refresh it every minute, but iOS
// decides how often it really does (usually every few minutes, less when the phone is idle or on low power).
//
// Setup: install Scriptable (free, App Store), make a new script, paste all of this in and name it "Nursery".
// Add a Scriptable widget to the Home Screen (small or medium), long-press it, Edit Widget, and pick the "Nursery"
// script. If you have locked the site with a passcode, put it in PASSCODE below.

const SITE = 'https://nursery.elijahjohnsonaus.workers.dev';   // your nursery site's address, with no slash on the end
const PASSCODE = '';                                           // only if the site is locked
const OPEN_URL = SITE + '/#baby';                              // what tapping the widget opens (this opens Safari; iOS can't open a Home Screen web app from a widget)
const REFRESH_MINUTES = 1;                                     // how soon to ask iOS to refresh (iOS may take longer)

const MIN = 60 * 1000;
const DAY_COLOURS = {
  bg: Color.dynamic(new Color('#F2F3F0'), new Color('#17140F')),
  ink: Color.dynamic(new Color('#1F2A24'), new Color('#F3E9DA')),
  soft: Color.dynamic(new Color('#6B746E'), new Color('#A99B88')),
  accent: Color.dynamic(new Color('#2F7D5B'), new Color('#E0A25A')),
  alert: Color.dynamic(new Color('#C4443C'), new Color('#F0746A')),
};
const NIGHT_COLOURS = {
  bg: new Color('#17140F'), ink: new Color('#F3E9DA'), soft: new Color('#A99B88'),
  accent: new Color('#E0A25A'), alert: new Color('#F0746A'),
};
let C = DAY_COLOURS;

const fm = FileManager.local();
const cachePath = fm.joinPath(fm.documentsDirectory(), 'nursery-glance.json');

async function getData() {
  try {
    // off tells the site where you are (minutes east of UTC), so day and night follow your clock.
    const r = new Request(SITE + '/api/glance?off=' + (-new Date().getTimezoneOffset()));
    r.timeoutInterval = 15;
    if (PASSCODE) r.headers = { 'x-nursery-pass': PASSCODE };
    const d = await r.loadJSON();
    if (!d || d.error || !d.now) throw new Error('bad reply');
    fm.writeString(cachePath, JSON.stringify({ at: Date.now(), d: d }));
    return { d: d, offline: false, at: Date.now() };
  } catch (e) {
    if (fm.fileExists(cachePath)) {
      try { const c = JSON.parse(fm.readString(cachePath)); return { d: c.d, offline: true, at: c.at }; } catch (e2) { /* fall through */ }
    }
    return null;
  }
}

function clock(ms) { const f = new DateFormatter(); f.useShortTimeStyle(); return f.string(new Date(ms)); }
// The app's own style: 45m, 1h 05m.
function dur(ms) {
  const m = Math.floor(Math.max(0, ms) / MIN), h = Math.floor(m / 60), r = m % 60;
  return h ? h + 'h ' + (r < 10 ? '0' : '') + r + 'm' : m + 'm';
}

function fontFor(size, weight) {
  return weight === 'bold' ? Font.boldRoundedSystemFont(size) : weight === 'semi' ? Font.semiboldSystemFont(size) : Font.systemFont(size);
}
function text(parent, s, size, color, weight) {
  const t = parent.addText(String(s));
  t.font = fontFor(size, weight);
  t.textColor = color;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.7;
  return t;
}

// One column, the same shape for feeding and sleep: a small label, the big time, a detail line and what is next.
function column(parent, c) {
  text(parent, c.label, 10, C.soft, 'semi');
  text(parent, c.big, 22, c.bigColor || C.ink, 'bold');
  text(parent, c.line || ' ', 12, C.soft);
  parent.addSpacer(6);
  if (c.tail) text(parent, c.tail, 14, c.tailColor || C.accent, 'bold');
}

function feedColumn(d, now) {
  const f = d.feed;
  if (!f) return { label: 'FEEDS', big: 'None yet', line: ' ' };
  const c = {
    label: f.running ? 'FEEDING NOW' : 'SINCE LAST FEED',
    big: dur(now - (f.running ? f.start : f.endedAt)),
    line: f.type === 'bottle' ? 'Bottle' + (f.ml ? ' ' + f.ml + ' mL' : '') : 'Breast feed',
  };
  if (d.nextFeed && !f.running) {
    if (now < d.nextFeed.due) c.tail = 'Next ' + clock(d.nextFeed.due);
    else { c.tail = 'Overdue ' + dur(now - d.nextFeed.due); c.tailColor = C.alert; }
  }
  return c;
}

// Sleep, said the way the app's sleep strip says it (Today tab): Asleep, Settling, or Awake with the next sleep.
function sleepColumn(d, now) {
  const p = d.plan;
  if (!p) {
    if (!d.sleep) return null;
    return { label: d.sleep.asleep ? 'ASLEEP' : 'AWAKE', big: dur(now - d.sleep.since), line: 'Since ' + clock(d.sleep.since) };
  }
  if (p.state === 'asleep') return { label: 'ASLEEP', big: dur(now - p.since), line: (p.night ? 'Night sleep since ' : 'Since ') + clock(p.since) };
  if (p.state === 'settling') return { label: 'SETTLING', big: dur(now - p.began), line: 'Not asleep yet' };
  if (p.state !== 'awake') return null;
  const c = { label: 'AWAKE', big: dur(now - p.woke) };
  if (p.night) { c.line = 'Night: dark and quiet'; return c; }
  if (now > p.next) {
    c.bigColor = C.alert;
    c.line = 'Usually ' + dur(p.gap);
    c.tail = 'Ready for sleep';
    c.tailColor = C.alert;
    return c;
  }
  c.line = p.bedNext ? 'Next is bedtime' : p.naps !== undefined ? (p.naps === 1 ? '1 nap left' : p.naps + ' naps left') : 'Wind down ' + clock(p.wind);
  c.tail = 'Next sleep ' + clock(p.next);
  return c;
}

// A short label and value on the bottom row.
function chip(parent, label, value) {
  const s = parent.addStack();
  s.layoutHorizontally();
  s.centerAlignContent();
  text(s, label + ' ', 10, C.soft);
  text(s, value, 11, C.ink, 'semi');
}

function build(got, family) {
  const d = got.d, now = Date.now(), w = new ListWidget();
  const night = !!(d.plan && d.plan.night);
  C = night ? NIGHT_COLOURS : DAY_COLOURS;
  w.backgroundColor = C.bg;
  w.setPadding(14, 16, 10, 16);
  const small = family === 'small';
  const feed = feedColumn(d, now), sleep = sleepColumn(d, now);

  if (small) {
    column(w, feed);
    w.addSpacer(6);
    if (sleep) {
      const p = d.plan, over = p && p.state === 'awake' && !p.night && now > p.next;
      const s = w.addStack();
      s.layoutHorizontally();
      text(s, sleep.label.charAt(0) + sleep.label.slice(1).toLowerCase() + ' ', 12, C.soft);
      text(s, sleep.big, 12, over ? C.alert : C.ink, 'semi');
      if (sleep.tail) text(w, sleep.tail, 11, over ? C.alert : C.soft);
    }
    if (d.nappy) text(w, 'Nappy ' + dur(now - d.nappy.at), 11, C.soft);
    if (got.offline) text(w, 'Offline, last seen ' + clock(got.at), 9, C.soft);
    return w;
  }

  const body = w.addStack();
  body.layoutHorizontally();
  body.topAlignContent();
  const left = body.addStack();
  left.layoutVertically();
  column(left, feed);
  body.addSpacer(18);
  if (sleep) {
    const right = body.addStack();
    right.layoutVertically();
    column(right, sleep);
  }
  body.addSpacer();

  w.addSpacer(8);
  const bottom = w.addStack();
  bottom.layoutHorizontally();
  const chips = [];
  if (d.nappy) chips.push(['Nappy', dur(now - d.nappy.at)]);
  chips.push(['Today', d.day.wet + ' wet, ' + d.day.dirty + ' dirty']);
  if (d.room && d.room.age < 30 * MIN) chips.push(['Room', d.room.temp.toFixed(1) + '°C']);
  if (d.stash) chips.push(['Freezer', d.stash.ml + ' mL']);
  chips.forEach(function (c, i) {
    if (i) bottom.addSpacer();
    chip(bottom, c[0], c[1]);
  });
  w.addSpacer();
  text(w, (got.offline ? 'Offline, last seen ' : 'Updated ') + clock(got.at) + (d.baby ? '  ·  ' + d.baby : ''), 9, C.soft);
  return w;
}

function problem() {
  const w = new ListWidget();
  w.backgroundColor = C.bg;
  text(w, 'Nursery', 16, C.ink, 'bold');
  w.addSpacer(4);
  const t = w.addText("Can't reach the site. Check the address and passcode at the top of the script.");
  t.font = Font.systemFont(11);
  t.textColor = C.soft;
  return w;
}

const got = await getData();
const w = got ? build(got, config.widgetFamily || 'medium') : problem();
w.url = OPEN_URL;
w.refreshAfterDate = new Date(Date.now() + REFRESH_MINUTES * MIN);
if (config.runsInWidget) Script.setWidget(w);
else await w.presentMedium();
Script.complete();
