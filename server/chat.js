import { env } from 'cloudflare:workers';
import { idOf } from './push.js';

// The family chat: one shared conversation for everyone's screens (phones, the Echo, a laptop).
//
// It runs in the 'nursery-chat' Durable Object (store.js), the same way as the Echo remote: each screen keeps one
// WebSocket open while the app is on screen, hibernating while quiet, so a Worker request is counted only when a
// screen connects, never per message, and the screens' "ping" is answered without waking anything up.
// The last 300 messages are kept here, and a screen gets the latest 150 when it connects.
// A new message also goes to the phones that turned reminders on (push.js), except the one that sent it and any
// that have the app open.
//
// From a screen (JSON text):
//   { v: 1, k: 'hi', ep }                     ep: this phone's push address, if it has reminders on
//   { v: 1, k: 'm', id, who, text, ep }        a message
// To the screens:
//   { t: 'hist', msgs: [{ id, who, text, at }] }   on connecting
//   { t: 'msg', m: { id, who, text, at } }         a new message (also back to the screen that sent it)

const KEY = 'chat/msgs';
const KEEP = 300;
const SEND = 150;

const str = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

export async function chatConnect(store) {
  const { 0: client, 1: server } = new WebSocketPair();
  store.ctx.acceptWebSocket(server, ['chat']);
  store.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  const msgs = (await store.ctx.storage.get(KEY)) || [];
  server.send(JSON.stringify({ t: 'hist', msgs: msgs.slice(-SEND) }));
  return new Response(null, { status: 101, webSocket: client });
}

export async function chatMessage(store, ws, text) {
  if (typeof text !== 'string' || text.length > 4000) return;
  let m;
  try { m = JSON.parse(text); } catch { return; }
  if (!m || m.v !== 1) return;
  const ep = typeof m.ep === 'string' && /^https:\/\//.test(m.ep) && m.ep.length <= 1000 ? await idOf(m.ep) : '';

  if (m.k === 'hi') { ws.serializeAttachment({ ep }); return; }
  if (m.k !== 'm') return;

  const id = str(m.id, 40), who = str(m.who, 24), body = typeof m.text === 'string' ? m.text.trim().slice(0, 1000) : '';
  if (!id || !who || !body) return;
  const st = store.ctx.storage;
  const msgs = (await st.get(KEY)) || [];
  let msg = msgs.find((x) => x.id === id);
  const fresh = !msg;
  if (fresh) {
    msg = { id, who, text: body, at: Date.now() };
    msgs.push(msg);
    if (msgs.length > KEEP) msgs.splice(0, msgs.length - KEEP);
    await st.put(KEY, msgs);
  }
  // Sent again after a dropped connection: just say it's here.
  const out = JSON.stringify({ t: 'msg', m: msg });
  const open = store.ctx.getWebSockets('chat');
  for (const s of open) { try { s.send(out); } catch { /* gone */ } }
  if (!fresh) return;

  const skip = [];
  if (ep) skip.push(ep);
  for (const s of open) {
    let a = null;
    try { a = s.deserializeAttachment(); } catch { /* none */ }
    if (a && a.ep) skip.push(a.ep);
  }
  try {
    await env.STORE.getByName('nursery-push', { locationHint: 'oc' }).push('chat', { who, text: body, skip });
  } catch (e) { console.error('chat: push failed', e && e.stack || e); }
}
