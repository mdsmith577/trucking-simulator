// The live link to the company server. Reconnects by itself when signal comes back.
import { VERSION } from './version.js';
export const LETTERS = /[^A-Z2-9]/g;
const base = () => (window.TAMARACK_SERVER || new URL('.', location.href).origin).replace(/\/$/, '');
async function ask(path, body) {
  const r = await fetch(base() + '/api/' + path, { signal: AbortSignal.timeout(9000), ...(body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}) });
  const out = await r.json();
  if (out.error) throw new Error(out.error);
  return out;
}
// The newest version of the game, or false when the server cannot be reached.
export const ping = () => ask('ping').then(r => r.game === 'tamarack-haul' && (r.v || 1)).catch(() => false);
export const startCompany = b => ask('company', b);
export const lookUp = code => ask('company/' + code);
export const join = (code, b) => ask(`company/${code}/join`, b);
export const quit = (code, id) => ask(`company/${code}/quit`, { id });
// Voice messages. The key lets the server see that a message sent twice is the same one.
const spoken = (code, id, more) => `${base()}/api/company/${code}/voice${more}driver=${id}`;
export async function sendVoice(code, id, { blob, secs, key }) { const r = await fetch(`${spoken(code, id, '?')}&secs=${secs}&key=${key}`, { method: 'POST', headers: { 'content-type': blob.type }, body: blob, signal: AbortSignal.timeout(20000) }), out = await r.json(); if (out.error) throw new Error(out.error); return out; }
export async function getVoice(code, id, voice) { const r = await fetch(spoken(code, id, `/${voice}?`), { signal: AbortSignal.timeout(20000) }); if (r.status === 404) return null; if (!r.ok) throw new Error('Server'); return { bytes: await r.arrayBuffer(), kind: r.headers.get('content-type') }; }
// The soundboard. A clip never changes, so the phone keeps the first copy it gets. An error with said came from the server and can be shown.
const clipAt = (code, id, more) => `${base()}/api/company/${code}/clip${more}driver=${id}`;
export async function saveClip(code, id, { blob, secs, key }, name) { const r = await fetch(`${clipAt(code, id, '?')}&secs=${secs}&key=${key}&name=${encodeURIComponent(name)}`, { method: 'POST', headers: { 'content-type': blob.type }, body: blob, signal: AbortSignal.timeout(20000) }), out = await r.json(); if (out.error) throw Object.assign(new Error(out.error), { said: true }); return out; }
export async function getClip(code, id, clip) { const r = await fetch(clipAt(code, id, `/${clip}?`), { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error('Server'); return r.arrayBuffer(); }

export class Link {
  constructor(on) { this.on = on; this.wait = 1000; this.up = false; }
  open(code, me) { this.code = code; this.me = me; this.hang(); this.stopped = false; this.over = 0; this.wait = 1000; this.dial(); } // over: why the server ended it, if it did
  dial() {
    clearTimeout(this.timer);
    if (this.stopped || !this.code || document.hidden || this.ws) return;
    let ws;
    try { ws = new WebSocket(`${base().replace(/^http/, 'ws')}/api/company/${this.code}/live?driver=${this.me}&v=${VERSION}`); } catch { return this.again(); }
    this.ws = ws;
    const giveUp = setTimeout(() => ws.readyState === 0 && ws.close(), 9000);
    ws.onmessage = e => { if (this.ws !== ws) return; const m = JSON.parse(e.data); if (m.t === 'hello') { clearTimeout(giveUp); this.up = true; this.wait = 1000; } this.on(m); };
    ws.onclose = e => { clearTimeout(giveUp); if (this.ws !== ws) return; this.ws = null; this.up = false; if (e.code === 4001 || e.code === 4004) { this.stopped = true; this.over = e.code; } this.on({ t: 'down', code: e.code }); this.again(); };
  }
  again() { if (this.stopped) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.dial(), this.wait); this.wait = Math.min(this.wait * 2, 15000); }
  hang() { clearTimeout(this.timer); const ws = this.ws; this.ws = null; this.up = false; try { ws?.close(1000); } catch { /* closed */ } }
  close() { this.stopped = true; this.hang(); }
  send(m) { if (this.up && this.ws?.readyState === 1) { this.ws.send(JSON.stringify(m)); return true; } return false; }
}

// Smooths another truck's motion between updates.
export class Track {
  constructor() { this.buf = []; this.gap = 150; this.late = null; }
  add(p, sent, now) {
    const lag = now - sent; this.late = this.late === null || Math.abs(lag - this.late) > 5000 ? lag : Math.min(lag, this.late + 1);
    const at = sent + this.late, prev = this.buf.at(-1);
    if (prev && at <= prev.at) return;
    if (prev && at - prev.at < 1500) this.gap += (at - prev.at - this.gap) * 0.2;
    if (prev && Math.hypot(p[0] - prev.p[0], p[1] - prev.p[1]) > 90) this.buf = []; // towed or respawned
    this.buf.push({ at, p }); if (this.buf.length > 30) this.buf.shift();
  }
  at(now) {
    const b = this.buf; if (!b.length) return null;
    const time = now - Math.min(1000, Math.max(170, this.gap * 1.7)), turn = (a, c, k) => a + Math.atan2(Math.sin(c - a), Math.cos(c - a)) * k;
    let i = b.length - 1; while (i > 0 && b[i].at > time) i--;
    const a = b[i], c = b[i + 1], last = b.at(-1).p, make = (x, z, h, th, v, steer) => ({ x, z, h, th, v, steer, gear: last[6], flags: last[7] });
    if (c && time >= a.at) { const k = (time - a.at) / (c.at - a.at), m = j => a.p[j] + (c.p[j] - a.p[j]) * k; return make(m(0), m(1), turn(a.p[2], c.p[2], k), turn(a.p[3], c.p[3], k), m(4), m(5)); }
    const s = Math.min(0.4, Math.max(0, (time - a.at) / 1000)), d = a.p[4] * s; // short guess if an update is late
    return make(a.p[0] + Math.sin(a.p[2]) * d, a.p[1] + Math.cos(a.p[2]) * d, a.p[2], a.p[3], a.p[4], a.p[5]);
  }
}
