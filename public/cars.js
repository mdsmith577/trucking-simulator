// Draws the cars and the stoplight lamps, from what traffic.js says. The cars never move by themselves here.
import * as T from './three.module.min.js';
import { Track } from './net.js';
import { LIGHTS, POLES, signal } from './traffic.js';
import { pierce, shine } from './storm.js';

export const PAINTS = 10; // how many colors there are
const MOST = 80, PAINT = [0xc9d0d4, 0x3b4650, 0xa8342c, 0x2f5f8f, 0xe9e6dc, 0x7d8790, 0x4d6b4a, 0xb98a3c, 0x23282d, 0x6f2f3a];
// Boxes as [width, height, length, x, y, z, color]. White takes the paint of each car.
const W = 0xffffff, G = 0x2b3a44, K = 0x1b1d1f, WHEELS = [-0.82, 0.82].flatMap(x => [-1.35, 1.35].map(z => [0.24, 0.64, 0.64, x, 0.32, z, K])), SHADE = [2.1, 0.02, 4.7, 0, 0.03, 0, 0x33383a];
const SHAPES = [
  [[1.8, 0.62, 4.4, 0, 0.72, 0, W], [1.56, 0.56, 2.1, 0, 1.3, -0.25, G], [1.5, 0.1, 1.8, 0, 1.62, -0.25, W]], // a car
  [[1.86, 0.72, 4.5, 0, 0.8, 0, W], [1.7, 0.66, 2.9, 0, 1.48, -0.55, G], [1.66, 0.12, 2.8, 0, 1.86, -0.55, W]], // an SUV
  [[1.86, 0.62, 4.6, 0, 0.78, 0, W], [1.68, 0.68, 1.5, 0, 1.42, 0.35, G], [1.64, 0.12, 1.4, 0, 1.8, 0.35, W], [1.5, 0.06, 1.7, 0, 1.1, -1.35, K], [0.12, 0.3, 1.8, -0.86, 1.2, -1.35, W], [0.12, 0.3, 1.8, 0.86, 1.2, -1.35, W]], // a pickup
];
function solid(boxes) { // boxes merged into one shape. tint: how much of the car's own paint each part takes
  const p = [], n = [], c = [], a = [], col = new T.Color();
  for (const [w, h, d, x, y, z, color] of boxes) { const g = new T.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); col.set(color); for (let i = 0; i < 36; i++) { c.push(col.r, col.g, col.b); a.push(color === W ? 1 : 0); } }
  const g = new T.BufferGeometry(); for (const [k, v, s] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['tint', a, 1]]) g.setAttribute(k, new T.Float32BufferAttribute(v, s)); return g;
}
const LAMPS = [[-0.62, 1], [0.62, 1], [-0.68, -1], [0.68, -1]]; // left is plus x here, as on the truck

export class Cars {
  constructor(scene, S, spark) {
    this.S = S; this.still = []; /* parked cars to draw, from props.js: { at, shape, paint, fade, alarm, lamps } */ this.all = new Map(); this.o = new T.Object3D(); this.c = new T.Color(); this.time = 0; this.keys = LIGHTS.map(() => '');
    const mat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    // Each car has its own paint and can fade by leaving out more and more of its dots. That needs no sorting or see-through drawing, so it stays quick.
    mat.onBeforeCompile = q => {
      q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute float tint; attribute vec4 look; varying float vFade;').replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb = mix( color.rgb, look.rgb, tint ); vFade = look.a;');
      q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFade;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n{ vec2 g = floor( mod( gl_FragCoord.xy, 4.0 ) ); float d = mod( g.x * 5.0 + g.y * 3.0 + g.x * g.y * 7.0, 16.0 ); if ( vFade < ( d + 0.5 ) / 16.0 ) discard; }');
    };
    this.bodies = SHAPES.map(s => { const g = solid([SHADE, ...WHEELS, ...s]), m = this.many(scene, g, mat, MOST); g.setAttribute('look', new m.instanceMatrix.constructor(new Float32Array(MOST * 4), 4)); return m; }); // the kind of attribute the library uses for its own copies
    this.lamps = this.many(scene, new T.BoxGeometry(0.36, 0.2, 0.1), pierce(new T.MeshBasicMaterial()), MOST * 4, true);
    this.pools = this.many(scene, new T.PlaneGeometry(7, 15).rotateX(-Math.PI / 2).translate(0, 0.17, 9.5), this.beam = shine(new T.MeshBasicMaterial({ map: spark, color: 0xffe9b8, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })), MOST); this.pools.renderOrder = -1;
    // stoplights: three lamps on each head, two heads on each pole
    this.heads = POLES.flatMap(p => [p.arm, 0.1].map(a => ({ p, x: p.x - Math.cos(p.h) * a, z: p.z + Math.sin(p.h) * a, y: a > 1 ? 6.1 : 3.4 })));
    const disc = new T.CylinderGeometry(0.36, 0.36, 0.06, 12).rotateX(Math.PI / 2); this.bulbs = this.many(scene, disc, pierce(new T.MeshBasicMaterial()), this.heads.length * 3, true); this.bulbs.count = this.heads.length * 3;
    this.glows = this.many(scene, new T.PlaneGeometry(4.2, 4.2), this.haze = pierce(new T.MeshBasicMaterial({ map: spark, transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false }), true), this.heads.length, true); this.glows.count = this.heads.length;
    this.heads.forEach((q, i) => { this.o.rotation.set(0, q.p.h, 0); this.o.scale.setScalar(1); for (let k = 0; k < 3; k++) { this.o.position.set(q.x + Math.sin(q.p.h) * 0.3, q.y + (1 - k) * 0.85, q.z + Math.cos(q.p.h) * 0.3); this.o.updateMatrix(); this.bulbs.setMatrixAt(i * 3 + k, this.o.matrix); } });
  }
  many(scene, geo, mat, n, color = false) { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; if (color) for (let i = 0; i < n; i++) m.setColorAt(i, new T.Color(0)); scene.add(m); return m; }
  // What the server, or this phone, says about the cars. s: when, in milliseconds.
  hear(s, list, now) {
    this.heard = now; for (const [id, x, z, h, v, flags] of list) { let q = this.all.get(id); if (!q) { if (this.all.size >= 120) continue; q = { id, track: new Track(), fade: 0, flags: 0, shape: id % 7 < 3 ? 0 : id % 7 < 5 ? 1 : 2, paint: PAINT[id * 7 % PAINT.length] }; this.all.set(id, q); } q.track.add([x, z, h, h, v, 0, 1, flags], s, now); q.heard = now; }
  }
  clear() { this.all.clear(); }
  // The cars this truck can touch now.
  *near(t) { for (const q of this.all.values()) if (q.at && !q.struck && q.fade > 0.5 && !(q.flags & 2) && Math.hypot(q.at.x - t.x, q.at.z - t.z) < 22) yield q; }
  // ghosts: trucks of drivers with traffic off. Cars fade out near them. honk(distance): a car that was just hit.
  move(dt, now, on, eye, ghosts, honk) {
    this.time += dt;
    for (const q of this.all.values()) {
      const at = q.track.at(now); if (at) q.at = at; const here = on && now - q.heard < 450; let see = here ? 1 : 0; for (const g of ghosts) see = Math.min(see, Math.max(0, Math.min(1, (Math.hypot(g.x - q.at.x, g.z - q.at.z) - 38) / 22)));
      q.fade += Math.max(-dt * 1.6, Math.min(dt * 1.2, see - q.fade)); if (!here && q.fade <= 0.01) { this.all.delete(q.id); continue; }
      const f = q.at.flags; if (f & 2 && !(q.flags & 2) && q.fade > 0.5) honk(Math.hypot(q.at.x - eye.x, q.at.z - eye.z)); if (!(f & 2) && q.flags & 2) q.struck = false; q.flags = f;
    }
  }
  draw(night, m, eye) {
    const o = this.o, n = [0, 0, 0], dark = night > 0.25, blink = this.time % 0.8 < 0.45; let k = 0, pools = 0; o.rotation.order = 'YXZ';
    for (const q of [...this.all.values()].sort((a, b) => Math.hypot(a.at.x - eye.x, a.at.z - eye.z) - Math.hypot(b.at.x - eye.x, b.at.z - eye.z))) {
      const p = q.at, body = this.bodies[q.shape], i = n[q.shape]; if (q.fade < 0.02 || i >= MOST || k >= MOST * 4) continue;
      const s = Math.sin(p.h), c = Math.cos(p.h), y = this.S.deck(p.x, p.z, p.h), y2 = y ? this.S.deck(p.x + s * 2, p.z + c * 2, p.h) : 0; o.position.set(p.x, y + 0.03, p.z); o.rotation.set(y ? -Math.atan((y2 - y) / 2) : 0, p.h, 0); o.scale.setScalar(1); o.updateMatrix();
      body.setMatrixAt(i, o.matrix); this.c.set(q.paint); body.geometry.attributes.look.setXYZW(i, this.c.r, this.c.g, this.c.b, q.fade); n[q.shape]++; if (dark && !(q.flags & 2)) this.pools.setMatrixAt(pools++, o.matrix);
      const f = q.flags, high = q.shape ? 0.95 : 0.86; if (q.fade > 0.5) for (const [x, e] of LAMPS) {
        const amber = f & 2 || (x > 0 ? f & 4 : f & 8), z = e * (q.shape === 2 ? 2.32 : q.shape ? 2.27 : 2.22); o.position.set(p.x + c * x + s * z, y + high, p.z - s * x + c * z); o.updateMatrix(); this.lamps.setMatrixAt(k, o.matrix);
        this.lamps.setColorAt(k++, this.c.set(amber ? blink ? 0xffa21a : 0x5a3b10 : e > 0 ? dark ? 0xfffbe0 : 0xd9dcd2 : f & 1 ? 0xff3324 : dark ? 0xb0241b : 0x6e1712));
      }
    }
    for (const q of this.still) { // parked cars go in the same shapes, so they add nothing to the number of draws
      const p = q.at, i = n[q.shape]; if (q.fade < 0.02 || i >= MOST || k >= MOST * 4 - 4) continue; const s = Math.sin(p.h), c = Math.cos(p.h), high = q.shape ? 0.95 : 0.86;
      o.position.set(p.x, 0.03, p.z); o.rotation.set(0, p.h, 0); o.scale.setScalar(1); o.updateMatrix(); const body = this.bodies[q.shape]; body.setMatrixAt(i, o.matrix); this.c.set(PAINT[q.paint]); body.geometry.attributes.look.setXYZW(i, this.c.r, this.c.g, this.c.b, q.fade); n[q.shape]++;
      if (q.fade > 0.5 && q.lamps) for (const [x, e] of LAMPS) { const z = e * (q.shape === 2 ? 2.32 : q.shape ? 2.27 : 2.22); o.position.set(p.x + c * x + s * z, high, p.z - s * x + c * z); o.updateMatrix(); this.lamps.setMatrixAt(k, o.matrix); this.lamps.setColorAt(k++, this.c.set(q.alarm && blink ? 0xffa21a : e > 0 ? dark ? 0x3d4043 : 0xaeb4b2 : dark ? 0x2e0d0b : 0x6e1712)); }
    }
    this.bodies.forEach((b, i) => { b.count = n[i]; b.instanceMatrix.needsUpdate = b.geometry.attributes.look.needsUpdate = n[i] > 0; }); this.lamps.count = k; if (k) this.lamps.instanceMatrix.needsUpdate = this.lamps.instanceColor.needsUpdate = true;
    this.beam.opacity = night * 0.32; this.pools.count = pools; if (pools) this.pools.instanceMatrix.needsUpdate = true;
    this.lights(m, night);
  }
  // Their lights and the stoplights on a wet road at night, see wet.js. Runs after draw.
  reflect(wet) {
    const e = wet.eye, blink = this.time % 0.8 < 0.45;
    for (const q of this.all.values()) { const p = q.at; if (!p || q.fade < 0.5 || Math.hypot(p.x - e.x, p.z - e.z) > 160 || this.S.deck(p.x, p.z, p.h) > 0.5) continue; const s = Math.sin(p.h), c = Math.cos(p.h), f = q.flags; for (const [x, d] of LAMPS) { const amber = f & 2 || (x > 0 ? f & 4 : f & 8), z = d * 2.25; if (amber && !blink) continue; wet.lamp(p.x + c * x + s * z, 0.9, p.z - s * x + c * z, d > 0 ? 0.45 : 0.35, d > 0 ? 2 : 1.5, amber ? [0.8, 0.45, 0.08] : d > 0 ? [0.7, 0.67, 0.55] : f & 1 ? [1, 0.16, 0.1] : [0.5, 0.07, 0.04], e, [s * d, c * d]); } }
    for (const q of this.heads) if (q.row !== undefined) wet.lamp(q.x, q.y + (1 - q.row) * 0.85, q.z, 0.5, 4, [[0.95, 0.16, 0.1], [0.9, 0.62, 0.1], [0.12, 0.85, 0.4]][q.row], e, [Math.sin(q.p.h), Math.cos(q.p.h)]);
  }
  lights(m, night) { // only touched when one changes
    const now = LIGHTS.map(l => signal(l, 0, m).on * 3 + signal(l, 1, m).on), key = now.join(), glow = 0.22 + night * 0.4; if (this.haze.opacity !== glow) this.haze.opacity = glow; if (key === this.key) return; this.key = key;
    this.heads.forEach((q, i) => { const s = q.p.side ? now[q.p.l.i] % 3 : Math.floor(now[q.p.l.i] / 3), row = q.row = s, hue = [0xff2d1f, 0xffc21a, 0x2bff7a];
      for (let j = 0; j < 3; j++) this.bulbs.setColorAt(i * 3 + j, this.c.set(j === row ? hue[j] : [0x3a1210, 0x3a2f0c, 0x0f3320][j]));
      this.o.position.set(q.x + Math.sin(q.p.h) * 0.5, q.y + (1 - row) * 0.85, q.z + Math.cos(q.p.h) * 0.5); this.o.rotation.set(0, q.p.h, 0); this.o.scale.setScalar(1); this.o.updateMatrix(); this.glows.setMatrixAt(i, this.o.matrix); this.glows.setColorAt(i, this.c.set(hue[row])); });
    this.bulbs.instanceColor.needsUpdate = this.glows.instanceColor.needsUpdate = this.glows.instanceMatrix.needsUpdate = true;
  }
}
