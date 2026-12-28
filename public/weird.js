// Draws the weird unlocks. Nothing here changes where a truck is: that stays in sim.js. No lights are added, because that makes the phone rebuild every shader.
import * as T from './three.module.min.js';
import { shine } from './storm.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const BIG = 1.85, LIFT = 0.62; // giant wheels, and how much they raise the truck
const PARTY = [0xff3d7f, 0xffc531, 0x35d07f, 0x3aa0ff, 0xa65cff];
// Many boxes as one shape, so an animal costs one draw. rows: width, height, depth, x, y, z, color, and maybe a tilt.
function blocks(rows) {
  const at = [], up = [], ink = [], c = new T.Color(); for (const [w, h, d, x, y, z, color, tilt = 0] of rows) { const g = new T.BoxGeometry(w, h, d).toNonIndexed(); if (tilt) g.rotateX(tilt); g.translate(x, y, z); at.push(...g.attributes.position.array); up.push(...g.attributes.normal.array); c.set(color); for (let i = 0; i < g.attributes.position.count; i++) ink.push(c.r, c.g, c.b); g.dispose(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(up, 3)); g.setAttribute('color', new T.Float32BufferAttribute(ink, 3)); return g;
}
const COW = () => blocks([[1.2, 1.1, 2.2, 0, 1.35, 0, 0xf6f4ee], [1.24, 0.6, 0.7, 0, 1.6, 0.35, 0x2a2725], [0.7, 1.14, 0.6, 0.27, 1.35, -0.6, 0x2a2725], [0.7, 0.7, 0.8, 0, 1.95, 1.4, 0xf6f4ee], [0.72, 0.4, 0.5, 0, 2.15, 1.2, 0x2a2725], [0.6, 0.35, 0.2, 0, 1.75, 1.85, 0xf0a9a4], [0.24, 0.14, 0.1, 0.5, 2.15, 1.25, 0x2a2725], [0.24, 0.14, 0.1, -0.5, 2.15, 1.25, 0x2a2725], [0.5, 0.25, 0.5, 0, 0.72, -0.55, 0xf0a9a4], ...[[0.4, 0.8], [-0.4, 0.8], [0.4, -0.8], [-0.4, -0.8]].map(([x, z]) => [0.3, 0.85, 0.3, x, 0.42, z, 0xf6f4ee])]);
const FUR = 0x6b4630, DARK = 0x4b3022, HORN = 0xe2cfa4;
const MOOSE = () => blocks([[7, 8, 15, 0, 19, 0, FUR], [6, 5, 6, 0, 23.500, 4, DARK], [3.6, 7, 4, 0, 24.500, 8.500, FUR, 0.5], [3.4, 4, 7, 0, 27.500, 12.500, FUR, 0.25], [3.7, 3, 3, 0, 26, 16, DARK, 0.25], [1.2, 4, 1.2, 0, 22.300, 11.500, DARK], [1.4, 2.4, 0.6, 2.3, 30.300, 10, FUR], [1.4, 2.4, 0.6, -2.3, 30.300, 10, FUR], [1, 2.6, 1, 0, 21.500, -7.800, DARK],
  ...[1, -1].flatMap(s => [[6, 0.9, 0.9, s * 4, 30.500, 10.500, HORN], [5, 0.7, 5, s * 8.500, 31.500, 10.500, HORN], ...[0, 1, 2, 3].map(i => [0.7, 3, 0.7, s * (6.500 + i * 1.500), 33, 8.800 + i * 1.200, HORN])]), ...[1, -1].map(s => [0.3, 0.9, 0.9, s * 1.75, 28.600, 13, 0x111111])]);

export class Weird {
  constructor(scene, { S, mat, box, spark, metal }) {
    Object.assign(this, { S, mat, box, spark, metal, scene }); this.ob = new T.Object3D(); this.v = new T.Vector3(); this.kicked = new Map(); this.moos = [];
  }

  /* ---------- parts on a truck, made the first time that truck wears them ---------- */
  eyes(r) {
    const white = this.mat(0xffffff, { flatShading: false, emissive: 0x4a4a4a }), black = new T.MeshBasicMaterial({ color: 0x14181a }), ball = new T.SphereGeometry(0.62, 18, 14), dot = new T.SphereGeometry(0.3, 10, 8), pair = (parent, y, z, way) => [-0.68, 0.68].map(x => { const g = new T.Group(); g.position.set(x, y, z); const e = new T.Mesh(ball, white), p = new T.Mesh(dot, black); e.castShadow = true; g.add(e, p); parent.add(g); return { g, p, way }; });
    return { list: [...pair(r.cab, r.spots.eyes[0], r.spots.eyes[1], 1), ...pair(r.trailer, 4.55, -11.55, -1)], x: 0, y: -0.3, vx: 0, vy: 0, show(on) { for (const e of this.list) e.g.visible = on; } };
  }
  disco(r) {
    const ball = new T.Mesh(new T.SphereGeometry(0.6, 9, 6), this.mat(0xdfe8ee, { emissive: 0x66727a })); ball.position.set(0, 5, 2.7); const post = this.box(0.12, 0.6, 0.12, this.metal, 0, 4.35, 2.7, null); r.cab.add(ball, post);
    const glow = PARTY.map(c => shine(new T.MeshBasicMaterial({ map: this.spark, color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false }))), bulbs = PARTY.map(c => new T.MeshBasicMaterial({ color: c })), pools = [], strip = [];
    for (let i = 0; i < 10; i++) { const o = new T.Mesh(new T.PlaneGeometry(5.500, 5.500), glow[i % 5]); o.rotation.x = -Math.PI / 2; o.renderOrder = -2; this.scene.add(o); pools.push(o); }
    for (let i = 0; i < 9; i++) for (const x of [-1.3, 1.3]) { const b = this.box(0.16, 0.22, 0.5, bulbs[i % 5], x, 4.1, 0.6 - i * 1.5, r.trailer, false); b.receiveShadow = false; strip.push(b); }
    return { ball, post, glow, bulbs, pools, strip, show(on) { for (const o of [ball, post, ...pools, ...strip]) o.visible = on; } };
  }
  rocket(r) {
    const red = this.mat(0xd8372b), all = [], fire = [new T.MeshBasicMaterial({ color: 0xffb52e, transparent: true, opacity: 0.85, depthWrite: false }), new T.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.9, depthWrite: false })], flames = [];
    const pod = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); all.push(g); const add = (geo, m, at) => { const o = new T.Mesh(geo, m); o.rotation.x = Math.PI / 2; o.position.z = at; g.add(o); return o; }; add(new T.CylinderGeometry(0.4, 0.4, 2.6, 12), this.metal, 0).castShadow = true; add(new T.ConeGeometry(0.42, 1, 12), red, 1.8); add(new T.CylinderGeometry(0.3, 0.48, 0.5, 12), red, -1.5); for (const [w, k] of [[0.36, 0], [0.18, 1]]) { const f = new T.Mesh(new T.ConeGeometry(w, 1, 10), fire[k]); f.rotation.x = -Math.PI / 2; g.add(f); flames.push({ f, long: k ? 1.7 : 3.2 }); } };
    for (const x of [-1.75, 1.75]) { pod(r.trailer, x, 2.2, -10.2); pod(r.cab, x * 0.92, 2.6, 0.9); }
    return { flames, show(on) { for (const o of all) o.visible = on; } };
  }
  // Bubbles and confetti come from one shared supply for every truck.
  puffs() {
    if (this.air) return this.air; const N = 110, make = (geo, m) => { const o = new T.InstancedMesh(geo, m, N); o.frustumCulled = false; o.count = N; this.scene.add(o); this.ob.scale.setScalar(0); this.ob.updateMatrix(); for (let i = 0; i < N; i++) o.setMatrixAt(i, this.ob.matrix); this.ob.scale.setScalar(1); return { o, next: 0, all: [...Array(N)].map(() => ({ left: 0 })) }; };
    const bubbles = make(new T.SphereGeometry(0.5, 10, 7), new T.MeshLambertMaterial({ color: 0xd4f1ff, emissive: 0x335566, transparent: true, opacity: 0.5, depthWrite: false })), confetti = make(new T.BoxGeometry(0.34, 0.03, 0.22), new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x222222 })), c = new T.Color();
    for (let i = 0; i < N; i++) confetti.o.setColorAt(i, c.set(PARTY[i % 5])); return this.air = { bubbles, confetti };
  }
  puff(kind, r, p) {
    const q = this.puffs()[kind], a = q.all[q.next]; q.next = (q.next + 1) % q.all.length; this.v.set(...r.spots.pipes[Math.floor(Math.random() * r.spots.pipes.length)]); r.cab.localToWorld(this.v); const go = p.v * 0.35, s = () => Math.random() - 0.5;
    Object.assign(a, { x: this.v.x, y: this.v.y, z: this.v.z, vx: Math.sin(p.h) * go + s() * 2, vz: Math.cos(p.h) * go + s() * 2, vy: kind === 'bubbles' ? 1.6 + Math.random() : 4 + Math.random() * 2.5, left: kind === 'bubbles' ? 4.5 : 5, age: 0, size: kind === 'bubbles' ? 0.35 + Math.random() * 0.9 : 1 + Math.random(), turn: Math.random() * TAU });
  }
  drift(dt) {
    if (!this.air) return; for (const [kind, q] of Object.entries(this.air)) {
      let any = false; q.all.forEach((a, i) => {
        if (a.left <= 0 && !a.shown) return; any = true; a.left -= dt; a.age += dt; const o = this.ob; a.shown = a.left > 0; if (!a.shown) o.scale.setScalar(0); else {
          const slow = Math.exp(-dt * 0.8); a.vx *= slow; a.vz *= slow; if (kind === 'bubbles') { a.vx += Math.sin(a.age * 3 + a.turn) * dt * 1.5; o.scale.setScalar(a.size * Math.min(1, a.age * 4) * (a.left < 0.12 ? 1.3 : 1)); } else { a.vy = Math.max(-1.7, a.vy - 7 * dt); o.scale.setScalar(a.size * Math.min(1, a.left * 2)); o.rotation.set(a.turn + a.age * 5, a.turn, a.age * 3); }
          a.x += a.vx * dt; a.z += a.vz * dt; a.y = Math.max(0.15, a.y + a.vy * dt); o.position.set(a.x, a.y, a.z); }
        o.updateMatrix(); q.o.setMatrixAt(i, o.matrix); o.scale.setScalar(1); o.rotation.set(0, 0, 0); }); q.o.visible = any; if (any) q.o.instanceMatrix.needsUpdate = true;
    }
  }

  /* ---------- one truck, right after it is posed. list: what it wears. how: { odd, boost, inside, going } ---------- */
  truck(r, list, p, dt, clock, how) {
    const w = r.odd ||= { hop: 0, up: 0, sway: 0, swing: 0, was: p.v, rest: 0, puff: 0 }, has = id => list.includes(id), wear = (id, on) => { if (on && !w[id]) { w[id] = this[id](r); w.fits = null; } if (w[id]) w[id].show(on); return on ? w[id] : null; };
    const big = has('wheels') && !how.inside; if (w.big !== big) { w.big = big; for (const g of r.wheels) { g.scale.setScalar(big ? BIG : 1); g.position.y = big ? 0.52 * BIG - LIFT : 0.52; } }
    const gain = dt > 0 ? clamp((p.v - w.was) / dt, -12, 12) : 0; w.was = p.v;
    // moon gravity: long hops, higher with speed
    if (has('moon') && how.odd && w.hop <= 0 && Math.abs(p.v) > 6 && (w.rest -= dt) < 0) { w.up = 1.1 + Math.min(32, Math.abs(p.v)) * 0.075; w.hop = 0.001; } if (w.hop > 0) { w.up -= 2.6 * dt; w.hop += w.up * dt; if (w.hop <= 0) { w.hop = 0; w.rest = 0.5; w.swing -= 3; } }
    const hop = how.inside ? 0 : w.hop, tilt = how.inside ? 0 : hop > 0 ? clamp(w.up * 0.035, -0.1, 0.1) : 0, y = hop + (big ? LIFT : 0); r.cab.position.y += y; r.trailer.position.y += y; r.cab.rotation.x -= tilt; r.trailer.rotation.x -= tilt * 0.6;
    // the trailer on a spring
    if (has('bouncy')) { for (let left = Math.min(dt, 0.1); left > 0; left -= 0.02) { const d = Math.min(0.02, left); w.swing += (-55 * w.sway - 2.2 * w.swing + (how.odd ? -gain * 1.1 + Math.sin(clock * 7.3) * Math.min(1, Math.abs(p.v) / 12) * 14 : 0)) * d; w.sway = clamp(w.sway + w.swing * d, -0.7, 1.1); } r.trailer.position.y += Math.max(-0.12, w.sway * 0.35); r.trailer.rotation.x += w.sway * 0.05; r.trailer.rotation.z = Math.sin(clock * 5) * w.sway * 0.05; r.trailer.scale.set(1 - w.sway * 0.05, 1 + w.sway * 0.16, 1); w.soft = true; } else if (w.soft) { w.soft = false; w.sway = w.swing = 0; r.trailer.scale.set(1, 1, 1); }
    const e = wear('eyes', has('eyes')), party = wear('disco', has('disco')); if (w.fits !== r.spots) { w.fits = r.spots; const { eyes, roof } = r.spots; w.eyes?.list.forEach(q => { if (q.way > 0) q.g.position.set(q.g.position.x, ...eyes); }); if (w.disco) { w.disco.ball.position.set(0, roof[0] + 0.82, roof[1]); w.disco.post.position.set(0, roof[0] + 0.17, roof[1]); } } // moved when the truck type changes
    if (e) { const n = Math.min(dt, 0.05); e.vx += (-60 * e.x - 3.5 * e.vx + p.steer * p.v * 5 + Math.sin(clock * 9) * Math.min(4, Math.abs(p.v))) * n; e.vy += (-60 * (e.y + 0.25) - 3.5 * e.vy + gain * 4 - (hop ? w.up * 6 : 0) + Math.cos(clock * 11) * Math.min(5, Math.abs(p.v))) * n; e.x = clamp(e.x + e.vx * n, -0.7, 0.7); e.y = clamp(e.y + e.vy * n, -0.8, 0.8); for (const q of e.list) { q.p.position.set(Math.sin(e.x) * 0.42 * q.way, Math.sin(e.y) * 0.42, q.way * Math.cos(e.x) * Math.cos(e.y) * 0.42); if (how.inside && q.way > 0) q.g.visible = false; } }
    const d = party; if (d) { d.ball.rotation.y = clock * 1.6; const k = clock * 0.7, c = new T.Color(), b = new T.Color(); PARTY.forEach((_, i) => { const n = (k + i) % 5, m = n % 1, a = Math.floor(n); d.bulbs[i].color.copy(c.set(PARTY[a]).lerp(b.set(PARTY[(a + 1) % 5]), m * m * (3 - 2 * m))); d.glow[i].opacity = how.night ? 0.75 : 0.42; }); d.pools.forEach((o, i) => { const a = clock * 0.55 + i / 10 * TAU, back = i % 2 ? -8.500 : 1.5, h = i % 2 ? p.th : p.h, far = 4.5 + Math.sin(clock * 0.9 + i) * 1.3, x = p.x + Math.sin(h) * back + Math.sin(a) * far, z = p.z + Math.cos(h) * back + Math.cos(a) * far; o.position.set(x, this.S.deck(p.x, p.z, p.h) + 0.24, z); }); if (how.inside) d.ball.visible = d.post.visible = false; }
    const k = wear('rocket', has('rocket')); if (k) for (const q of k.flames) { q.f.visible = !!how.boost; const n = q.long * (0.8 + Math.random() * 0.4); q.f.scale.set(1, n, 1); q.f.position.z = -1.7 - n / 2; }
    if (how.going && dt > 0) for (const id of ['bubbles', 'confetti']) if (has(id) && (w.puff += dt * (4 + Math.min(12, Math.abs(p.v) * 0.7))) > 1) { w.puff = 0; this.puff(id, r, p); }
  }
  hide(r) { for (const id of ['eyes', 'disco', 'rocket']) r.odd?.[id]?.show(false); } // the truck is not on screen: the lights on the road are not part of it
  drop(r) { for (const o of r.odd?.disco?.pools || []) this.scene.remove(o); }

  /* ---------- strange sights. Worked out from the real time, so two phones see the same thing ---------- */
  world(on, at, dt, night, moo) {
    const now = Date.now() / 1000, S = this.S, near = on.length ? S.ALL.map(s => ({ s, d: Math.hypot(s.x - at.x, s.z - at.z) })).filter(q => q.d < 700).sort((a, b) => a.d - b.d).slice(0, 2).map(q => q.s) : [], group = () => { const g = new T.Group(); this.scene.add(g); return g; };
    const some = (id, make, move) => { const all = this[id] ||= []; if (!on.includes(id)) { for (const g of all) g.visible = false; return; } while (all.length < 2) all.push(make()); all.forEach((g, i) => { g.visible = !!near[i]; if (near[i]) move(g, near[i], S.ALL.indexOf(near[i])); }); };
    const skin = this.skin ||= new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    some('moose', () => { const g = group(), body = new T.Mesh(this.big ||= MOOSE(), skin); body.castShadow = true; g.add(body); g.legs = [[2.4, 5.500], [-2.4, 5.500], [2.4, -5.500], [-2.4, -5.500]].map(([x, z]) => { const l = new T.Group(); l.position.set(x, 16, z); this.box(2, 9, 2.2, this.fur ||= this.mat(FUR), 0, -4, 0, l); this.box(1.5, 8.500, 1.6, this.hoof ||= this.mat(DARK), 0, -11.8, 0, l); g.add(l); return l; }); return g; },
      (g, s, n) => { const a = now * 0.022 + n * 2.1, c = S.toWorld(s, 0, 45), far = 125 + Math.sin(a * 3) * 22; g.position.set(c.x + Math.sin(a) * far, Math.abs(Math.sin(now * 1.5)) * 0.7, c.z + Math.cos(a) * far); g.rotation.y = a + Math.PI / 2; g.legs.forEach((l, i) => { l.rotation.x = Math.sin(now * 1.5 + (i % 3 ? Math.PI : 0)) * 0.32; }); });
    some('ufo', () => { const g = group(), hull = this.mat(0xaeb9c4), m = (geo, mt, y, sy = 1) => { const o = new T.Mesh(geo, mt); o.position.y = y; o.scale.y = sy; g.add(o); return o; }; m(new T.SphereGeometry(8, 20, 10), hull, 0, 0.24).castShadow = true; m(new T.SphereGeometry(3.4, 14, 10), this.mat(0x7be0d2, { transparent: true, opacity: 0.75, emissive: 0x1d5a52 }), 1.6);
      g.bulbs = [...Array(8)].map((_, i) => { const o = new T.Mesh(new T.SphereGeometry(0.6, 8, 6), new T.MeshBasicMaterial()); o.position.set(Math.sin(i / 8 * TAU) * 7, -0.5, Math.cos(i / 8 * TAU) * 7); g.add(o); return o; }); g.beam = m(new T.CylinderGeometry(2.2, 6.500, 30, 20, 1, true), new T.MeshBasicMaterial({ color: 0xa8ffd9, transparent: true, side: T.DoubleSide, depthWrite: false, fog: false }), -16); g.cow = new T.Mesh(this.calf ||= COW(), skin); g.cow.scale.setScalar(1.5); g.add(g.cow); return g; },
      (g, s, n) => { const a = now * 0.16 + n, c = S.toWorld(s, s.thru ? -20 : -14, s.thru ? 110 : 104), lift = (now * 0.09 + n * 0.3) % 1; g.position.set(c.x + Math.sin(a) * 14, 31 + Math.sin(now * 0.8) * 1.6, c.z + Math.cos(a * 1.3) * 12); g.rotation.set(Math.sin(now * 0.7) * 0.07, now * 0.5, Math.cos(now * 0.6) * 0.07); g.beam.material.opacity = night > 0.3 ? 0.3 : 0.38; g.bulbs.forEach((o, i) => o.material.color.set(PARTY[(i + Math.floor(now * 1.5)) % 5])); g.cow.position.y = -29 + lift * 27; g.cow.rotation.set(lift * 5, now, 0); g.cow.scale.setScalar(1.5 * Math.min(1, (1 - lift) * 5, lift * 12)); });
    this.rain(on.includes('cows'), at, now, moo);
  }
  // One cow for each patch of ground around you. It falls, lands, waits, and flies off if a truck comes too close.
  rain(on, at, now, moo) {
    if (!on) { if (this.herd) this.herd.visible = false; return; } const R = 2, N = (R * 2 + 1) ** 2, CELL = 46, TURN = 11, o = this.ob; if (!this.herd) { this.herd = new T.InstancedMesh(this.calf ||= COW(), this.skin, N); this.herd.frustumCulled = false; this.herd.castShadow = true; this.scene.add(this.herd); } this.herd.visible = true;
    const ci = Math.floor(at.x / CELL), cj = Math.floor(at.z / CELL); let n = 0; for (let i = ci - R; i <= ci + R; i++) for (let j = cj - R; j <= cj + R; j++) {
      const id = i * 7919 + j * 104729, k = now / TURN + hash(id), turn = Math.floor(k) % 1e5, s = (k - Math.floor(k)) * TURN, x = (i + 0.1 + 0.8 * hash(id + turn * 3.1)) * CELL, z = (j + 0.1 + 0.8 * hash(id + turn * 5.7)) * CELL, key = `${i} ${j} ${turn}`, down = s - 5, floor = this.S.deck(x, z);
      let y = floor + (down < 0 ? -down * 13 : Math.abs(Math.sin(down * 5)) * Math.exp(-down * 2.2) * 2.5), size = 1.25, dx = 0, dz = 0, spin = down < 0 ? s * 2.4 + 0.6 : 0; const tilt = down < 0 ? Math.sin(s * 3) * 0.5 : 0;
      let q = this.kicked.get(key); const away = Math.hypot(at.x - x, at.z - z); if (!q && down > -0.15 && down < 5.5 && away < 5 && Math.abs(at.v) > 1.5) { q = { at: now, x: Math.sin(at.h) * (at.v * 1.2 + 6) + (x - at.x) * 1.5, z: Math.cos(at.h) * (at.v * 1.2 + 6) + (z - at.z) * 1.5 }; this.kicked.set(key, q); moo(1, 0); if (this.kicked.size > 60) this.kicked.delete(this.kicked.keys().next().value); }
      if (q) { const g = now - q.at; dx = q.x * g; dz = q.z * g; y = floor + Math.max(0, 15 * g - 9 * g * g); spin = g * 9; size *= clamp(2.4 - g, 0, 1); } else if (down > 5) size *= clamp((TURN - 5 - down) * 2, 0, 1); if (!q && down > 0 && down < 0.1 && away < 45) moo(0.35, away);
      o.position.set(x + dx, y, z + dz); o.rotation.set(q ? spin : tilt, hash(id + turn) * TAU + (q ? 0 : spin * 0.4), tilt); const flat = !q && down > 0 ? 1 - Math.exp(-down * 7) * 0.45 : 1; o.scale.set(size * (2 - flat), size * flat, size * (2 - flat)); o.updateMatrix(); this.herd.setMatrixAt(n++, o.matrix); }
    o.rotation.set(0, 0, 0); o.scale.setScalar(1); this.herd.instanceMatrix.needsUpdate = true;
  }
}
