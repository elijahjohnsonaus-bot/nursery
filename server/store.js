import { DurableObject } from 'cloudflare:workers';
import { pushOp, pushAlarm } from './push.js';
import { chatConnect, chatMessage } from './chat.js';
import { sleepEvent, sendSleepAlert } from './zz.js';

// One of these holds one store's worth of data (the baby's entries, the shared settings, the photos, the room
// reading, or the reminders): a small key-value store with strong consistency. A Durable Object handles one thing
// at a time and the storage calls below are held in order, so two phones saving at the same moment can't
// overwrite each other.
//
// A value is kept whole in one row when it is under a megabyte. Bigger ones (a long history, a photo) are cut into
// pieces, because a single row can't be over 2 MB.

const INLINE = 1_000_000;
const BATCH = 100;
const ENTRIES = 'state.json';   // where the 'baby-entries' store keeps every entry

export class Store extends DurableObject {
  // ---- the baby's entries (only the 'baby-entries' store) ----
  // The whole list is read from storage once and then kept in memory while this is awake, so a screen asking
  // "anything new?" every 15 seconds costs next to nothing however long the history gets. What is stored is exactly
  // what it always was (one JSON value, { entries, seq }), so everything else that reads it still can.
  #state = null;
  #loading = null;

  async #entries() {
    if (this.#state) return this.#state;
    this.#loading ||= (async () => {
      const [buf] = await this.getMany([ENTRIES]);
      const raw = buf ? JSON.parse(new TextDecoder().decode(buf)) : null;
      this.#state = { entries: (raw && raw.entries) || {}, seq: (raw && raw.seq) || 0 };
    })();
    try { await this.#loading; } finally { this.#loading = null; }
    return this.#state;
  }

  // One round trip for a screen: take in what it sent (an entry wins only if it is strictly newer than the copy held),
  // and answer with everything after the last number it saw. The merge happens in one go, with nothing awaited in
  // the middle, so two phones saving at the same moment can't lose each other's entry. Returns the answer as text.
  // meta (from a phone's own changes): { ep, who, off }, for the asleep and woke-up notifications (zz.js).
  async syncEntries(since, incoming, meta) {
    const state = await this.#entries();
    let changed = false, ev = null;
    const now = Date.now();
    for (const e of incoming) {
      const held = state.entries[e.id];
      if (held && (e.updated || 0) <= (held.updated || 0)) continue;
      if (meta) { const x = sleepEvent(held, e, now); if (x && (!ev || x.at >= ev.at)) ev = x; }
      state.entries[e.id] = { ...e, srv: ++state.seq };
      changed = true;
    }
    if (changed) {
      // Only answer once it is saved. If saving fails, forget the copy in memory so it is read fresh next time.
      try { await this.put(ENTRIES, new TextEncoder().encode(JSON.stringify(state)).buffer, true); }
      catch (err) { this.#state = null; throw err; }
    }
    // Sent while the phone gets its answer, not before.
    if (ev) {
      const p = sendSleepAlert(ev, meta).catch((err) => console.error('sleep alert failed', err && err.stack || err));
      if (this.ctx.waitUntil) this.ctx.waitUntil(p);
    }
    const ack = incoming.filter((e) => (state.entries[e.id].updated || 0) >= (e.updated || 0)).map((e) => e.id);
    const entries = since >= state.seq && since > 0 ? [] : Object.values(state.entries).filter((e) => (e.srv || 0) > since);
    return JSON.stringify({ seq: state.seq, entries, ack });
  }

  // Several values at once, in the order asked for. Missing ones come back as null.
  async getMany(keys) {
    const st = this.ctx.storage;
    const metas = await st.get(keys.map((k) => 'm/' + k));
    const out = [];
    for (const k of keys) {
      const meta = metas.get('m/' + k);
      if (!meta) { out.push(null); continue; }
      if (meta.data) { out.push(meta.data); continue; }
      const names = [];
      for (let i = 0; i < meta.n; i++) names.push('c/' + k + '/' + i);
      const whole = new Uint8Array(meta.size);
      let at = 0;
      for (let i = 0; i < names.length; i += BATCH) {
        const part = await st.get(names.slice(i, i + BATCH));
        for (const name of names.slice(i, i + BATCH)) {
          const piece = new Uint8Array(part.get(name));
          whole.set(piece, at); at += piece.length;
        }
      }
      out.push(whole.buffer);
    }
    return out;
  }

  async put(key, bytes, own) {
    const st = this.ctx.storage;
    if (key === ENTRIES && !own) this.#state = null;   // written some other way: read it again next time
    const data = new Uint8Array(bytes);
    const old = await st.get('m/' + key);
    const rows = {};
    let n = 0;
    if (data.length <= INLINE) {
      rows['m/' + key] = { n: 0, size: data.length, data: data.slice().buffer };
    } else {
      n = Math.ceil(data.length / INLINE);
      for (let i = 0; i < n; i++) rows['c/' + key + '/' + i] = data.slice(i * INLINE, (i + 1) * INLINE).buffer;
      rows['m/' + key] = { n, size: data.length };
    }
    await st.put(rows);
    // Pieces left over from a longer earlier version.
    if (old && old.n > n) {
      const stale = [];
      for (let i = n; i < old.n; i++) stale.push('c/' + key + '/' + i);
      for (let i = 0; i < stale.length; i += BATCH) await st.delete(stale.slice(i, i + BATCH));
    }
  }

  async remove(key) {
    const st = this.ctx.storage;
    if (key === ENTRIES) this.#state = null;
    const old = await st.get('m/' + key);
    if (!old) return;
    const names = ['m/' + key];
    for (let i = 0; i < old.n; i++) names.push('c/' + key + '/' + i);
    for (let i = 0; i < names.length; i += BATCH) await st.delete(names.slice(i, i + BATCH));
  }

  async keys(prefix) {
    const found = await this.ctx.storage.list({ prefix: 'm/' + prefix });
    return [...found.keys()].map((k) => k.slice(2));
  }

  // The reminders store only (see push.js): one operation at a time, and the alarm that sends them.
  async push(op, args) { return pushOp(this, op, args); }

  async setAlarm(at) {
    if (at === null || at === undefined) await this.ctx.storage.deleteAlarm();
    else await this.ctx.storage.setAlarm(at);
  }

  async alarm() { await pushAlarm(this); }

  // ---- the Echo remote (only the 'nursery-remote' store) ----
  // A phone runs the sound machine on the Echo. Each screen keeps one WebSocket open here, hibernating while
  // quiet, so an idle connection costs nothing and the screens' "ping" every so often is answered without waking
  // this up. A message (what should play, or the Echo saying it has it) goes to every screen connected, and the
  // latest "what should play" is kept so a screen that connects later, or the Echo after a reload, catches up.
  // Messages go out as { id, time (server seconds), event: 'message', message: the text as sent }.
  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
    if (new URL(request.url).pathname === '/api/chat') return chatConnect(this);
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    const last = await this.ctx.storage.get('remote/last');
    if (last) server.send(JSON.stringify({ ...last, last: true }));
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, text) {
    if (this.ctx.getTags(ws).includes('chat')) return chatMessage(this, ws, text);
    if (typeof text !== 'string' || text.length > 1000) return;
    let m;
    try { m = JSON.parse(text); } catch { return; }
    if (!m || m.v !== 1 || (m.k !== 's' && m.k !== 'a')) return;
    const out = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), time: Math.floor(Date.now() / 1000), event: 'message', message: text };
    if (m.k === 's') await this.ctx.storage.put('remote/last', out);
    const all = JSON.stringify(out);
    for (const s of this.ctx.getWebSockets()) { try { s.send(all); } catch { /* gone */ } }
  }

  async webSocketClose(ws, code) { try { ws.close(code === 1005 || code === 1006 || !code ? 1000 : code, 'bye'); } catch { /* already closed */ } }

  async webSocketError() { /* the screen reconnects by itself */ }
}
