// The scenic drive: your truck rolls along quiet country roads by itself, and you can take the wheel. It picks the road, steers, and says where the camera should be.
// No page code and no graphics: main.js draws it and shows the buttons, tests/tour.mjs checks it. Nothing here is saved, sent or counted.
import * as S from './sim.js';
import { BRIDGES, OVER80, medianAt } from './roads.js';
import { SIGNS } from './signs.js';
const { clamp, wrap, EDGES } = S;
export const PACE = 13, REST = 1.2, SHOW = 4; // PACE: m/s, about 29 mph. REST: seconds after the last touch before the truck carries on by itself. SHOW: seconds the wheel and pedals stay on the screen
export const QUICK = 1.7; // small moments come this much sooner than in a game: about every 70 seconds
// The moods on the card. id is the Light it uses (LIGHTS in clock.js), and it stays for the whole drive.
export const MOODS = [
  { id: 'sunrise', name: 'Sunrise', say: 'Soft light, first birds' }, { id: 'day', name: 'Day', say: 'Blue sky, green fields' }, { id: 'sunset', name: 'Sunset', say: 'Warm light, long shadows' },
  { id: 'night', name: 'Night', say: 'Stars and crickets' }, { id: 'rainy', name: 'Rainy night', say: 'Rain and a shiny road' }, { id: 'real', name: 'My real time', say: 'The light outside your window' },
];

/* ---------- the roads ---------- */
// The quiet ones: the Tamarack Loop, US 6 east of town, IL 26 south of town, I-80 and I-74. Never through Princeton, and never the covered bridge.
const town = e => Math.min(e.a.x, e.b.x) < S.TOWN.x + 840 && e.name === 'US 6', out = e => e.name === 'Bureau Valley Pkwy' && Math.max(e.a.z, e.b.z) > S.TOWN.z + 400;
export const QUIET = EDGES.filter(e => e.name === 'Tamarack Loop' || e.name === 'I-80' || e.name === 'I-74' || (e.name === 'US 6' && !town(e)) || out(e));
const quiet = new Set(QUIET), others = (n, e) => n.edges.filter(q => q !== e && quiet.has(q)), LAST = 110; // LAST: how far before the end of a road the picture melts away
const lane = e => e.kind === 'interstate' ? 8.2 : e.half / 2; // from the middle of the road to the middle of the right lane

const point = (e, s) => { const p = e.pts; s = clamp(s, 0, e.len); let i = 1; while (i < p.length - 1 && p[i].s < s) i++; const a = p[i - 1], b = p[i], l = b.s - a.s || 1, k = (s - a.s) / l; return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l }; };
// The middle of the right lane, s meters along e, driving toward d. side: how far right of the middle of the road
export function spot(e, d, s, side = lane(e)) { const p = point(e, s), h = Math.atan2(p.dx * d, p.dz * d); if (e.kind === 'interstate') side += medianAt(p.x, p.z); return { x: p.x - Math.cos(h) * side, z: p.z + Math.sin(h) * side, h }; }
// Where a drive can begin: well past the end of a road, and in the middle of the loop, both ways.
export const STARTS = QUIET.flatMap(e => [[1, e.a], [-1, e.b]].filter(([, n]) => e.len > 450 && (!others(n, e).length || (e.len > 2000 && !out(e)))).map(([d, n]) => ({ e, d, s: others(n, e).length ? e.len * 0.45 : LAST - 30 }))).map(q => { let s = q.s; while (s < q.e.len * 0.7 && [0, 40, 80, 120].some(g => { const p = spot(q.e, q.d, q.d > 0 ? s + g : q.e.len - s - g); return S.nearLot(p.x, p.z, 45); })) s += 15; return { ...q, s }; }); // and never beside a depot or a truck stop
const STEP = 3, CUT = 24, AHEAD = 280; // meters between two points of the line, how far from a crossing the turn begins, and how far ahead the line is laid

/* ---------- the camera ---------- */
// Where it stands, seen from the truck. a: 0 behind, about 1.5 beside, 3.1 in front. d: how far. y: how high. on: how far ahead of the truck it looks. tall: how much farther for an upright phone, which sees less to the sides.
export const SHOTS = [
  { id: 'behind', a: 0.05, d: 25, y: 7, on: 11, secs: 20, tall: 1.08 }, { id: 'corner', a: 0.62, d: 25, y: 4.2, on: 4, secs: 18, tall: 1.4 }, { id: 'fields', a: 1.4, d: 23, y: 1.9, on: 0, secs: 20, tall: 1.65 },
  { id: 'front', a: 2.55, d: 24, y: 3, on: 1, secs: 18, tall: 1.35 }, { id: 'high', a: 0.4, d: 36, y: 15, on: 8, secs: 18, tall: 1.2 },
];
const ORDER = [0, 1, 2, 3, 2, 0, 4, 1]; // from one to the next it only ever moves a short way

export class Tour {
  time = 0; line = []; at = 0; tail = null; auto = true; idle = 9; stuck = 0; lost = false; seenEdges = new Map(); swing = 1; shot = 0; shotAge = 0; room = 1; roomNext = 0; near = []; nearAt = -9; begun = null;
  // pick: a number from 0 to 1. sun: the hour in the sky. The first road leads toward the low sun
  begin(pick = Math.random(), hour = 12) {
    const low = hour >= 16 && hour < 20.5 ? -1 : hour >= 4.5 && hour < 9 ? 1 : 0, all = STARTS.filter(q => q !== this.begun), good = low && !this.begun ? all.filter(q => Math.sin(spot(q.e, q.d, q.s).h) * low > 0.6) : all, q = this.begun = (good.length ? good : all)[Math.min((good.length || all.length) - 1, Math.floor(pick * (good.length || all.length)))];
    const s = q.d > 0 ? q.s : q.e.len - q.s; this.lay(q.e, q.d, s); this.swing = pick * 97 % 1 < 0.5 ? 1 : -1; this.lost = false; this.stuck = 0; this.auto = true; this.idle = 9; this.shot = 0; this.shotAge = 0; this.cam = null;
    const p = this.line[0]; return { x: p.x, z: p.z, h: p.h, th: p.h, v: PACE * 0.8, steer: 0, gear: 1, cog: 0, load: 0.3 };
  }
  // Starts a new line on road e, from s, toward d
  lay(e, d, s) { this.line = [spot(e, d, s)]; this.line[0].s = 0; this.at = 0; this.tail = { e, d, s, done: false }; this.path = null; this.grow(); }
  add(p) { const l = this.line.at(-1), g = Math.hypot(p.x - l.x, p.z - l.z); if (g < 0.5) return; p.s = l.s + g; p.h = Math.atan2(p.x - l.x, p.z - l.z); this.line.push(p); }
  next(e, d) { // the road after this one: the way back to a quiet road when away from them, and otherwise the one not driven for the longest time
    const n = d > 0 ? e.b : e.a; let q = this.path?.shift(); if (!q) { const l = others(n, e).sort((a, b) => (this.seenEdges.get(a) || 0) - (this.seenEdges.get(b) || 0)); q = l[0]; } return q && { e: q, d: q.a === n ? 1 : -1 };
  }
  grow() { // lays the line ahead of the truck, around the corners too
    const t = this.tail; while (!t.done && this.line.at(-1).s < (this.line[this.at]?.s || 0) + AHEAD) {
      const left = t.d > 0 ? t.e.len - t.s : t.s, to = t.to === undefined ? t.to = this.next(t.e, t.d) || null : t.to;
      if (!to && left <= STEP * 2) { t.done = true; break; }
      if (to && !t.turn) { const a = spot(t.e, t.d, t.d > 0 ? t.e.len : 0), b = spot(to.e, to.d, to.d > 0 ? 0 : to.e.len); t.turn = { bend: wrap(b.h - a.h) }; t.turn.cut = Math.abs(t.turn.bend) > 0.3 ? Math.min(CUT, t.e.len * 0.45, to.e.len * 0.45) : 1; }
      const wide = to && t.turn.bend < -0.6 ? clamp((t.turn.cut + 40 - left) / 36, 0, 1) : 0, off = lane(t.e) - wide * (lane(t.e) - 0.6); // before a sharp right it keeps to the middle, so the trailer has room
      if (to && left <= t.turn.cut + STEP) { // around the corner, on a smooth curve
        this.seenEdges.set(t.e, ++this.count || (this.count = 1)); const c = t.turn.cut, a = spot(t.e, t.d, t.d > 0 ? t.e.len - c : c, off), b = spot(to.e, to.d, to.d > 0 ? c : to.e.len - c);
        if (Math.abs(t.turn.bend) > 0.3) { const g = Math.hypot(b.x - a.x, b.z - a.z), k = g * 0.55 / Math.max(0.5, Math.cos(t.turn.bend / 4)), p1 = [a.x + Math.sin(a.h) * k, a.z + Math.cos(a.h) * k], p2 = [b.x - Math.sin(b.h) * k, b.z - Math.cos(b.h) * k], n = Math.ceil(g / 2); for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, m = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; this.add({ x: m[0] * a.x + m[1] * p1[0] + m[2] * p2[0] + m[3] * b.x, z: m[0] * a.z + m[1] * p1[1] + m[2] * p2[1] + m[3] * b.z }); } } else this.add({ x: b.x, z: b.z });
        Object.assign(t, { e: to.e, d: to.d, s: to.d > 0 ? c : to.e.len - c, to: undefined, turn: null }); continue;
      }
      t.s += t.d * STEP; const p = spot(t.e, t.d, t.s, off); this.add({ x: p.x, z: p.z });
    }
    if (this.at > 60) { this.line.splice(0, this.at - 20); this.at = 20; }
  }
  get left() { return this.tail.done ? this.line.at(-1).s - this.line[this.at].s : Infinity; } // meters to the end of the road
  bend(a, b) { let most = 0; for (let i = this.at + 1; i < this.line.length - 2; i++) { const p = this.line[i], g = p.s - this.line[this.at].s; if (g < a) continue; if (g > b) break; const q = this.line[Math.min(i + 2, this.line.length - 1)]; most = Math.max(most, Math.abs(wrap(q.h - p.h)) / Math.max(1, q.s - p.s)); } return most; }
  get turning() { return this.bend(-5, 60) > 0.02; } // in a sharp turn, or right before one
  track(t) { // where the truck is on the line. Back: { d, off } how far off it, and how it points
    let best = 1e9, k = this.at; for (let i = Math.max(0, this.at - 12); i < Math.min(this.line.length, this.at + 40); i++) { const d = Math.hypot(this.line[i].x - t.x, this.line[i].z - t.z); if (d < best) { best = d; k = i; } } this.at = k; return { d: best, off: wrap(t.h - (this.line[k + 1] || this.line[k]).h) };
  }
  // The driver let go somewhere else: carry on from there. False when there is no good way, and the picture has to melt to a new road
  resume(t) {
    if (S.inLot(t.x, t.z)) return false; const n = S.nearestRoad(t.x, t.z, t.h, 20, t.up), face = Math.sin(t.h) * n.dx + Math.cos(t.h) * n.dz, d = face >= 0 ? 1 : -1; if (n.over > 9 || n.e.bridge || Math.abs(face) < 0.45) return false;
    const go = d > 0 ? n.e.len - n.off : n.off; if (quiet.has(n.e)) { if (go < 40) return false; this.lay(n.e, d, n.off + d * 8); return true; }
    let way = null; for (const q of QUIET) { const at = { id: `scenic ${q.i}`, e: q, off: q.len / 2 }, p = S.path(t, at); if (!p.back && p.legs.length > 1 && p.legs[0].e === n.e && p.legs[0].d === d && (!way || p.left < way.left)) way = p; }
    if (!way || way.left > 5000 || go < 30) return false; this.lay(n.e, d, n.off + d * 8); const l = way.legs.map(q => q.e).slice(1); this.line.length = 1; this.tail = { e: n.e, d, s: n.off + d * 8, done: false }; this.path = l; this.grow(); return true;
  }
  // One step. hand: { wheel, steer, gas, brake } from the driver. Writes what the truck should do into input.
  step(dt, t, hand, input) {
    this.time += dt; const touched = hand.wheel || hand.gas || hand.brake; this.idle = touched ? 0 : this.idle + dt; const ease = (v, to, up, down = 8) => clamp(to, v - down * dt, v + up * dt);
    if (hand.wheel || (this.wheelAt > 0 && this.idle < REST)) { this.wheelAt = 1; this.auto = false; } else if (!this.auto) { // the wheel was let go
      this.wheelAt = 0; const q = this.track(t); this.auto = true; if (q.d > 7 || Math.abs(q.off) > 0.9 || this.left < 30) { if (!this.resume(t)) this.lost = true; }
    }
    const v = Math.abs(t.v), q = this.track(t); if (!this.auto && q.d < 15) this.grow(); let want = PACE;
    if (this.auto) {
      this.grow(); const far = 7 + v * 0.55, here = this.line[this.at].s; let k = this.at; while (k < this.line.length - 1 && this.line[k].s < here + far) k++; const p = this.line[k], dx = p.x - t.x, dz = p.z - t.z, l = Math.hypot(dx, dz) || 1;
      const angle = clamp(Math.atan(2 * S.WHEELBASE * Math.sin(wrap(Math.atan2(dx, dz) - t.h)) / l), -0.62, 0.62), most = Math.min(0.66, Math.atan(S.WHEELBASE * 5 / Math.max(1, v * v))), steer = -Math.sign(angle) * Math.min(1, Math.abs(angle) / most) ** (1 / 1.35); input.steer = clamp(steer, input.steer - 3 * dt, input.steer + 3 * dt);
      for (const g of [0, 12, 25, 40, 60, 85]) { const b = this.bend(g - 14, g + 12); if (b > 0.004) want = Math.min(want, Math.sqrt(Math.min(1.5 / b, 900) + 2 * 1.1 * Math.max(0, g - 14))); } want = Math.max(4, want); if (q.d > 3) want = Math.min(want, 7);
      if (this.left < LAST) this.lost = true;
    } else input.steer = hand.wheel ? hand.steer : input.steer * Math.exp(-dt * 6);
    const free = !hand.gas && !hand.brake && (this.idle > REST || !this.footAt || hand.wheel); if (hand.gas || hand.brake) this.footAt = 1; else if (this.idle > REST) this.footAt = 0;
    const limit = this.auto ? Math.max(want * 1.25, 5) : 99; // gas with no hand on the wheel: it still slows down for a sharp turn
    if (hand.brake) { input.gas = ease(input.gas, 0, 8); input.brake = ease(input.brake, 1, 6); }
    else if (hand.gas) { input.gas = ease(input.gas, this.auto && v > limit && want < PACE ? 0 : 1, 3.5); input.brake = ease(input.brake, this.auto && want < PACE && v > limit + 1 ? 0.5 : 0, 4); }
    else if (free) { const over = v - want; input.brake = ease(input.brake, over > 1.2 ? clamp(over * 0.14, 0, 0.6) : 0, 1.5, 3); input.gas = ease(input.gas, over > 0.6 ? 0 : S.cruiseGas(t, want), 0.7); }
    else { input.gas = ease(input.gas, 0, 8); input.brake = ease(input.brake, 0, 6); }
    this.stuck = this.auto && free && v < 0.4 ? this.stuck + dt : 0; if (this.stuck > 6) this.lost = true;
  }
  // The camera. t: the truck as drawn, tall: the phone is upright, watch: something to see ahead or a hand on the wheel, still: Reduce Motion. Back: eye and at, in the world
  view(dt, t, { tall = false, watch = false, still = false } = {}) {
    this.shotAge += dt; const now = SHOTS[ORDER[this.shot]]; if (watch || still) { if (now.id !== 'behind') { this.shot = 0; this.shotAge = 0; } else this.shotAge = Math.min(this.shotAge, now.secs - 5); }
    else if (this.shotAge > now.secs && this.room > 0.95) { /* only with room at the side, because from behind to the front it swings past the truck */ this.shot = (this.shot + 1) % ORDER.length; this.shotAge = 0; if (ORDER[this.shot] === 0) this.swing *= -1; }
    const q = SHOTS[ORDER[this.shot]], drift = still ? 0 : Math.sin(this.time * 0.09) * 0.13, big = tall ? q.tall : 1, side = q.id === 'behind' ? 0 : 1, want = { a: (q.a * side + drift) * this.swing, d: q.d * big, y: q.y * (tall && q.y > 5 ? 1.1 : 1), on: q.on };
    const fresh = !this.cam; if (fresh) this.cam = { now: { ...want }, mid: { ...want } }; const k = 1 - Math.exp(-dt / (watch ? 1 : 3.1)); for (const n in want) { this.cam.mid[n] += (want[n] - this.cam.mid[n]) * k; this.cam.now[n] += (this.cam.mid[n] - this.cam.now[n]) * k; }
    if (this.time > this.roomNext || fresh) { this.roomNext = this.time + 0.2; this.best = Math.min(this.fit(t, this.cam.mid), this.fit(t, this.cam.now)); } this.room += clamp(this.best - this.room, -0.55 * dt, 0.12 * dt); if (fresh) this.room = this.best;
    const c = this.cam.now, [along, across] = this.offset(c, Math.min(this.room, 1 - 0.92 * (this.duck || 0))), soft = fresh ? 1 : 1 - Math.exp(-dt * 1.6); if (fresh) this.rel = [along, across]; this.rel[0] += fresh ? 0 : clamp((along - this.rel[0]) * soft, -14 * dt, 14 * dt); this.rel[1] += fresh ? 0 : clamp((across - this.rel[1]) * soft, -14 * dt, 14 * dt); const m = this.place(t, this.rel); { const a = Math.cos(t.th), b = -Math.sin(t.th), way = this.rel[1] < 0 ? -1 : 1, near = (this.near || []).filter(q => Math.abs(q.x - m.x) < 22 && Math.abs(q.z - m.z) < 22); let to = 0; for (; near.length && to < 9; to += 0.5) if (!near.some(q => [0, 3, 6].some(g => Math.hypot(m.x + a * to * way - b * g - q.x, m.z + b * to * way + a * g - q.z) < 3.6))) break;
      this.dodge = (this.dodge || 0) + clamp((to * way - (this.dodge || 0)) * (1 - Math.exp(-dt * 6)), -7 * dt, 7 * dt); m.x += a * this.dodge; m.z += b * this.dodge; } /* a tree close by, here or right ahead: it slides toward the road, where there are none */ const under = Math.min(...[...BRIDGES, OVER80].map(O => Math.hypot(t.x - O.x, t.z - O.z))); this.low = under < 75 && S.bridge(t.x, t.z, t.h) < 1 ? 1 : 0; this.duck = (this.duck || 0) + (this.low - (this.duck || 0)) * (1 - Math.exp(-dt * 1.2));
    const lift = S.deck(t.x, t.z, t.h), y = Math.max(1.5, (c.y + (1 - this.room) * Math.max(0, 7.5 - c.y)) * (1 - this.duck) + Math.min(c.y, 3.4) * this.duck), up = 2.2 + c.d * (tall ? 0.2 : 0.05); // up: a little above the truck, for more sky than ground
    return { eye: [m.x, Math.max(y + lift, S.hill(m.x, m.z) + 1.5), m.z], at: [t.x + Math.sin(t.th) * (c.on - 3), up + lift, t.z + Math.cos(t.th) * (c.on - 3)] };
  }
  // With less room it goes behind or in front instead of closer
  offset(c, room) { const f = Math.cos(c.a); return [(f * room + (1 - room) * Math.tanh(6 * (f + 0.15))) * c.d, Math.sin(c.a) * c.d * room]; }
  place(t, [along, across]) { return { x: t.x - Math.sin(t.th) * (along + 3) - Math.cos(t.th) * across, z: t.z - Math.cos(t.th) * (along + 3) + Math.sin(t.th) * across }; }
  // How far out to the side the camera can stay for the next few seconds without a tree or a house in front of it: 1 is all the way, and near 0 it stays over the road
  fit(t, c) {
    if (Math.abs(this.time - this.nearAt) > 1.5) { this.nearAt = this.time; this.near = S.scenery().treesNear(t.x, t.z, 130); }
    const base = this.line[this.at], on = this.auto && base; for (const room of [1, 0.8, 0.6, 0.45, 0.3]) { let good = true;
      for (let g = 0; good && g <= 84; g += 5) { let p = { x: t.x + Math.sin(t.th) * g, z: t.z + Math.cos(t.th) * g, th: t.th }; if (on) { let k = this.at; while (k < this.line.length - 1 && this.line[k].s < base.s + g) k++; p = { x: this.line[k].x, z: this.line[k].z, th: this.line[k].h ?? t.th }; }
        const e = this.place(p, this.offset(c, room)); for (const u of [1, 0.72, 0.45]) { const x = p.x + (e.x - p.x) * u, z = p.z + (e.z - p.z) * u; if (!clearAt(x, z, this.near, u === 1 ? 5 : 3)) { good = false; break; } } } if (good) return room; } return 0.15;
  }
}
const clearAt = (x, z, near, r) => { for (const q of near) if (Math.abs(q.x - x) < r + 3 && Math.hypot(q.x - x, q.z - z) < r + (q.size || 1)) return false; if (SIGNS.some(q => Math.hypot(q.x - x, q.z - z) < r + 5)) return false; for (const [a, b] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) { const q = S.scenery().solidAt(x + a, z + b, false); if (q && !(q === 'rail' && S.hill(x, z))) return false; } return !S.nearLot(x, z, 9); }; // the signs, walls and poles of a yard
