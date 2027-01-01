// Tamarack Haul company server. One Company object per trucking company:
// it keeps the money, loads and log, and passes live truck positions between phones.
import { DurableObject } from 'cloudflare:workers';
import { MOST, bayless, freshBoard, keepHeld, leaves, named, nextLoad, otherBay, payFor, shares, tidy, towTrailer } from '../public/loads.js';
import { START, lightsOn } from '../public/clock.js';
import { advance, carry, quitting, tallyUp, today } from '../public/goals.js';
import { FOOD, buy, eat, outfit, rentDay, rentDue, rescue, slept } from '../public/costs.js';
import { ROOMS, act, clean as cleanHq, fresh as freshHq, owns } from '../public/hq.js';
import { clean, fit, UNLOCKS, win } from '../public/unlocks.js';
import * as Fleet from '../public/fleet.js';
import * as Parcels from '../public/parcels.js';
import { ALL as DEPOTS, PLACES, asParked, inBase, inYard, parkSpot, toWorld, trapped } from '../public/sim.js';
import { fine, known, wants } from '../public/living.js';
import * as Toss from '../public/toss.js';
import { STEP, Traffic } from '../public/traffic.js';
import { APP, VERSION } from '../public/version.js';
import * as Voice from '../public/voice.js';
import { newSeed, slower, weatherAt } from '../public/weather.js';

const MAX_DRIVERS = 4, SITES = DEPOTS.map(s => s.id), MAP = 16, LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const HEADERS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'cache-control': 'no-store' };
const json = (body, status = 200) => Response.json(body, { status, headers: HEADERS });
const text = (v, max, fallback) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, '').trim().slice(0, max) : '') || fallback;
const whole = (v, min, max) => Math.round(Math.min(max, Math.max(min, Number(v) || 0)));
const paint = v => /^#[0-9a-f]{6}$/i.test(v) ? v : '#c8322b';
const sound = (v, was) => typeof v === 'string' && /^[a-z]{2,12}$/.test(v) ? v : was;
const newCode = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => LETTERS[b % LETTERS.length]).join('');

// A voice message is sent and fetched on its own, because the live link only takes short messages.
async function voice(req, url, company, id) {
  const me = url.searchParams.get('driver') || '';
  if (req.method === 'GET') { const v = await company.voiceOf(me, id); return v ? new Response(v.sound, { headers: { ...HEADERS, 'content-type': v.kind, 'x-content-type-options': 'nosniff' } }) : json({ error: 'That message is gone' }, 404); }
  const { kind, sound, bad } = await recording(req); if (bad) return bad;
  const out = await company.speak(me, { kind, secs: url.searchParams.get('secs'), key: url.searchParams.get('key') }, sound); return json(out, out.error ? 404 : 200);
}
// A soundboard clip: saved by the driver whose button it is, and fetched once by each phone that hears it. It never changes, so the phone may keep it.
async function clip(req, url, company, id) {
  const q = url.searchParams, me = q.get('driver') || '';
  if (req.method === 'GET') { const v = await company.clipOf(me, id); return v ? new Response(v.sound, { headers: { ...HEADERS, 'cache-control': 'private, max-age=31536000, immutable', 'content-type': v.kind, 'x-content-type-options': 'nosniff' } }) : json({ error: 'That clip is gone' }, 404); }
  const { kind, sound, bad } = await recording(req); if (bad) return bad;
  const out = await company.keepClip(me, { kind, secs: q.get('secs'), key: q.get('key'), name: q.get('name') }, sound); return json(out, out.error ? 404 : 200);
}
async function recording(req) { // the sound in a request, or bad: the answer that says why not
  const no = (error, status) => ({ bad: json({ error }, status) });
  const kind = Voice.kindOf(req.headers.get('content-type')); if (req.method !== 'POST' || !kind) return no('Not a voice message', 400);
  if (!(Number(req.headers.get('content-length')) <= Voice.MOST_BYTES)) return no('Too large', 413);
  const sound = await req.arrayBuffer(); if (sound.byteLength < 100 || sound.byteLength > Voice.MOST_BYTES) return no('Not a voice message', 400);
  return { kind, sound };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (req.method === 'OPTIONS') return new Response(null, { headers: HEADERS });
    if (url.pathname === '/api/ping') return json({ game: 'tamarack-haul', v: VERSION });
    const parts = url.pathname.split('/'); // /api/company[/CODE[/join|/quit|/live|/voice[/ID]|/clip[/ID]]]
    if (parts[2] !== 'company') return json({ error: 'Not found' }, 404);
    const code = parts[3] || (req.method === 'POST' ? newCode() : '');
    if (!/^[A-Z2-9]{8}$/.test(code)) return json({ error: 'Company codes are 8 letters and numbers' }, 400);
    if (parts[4] === 'voice') return voice(req, url, env.COMPANY.get(env.COMPANY.idFromName(code)), parts[5]);
    if (parts[4] === 'clip') return clip(req, url, env.COMPANY.get(env.COMPANY.idFromName(code)), parts[5]);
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
    ctx.blockConcurrencyWhile(async () => { this.c = await ctx.storage.get('company'); this.voices = await ctx.storage.get('voices') || []; this.clips = await ctx.storage.get('clips') || { n: 0, of: {} }; if (this.c && this.c.map !== MAP) { this.boards(); await this.save(); } if (this.c?.clock?.at && !this.driving()) { this.settle(); await this.save(); } if (this.c && this.c.rent === undefined) { this.c.rent = rentDay(this.clock().m); for (const d of this.c.drivers) outfit(d); await this.save(); } if (this.c && !this.c.wx) { this.c.wx = newSeed(); await this.save(); } this.tend(); }); // from before fuel and rent, and from before weather
  }

  boards() { // new boards when the map grows or load types change. Money, stats, held loads and loads already on a truck are untouched.
    const was = this.c.offers; this.c.offers = {}; for (const from of SITES) { const l = this.c.offers[from] = freshBoard(from, this.c.n); this.c.n += l.length + 1; for (const h of was[from] || []) if (h.by) keepHeld(l, h); }
    this.c.map = MAP; for (const r of this.trailers()) if (trapped(asParked(r))) towTrailer(r, this.trailers(), this.trucks()); // a new house may stand where a trailer was left
  }

  async save() {
    await this.ctx.storage.put('company', this.c);
    const day = new Date().toISOString().slice(0, 10); // one backup a day, a week of them
    if (this.c.backup !== day) { this.c.backup = day; await this.ctx.storage.put({ ['backup:' + day]: this.c, company: this.c }); const old = [...(await this.ctx.storage.list({ prefix: 'backup:' })).keys()].slice(0, -7); if (old.length) await this.ctx.storage.delete(old); }
  }
  note(driver, what, amount = 0, more = {}) { this.c.log.unshift({ at: Date.now(), driver, what, amount, ...more }); this.c.log.length = Math.min(this.c.log.length, 60); }

  // Goals: a new day or week, and anything just finished. Returns what to tell the phones after the new state. from: the driver who just delivered, who may win a weird unlock.
  goals(from) {
    const now = Date.now(), fresh = now >= (this.turns || 0); if (fresh) this.turns = now + today(now).left; const out = [...advance(this.c, now), ...win(this.c, from, now)], name = id => this.c.drivers.find(d => d.id === id)?.name;
    for (const e of out) if (e.what === 'race') this.note(name(e.id), e.won ? 'won the daily race' : 'finished the daily race', e.prize, { prize: true }); else if (e.what === 'week') this.note(this.c.name, 'reached the weekly goal', e.prize, { prize: true }); else if (e.what === 'weird') this.note(name(e.id) || this.c.name, `unlocked ${UNLOCKS.find(q => q.id === e.got).name}`); // prize: not a delivery
    return { out, fresh };
  }
  cheer(out) { if (out.length) for (const w of this.ctx.getWebSockets()) this.send(w, { t: 'goals', e: out }); }

  async start(code, b) {
    if (this.c) return { error: 'Try again' };
    const old = b.solo || {};
    this.c = { code, name: text(b.company, 22, 'Two Brothers Freight'), money: whole(old.money, 0, 1e7), runs: whole(old.runs, 0, 1e5), perfect: whole(old.perfect, 0, 1e5), n: 0, drivers: [], offers: {}, log: [], clock: { m: Math.max(START, whole(old.time, 0, 1e8)), at: null, seen: Date.now() }, wx: whole(old.wx, 0, 2e9) || newSeed() }; // wx: what all the weather follows from, see weather.js
    this.boards();
    this.c.rent = rentDay(this.c.clock.m); const me = this.hire(b); me.solo = !!old.cab; me.hits = whole(old.hits, 0, 1e6); me.reds = whole(old.reds, 0, 1e6);
    Object.assign(me, { runs: this.c.runs, perfect: this.c.perfect, at: SITES.includes(old.at) ? old.at : 'home', odo: whole(old.odo, 0, 1e10), knocks: whole(old.knocks, 0, 1e10) }); Fleet.carry(this.c, me, old, text, paint); for (const k of ['dry', 'breaks']) if (Number.isFinite(old[k])) me[k] = whole(old[k], 0, 1e11); else delete me[k]; for (const k of ['fed', 'rested']) me[k] = Math.min(whole(old[k], 0, 1e11), slept(me)); outfit(me); // the solo truck comes along as it is
    carry(me, this.c, old); this.c.hq = cleanHq(old.hq, this.c.clock.m); this.c.rounds = whole(old.rounds, 0, 1e6); this.c.round = Parcels.clean(old.round, me.id); this.c.weird = clean(old.weird); me.weird = fit(old.wear, this.c.weird); this.goals();
    this.note(me.name, 'started the company');
    await this.save();
    return { code, me: me.id, company: this.c };
  }
  lastId() { return Math.max(this.c.hired || 0, ...this.c.drivers.map(d => Number(d.id.slice(1)))); }
  hire(b) {
    this.c.hired = this.lastId() + 1; // never reused, even after someone quits
    const d = { id: 'd' + this.c.hired, name: text(b.driver, 16, 'Driver'), truckName: text(b.truckName, 14, 'Big Red'), paint: paint(b.paint), runs: 0, perfect: 0, earned: 0, odo: 0, horn: sound(b.horn, 'air'), engine: sound(b.engine, 'stock'), world: known(b.world), at: 'home', job: null, pos: null, seen: Date.now() };
    outfit(d); this.c.drivers.push(d);
    return d;
  }
  async look() { return this.c ? { code: this.c.code, name: this.c.name, full: this.c.drivers.length >= MAX_DRIVERS, money: this.c.money, runs: this.c.runs, online: this.online(), drivers: this.c.drivers.map(d => ({ id: d.id, name: d.name, truckName: d.truckName, paint: d.paint })) } : { error: 'No company has that code' }; }
  async join(b) {
    if (!this.c) return { error: 'No company has that code' };
    let d = this.c.drivers.find(q => q.id === b.id); this.goals();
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
      quitting(this.c, d); Fleet.home(this.c, d); Toss.quitToss(this.c, d.id); this.letGo(d); this.c.drivers = this.c.drivers.filter(q => q !== d); this.note(d.name, 'quit the company'); await this.save(); await this.siftVoices(); await this.dropClips(d.id);
      for (const w of this.ctx.getWebSockets()) if (w.deserializeAttachment()?.id === d.id) { w.serializeAttachment({ id: d.id, gone: true }); try { w.close(4004, 'Quit'); } catch { /* closed */ } }
      this.tellAll(); this.tend();
    }
    return { ok: true };
  }

  /* ---------- traffic: the cars are worked out here and sent to every phone that wants them. Kept in memory only, and running only while such a phone is driving ---------- */
  drivers(on = () => true) { return this.ctx.getWebSockets().flatMap(w => { const a = w.readyState === 1 && w.deserializeAttachment(), d = a && a.drive && !a.gone && this.c?.drivers.find(q => q.id === a.id); return d && on(d) ? [[w, d]] : []; }); }
  roll() {
    if (this.wheel || !this.drivers(d => wants(d, 'traffic')).length) return; this.cars ||= new Traffic(); let last = Date.now();
    this.wheel = setInterval(() => {
      const on = this.drivers(d => wants(d, 'traffic') && d.pos), now = Date.now(), ids = on.map(q => q[1].id); if (!on.length) { clearInterval(this.wheel); this.wheel = null; this.cars = null; return; }
      const trucks = this.c.drivers.filter(d => d.pos && wants(d, 'traffic')).map(d => ({ id: d.id, x: d.pos[0], z: d.pos[1], h: d.pos[2], th: d.pos[3], v: ids.includes(d.id) ? d.pos[4] : 0, gear: d.pos[6], up: d.pos[7] & 512 ? 1 : 0, solo: !!d.solo, busy: ids.includes(d.id) }));
      this.cars.ease = on.some(q => wants(q[1], 'weather')) ? slower(weatherAt(this.c.wx, this.minutes())) : 1; this.cars.step(Math.min(0.4, (now - last) / 1000), this.minutes(), trucks, this.trailers().filter(r => !inYard(r.x, r.z)).map(asParked)); last = now;
      for (const [w, d] of on) this.send(w, { t: 'cars', s: now, l: this.cars.list(d.pos[0], d.pos[1]) });
    }, STEP * 1000);
  }

  // A load held for a driver's next pickup stays on its board with by: the driver's id. One each.
  letGo(d) { for (const board of Object.values(this.c.offers)) for (const o of board) if (o.by === d.id) delete o.by; }

  /* ---------- parked trailers: { id, x, z, h, job, legs, paint, grain }. grain: a grain trailer. legs: meters each driver has hauled the load so far ---------- */
  trailers() { return this.c.trailers ||= []; }
  trucks(but) { const on = this.online(); return this.c.drivers.filter(d => d !== but && d.pos && on.includes(d.id)).map(d => ({ x: d.pos[0], z: d.pos[1], h: d.pos[2], th: d.pos[3], up: d.pos[7] & 512 ? 1 : 0, solo: !!d.solo })); }
  park(d, at, job, legs, grain) { this.c.parked = (this.c.parked || 0) + 1; const r = { id: 't' + this.c.parked, x: at.x, z: at.z, h: at.h, job, legs: legs || {}, paint: d.paint, ...(at.up === 1 || at.up === 0 ? { up: at.up } : {}), ...(grain ? { grain: true } : {}) }; this.trailers().push(r); return r; }
  clean() { const now = this.trailers(), kept = tidy(now, this.trucks()); if (kept.length === now.length) return false; this.c.trailers = kept; return true; }
  legsOf(d) { const l = { ...d.legs }; l[d.id] = (l[d.id] || 0) + Math.max(0, (d.odo || 0) - (d.since ?? d.odo ?? 0)); return l; }
  haul(d, job, legs) { d.job = job; if (job) d.grain = job.kind === 'corn'; d.used = job?.used || 0; d.rough = job?.rough || 0; d.legs = legs || {}; d.since = d.odo || 0; d.aim = null; }
  bayFor(job, d) { if (bayless(job)) return; // keep the trucks and any trailer left in a bay apart
    const taken = [...this.c.drivers.filter(o => o !== d).map(o => o.job ? [o.job.to, o.job.bay] : [o.at, o.bay]), ...this.trailers().filter(r => r.job && r.job !== job).map(r => [r.job.to, r.job.bay])].filter(q => q[0] === job.to).map(q => q[1]);
    const free = otherBay(job.bay); if (taken.includes(job.bay) && !taken.includes(free)) job.bay = free;
  }

  /* ---------- the clock: { m, at, seen }. m: game minutes at the moment at. at is null while nobody is driving. One second is one game minute ---------- */
  clock() { return this.c.clock ||= { m: START, at: null, seen: Date.now() }; }
  minutes() { const q = this.clock(); return q.m + (q.at ? Math.min(30, Math.max(0, Date.now() - q.at) / 1000) : 0); } // phones report at least every 9 seconds, so a longer gap means a lost phone or a restart, not driving
  driving() { return this.ctx.getWebSockets().some(w => { const a = w.readyState === 1 && w.deserializeAttachment(); return a && a.drive && !a.gone; }); }
  settle(m = this.minutes()) { const now = Date.now(), q = this.clock(); this.c.clock = { m, at: this.driving() ? now : null, seen: q.at ? now : q.seen }; } // seen: when the clock last ran
  async rent() { // once a game day, when the clock passes 8 in the morning
    const { day, due, cost } = rentDue(this.c.rent, this.minutes(), this.c.money); if (day === this.c.rent) return; this.c.rent = day; this.c.money -= cost;
    if (due) this.note(this.c.name, 'paid rent', -cost); await this.save(); this.tellAll(); if (due) for (const w of this.ctx.getWebSockets()) this.send(w, { t: 'rent', due, cost });
  }
  time() { return { m: Math.round(this.minutes() * 100) / 100, run: this.driving() }; }

  /* ---------- cornhole: the rules are in toss.js. Turns, throws and score are worked out here, and every phone shows the same ---------- */
  outside() { const on = this.online(); return this.c.drivers.filter(d => d.room === 'patio' && on.includes(d.id)).map(d => d.id); }
  scored() { const w = Toss.winners(this.c.toss); if (!w) return; const g = this.c.toss, names = []; for (const d of this.c.drivers) if (w.ids.includes(d.id)) { d.tally ||= {}; d.tally[w.kind] = (d.tally[w.kind] || 0) + 1; names.push(d.name); } if (names.length) this.note(names.join(' and '), `beat ${w.kind === 'moose' ? 'the moose' : g.sides[1 - g.over.side].map(id => this.c.drivers.find(d => d.id === id)?.name || 'a teammate').join(' and ')} at cornhole, ${g.score[g.over.side]} to ${g.score[1 - g.over.side]}`); }
  tend() { // the moose's turn. He waits for the last throw to be shown, and for someone to be on the patio
    clearTimeout(this.moose); this.moose = null; const g = this.c?.toss; if (Toss.turn(g || {})?.id !== 'moose' || !this.outside().length) return;
    this.moose = setTimeout(async () => { if (this.c.toss !== g || Toss.turn(g)?.id !== 'moose') return; Toss.toss(g, Toss.mooseAim(g.level), Date.now()); if (g.over) this.scored(); await this.save(); this.tellAll(); this.tend(); }, Math.max(200, g.since + (g.last?.end ? 6000 : g.last ? 3300 : 1800) - Date.now()));
  }

  /* ---------- voice messages: the list is kept under voices, each recording under voice:ID. Neither is in the company, so they are not sent with it or backed up ---------- */
  async siftVoices() { // drops what everyone has heard and what is a week old, and wakes up again when the next one is
    const { keep, gone } = Voice.sift(this.voices, this.c ? this.c.drivers.map(d => d.id) : [], Date.now()); this.voices = keep; await this.ctx.storage.put('voices', keep); if (gone.length) await this.ctx.storage.delete(gone.map(v => 'voice:' + v.id));
    if (keep.length) await this.ctx.storage.setAlarm(Math.min(...keep.map(v => v.at)) + Voice.KEEP + 1000); else await this.ctx.storage.deleteAlarm();
  }
  async alarm() { await this.siftVoices(); }
  async speak(id, { kind, secs, key }, sound) {
    const d = this.c?.drivers.find(q => q.id === id); if (!d) return { error: 'This company no longer has your driver' };
    key = text(key, 24, ''); if (key && this.lastKeys?.includes(key)) return { ok: true }; // sent again because the answer got lost
    const to = this.c.drivers.filter(q => q !== d).map(q => q.id); if (!to.length) return { error: 'Nobody else is in this company yet' };
    this.lastKeys = [...this.lastKeys || [], key].slice(-20); const n = this.c.spoken = (this.c.spoken || 0) + 1, v = { id: 'v' + n, from: d.id, name: d.name, at: Date.now(), secs: Math.min(Voice.LONGEST, Math.max(0, Number(secs) || 0)), kind, to };
    await this.ctx.storage.put('voice:' + v.id, sound); this.voices.push(v); await this.save(); await this.siftVoices();
    for (const w of this.ctx.getWebSockets()) { const o = this.driverOf(w); if (o && to.includes(o.id)) this.tellVoices(w, o); }
    return { ok: true };
  }
  async voiceOf(me, id) { const v = this.voices.find(q => q.id === id && q.to.includes(me)), sound = v && await this.ctx.storage.get('voice:' + v.id); return sound ? { kind: v.kind, sound } : null; }
  tellVoices(ws, d) { const l = Voice.waitingFor(this.voices, d.id); if (l.length) this.send(ws, { t: 'voice', l }); }

  /* ---------- the soundboard: clips holds each driver's buttons, by driver id. Each recording is under clip:ID. Neither is in the company, like voice messages ---------- */
  async keepClip(id, { kind, secs, key, name }, sound) {
    const d = this.c?.drivers.find(q => q.id === id); if (!d) return { error: 'This company no longer has your driver' };
    const l = this.clips.of[id] ||= []; key = text(key, 24, ''); if (key && l.some(q => q.key === key)) return { ok: true }; // sent again because the answer got lost
    if (l.length >= Voice.CLIPS) return { error: 'Your soundboard is full. Delete a button first.' };
    const q = { id: 'k' + ++this.clips.n, name: text(name, Voice.CLIP_NAME, 'Clip'), secs: Math.min(Voice.LONGEST, Math.max(0, Number(secs) || 0)), kind, key }; l.push(q);
    await this.ctx.storage.put({ ['clip:' + q.id]: sound, clips: this.clips }); this.tellClips(id); return { ok: true };
  }
  async clipOf(me, id) { if (!this.c?.drivers.some(q => q.id === me)) return null; const v = Object.values(this.clips.of).flat().find(q => q.id === id), sound = v && await this.ctx.storage.get('clip:' + id); return sound ? { kind: v.kind, sound } : null; }
  async dropClips(id, only) { // one button, or all of a driver who quit
    const l = this.clips.of[id] || [], gone = l.filter(q => !only || q.id === only); if (!gone.length) return;
    if (only) this.clips.of[id] = l.filter(q => q.id !== only); else delete this.clips.of[id];
    await this.ctx.storage.put('clips', this.clips); await this.ctx.storage.delete(gone.map(q => 'clip:' + q.id));
  }
  tellClips(id) { const l = (this.clips.of[id] || []).map(({ id, name, secs }) => ({ id, name, secs })); for (const w of this.ctx.getWebSockets()) if (this.driverOf(w)?.id === id) this.send(w, { t: 'clips', l }); } // only to whose it is

  /* ---------- live link ---------- */
  driverOf(ws) { const id = ws.deserializeAttachment()?.id; return this.c?.drivers.find(d => d.id === id); }
  online() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && !w.deserializeAttachment()?.gone).map(w => w.deserializeAttachment()?.id); }
  send(ws, m) { try { ws.send(JSON.stringify(m)); } catch { /* already gone */ } }
  tellAll() { const m = { t: 'state', c: this.c, online: this.online(), time: this.time(), now: Date.now() }; for (const w of this.ctx.getWebSockets()) this.send(w, m); }

  async fetch(req) {
    if (req.headers.get('upgrade') !== 'websocket') return json({ error: 'Live link only' }, 426);
    const asked = new URL(req.url).searchParams, id = asked.get('driver'), pair = new WebSocketPair(), [client, server] = Object.values(pair);
    const d = this.c?.drivers.find(q => q.id === id);
    if (!d) { server.accept(); server.close(4004, 'No such driver'); return new Response(null, { status: 101, webSocket: client }); }
    for (const w of this.ctx.getWebSockets()) if (w.deserializeAttachment()?.id === id) { w.serializeAttachment({ id, gone: true }); try { w.close(4001, 'Opened on another phone'); } catch { /* closed */ } }
    d.v = whole(asked.get('v'), 0, 1e6); // the version of the game on this driver's phone. 0: from before phones said
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id });
    const missed = this.c.log.filter(l => l.at > d.seen && l.driver !== d.name && l.amount > 0 && !l.prize), { out } = this.goals(); await this.save();
    this.send(server, { t: 'hello', v: APP, c: this.c, online: this.online(), time: this.time(), now: Date.now(), missed });
    this.tellVoices(server, d); this.tellClips(d.id); this.tellAll(); this.cheer(out);
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, raw) {
    const d = this.driverOf(ws); let m;
    if (!d || typeof raw !== 'string' || raw.length > 2000 || ws.deserializeAttachment()?.gone) return;
    try { m = JSON.parse(raw); } catch { return; }
    const state = () => this.send(ws, { t: 'state', c: this.c, online: this.online(), time: this.time(), now: Date.now() }), no = why => { this.send(ws, { t: 'no', why }); state(); }, miles = () => { if (Number.isFinite(m.o)) d.odo = Math.max(d.odo || 0, whole(m.o, 0, 1e10)); if (Number.isFinite(m.k)) d.knocks = Math.max(d.knocks || 0, whole(m.k, 0, 1e10)); };
    const rest = out => { const s = JSON.stringify(out); for (const w of this.ctx.getWebSockets()) if (w !== ws) try { w.send(s); } catch { /* gone */ } };

    if (m.t === 'pos') { // [x, z, heading, trailer heading, speed, wheel angle, gear, flags, cargo health, meters driven, seconds the load has been hauled, wear from crashes, seconds of the haul in bad weather]
      if (!Array.isArray(m.p) || m.p.length < 9 || m.p.length > 13 || !m.p.every(Number.isFinite)) return;
      d.pos = m.p.slice(0, 9); d.odo = Math.max(d.odo || 0, whole(m.p[9], 0, 1e10)); if (d.job && m.p.length > 10) d.used = whole(m.p[10], 0, 1e6); if (d.job && m.p.length > 12) d.rough = whole(m.p[12], 0, 1e6); if (m.p[7] & 4) for (const k of ['traffic', 'weather']) if (d.job?.[k] && !wants(d, k)) d.job[k] = false; if (m.p.length > 11) d.knocks = Math.max(d.knocks || 0, whole(m.p[11], 0, 1e10)); if (this.c.trailers?.length && this.clean()) { await this.save(); this.tellAll(); } rest({ t: 'pos', id: d.id, p: m.p, s: Number(m.s) || 0 });
      this.settle(); const now = Date.now(); if (m.keep || now - (this.kept || 0) > 20000) { this.kept = now; await this.save(); } await this.rent();
      const { out, fresh } = this.goals(); if (out.length || fresh) { await this.save(); this.tellAll(); this.cheer(out); } // miles count as they are driven
    } else if (m.t === 'drive') { // this phone started or stopped driving. m: its own clock, after driving with no signal. That can add no more time than has really passed.
      const q = this.clock(), was = this.minutes(), most = q.m + (Date.now() - q.seen) / 1000;
      ws.serializeAttachment({ ...ws.deserializeAttachment(), drive: !!m.on }); this.settle(Number.isFinite(m.m) ? Math.max(was, Math.min(m.m, most)) : was); this.roll(); await this.save();
      const time = { t: 'clock', ...this.time() }; for (const w of this.ctx.getWebSockets()) this.send(w, time); await this.rent();
    } else if (m.t === 'accept') {
      if (d.job) return state(); if (Fleet.isVan(d.type)) return no('A parcel van pulls no trailer.');
      miles(); if (SITES.includes(m.at) && m.at !== d.at) { d.at = m.at; d.bay = null; }
      const board = this.c.offers[d.at], i = board.findIndex(o => o.id === m.id);
      if (i < 0) return no('That load was just taken. Pick another.');
      if (board[i].by && board[i].by !== d.id) return no('That load is held by your teammate. Pick another.');
      let spot = null; if (d.solo) { // a cab on its own finds the load on a trailer in the yard
        if (this.trailers().filter(r => r.job).length >= MOST) return no('Too many loaded trailers are waiting. Finish one of those first.');
        spot = parkSpot(DEPOTS.find(s => s.id === d.at), this.trailers(), this.trucks(null)); if (!spot) return no('The yard is full. Pull away from the parked trailers and try again.');
      }
      const { by, ...job } = board[i]; job.traffic = job.weather = true; board.splice(i, 1); board.push(nextLoad(d.at, board, this.c.n++));
      this.bayFor(job, d);
      if (spot) d.aim = this.park(d, spot, { ...job, health: 100 }, null, job.kind === 'corn').id; else this.haul(d, job); await this.save(); this.tellAll();
    } else if (m.t === 'hold') { // the next pickup, from any depot. No id: let it go.
      const o = m.id && SITES.includes(m.from) ? this.c.offers[m.from].find(q => q.id === m.id) : null;
      if (m.id && !o) return no('That load was just taken. Pick another.'); if (o?.by && o.by !== d.id) return no('That load is held by your teammate. Pick another.');
      this.letGo(d); if (o) o.by = d.id; await this.save(); this.tellAll();
    } else if (m.t === 'spot') { // where this driver is heading, for the others' maps
      d.spot = [m.x, m.z].every(Number.isFinite) ? { x: whole(m.x, -1e4, 1e4), z: whole(m.z, -1e4, 1e4) } : null; await this.save(); this.tellAll();
    } else if (m.t === 'unhitch') {
      if (d.solo || ![m.x, m.z, m.h].every(Number.isFinite)) return state();
      miles(); const r = this.park(d, m, d.job && { ...d.job, ...(m.traffic === false ? { traffic: false } : {}), ...(m.weather === false ? { weather: false } : {}), health: whole(m.health, 20, 100), used: whole(m.used, 0, 1e6), rough: whole(m.rough, 0, 1e6), ...(m.full && d.job.kind === 'corn' ? { full: true } : {}) }, d.job ? this.legsOf(d) : {}, d.grain); Object.assign(d, { job: null, legs: {}, solo: true, grain: false, aim: r.job ? r.id : null }); this.clean(); await this.save(); this.tellAll();
    } else if (m.t === 'hitch') {
      const r = this.trailers().find(q => q.id === m.id); if (!d.solo || Fleet.isVan(d.type)) return state(); if (!r) return no('That trailer is gone.');
      miles(); this.c.trailers = this.trailers().filter(q => q !== r); d.solo = false; if (r.job) { this.bayFor(r.job, d); if (d.pos) d.pos[8] = r.job.health; } this.haul(d, r.job, r.legs); d.grain = !!r.grain; if (d.pos) d.pos[3] = r.h; await this.save(); this.tellAll();
    } else if (m.t === 'fill') { if (d.job?.kind === 'corn' && d.job.id === m.id && !d.job.full) { d.job.full = true; await this.save(); this.tellAll(); } // the grain trailer has been filled
    } else if (m.t === 'towtrailer') {
      const r = this.trailers().find(q => q.id === m.id); if (!r) return no('That trailer is gone.');
      if (!towTrailer(r, this.trailers(), this.trucks())) return no('Every yard is full right now.'); this.clean(); await this.save(); this.tellAll();
    } else if (m.t === 'at') { if (!d.job && SITES.includes(m.id) && m.id !== d.at) { d.at = m.id; d.bay = null; await this.save(); this.tellAll(); }
    } else if (m.t === 'deliver') { let out = [];
      if (d.job && d.job.id === m.id && (d.job.kind !== 'corn' || d.job.full || m.full)) { // paid once: the job is gone after this
        const dock = { side: Number(m.side) || 0, angle: Number(m.angle) || 0 }, p = payFor({ ...d.job, traffic: !!d.job.traffic && m.traffic !== false, weather: !!d.job.weather && m.weather !== false }, whole(m.health, 20, 100), dock, Number.isFinite(m.used) ? whole(m.used, 0, 1e6) : d.used, Number.isFinite(m.rough) ? whole(m.rough, 0, 1e6) : d.rough);
        miles(); const part = shares(this.legsOf(d), d.id, p.total), help = this.c.drivers.filter(o => o !== d && part[o.id] !== undefined); part[d.id] = p.total - help.reduce((a, o) => a + part[o.id], 0);
        this.c.money += p.total; this.c.runs++; for (const o of [d, ...help]) { o.runs++; o.earned += part[o.id]; }
        if (p.grade.bonus === 250) { this.c.perfect++; d.perfect++; }
        this.note(d.name, `${help.length ? `and ${help.map(o => o.name).join(' and ')} ` : ''}delivered ${named(d.job.cargo)}`, p.total);
        rest({ t: 'drop', id: d.id, cargo: d.job.cargo, to: d.job.to, pay: p.total, grade: p.grade.name, ...(p.rush ? { rush: p.rush } : {}), ...(help.length ? { part } : {}) });
        const job = d.job; tallyUp(d, job, p, whole(m.health, 20, 100), lightsOn(this.minutes())); out = this.goals(d).out; d.at = job.to; d.bay = job.bay; this.haul(d, null);
        if (leaves(job)) { // the trailer stays in the bay
          const s = DEPOTS.find(q => q.id === job.to), { x, back } = PLACES[job.bay], at = m.drop && [m.drop.x, m.drop.z, m.drop.h].every(Number.isFinite) ? m.drop : { ...toWorld(s, x, back - 12.6), h: s.h + Math.PI }; this.park(d, at, null); d.solo = true;
        }
        await this.save();
      }
      this.tellAll(); this.cheer(out);
    } else if (m.t === 'buy') { // fuel, repairs or food at a truck stop, or a rescue on the road. The price is worked out here.
      miles(); const cost = m.what === 'rescue' ? rescue(d, this.c.money) : Object.hasOwn(FOOD, m.what) ? eat(d, m.what, this.c.money) : ['fuel', 'fix'].includes(m.what) && Number.isFinite(m.n) ? buy(d, m.what, Math.min(100, Math.max(0, m.n)), this.c.money) : 0;
      if (cost) { this.c.money -= cost; this.note(d.name, { fuel: 'bought fuel', fix: 'fixed the truck', rescue: 'paid for a rescue', snack: 'had a snack', meal: 'had a hot meal' }[m.what], -cost); await this.save(); } this.tellAll();
    } else if (m.t === 'hq') { // something done at the headquarters: bought, cooked, eaten, or the TV. The rules and prices are in hq.js
      miles(); const out = act(this.c.hq ||= freshHq(), d, m, this.minutes(), this.c.money); if (!out) return no(m.do === 'bowl' ? 'The pot is empty.' : 'That did not work. Someone may have been faster.');
      this.c.money -= out.cost; if (out.log) this.note(d.name, out.log, -out.cost); await this.save(); this.tellAll();
    } else if (m.t === 'route') { // the company's parcel route: started, a house done, or ended early. The rules and the pay are in parcels.js. A house sent twice counts once
      if (!Fleet.isVan(d.type) && m.do !== 'drop') return no('That takes a parcel van.'); miles(); const area = this.c.round?.area, out = Parcels.act(this.c, d.id, m); if (!out) return m.do === 'start' ? no('Your company already has a route. Check the map.') : state();
      this.c.money += out.total; for (const [id, n] of Object.entries(out.pay)) { const o = this.c.drivers.find(q => q.id === id); if (o) o.earned += n; } if (out.log) this.note(d.name, out.log, out.amount, { prize: true }); // prize: money in, but not a load
      const won = this.goals().out; await this.save(); this.tellAll(); const said = { t: 'route', what: out.what, id: d.id, area: this.c.round?.area || area, ...(m.do === 'drop' ? { i: m.i } : {}) }; for (const w of this.ctx.getWebSockets()) if (this.driverOf(w)) this.send(w, said); this.cheer(won);
    } else if (m.t === 'fleet') { // a truck bought, sold, switched or painted at the garage. The rules and prices are in fleet.js
      miles(); const on = this.online(), away = id => { const o = this.c.drivers.find(q => q.id === id); return !o || (!on.includes(id) && !o.job); }; if (!d.pos || !inBase(d.pos[0], d.pos[1])) return no('Pull up to the garage first.');
      const out = Fleet.act(this.c, d, m, this.c.money, { away, people: this.c.drivers, hitched: !d.solo }); if (!out) return no('That did not work. Someone may have been faster.');
      this.c.money -= out.cost; if (out.log) this.note(d.name, out.log, -out.cost, out.cost < 0 ? { prize: true } : {}); await this.save(); this.tellAll(); // prize: money in, but not a delivery
    } else if (m.t === 'room') { d.room = ROOMS.includes(m.at) && (m.at !== 'patio' || owns(this.c.hq, 'cornhole')) ? m.at : null; Toss.attend(this.c, this.outside(), Date.now()); await this.save(); this.tellAll(); this.tend(); // where in the headquarters this driver is, or null outside
    } else if (m.t === 'toss') { // cornhole: starting, joining, throwing, and what to do when someone is gone
      const g = this.c.toss, was = !!g?.over; if (!Toss.ask(this.c, d.id, m, this.outside(), Date.now())) return ['moose', 'open', 'join'].includes(m.do) ? no('Someone was faster. Try again.') : state();
      if (this.c.toss === g && g?.over && !was) this.scored(); await this.save(); this.tellAll(); this.tend();
    } else if (m.t === 'nap') { // a finished nap. r: the odometer reading it lasts to. Sent again after a nap with no signal, so the higher one stays.
      if (!Number.isFinite(m.r)) return; miles(); d.rested = Math.max(d.rested || 0, Math.min(whole(m.r, 0, 1e11), slept(d))); await this.save(); this.tellAll();
    } else if (m.t === 'world') { d.world = known(m.on); this.roll(); await this.save(); this.tellAll(); // the Living world switches this driver has on
    } else if (m.t === 'hit') { if (wants(d, 'traffic') && [m.id, m.x, m.z].every(Number.isFinite)) this.cars?.strike(m.id, m.x, m.z); // this truck hit a car
    } else if (m.t === 'fine') { // h and r: how many cars hit and red lights run so far. Sent again after a drive with no signal, so only new ones are charged.
      miles(); const cost = fine(d, m.h, m.r, this.c.money); for (const q of cost) { this.c.money -= q.cost; this.note(d.name, q.what, -q.cost); } if (cost.length) { await this.save(); this.tellAll(); }
    } else if (m.t === 'cb') rest({ t: 'cb', id: d.id, i: whole(m.i, 0, 9) });
    else if (m.t === 'heard') { const v = this.voices.find(q => q.id === m.id); if (v?.to.includes(d.id)) { v.to = v.to.filter(id => id !== d.id); await this.siftVoices(); } } // this driver has listened to a voice message
    else if (m.t === 'clip') { // a soundboard button. Everyone who is on hears it, the sender too, one at a time
      const q = this.clips.of[d.id]?.find(q => q.id === m.id), now = Date.now(); if (!q) return this.tellClips(d.id); if (now < (this.airTill || 0)) return this.send(ws, { t: 'clipwait' });
      this.airTill = now + q.secs * 1000 + Voice.CLIP_GAP; for (const w of this.ctx.getWebSockets()) if (this.driverOf(w)) this.send(w, { t: 'clip', id: q.id, from: d.id, name: d.name, label: q.name });
    } else if (m.t === 'board') { // renames or deletes one of this driver's own buttons
      const q = this.clips.of[d.id]?.find(q => q.id === m.id); if (q && m.do === 'name') { q.name = text(m.name, Voice.CLIP_NAME, q.name); await this.ctx.storage.put('clips', this.clips); } else if (q && m.do === 'drop') await this.dropClips(d.id, q.id); this.tellClips(d.id);
    }
    else if (m.t === 'fx') { if (sound(m.id)) rest({ t: 'fx', id: d.id, fx: m.id }); } // a surprise sound while backing up
    else if (m.t === 'weird') { d.weird = fit(m.on, this.c.weird); await this.save(); this.tellAll(); } // the weird unlocks this driver has on
    else if (m.t === 'kit') { d.horn = sound(m.horn, d.horn); d.engine = sound(m.engine, d.engine); await this.save(); this.tellAll(); }
    else if (m.t === 'me') { d.name = text(m.driver, 16, d.name); d.truckName = text(m.truckName, 14, d.truckName); d.paint = paint(m.paint); this.c.name = text(m.company, 22, this.c.name); await this.save(); this.tellAll(); }
  }
  async bye(ws) {
    const a = ws.deserializeAttachment(), d = this.driverOf(ws);
    ws.serializeAttachment({ ...a, gone: true });
    if (d && !a?.gone) { d.room = null; d.seen = Date.now(); this.settle(); this.clean(); Toss.attend(this.c, this.outside(), Date.now()); await this.save(); }
    this.tellAll(); this.tend();
  }
  async webSocketClose(ws) { try { ws.close(); } catch { /* closed */ } await this.bye(ws); }
  async webSocketError(ws) { await this.bye(ws); }
}
