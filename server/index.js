// Tamarack Haul company server. One Company object per trucking company:
// it keeps the money, loads and log, and passes live truck positions between phones.
import { DurableObject } from 'cloudflare:workers';
import { freshBoard, nextLoad, payFor } from '../public/loads.js';
import { SITES as DEPOTS } from '../public/sim.js';

const MAX_DRIVERS = 4, SITES = DEPOTS.map(s => s.id), MAP = 3, APP = 6, LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const HEADERS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'cache-control': 'no-store' };
const json = (body, status = 200) => Response.json(body, { status, headers: HEADERS });
const text = (v, max, fallback) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, '').trim().slice(0, max) : '') || fallback;
const whole = (v, min, max) => Math.round(Math.min(max, Math.max(min, Number(v) || 0)));
const paint = v => /^#[0-9a-f]{6}$/i.test(v) ? v : '#c8322b';
const sound = (v, was) => typeof v === 'string' && /^[a-z]{2,12}$/.test(v) ? v : was;
const newCode = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => LETTERS[b % LETTERS.length]).join('');

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (req.method === 'OPTIONS') return new Response(null, { headers: HEADERS });
    if (url.pathname === '/api/ping') return json({ game: 'tamarack-haul' });
    const parts = url.pathname.split('/'); // /api/company[/CODE[/join|/quit|/live]]
    if (parts[2] !== 'company') return json({ error: 'Not found' }, 404);
    const code = parts[3] || (req.method === 'POST' ? newCode() : '');
    if (!/^[A-Z2-9]{8}$/.test(code)) return json({ error: 'Company codes are 8 letters and numbers' }, 400);
    if (Number(req.headers.get('content-length')) > 5000) return json({ error: 'Too large' }, 413);
    const company = env.COMPANY.get(env.COMPANY.idFromName(code));
    if (parts[4] === 'live') return company.fetch(req);
    const body = req.method === 'POST' ? await req.json().catch(() => ({})) : null;
    const out = parts[4] === 'join' ? await company.join(body || {}) : parts[4] === 'quit' ? await company.quit(body || {}) : parts[3] ? await company.look() : await company.start(code, body);
    return json(out, out.error ? 404 : 200);
  },
};

export class Company extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => { this.c = await ctx.storage.get('company'); if (this.c && this.c.map !== MAP) { this.boards(); await this.save(); } });
  }

  boards() { // new boards when the map grows. Money, stats and loads already on a truck are untouched.
    this.c.offers = {}; for (const from of SITES) { this.c.offers[from] = freshBoard(from, this.c.n); this.c.n += 4; }
    this.c.map = MAP;
  }

  async save() {
    await this.ctx.storage.put('company', this.c);
    const day = new Date().toISOString().slice(0, 10); // one backup a day, a week of them
    if (this.c.backup !== day) { this.c.backup = day; await this.ctx.storage.put({ ['backup:' + day]: this.c, company: this.c }); const old = [...(await this.ctx.storage.list({ prefix: 'backup:' })).keys()].slice(0, -7); if (old.length) await this.ctx.storage.delete(old); }
  }
  note(driver, what, amount = 0) { this.c.log.unshift({ at: Date.now(), driver, what, amount }); this.c.log.length = Math.min(this.c.log.length, 40); }

  async start(code, b) {
    if (this.c) return { error: 'Try again' };
    const old = b.solo || {};
    this.c = { code, name: text(b.company, 22, 'Two Brothers Freight'), money: whole(old.money, 0, 1e7), runs: whole(old.runs, 0, 1e5), perfect: whole(old.perfect, 0, 1e5), n: 0, drivers: [], offers: {}, log: [] };
    this.boards();
    const me = this.hire(b);
    Object.assign(me, { runs: this.c.runs, perfect: this.c.perfect, at: SITES.includes(old.at) ? old.at : 'home', odo: whole(old.odo, 0, 1e10) });
    this.note(me.name, 'started the company');
    await this.save();
    return { code, me: me.id, company: this.c };
  }
  lastId() { return Math.max(this.c.hired || 0, ...this.c.drivers.map(d => Number(d.id.slice(1)))); }
  hire(b) {
    this.c.hired = this.lastId() + 1; // never reused, even after someone quits
    const d = { id: 'd' + this.c.hired, name: text(b.driver, 16, 'Driver'), truckName: text(b.truckName, 14, 'Big Red'), paint: paint(b.paint), runs: 0, perfect: 0, earned: 0, odo: 0, horn: sound(b.horn, 'air'), engine: sound(b.engine, 'stock'), at: 'home', job: null, pos: null, seen: Date.now() };
    this.c.drivers.push(d);
    return d;
  }
  async look() { return this.c ? { code: this.c.code, name: this.c.name, full: this.c.drivers.length >= MAX_DRIVERS, money: this.c.money, runs: this.c.runs, online: this.online(), drivers: this.c.drivers.map(d => ({ id: d.id, name: d.name, truckName: d.truckName, paint: d.paint })) } : { error: 'No company has that code' }; }
  async join(b) {
    if (!this.c) return { error: 'No company has that code' };
    let d = this.c.drivers.find(q => q.id === b.id);
    if (!d) {
      if (this.c.drivers.length >= MAX_DRIVERS) return { error: 'This company already has 4 drivers' };
      d = this.hire(b); this.note(d.name, 'joined the company'); await this.save(); this.tellAll();
    }
    return { code: this.c.code, me: d.id, company: this.c };
  }

  // Removes a driver for good. The company keeps the money, deliveries and miles. Asking twice is fine, in case the first answer never arrived.
  async quit(b) {
    if (!this.c) return { error: 'No company has that code' };
    const d = this.c.drivers.find(q => q.id === b.id);
    if (d) {
      this.c.hired = this.lastId(); this.c.past = (this.c.past || 0) + (d.odo || 0);
      this.c.drivers = this.c.drivers.filter(q => q !== d); this.note(d.name, 'quit the company'); await this.save();
      for (const w of this.ctx.getWebSockets()) if (w.deserializeAttachment()?.id === d.id) { w.serializeAttachment({ id: d.id, gone: true }); try { w.close(4004, 'Quit'); } catch { /* closed */ } }
      this.tellAll();
    }
    return { ok: true };
  }

  /* ---------- live link ---------- */
  driverOf(ws) { const id = ws.deserializeAttachment()?.id; return this.c?.drivers.find(d => d.id === id); }
  online() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && !w.deserializeAttachment()?.gone).map(w => w.deserializeAttachment()?.id); }
  send(ws, m) { try { ws.send(JSON.stringify(m)); } catch { /* already gone */ } }
  tellAll() { const m = { t: 'state', c: this.c, online: this.online() }; for (const w of this.ctx.getWebSockets()) this.send(w, m); }

  async fetch(req) {
    if (req.headers.get('upgrade') !== 'websocket') return json({ error: 'Live link only' }, 426);
    const id = new URL(req.url).searchParams.get('driver'), pair = new WebSocketPair(), [client, server] = Object.values(pair);
    const d = this.c?.drivers.find(q => q.id === id);
    if (!d) { server.accept(); server.close(4004, 'No such driver'); return new Response(null, { status: 101, webSocket: client }); }
    for (const w of this.ctx.getWebSockets()) if (w.deserializeAttachment()?.id === id) { w.serializeAttachment({ id, gone: true }); try { w.close(4001, 'Opened on another phone'); } catch { /* closed */ } }
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id });
    const missed = this.c.log.filter(l => l.at > d.seen && l.driver !== d.name && l.amount);
    this.send(server, { t: 'hello', v: APP, c: this.c, online: this.online(), missed });
    this.tellAll();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, raw) {
    const d = this.driverOf(ws); let m;
    if (!d || typeof raw !== 'string' || raw.length > 2000 || ws.deserializeAttachment()?.gone) return;
    try { m = JSON.parse(raw); } catch { return; }
    const rest = out => { const s = JSON.stringify(out); for (const w of this.ctx.getWebSockets()) if (w !== ws) try { w.send(s); } catch { /* gone */ } };

    if (m.t === 'pos') { // [x, z, heading, trailer heading, speed, wheel angle, gear, flags, cargo health, meters driven]
      if (!Array.isArray(m.p) || m.p.length < 9 || m.p.length > 10 || !m.p.every(Number.isFinite)) return;
      d.pos = m.p.slice(0, 9); d.odo = Math.max(d.odo || 0, whole(m.p[9], 0, 1e10)); rest({ t: 'pos', id: d.id, p: m.p, s: Number(m.s) || 0 });
      const now = Date.now(); if (m.keep || now - (this.kept || 0) > 20000) { this.kept = now; await this.save(); }
    } else if (m.t === 'accept') {
      if (d.job) return this.send(ws, { t: 'state', c: this.c, online: this.online() });
      const board = this.c.offers[d.at], i = board.findIndex(o => o.id === m.id);
      if (i < 0) { this.send(ws, { t: 'no', why: 'That load was just taken. Pick another.' }); return this.send(ws, { t: 'state', c: this.c, online: this.online() }); }
      const job = board[i]; board.splice(i, 1); board.push(nextLoad(d.at, board, this.c.n++));
      const busy = this.c.drivers.find(o => o !== d && (o.job ? o.job.to === job.to : o.at === job.to)); // keep the two trucks out of the same bay
      if (busy) { const taken = busy.job ? busy.job.bay : busy.bay; if (taken) job.bay = taken === 1 ? 2 : 1; }
      d.job = job; await this.save(); this.tellAll();
    } else if (m.t === 'deliver') {
      if (d.job && d.job.id === m.id) { // paid once: the job is gone after this
        const dock = { side: Number(m.side) || 0, angle: Number(m.angle) || 0 }, p = payFor(d.job, whole(m.health, 20, 100), dock);
        this.c.money += p.total; this.c.runs++; d.runs++; d.earned += p.total;
        if (p.grade.bonus === 250) { this.c.perfect++; d.perfect++; }
        this.note(d.name, `delivered ${d.job.cargo.toLowerCase()}`, p.total);
        rest({ t: 'drop', id: d.id, cargo: d.job.cargo, to: d.job.to, pay: p.total, grade: p.grade.name });
        d.at = d.job.to; d.bay = d.job.bay; d.job = null; await this.save();
      }
      this.tellAll();
    } else if (m.t === 'cb') rest({ t: 'cb', id: d.id, i: whole(m.i, 0, 9) });
    else if (m.t === 'fx') { if (sound(m.id)) rest({ t: 'fx', id: d.id, fx: m.id }); } // a surprise sound while backing up
    else if (m.t === 'kit') { d.horn = sound(m.horn, d.horn); d.engine = sound(m.engine, d.engine); await this.save(); this.tellAll(); }
    else if (m.t === 'me') { d.name = text(m.driver, 16, d.name); d.truckName = text(m.truckName, 14, d.truckName); d.paint = paint(m.paint); this.c.name = text(m.company, 22, this.c.name); await this.save(); this.tellAll(); }
  }
  async bye(ws) {
    const a = ws.deserializeAttachment(), d = this.driverOf(ws);
    ws.serializeAttachment({ ...a, gone: true });
    if (d && !a?.gone) { d.seen = Date.now(); await this.save(); }
    this.tellAll();
  }
  async webSocketClose(ws) { try { ws.close(); } catch { /* closed */ } await this.bye(ws); }
  async webSocketError(ws) { await this.bye(ws); }
}
