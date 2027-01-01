// Builds the map in pieces. world.js says once what stands where, and every shape is only noted down in the map squares it touches.
// A square is built when the truck comes near, a little in every frame, and thrown away once it is far behind. So a bigger map costs no more to draw or to keep.
import * as T from './three.module.min.js';
import { Layer, SIZE, Spot, squareOf } from './shapes.js';

const FAR = 760, HALF = SIZE * Math.SQRT1_2; // how far you can see on a clear day, and from the middle of a square to its corner
export const SHOWN = 240, AHEAD = FAR + SHOWN + 320, GONE = FAR + SHOWN + 700; // meters to the middle of a square: shown up to the haze plus SHOWN, built from AHEAD, thrown away past GONE
const BUDGET = 2, CHUNK = 16; // milliseconds of building in one frame, and road points noted down together

// Works like a Spot, but notes the shape down. A shape must be noted in every square that one of its triangles starts in (tests/pieces.mjs checks that).
class Sketch {
  constructor(land, layer, f) { this.land = land; this.layer = layer; this.spot = new Spot(layer.real, f); }
  p(x, y, z) { return this.spot.p(x, y, z); }
  note(m, a, at) { this.land.note(this.layer, this.spot, m, a, new Set(at.map(([x, z]) => { const q = this.spot.p(x, 0, z); return squareOf(q[0], q[2]); }))); }
  round(m, a, x, z, r) { const q = this.spot.p(x, 0, z), l = new Set(); for (let i = Math.floor((q[0] - r) / SIZE); i <= Math.floor((q[0] + r) / SIZE); i++) for (let j = Math.floor((q[2] - r) / SIZE); j <= Math.floor((q[2] + r) / SIZE); j++) l.add(i + ',' + j); this.land.note(this.layer, this.spot, m, a, l); }
  box(...a) { const [x, , z, w, , d] = a, u = w / 2, v = d / 2; this.note('box', a, [[x - u, z + v], [x + u, z - v], [x + u, z + v], [x - u, z - v]]); }
  pane(...a) { const [x, , z, w, , k] = a; this.note('pane', a, [[x - [1, 0, -1, 0][k] * w / 2, z + [0, 1, 0, -1][k] * w / 2]]); }
  roof(...a) { const [x, , z, w, d] = a; this.round('roof', a, x, z, Math.hypot(w, d) / 2 + 1); }
  tube(...a) { const [x, , z, r1, r2] = a; this.round('tube', a, x, z, Math.max(r1, r2)); }
  pipe(...a) { const [p, q, r] = a; this.round('pipe', a, (p[0] + q[0]) / 2, (p[2] + q[2]) / 2, Math.hypot(p[0] - q[0], p[2] - q[2]) / 2 + r); }
  flat(...a) { const [x, z, w, d] = a; this.note('flat', a, [[x - w / 2, z + d / 2]]); }
  oval(...a) { this.note('oval', a, [[a[0], a[1]]]); }
  // A flat or an oval on top of everything flat around it, like the pavement of a crossing. Every square near it gets a copy, because the next square may be painted later.
  over(m, ...a) { this.round('cover', [m, a], a[0], a[1], Math.hypot(a[2], a[3]) / 2 + 6); }
  // Several of them that lie on each other, like a pond in the grass. list: ['flat' or 'oval', ...], the lowest first. Every square near them gets all of them, so none is painted without what lies on it
  group(list) { const r = Math.max(...list.map(([, x, z, w, d]) => Math.hypot(x, z) + Math.hypot(w, d) / 2)) + 6; this.round('covers', [list], 0, 0, r); }
}

// One side of a strip at point i of a line, o meters from its middle.
const beside = (pts, i, o) => { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; return [p.x + (b.z - a.z) / l * o, p.z - (b.x - a.x) / l * o]; };

export class Pieces {
  // label: makes painted lettering and puts it in the scene, see words in main.js
  constructor(scene, label) { this.scene = scene; this.label = label; this.layers = []; this.squares = new Map(); this.queue = []; this.job = null; this.x = this.z = 1e9; this.far = 0; this.glass = null; this.count = 0; }
  layer(order, solid, frost, more = null, glow = 0) {
    const real = new Layer(this.scene, order, solid, glow); real.frost = frost; Object.assign(real.look(), more || {});
    const l = { real, order, solid, ranks: new Map(), quad: (...a) => this.note(l, real, 'quad', a, [squareOf(a[0][0], a[0][2])]), tri: (...a) => this.note(l, real, 'tri', a, [squareOf(a[0][0], a[0][2])]) }; this.layers.push(l); return l;
  }
  at(layer, f) { return new Sketch(this, layer, f); }
  square(k) { let q = this.squares.get(k); if (!q) { const [i, j] = k.split(',').map(Number); this.squares.set(k, q = { k, x: (i + 0.5) * SIZE, z: (j + 0.5) * SIZE, notes: [], made: null, d: 0 }); } return q; }
  note(layer, on, m, a, squares) { for (const k of squares) { if (layer && !layer.ranks.has(k)) layer.ranks.set(k, layer.ranks.size); this.square(k).notes.push({ on, m, a, n: this.count }); } this.count++; }
  text(rows, f, x, y, z, ...more) { const c = Math.cos(f.h || 0), s = Math.sin(f.h || 0); this.note(null, this, 'write', [rows, f, x, y, z, ...more], [squareOf(f.x + x * c + z * s, f.z - x * s + z * c)]); }
  write(...a) { this.job.signs.push(this.label(...a)); }
  // A band along a line of points, from o1 to o2 meters beside it. lift: gives the height of the road, for the overpass.
  strip(layer, pts, o1, o2, y, color, lift = null) {
    for (let i = 1; i < pts.length; i += CHUNK) { const to = Math.min(pts.length, i + CHUNK), l = new Set(); for (let k = i; k < to; k++) l.add(squareOf(...beside(pts, k - 1, o1))); this.note(layer, this, 'band', [layer.real, pts, o1, o2, y, color, lift, i, to], l); }
  }
  band(L, pts, o1, o2, y, color, lift, from, to) {
    const pair = i => { const h = y + (lift ? lift(pts[i].x, pts[i].z) : 0); return [o1, o2].map(o => { const [x, z] = beside(pts, i, o); return [x, h, z]; }); }; let was = pair(from - 1);
    for (let i = from; i < to; i++) { const q = pair(i); L.quad(was[0], was[1], q[1], q[0], color); was = q; }
  }

  // Called in every frame with the place of the truck. far: how far you can see.
  near(x, z, far = FAR) {
    if (Math.hypot(x - this.x, z - this.z) < 40 && Math.abs(far - this.far) < 20) { this.work(BUDGET); return; }
    this.x = x; this.z = z; this.far = far; this.queue = [];
    for (const q of this.squares.values()) {
      q.d = Math.hypot(q.x - x, q.z - z);
      if (!q.made) { if (q.d < AHEAD) this.queue.push(q); } else if (q.d > GONE) this.drop(q); else this.show(q);
    }
    this.queue.sort((a, b) => a.d - b.d); let must = 0; while (must < this.queue.length && this.queue[must].d < far + HALF) must++; // these are in sight already: the truck was just put here
    if (must) this.work(Infinity, this.queue.length - must); else this.work(BUDGET);
  }
  show(q) { const on = q.d < this.far + SHOWN; for (const o of q.made) o.visible = on; }
  // Builds until the time is up or only `leave` squares are waiting.
  work(budget, leave = 0) {
    if (!this.job && this.queue.length <= leave) return; const end = performance.now() + budget;
    while (this.job || this.queue.length > leave) {
      if (!this.job) { const q = this.queue.shift(); if (q.made) continue; this.job = { q, i: 0, signs: [] }; for (const l of this.layers) l.real.only = q.k; }
      const { notes } = this.job.q; while (this.job.i < notes.length) { const n = notes[this.job.i++]; n.on[n.m](...n.a); if ((n.m === 'draw' || this.job.i % 16 === 0) && performance.now() > end) return; }
      this.finish(); if (performance.now() > end) return;
    }
  }
  finish() {
    const { q, signs } = this.job, made = [...signs]; this.job = null;
    for (const l of this.layers) {
      const { real } = l, c = real.cells.get(q.k); real.cells.clear(); real.only = ''; if (!c) continue;
      for (let i = 0; i < c.p.length; i += 3) { c.p[i] -= q.x; c.p[i + 2] -= q.z; } // counted from the middle of the square, so nothing shakes far from the middle of the map
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(c.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c.c, 3));
      const o = new T.Mesh(g, real.material); o.position.set(q.x, 0, q.z); o.castShadow = l.solid && (!real.glow || !!real.calm); o.receiveShadow = true; o.renderOrder = l.solid ? l.order : l.order + l.ranks.get(q.k) * 1e-5; // flat ground is painted in the order it was noted down
      this.scene.add(o); made.push(o); if (real.glow && !real.calm) this.glass?.(o);
    }
    q.made = made; q.d = Math.hypot(q.x - this.x, q.z - this.z); this.show(q);
  }
  drop(q) { for (const o of q.made) { this.scene.remove(o); o.geometry.dispose(); if (o.material.map) { o.material.map.dispose(); o.material.dispose(); } } q.made = null; }
}
