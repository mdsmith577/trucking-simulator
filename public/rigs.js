// What each truck type looks like from outside. Every cab is merged into a few shapes, so four different trucks on screen stay cheap to draw.
// +x is the driver's left, +z is forward and 0 is the hitch pin, like in sim.js. Every shape has to stay between 1.6 and 6.35 m ahead of the pin above the frame: the trailer swings behind that and the solid part of the cab ends there. tests/garage.mjs checks it.
// hull: always drawn. shell: the parts around the driver, hidden in the cab view. Each is split by material: paint (one color per truck), fixed (its own colors) and lamp (glows).
import * as T from './three.module.min.js';
import { FIRST, typeOf } from './trucks.js';
const DARK = 0x22262a, CHROME = 0xcfd6da, GLASS = 0x35505e, TIRE = 0x1b1d1f, GREY = 0x7d8588, LAMP = 0xfffbe0, AMBER = 0xffa630;

// Where things that are not part of the shape go. seat: how far the inside and the driver's eyes move from the first truck's. axle: [half the width between the front wheels, how far ahead]. door: the name, [out, up, ahead, width]. lamp: headlight glow. blink: front blinker, [out, up, ahead].
// roof: [height, ahead] for a mirror ball. eyes: the same for googly eyes. pipes: where exhaust comes out.
export const SPOTS = {
  tamarack: { seat: [0, 0], axle: [1, 5], door: [1.21, 1.75, 4.05, 1.2], lamp: [0.98, 1.3, 6.4], blink: [1.26, 1.32, 5.75], roof: [4.18, 2.7], eyes: [4.62, 3.35], pipes: [[1.14, 4.7, 1.75], [-1.14, 4.7, 1.75]] },
  long: { seat: [0.08, -0.46], axle: [1.05, 5.25], door: [1.125, 1.82, 3.73, 0.95], lamp: [0.97, 1.55, 6.45], blink: [1.23, 1.55, 5.98], roof: [3.8, 2.4], eyes: [4.02, 3.55], pipes: [[1.22, 4.75, 3.05], [-1.22, 4.75, 3.05]] },
  slope: { seat: [0.1, -0.12], axle: [1.05, 5.05], door: [1.2, 1.9, 3.85, 1.1], lamp: [0.98, 1.14, 6.3], blink: [1.18, 0.78, 5.9], roof: [3.95, 2.28], eyes: [4.3, 2.95], pipes: [[1.05, 4, 1.9], [-1.05, 4, 1.9]] },
  flat: { seat: [0.5, 1.5], axle: [1.05, 5], door: [1.245, 2, 3.95, 1.15], lamp: [0.98, 1.5, 6.55], blink: [1.24, 1.5, 6.08], roof: [3.92, 3.8], eyes: [4.4, 5.2], pipes: [[1.05, 4.55, 2.95], [-1.05, 4.55, 2.95]] },
  stubby: { seat: [0.15, -0.32], axle: [1.05, 5.1], door: [1.18, 1.85, 3.66, 1.1], lamp: [1.04, 1.35, 6.4], blink: [1.24, 1.35, 5.9], roof: [3.48, 3.3], eyes: [3.98, 3.85], pipes: [[-1, 4.25, 2.7]] },
  sleeper: { seat: [0.1, 0.16], axle: [1.05, 5.1], door: [1.25, 1.95, 3.75, 1.1], lamp: [1, 1.45, 6.3], blink: [1.21, 0.8, 5.95], roof: [4.2, 2.6], eyes: [4.62, 3.1], pipes: [[1.05, 4.25, 1.9], [-1.05, 4.25, 1.9]] },
};
const SHAPES = {
  tamarack(a) {
    a.on('shell'); a.box(2.4, 2.3, 2, 0, 0, 2.35, 2.9); a.box(2.3, 0.75, 1.7, 0, 0, 3.8, 2.75); a.box(2.3, 1.9, 1.3, 0, 0, 2.15, 4.05); a.box(2.1, 0.85, 0.12, GLASS, 0, 2.75, 4.74, -0.18); a.both(x => a.box(0.05, 0.75, 0.9, GLASS, x * 1.17, 2.65, 4.1));
    a.on('hull'); a.box(1.75, 1.15, 1.5, 0, 0, 1.65, 5.35); a.box(1.35, 0.95, 0.1, CHROME, 0, 1.6, 6.12); a.box(2.4, 0.4, 0.35, CHROME, 0, 0.72, 6.1);
    a.both(x => { a.box(0.5, 0.45, 1.4, 0, x * 0.98, 1.25, 5.2); a.lamp(0.36, 0.26, 0.1, LAMP, x * 0.98, 1.3, 5.95); a.tube(0.1, 3.2, CHROME, x * 1.1408, 3, 1.75, 8); a.lying(0.36, 1.5, CHROME, x * 1.0664, 0.9, 2.9, 10); a.box(0.3, 0.55, 0.12, DARK, x * 1.426, 2.7, 4.68); });
  },
  long(a) { // a long square hood, a tall grille and stacks beside the doors
    a.on('shell'); a.hull([[1.8, 1.2, 1.2], [1.8, 3.65, 1.2], [1.95, 3.8, 1.12], [3, 3.8, 1.12], [3.05, 1.2, 1.2]]); a.hull([[3.05, 1.2, 1.1], [3.05, 3.35, 1.08], [3.2, 3.5, 1], [3.95, 3.45, 1], [4.12, 3.2, 1.08], [4.28, 2.45, 1.1], [4.28, 1.2, 1.1]]);
    a.pane(1.08, 2.62, 4.25, 3.19, 4.125, true); a.side(1.105, [[3.2, 2.5], [3.2, 3.12], [3.98, 3.12], [4.1, 2.5]]); a.side(1.21, [[2.1, 2.75], [2.1, 3.15], [2.6, 3.15], [2.6, 2.75]]); a.box(2.2, 0.05, 0.42, CHROME, 0, 3.2, 4.33, 0.3); a.lights(3.52, 3.7);
    a.on('hull'); a.tanks(2.75, 1.7, 0.4); a.hull([[4.2, 1.1, 0.86], [4.2, 2.6, 0.84], [6.05, 2.5, 0.68], [6.1, 2.4, 0.7], [6.1, 1.05, 0.72]]); a.box(0.05, 0.05, 1.8, CHROME, 0, 2.58, 5.15, 0.054); a.box(0.07, 0.16, 0.26, CHROME, 0, 2.63, 5.92, -0.3);
    a.box(1.36, 1.38, 0.1, CHROME, 0, 1.75, 6.13); for (let i = 0; i < 9; i++) a.box(0.05, 1.2, 0.05, GREY, -0.56 + i * 0.14, 1.75, 6.18); a.arch(5.25, 0.72, 1.2); a.box(2.42, 0.46, 0.16, CHROME, 0, 0.62, 6.2);
    a.both(x => { a.box(0.46, 0.24, 0.24, CHROME, x * 0.97, 1.55, 6); a.lamp(0.17, 0.16, 0.06, LAMP, x * 0.86, 1.55, 6.14); a.lamp(0.17, 0.16, 0.06, LAMP, x * 1.07, 1.55, 6.14); a.tube(0.2, 0.95, CHROME, x * 1.02, 1.95, 4.48, 14); a.stack(x * 1.22, 3.05, 3.5); }); a.mirrors('long');
  },
  slope(a) { // one line from the windshield down to the bumper
    a.on('shell'); a.hull([[1.85, 0.55, 1.2], [1.85, 3.35, 1.2], [2.05, 3.95, 1.08], [2.5, 3.95, 1.05], [3.4, 3.4, 1.12], [3.4, 0.55, 1.2]]); a.hull([[3.38, 0.55, 1.18], [3.38, 3.4, 1.1], [3.9, 3.32, 1.04], [4.62, 2.5, 1.12], [4.62, 0.75, 1.18]]);
    a.pane(1.08, 2.52, 4.61, 3.25, 3.97); a.side(1.165, [[3.5, 2.45], [3.5, 3.05], [3.92, 3.05], [4.4, 2.45]]); a.lights(3.98, 2.3, 0.6); a.side(1.205, [[1.95, 0.5], [1.95, 0.62], [3.95, 0.62], [3.95, 0.5]], DARK);
    a.on('hull'); a.hull([[4.55, 0.95, 1.02], [4.55, 2.52, 1.06], [5.3, 2.02, 0.95], [6.05, 1.32, 0.78], [6.22, 1.02, 0.76], [6.22, 0.8, 0.78]]); a.arch(5.05, 0.7, 1.2, 1.32); a.hull([[5.7, 0.38, 1.17], [5.7, 0.92, 1.17], [6.12, 0.92, 1.05], [6.28, 0.72, 0.95], [6.28, 0.38, 0.95]]); a.box(1.2, 0.2, 0.05, DARK, 0, 0.6, 6.28);
    a.hull([[5.72, 1.6, 0.5], [5.72, 1.66, 0.5], [6.16, 1.22, 0.45], [6.16, 1.16, 0.45]], DARK); a.both(x => a.lamp(0.34, 0.15, 0.34, LAMP, x * 0.98, 1.12, 5.92, 0.6)); a.mirrors('slope');
  },
  flat(a) { // no hood at all: the driver sits over the front wheels
    a.on('shell'); a.hull([[3.25, 1.15, 1.22], [3.25, 3.75, 1.22], [3.4, 3.92, 1.14], [5.95, 3.92, 1.14], [6.12, 3.75, 1.2], [6.24, 2.6, 1.22], [6.24, 0.95, 1.22], [5.75, 0.95, 1.22], [5.6, 1.15, 1.22]]);
    a.pane(1.18, 2.55, 6.245, 3.55, 6.14, true); a.side(1.225, [[4.75, 2.45], [4.75, 3.4], [5.85, 3.4], [5.95, 2.45]]); a.side(1.225, [[3.5, 2.9], [3.5, 3.4], [4.1, 3.4], [4.1, 2.9]]); a.lights(3.98, 5.8);
    a.on('hull'); a.tanks(2.45, 1.45, 0.4); a.box(1.5, 0.85, 0.06, CHROME, 0, 1.7, 6.27); for (let i = 0; i < 5; i++) a.box(1.36, 0.06, 0.04, DARK, 0, 1.4 + i * 0.15, 6.31); a.box(2.46, 0.42, 0.14, CHROME, 0, 0.72, 6.25); a.box(1.5, 0.06, 1.3, CHROME, 0, 1.08, 2.4);
    a.both(x => { a.across(0.64, 0.5, DARK, x * 0.98, 0.58, 5, 18); a.box(0.34, 0.3, 0.06, CHROME, x * 0.98, 1.5, 6.27); a.lamp(0.26, 0.2, 0.05, LAMP, x * 0.98, 1.5, 6.31); a.box(0.05, 0.9, 0.05, CHROME, x * 1.27, 2.4, 4.65); a.box(0.4, 0.06, 0.3, CHROME, x * 1.12, 1.02, 5.72); a.stack(x * 1.05, 2.95, 3.3); }); a.mirrors('flat');
  },
  stubby(a) { // short, wide and square, with nothing behind the seats
    a.on('shell'); a.hull([[2.95, 1.15, 1.16], [2.95, 3.3, 1.14], [3.12, 3.48, 1.04], [4.1, 3.48, 1.04], [4.25, 3.3, 1.12], [4.42, 2.6, 1.16], [4.42, 1.15, 1.16]]);
    a.pane(1.14, 2.66, 4.415, 3.26, 4.27); a.side(1.155, [[3.2, 2.55], [3.2, 3.15], [4.05, 3.15], [4.2, 2.55]]); a.box(1.7, 0.6, 0.05, GLASS, 0, 2.85, 2.93); a.lights(3.53, 4);
    a.on('hull'); a.tanks(3.35, 1.05, 0.42); a.hull([[4.38, 1.05, 1], [4.38, 2.62, 0.98], [5.75, 2.5, 0.88], [6.02, 2.28, 0.88], [6.08, 1, 0.9]]); a.box(1.5, 1.15, 0.1, CHROME, 0, 1.62, 6.1); for (let i = 0; i < 6; i++) a.box(1.34, 0.09, 0.05, DARK, 0, 1.18 + i * 0.18, 6.15);
    a.arch(5.1, 0.86, 1.24, 1.38, 0.76); a.hull([[5.95, 0.35, 1.24], [5.95, 0.98, 1.24], [6.27, 0.92, 1.12], [6.27, 0.35, 1.12]], DARK); a.both(x => { a.box(0.36, 0.36, 0.3, 0, x * 1.04, 1.35, 5.95); a.lamp(0.26, 0.26, 0.06, LAMP, x * 1.04, 1.35, 6.12); });
    a.stack(-1, 2.7, 3); a.tube(0.24, 0.8, CHROME, -1.08, 1.9, 4.65, 14); a.box(2.1, 0.1, 0.1, CHROME, 0, 3, 2.35); for (let i = 0; i < 7; i++) a.box(0.07, 1.9, 0.07, CHROME, -0.9 + i * 0.3, 2.05, 2.35); a.box(1.4, 0.05, 2, CHROME, 0, 1.04, 1.7); a.mirrors('stubby');
  },
  sleeper(a) { // a tall round sleeper with windows of its own
    a.on('shell'); a.hull([[1.82, 0.5, 1.24], [1.82, 3.9, 1.22], [1.98, 4.18, 1.1], [2.9, 4.2, 1.08], [3.7, 3.95, 1.1], [3.7, 0.5, 1.24]]); a.hull([[3.68, 0.5, 1.22], [3.68, 3.95, 1.1], [4.2, 3.55, 1.04], [4.42, 3.32, 1.06], [4.9, 2.52, 1.14], [4.9, 0.8, 1.22]]);
    a.pane(1.1, 2.54, 4.89, 3.28, 4.44); a.hull([[4.24, 3.42, 1.02], [4.02, 3.7, 1], [4.06, 3.74, 1], [4.5, 3.36, 1.05]], DARK); a.side(1.205, [[3.95, 2.45], [3.95, 3.12], [4.32, 3.12], [4.7, 2.45]]); a.side(1.23, [[2.1, 2.65], [2.1, 3.05], [2.75, 3.05], [2.75, 2.65]]); a.side(1.19, [[2.2, 3.5], [2.2, 3.78], [3.3, 3.7], [3.5, 3.5]]); a.side(1.25, [[1.95, 0.45], [1.95, 0.58], [4.3, 0.58], [4.3, 0.45]], DARK);
    a.on('hull'); a.hull([[4.85, 0.95, 1.08], [4.85, 2.54, 1.1], [5.5, 2.36, 1.02], [6, 2, 0.9], [6.18, 1.6, 0.86], [6.22, 0.8, 0.9]]); a.arch(5.1, 0.8, 1.24, 1.36); a.hull([[6.14, 0.72, 0.62], [6.02, 1.92, 0.56], [6.1, 1.95, 0.56], [6.27, 1.55, 0.6], [6.29, 0.72, 0.62]], DARK); for (let i = 0; i < 5; i++) a.box(1.1 - 0.02 * i, 0.04, 0.04, CHROME, 0, 0.88 + i * 0.18, 6.31 - i * 0.012);
    a.hull([[5.75, 0.35, 1.22], [5.75, 0.9, 1.22], [6.15, 0.9, 1.1], [6.3, 0.7, 1], [6.3, 0.35, 1]]); a.both(x => a.lamp(0.26, 0.4, 0.3, LAMP, x, 1.45, 5.88, -0.35)); a.mirrors('sleeper');
  },
};

class Builder {
  constructor() { this.parts = {}; for (const w of ['shell', 'hull']) this.parts[w] = { paint: [[], []], fixed: [[], []], lamp: [[], []] }; this.on('hull'); }
  on(where) { this.at = this.parts[where]; this.where = where; }
  put(list, color, kind = color ? 'fixed' : 'paint') { const [p, c] = this.at[kind], q = new T.Color(color || 0xffffff); p.push(...list); for (let i = 0; i < list.length; i += 3) c.push(q.r, q.g, q.b); }
  geo(g, color, x, y, z, tilt = 0, kind) { const f = g.index ? g.toNonIndexed() : g; if (tilt) f.rotateX(tilt); f.translate(x, y, z); this.put(Array.from(f.attributes.position.array), color, kind); }
  both(f) { for (const x of [1, -1]) f(x); }
  box(w, h, d, color, x, y, z, tilt) { this.geo(new T.BoxGeometry(w, h, d), color, x, y, z, tilt); }
  lamp(w, h, d, color, x, y, z, tilt) { this.geo(new T.BoxGeometry(w, h, d), color, x, y, z, tilt, 'lamp'); }
  tube(r, h, color, x, y, z, n = 12) { this.geo(new T.CylinderGeometry(r, r, h, n), color, x, y, z); }
  lying(r, l, color, x, y, z, n) { this.geo(new T.CylinderGeometry(r, r, l, n), color, x, y, z, Math.PI / 2); }
  across(r, l, color, x, y, z, n) { this.geo(new T.CylinderGeometry(r, r, l, n).rotateZ(Math.PI / 2), color, x, y, z); }
  // A side outline pulled across the truck: [ahead, up, half its width there], in order around it. It must bulge everywhere.
  hull(o, color = 0, x = 0) {
    let a = 0; o.forEach(([z, y], i) => { const [q, w] = o[(i + 1) % o.length]; a += z * w - q * y; }); if (a > 0) o = [...o].reverse();
    const v = [], L = o.map(([z, y, w]) => [x + w, y, z]), R = o.map(([z, y, w]) => [x - w, y, z]), t = (...q) => { for (const p of q) v.push(...p); }, n = o.length;
    for (let i = 1; i < n - 1; i++) { t(L[0], L[i], L[i + 1]); t(R[0], R[i + 1], R[i]); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; t(L[i], R[i], L[j]); t(L[j], R[i], R[j]); } this.put(v, color);
  }
  side(x, pts, color = GLASS) { this.both(s => this.hull(pts.map(([z, y]) => [z, y, 0.02]), color, s * x)); }
  pane(w, y0, z0, y1, z1, split) { const e = 0.03, h = w - 0.08, one = (a, b) => this.put([a, y0, z0 + e, b, y0, z0 + e, b, y1, z1 + e, a, y0, z0 + e, b, y1, z1 + e, a, y1, z1 + e], GLASS); if (split) { one(-h, -0.04); one(0.04, h); } else one(-h, h); }
  arch(z, w0, w1, y = 1.28, r = 0.72) { this.both(s => { const x = s * (w0 + w1) / 2, h = (w1 - w0) / 2; this.hull([[z - r - 0.12, 0.85, h], [z - r + 0.05, y - 0.1, h], [z - 0.35, y + 0.1, h], [z + 0.35, y + 0.1, h], [z + r - 0.08, y - 0.14, h], [z + r - 0.02, y - 0.3, h]], 0, x); this.across(0.6, h * 2 - 0.04, DARK, x, 0.56, z, 16); }); }
  tanks(z, l, r) { this.both(s => { this.lying(r, l, CHROME, s * 0.88, 0.88, z, 14); for (const e of [-0.3, 0.3]) this.lying(r + 0.02, 0.06, DARK, s * 0.88, 0.88, z + e * l, 14); }); }
  stack(x, z, h) { this.tube(0.1, h, CHROME, x, 1.2 + h / 2, z); this.tube(0.16, 1.3, CHROME, x, 2.15, z); }
  mirrors(id) { const [up, on] = SPOTS[id].seat, y = 2.7 + up, z = 4.68 + on; this.both(s => { this.box(0.24, 0.52, 0.1, DARK, s * 1.427, y, z); this.box(0.34, 0.05, 0.05, DARK, s * 1.2, y + 0.2, z - 0.03); }); } // around the mirror glass in cab.js
  lights(y, z, w = 0.8) { for (let i = 0; i < 5; i++) this.lamp(0.12, 0.07, 0.12, AMBER, -w + i * w / 2, y, z); }
  done() {
    const out = {}; for (const w in this.parts) { out[w] = {}; for (const [k, [p, c]] of Object.entries(this.parts[w])) { if (!p.length) continue; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); if (k !== 'paint') g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); out[w][k] = g; } } return out;
  }
}
const made = new Map();
export function shapeOf(type) { const id = typeOf(type); if (!made.has(id)) { const a = new Builder(); SHAPES[id](a); made.set(id, a.done()); } return made.get(id); } // made once, then shared by every truck of that type
export const spotsOf = type => SPOTS[typeOf(type)];

// The body of one truck. mats: { paint, fixed, lamp }, made for the scene it stands in. set() changes the type at any time.
export class Body {
  constructor(cab, mats) { this.mats = mats; this.shell = new T.Group(); this.hull = new T.Group(); cab.add(this.shell, this.hull); this.type = null; this.set(FIRST); }
  set(type) {
    const id = typeOf(type); if (id === this.type) return false; this.type = id; const s = shapeOf(id);
    for (const w of ['shell', 'hull']) { this[w].clear(); for (const [k, g] of Object.entries(s[w])) { const o = new T.Mesh(g, this.mats[k]); o.castShadow = k !== 'lamp'; o.receiveShadow = true; this[w].add(o); } } return true;
  }
}
export const fixedMat = () => new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), lampMat = () => new T.MeshBasicMaterial({ vertexColors: true });
