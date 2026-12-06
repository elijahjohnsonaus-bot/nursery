// Nursery widget for Scriptable (iPhone).
//
// Shows the time since the last feed (counting up by itself), when the next one is due, sleep, nappies, the room
// temperature and the freezer stash. It only reads, from your own nursery site's /api/glance. Tap the widget to open the app.
// The running times tick on their own. New feeds and nappies show up when iOS next refreshes the widget (every 15 minutes or so).
//
// Setup: install Scriptable (free, App Store), make a new script, paste all of this in and name it "Nursery".
// Add a Scriptable widget to the Home Screen (small or medium), long-press it, Edit Widget, and pick the "Nursery"
// script. If you have locked the site with a passcode, put it in PASSCODE below.

const SITE = 'https://nursery.elijahjohnsonaus.workers.dev';   // your nursery site's address, with no slash on the end
const PASSCODE = '';                                           // only if the site is locked
const OPEN_URL = SITE + '/#baby';                              // what tapping the widget opens (this opens Safari; iOS can't open a Home Screen web app from a widget)

const MIN = 60 * 1000;
const bg = Color.dynamic(new Color('#F2F3F0'), new Color('#17140F'));
const ink = Color.dynamic(new Color('#1F2A24'), new Color('#F3E9DA'));
const soft = Color.dynamic(new Color('#6B746E'), new Color('#A99B88'));
const accent = Color.dynamic(new Color('#2F7D5B'), new Color('#E0A25A'));
const alert = Color.dynamic(new Color('#C4443C'), new Color('#F0746A'));

const fm = FileManager.local();
const cachePath = fm.joinPath(fm.documentsDirectory(), 'nursery-glance.json');

async function getData() {
  try {
    const r = new Request(SITE + '/api/glance');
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
// A timer that counts up from a moment in the past, by itself, without the widget being refreshed.
function live(parent, ms, size, color, weight) {
  const t = parent.addDate(new Date(ms));
  t.applyTimerStyle();
  t.font = fontFor(size, weight);
  t.textColor = color;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.7;
  return t;
}
// A label and a value. The value is text, or { since: ms } for a timer that counts up by itself.
function row(parent, label, value, color) {
  const s = parent.addStack();
  s.layoutHorizontally();
  s.centerAlignContent();
  text(s, label, 11, soft);
  s.addSpacer();
  if (typeof value === 'object') live(s, value.since, 12, color || ink, 'semi');
  else text(s, value, 12, color || ink, 'semi');
  parent.addSpacer(3);
}

function feedColumn(col, d, now, small) {
  const f = d.feed;
  if (!f) { text(col, 'No feeds yet', 16, ink, 'bold'); return; }
  text(col, f.running ? 'FEEDING NOW' : 'SINCE LAST FEED', 10, soft, 'semi');
  live(col, f.running ? f.start : f.endedAt, small ? 20 : 22, ink, 'bold');
  text(col, f.type === 'bottle' ? 'Bottle' + (f.ml ? ' ' + f.ml + ' mL' : '') : 'Breast feed', 12, soft);
  col.addSpacer(6);
  if (d.nextFeed && !f.running) {
    if (now < d.nextFeed.due) text(col, 'Next ' + clock(d.nextFeed.due), 14, accent, 'bold');
    else {
      const s = col.addStack();
      s.layoutHorizontally();
      text(s, 'Overdue ', 14, alert, 'bold');
      live(s, d.nextFeed.due, 14, alert, 'bold');
    }
  }
}

function build(got, family) {
  const d = got.d, now = Date.now(), w = new ListWidget();
  w.backgroundColor = bg;
  w.setPadding(14, 16, 12, 16);
  const small = family === 'small';

  if (small) {
    feedColumn(w, d, now, true);
    w.addSpacer(6);
    if (d.nappy) {
      const n = w.addStack();
      n.layoutHorizontally();
      text(n, 'Nappy ', 12, soft);
      live(n, d.nappy.at, 12, soft);
    }
    if (got.offline) text(w, 'Offline, last seen ' + clock(got.at), 9, soft);
    return w;
  }

  const body = w.addStack();
  body.layoutHorizontally();
  body.topAlignContent();
  const left = body.addStack();
  left.layoutVertically();
  feedColumn(left, d, now, false);
  body.addSpacer(18);
  const right = body.addStack();
  right.layoutVertically();
  if (d.sleep) row(right, d.sleep.asleep ? 'Asleep' : 'Awake', { since: d.sleep.since });
  if (d.nappy) row(right, 'Nappy', { since: d.nappy.at });
  row(right, 'Today', d.day.wet + ' wet, ' + d.day.dirty + ' dirty');
  if (d.room && d.room.age < 30 * MIN) row(right, 'Room', d.room.temp.toFixed(1) + '°C');
  if (d.stash) row(right, 'Freezer', d.stash.ml + ' mL');
  w.addSpacer();
  text(w, (got.offline ? 'Offline, last seen ' : 'Updated ') + clock(got.at) + (d.baby ? '  ·  ' + d.baby : ''), 9, soft);
  return w;
}

function problem() {
  const w = new ListWidget();
  w.backgroundColor = bg;
  text(w, 'Nursery', 16, ink, 'bold');
  w.addSpacer(4);
  const t = w.addText("Can't reach the site. Check the address and passcode at the top of the script.");
  t.font = Font.systemFont(11);
  t.textColor = soft;
  return w;
}

const got = await getData();
const w = got ? build(got, config.widgetFamily || 'medium') : problem();
w.url = OPEN_URL;
w.refreshAfterDate = new Date(Date.now() + 5 * MIN);
if (config.runsInWidget) Script.setWidget(w);
else await w.presentMedium();
Script.complete();
