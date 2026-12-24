import { DurableObject } from 'cloudflare:workers';
import { pushOp, pushAlarm } from './push.js';

// One of these holds one store's worth of data (the baby's entries, the shared settings, the photos, the room
// reading, or the reminders): a small key-value store with strong consistency. A Durable Object handles one thing
// at a time and the storage calls below are held in order, so two phones saving at the same moment can't
// overwrite each other.
//
// A value is kept whole in one row when it is under a megabyte. Bigger ones (a long history, a photo) are cut into
// pieces, because a single row can't be over 2 MB.

const INLINE = 1_000_000;
const BATCH = 100;

export class Store extends DurableObject {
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

  async put(key, bytes) {
    const st = this.ctx.storage;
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
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    const last = await this.ctx.storage.get('remote/last');
    if (last) server.send(JSON.stringify({ ...last, last: true }));
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, text) {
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
