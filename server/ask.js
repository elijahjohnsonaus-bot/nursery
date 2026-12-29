import { getStore } from './blobs.js';
import { refuse, reply } from './auth.js';

// "Ask" on the Baby page: a question about the baby, answered by Gemini from the entries the screen sends along.
//
// - The Gemini key stays on the server and never goes back to a screen. Either add GEMINI_API_KEY as a secret on
//   the Worker in Cloudflare, or paste it once in the Ask sheet, which keeps it here so every screen can use it.
//   A secret on the Worker wins over a pasted one.
// - Only a small number of questions a day (DAILY_LIMIT), so a leaked address can't run up a bill.
// - Open unless NURSERY_PASSCODE is set, like everything else here.
//
//   GET  /api/ask                    ->  { ready, source, left }   (source is 'secret', 'saved' or 'none')
//   POST /api/ask  { q, data, hist } ->  { a }                     (a question, the snapshot of her entries, and the last few turns)
//   POST /api/ask  { setKey }        ->  { ready, source }         (keeps a pasted key; ignored when a secret is set)
//   POST /api/ask  { clearKey: true} ->  { ready, source }

const DAILY_LIMIT = 60;
const MAX_BODY = 60000;
const MAX_Q = 600;
const MAX_DATA = 40000;
const MODELS = ['gemini-flash-latest', 'gemini-2.5-flash'];
const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/';   // GEMINI_BASE swaps it, for testing

const store = () => getStore({ name: 'nursery-ask', consistency: 'strong' });
const KEY = 'key.json';
const USE = 'use.json';

const SYSTEM = [
  'You are the helper inside a family\'s baby tracker. You answer questions about their baby. The notes below are what the family has logged, and they are the facts about her: what happened, when and how much.',
  'Answer the question properly every time. For anything about her own day or week, use the notes. When the question needs general knowledge, such as whether an amount is enough, what is normal at her age, or what to try next, use what you know about babies and look it up if that helps, then tie it back to her own numbers. Say in a few words which part comes from her log and which is a general guide.',
  'Never reply that the notes do not hold the answer to a general question or to a follow up such as "is that enough?". Only say a detail is not logged when the question is about something that happened to her and the notes lack it, and then still give whatever general help you can.',
  'Use the numbers in the notes. Every sleep is written with a start, an end and a length, and the notes already give totals for last night, the last 24 hours and each day. Prefer those. If you have to add up a window yourself (for example since bedtime), add up only the sleeps and the parts of sleeps inside that window, list the ones you used and check the sum before you answer. A sleep that began before the window counts only from the start of the window.',
  'Her night runs from her bedtime (given in the notes) to 8 am and her day from 8 am to bedtime, so "last night" means that night, and "naps" means the sleeps in the day. Earlier messages in this chat are context: "that" and "it" mean what was just discussed. If the person says an answer is wrong, check it again against the entries, then give the corrected figure and the sleeps you added.',
  'Every count, total or average you give says what time it covers, in plain words: "today" means since 12 am today, and otherwise say "in the last 24 hours", "last night, from 7:30 pm to 8 am" or "a day over the last 7 days". Never give a number without its period.',
  'Write in Australian English. Never use em dashes. Keep it plain and short, usually under 120 words, with no headings and no bold. Use a short list only when the answer is a list. Times are local to the family and use the 12 hour clock.',
  'Never invent entries, numbers or dates. You are not a doctor. Do not diagnose or give medicine doses. For a fever in a baby under 3 months, trouble breathing, a baby that is hard to wake, few wet nappies, or anything worrying, say to call a doctor or the child and family health nurse, and 000 in an emergency.',
].join(' ');

async function heldKey(s) {
  if (process.env.GEMINI_API_KEY) return { key: process.env.GEMINI_API_KEY, source: 'secret' };
  const k = await s.get(KEY, { type: 'json' });
  return k && typeof k.key === 'string' && k.key ? { key: k.key, source: 'saved' } : { key: '', source: 'none' };
}

// Today's count, by the Sydney day, so the limit resets overnight at home.
const today = () => new Date(Date.now() + 11 * 3600 * 1000).toISOString().slice(0, 10);
async function usedToday(s) {
  const u = await s.get(USE, { type: 'json' });
  return u && u.day === today() && Number.isInteger(u.n) ? u.n : 0;
}

const clean = (t, max) => String(t || '').replace(/\u0000/g, '').slice(0, max);

// A bad or switched off key, as Google words it. Kept narrow so a refusal of the search tool is not mistaken for it.
const BAD_KEY = /API key not valid|API_KEY_INVALID|API key expired|invalid API key|API key not found/i;

async function ask(key, q, data, hist) {
  const contents = [];
  for (const h of hist) contents.push({ role: h.r === 'm' ? 'model' : 'user', parts: [{ text: clean(h.t, 1200) }] });
  contents.push({ role: 'user', parts: [{ text: 'Notes from the tracker:\n' + data + '\n\nQuestion: ' + q }] });
  // Search is there so general questions ("is that enough sleep at 8 weeks?") get a checked answer. If it is
  // refused or out of quota, the same question goes again without it.
  const make = (search) => JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents,
    ...(search ? { tools: [{ google_search: {} }] } : {}),
    generationConfig: { temperature: 0.3, maxOutputTokens: 8192 },
  });
  let last = { error: 'ai', status: 502 };
  for (const model of (process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : MODELS)) {
    for (const search of [true, false]) {
      let r;
      try {
        r = await fetch((process.env.GEMINI_BASE || ENDPOINT) + model + ':generateContent', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
          body: make(search),
          signal: AbortSignal.timeout(search ? 26000 : 20000),
        });
      } catch {
        last = { error: 'timeout', status: 504 };
        continue;
      }
      if (r.status === 400 || r.status === 401 || r.status === 403) {
        const msg = await r.text().catch(() => '');
        if (BAD_KEY.test(msg)) return { error: 'key', status: 401 };
        last = { error: 'ai', status: 502 };
        continue;
      }
      if (r.status === 404) { last = { error: 'ai', status: 502 }; break; }   // that model name has gone, try the next
      if (r.status === 429) { last = { error: 'busy', status: 429 }; continue; }
      if (!r.ok) { last = { error: 'ai', status: 502 }; continue; }
      const j = await r.json().catch(() => null);
      const parts = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts;
      const text = Array.isArray(parts) ? parts.map((p) => (p && typeof p.text === 'string' && !p.thought ? p.text : '')).join('').trim() : '';
      if (text) return { a: text };
      last = { error: 'empty', status: 502 };
    }
  }
  return last;
}

export default async (req) => {
  const no = await refuse(req);
  if (no) return no;

  const s = store();

  if (req.method === 'GET') {
    const k = await heldKey(s);
    return reply({ ready: !!k.key, source: k.source, left: Math.max(0, DAILY_LIMIT - await usedToday(s)) });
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
  if (!body || typeof body !== 'object') return reply({ error: 'bad-json' }, 400);

  if (typeof body.setKey === 'string') {
    const k = body.setKey.trim();
    if (!/^[A-Za-z0-9._-]{20,200}$/.test(k)) return reply({ error: 'bad-key' }, 400);   // old keys start AIza, newer ones AQ. and have a dot
    if (!process.env.GEMINI_API_KEY) await s.setJSON(KEY, { key: k, at: Date.now() });
    const h = await heldKey(s);
    return reply({ ready: !!h.key, source: h.source });
  }
  if (body.clearKey === true) {
    await s.delete(KEY);
    const h = await heldKey(s);
    return reply({ ready: !!h.key, source: h.source });
  }

  const q = clean(body.q, MAX_Q).trim();
  const data = clean(body.data, MAX_DATA);
  if (!q || !data) return reply({ error: 'empty' }, 400);
  const hist = Array.isArray(body.hist)
    ? body.hist.filter((h) => h && (h.r === 'u' || h.r === 'm') && typeof h.t === 'string' && h.t).slice(-6)
    : [];

  const k = await heldKey(s);
  if (!k.key) return reply({ error: 'no-key' }, 409);

  const used = await usedToday(s);
  if (used >= DAILY_LIMIT) return reply({ error: 'limit' }, 429);
  await s.setJSON(USE, { day: today(), n: used + 1 });

  const out = await ask(k.key, q, data, hist);
  if (out.a) return reply({ a: out.a, left: Math.max(0, DAILY_LIMIT - used - 1) });
  return reply({ error: out.error }, out.status);
};
