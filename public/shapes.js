// The tools that everything outdoors and in the rooms is drawn with: layers of colored triangles, and boxes, roofs and tubes placed at a spot.
// Moved out of world.js December 31, 2026, with no change. world.js still hands out Layer and Spot.
import * as T from './three.module.min.js';
import { frost } from './storm.js';

export const SIZE = 260; // meters along a map square
export const squareOf = (x, z) => Math.floor(x / SIZE) + ',' + Math.floor(z / SIZE);
const col = new Map();
const rgb = hex => { let c = col.get(hex); if (!c) { const q = new T.Color(hex); c = [q.r, q.g, q.b]; col.set(hex, c); } return c; };
export class Layer { // many colored triangles, grouped by map square
  constructor(scene, order, solid, glow = 0) { this.glow = glow; this.scene = scene; this.order = order; this.solid = solid; this.cells = new Map(); }
  tri(a, b, c, color) { /* a triangle belongs to the square of its first corner. only: the one square being built, all: even what starts outside it, see pieces.js */ const k = this.all ? this.only : squareOf(a[0], a[2]); if (this.only && this.only !== k) return; let q = this.cells.get(k); if (!q) this.cells.set(k, q = { p: [], c: [] }); q.p.push(...a, ...b, ...c); const v = rgb(color); q.c.push(...v, ...v, ...v); }
  quad(a, b, c, d, color) { this.tri(a, b, c, color); this.tri(a, c, d, color); }
  look() { // the material every square of this layer shares
    const m = this.material = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: this.solid ? T.FrontSide : T.DoubleSide, depthWrite: this.solid, emissive: this.glow, emissiveIntensity: 0 }); if (this.frost) frost(m, ...this.frost); // frost: how white it gets in snow and how wet in rain
    return m;
  }
  finish() {
    const m = this.look();
    return [...this.cells.entries()].map(([k, q]) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(q.c, 3)); const o = new T.Mesh(g, m), [i, j] = k.split(',').map(Number); o.renderOrder = this.order; o.castShadow = this.solid && !this.glow; o.receiveShadow = true; o.userData = { x: (i + 0.5) * SIZE, z: (j + 0.5) * SIZE }; this.scene.add(o); return o; });
  }
}
const GLASS = [0x35505e, 0x3f5560]; // window colors. About half of the windows go in the layer that lights up at night.
// A place to build at: positions are across, up, toward the front.
export class Spot {
  constructor(layer, f, y = f.y || 0) { this.l = layer; this.x = f.x; this.z = f.z; this.c = Math.cos(f.h || 0); this.s = Math.sin(f.h || 0); this.y = y; }
  p(x, y, z) { return [this.x + x * this.c + z * this.s, this.y + y, this.z - x * this.s + z * this.c]; }
  box(x, y, z, w, h, d, color, top = color) { // y is the bottom
    const a = w / 2, b = d / 2, q = (i, j, k) => this.p(x + i * a, y + j * h, z + k * b), n = Math.sin((this.x + x) * 12.9 + (this.z + z) * 78.2 + y * 3.7) * 437.5, L = this.l.lit && GLASS.includes(color) && n - Math.floor(n) < 0.55 ? this.l.lit : this.l;
    L.quad(q(-1, 0, 1), q(1, 0, 1), q(1, 1, 1), q(-1, 1, 1), color); L.quad(q(1, 0, -1), q(-1, 0, -1), q(-1, 1, -1), q(1, 1, -1), color);
    L.quad(q(1, 0, 1), q(1, 0, -1), q(1, 1, -1), q(1, 1, 1), color); L.quad(q(-1, 0, -1), q(-1, 0, 1), q(-1, 1, 1), q(-1, 1, -1), color);
    L.quad(q(-1, 1, 1), q(1, 1, 1), q(1, 1, -1), q(-1, 1, -1), top);
  }
  pane(x, y, z, w, h, k, color) { // one flat rectangle facing front, right, back or left (k 0 to 3). Far lighter to draw than a thin box
    const sx = [0, 1, 0, -1][k] * w / 2, sz = [1, 0, -1, 0][k] * w / 2, n = Math.sin((this.x + x) * 12.9 + (this.z + z) * 78.2 + y * 3.7) * 437.5, L = this.l.lit && GLASS.includes(color) && n - Math.floor(n) < 0.55 ? this.l.lit : this.l;
    L.quad(this.p(x - sz, y, z + sx), this.p(x + sz, y, z - sx), this.p(x + sz, y + h, z - sx), this.p(x - sz, y + h, z + sx), color);
  }
  roof(x, y, z, w, d, rise, color, wall, side = false) { // ridge runs across, or front to back when side is true
    const a = w / 2, b = d / 2, q = (i, j, k) => this.p(x + i, y + j, z + k), L = this.l, e = 0.5;
    if (side) { L.quad(q(a + e, -0.2, b + e), q(a + e, -0.2, -b - e), q(0, rise, -b - e), q(0, rise, b + e), color); L.quad(q(-a - e, -0.2, -b - e), q(-a - e, -0.2, b + e), q(0, rise, b + e), q(0, rise, -b - e), color); L.tri(q(-a, 0, b), q(a, 0, b), q(0, rise, b), wall); L.tri(q(a, 0, -b), q(-a, 0, -b), q(0, rise, -b), wall); }
    else { L.quad(q(-a - e, -0.2, b + e), q(a + e, -0.2, b + e), q(a + e, rise, 0), q(-a - e, rise, 0), color); L.quad(q(a + e, -0.2, -b - e), q(-a - e, -0.2, -b - e), q(-a - e, rise, 0), q(a + e, rise, 0), color); L.tri(q(a, 0, b), q(a, 0, -b), q(a, rise, 0), wall); L.tri(q(-a, 0, -b), q(-a, 0, b), q(-a, rise, 0), wall); }
  }
  tube(x, y, z, r1, r2, h, n, color, cap = color) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, q = (t, r, j) => this.p(x + Math.sin(t) * r, y + j, z + Math.cos(t) * r); if (r2 > 0.01) { this.l.quad(q(a, r1, 0), q(b, r1, 0), q(b, r2, h), q(a, r2, h), color); if (cap !== null) this.l.tri(q(a, r2, h), q(b, r2, h), this.p(x, y + h, z), cap); } else this.l.tri(q(a, r1, 0), q(b, r1, 0), this.p(x, y + h, z), color); } }
  pipe(a, b, r, color, n = 6) { // a straight pipe between two points
    const d = [0, 1, 2].map(i => b[i] - a[i]), l = Math.hypot(...d), u = Math.abs(d[1]) > l * 0.9 ? [1, 0, 0] : [0, 1, 0], cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], unit = v => { const k = Math.hypot(...v); return v.map(q => q / k); }, s = unit(cross(d, u)), t = unit(cross(s, d));
    const at = (o, i) => { const k = i / n * Math.PI * 2; return this.p(...o.map((v, j) => v + (s[j] * Math.cos(k) + t[j] * Math.sin(k)) * r)); }; for (let i = 0; i < n; i++) this.l.quad(at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
  }
  flat(x, z, w, d, color, y = 0.05) { this.l.quad(this.p(x - w / 2, y, z + d / 2), this.p(x + w / 2, y, z + d / 2), this.p(x + w / 2, y, z - d / 2), this.p(x - w / 2, y, z - d / 2), color); }
  cover(m, a) { this.l.all = !!this.l.only; this[m](...a); this.l.all = false; } // see over in pieces.js
  covers(list) { for (const [m, ...a] of list) this.cover(m, a); }
  oval(x, z, w, d, color, y) { for (let i = 0; i < 20; i++) { const q = k => this.p(x + Math.sin(k / 10 * Math.PI) * w / 2, y, z + Math.cos(k / 10 * Math.PI) * d / 2); this.l.tri(this.p(x, y, z), q(i), q(i + 1), color); } }
}
