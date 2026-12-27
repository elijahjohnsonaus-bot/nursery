import { env } from 'cloudflare:workers';
import { getStore } from './blobs.js';
import { idOf } from './push.js';

// "She's asleep" and "she woke up" on the other phones.
//
// When a phone sends the baby's entries (sync.js), the 'baby-entries' store compares each sleep with the copy it
// held, before taking the new one in. A sleep that has just started (or a settle that has just turned into sleep),
// and a sleep that has just been ended, become one notification to every phone with reminders on, except the phone
// that sent it (it says which, by its push address, in the same request). So nothing new is asked of the Worker:
// it rides on the sync request the phone was making anyway, and works for every way of logging (the Sleep button,
// Today, the settling timer, the Echo).
//
// Only fresh ones go out (within 15 minutes of now), so a sleep logged afterwards, a phone that was offline for an
// hour, or an edit to the times sends nothing. Each phone can turn them off (Settings, Reminders, pref zz), and
// between 10 pm and 6 am they only go to phones that also ticked "Overnight too".

const FRESH = 15 * 60000;
const MIN = 60000;

// What changed for this sleep, or null.
export function sleepEvent(held, e, now) {
  if (!e || e.type !== 'sleep' || e.deleted) return null;
  const was = held && held.type === 'sleep' && !held.deleted ? held : null;
  if (e.running && !e.end && !e.settling) {
    if (was && !was.settling) return null;          // already asleep, or a wake being undone
    const at = e.fell || e.start;
    return Number.isFinite(at) && Math.abs(now - at) <= FRESH ? { k: 'asleep', at } : null;
  }
  if (!e.running && e.end) {
    if (!was || !was.running || was.end || was.settling) return null;
    return Number.isFinite(e.end) && Math.abs(now - e.end) <= FRESH ? { k: 'woke', at: e.end, len: e.end - (e.fell || e.start || e.end) } : null;
  }
  return null;
}

// Minutes east of UTC at that moment in Sydney, for a phone that didn't say.
function sydneyOff(at) {
  try {
    const p = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', timeZoneName: 'longOffset' }).formatToParts(new Date(at));
    const m = /GMT([+-])(\d{2}):?(\d{2})?/.exec((p.find((x) => x.type === 'timeZoneName') || {}).value || '');
    if (m) return (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +(m[3] || 0));
  } catch { /* fall through */ }
  return 600;
}

function clock(at, off) {
  const d = new Date(at + off * MIN), h = d.getUTCHours(), m = d.getUTCMinutes();
  return { text: (h % 12 || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' am' : ' pm'), hour: h };
}

function dur(ms) {
  const m = Math.max(0, Math.round(ms / MIN)), h = Math.floor(m / 60), r = m % 60;
  return h ? h + 'h ' + String(r).padStart(2, '0') + 'm' : m + 'm';
}

// Called by the 'baby-entries' store once the change is saved. ev is the newest event in that request.
export async function sendSleepAlert(ev, meta) {
  const set = getStore({ name: 'nursery-settings', consistency: 'strong' });
  const held = await set.get('k/pip.baby', { type: 'json' }).catch(() => null);
  const name = (held && typeof held.v === 'string' && held.v.trim()) || 'Baby';
  const off = Number.isInteger(meta.off) ? meta.off : sydneyOff(ev.at);
  const t = clock(ev.at, off);
  const who = meta.who && meta.who !== 'Nursery screen' ? 'by ' + meta.who : meta.who ? 'on the nursery screen' : '';
  const logged = 'Logged ' + (who ? who + ' ' : '') + 'at ' + t.text + '.';
  const title = ev.k === 'asleep' ? name + ' is asleep' : name + ' woke up';
  const body = ev.k === 'asleep' ? logged : 'Slept ' + dur(ev.len) + '. ' + logged;
  const skip = meta.ep ? await idOf(meta.ep) : '';
  return env.STORE.getByName('nursery-push', { locationHint: 'oc' }).push('zz', { title, body, skip, night: t.hour >= 22 || t.hour < 6 });
}
