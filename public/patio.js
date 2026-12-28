// The patio behind the headquarters: two boards, eight bags, the moose, and showing a throw. Like the room it has a scene, lights and sky of its own. The rules are in toss.js, the screen around it in main.js.
import * as T from './three.module.min.js';
import { Layer } from './world.js';
import { Part, Stage, canvas } from './room.js';
import { Sky } from './sky.js';
import { Storm, frost, shine } from './storm.js';
import { BAG, HOLE, LONG, REACH, WIDE, land } from './toss.js';

export const PAINTS = [0xc8322b, 0x2a68b0]; // the red side and the blue side
const RISE = 0.155, LOW = 0.1, up = y => LOW + y * RISE, FUR = 0x7a5236, DARK = 0x4a3222, PALE = 0xb98a5c, HORN = 0xe2cda0;
const LINE = [-0.4, -0.25], WAIT = [[-1.85, -2.9], [1.85, -2.8], [-2.5, -4.6], [1.9, -8.6]]; // where the one throwing stands, and where the others wait
const shift = q => [q[0] + 128, q[1], q[2] + 128]; class Flat extends Layer { tri(a, b, c, color) { super.tri(shift(a), shift(b), shift(c), color); } } // built away from where map squares meet, so it is one piece and draws at once
const ease = k => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;

function pillow() { // one bag, corn filled
  const n = 8, p = [], h = (i, j) => { const x = i / n * 2 - 1, z = j / n * 2 - 1; return 0.034 * Math.sqrt(Math.max(0, (1 - x ** 6) * (1 - z ** 6))) * (1 + 0.12 * Math.sin(i * 2.1 + j * 1.3)); }, at = (i, j, k) => { const x = i / n * 2 - 1, z = j / n * 2 - 1, r = BAG * (1 - 0.06 * (x * x) * (z * z)); return [x * r, h(i, j) * k + 0.03, z * r]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = at(i, j, 1), b = at(i, j + 1, 1), c = at(i + 1, j + 1, 1), d = at(i + 1, j, 1); p.push(...a, ...b, ...c, ...a, ...c, ...d); const e = at(i, j, -0.75), f = at(i, j + 1, -0.75), g = at(i + 1, j + 1, -0.75), q = at(i + 1, j, -0.75); p.push(...e, ...g, ...f, ...e, ...q, ...g); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}

export class Patio extends Stage {
  constructor(spark, on) { // on(what, bag): tells the screen when a bag is thrown, lands or drops, and when the throw has been shown
    super(); this.spark = spark; this.on = on; const scene = this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(40, 1, 0.1, 1600); this.people = new Map(); this.clock = 0; this.sky = new Sky(scene); this.storm = new Storm(scene); this.far = 0;
    const c = this.sky.sun.shadow.camera; Object.assign(c, { left: -7, right: 7, top: 7, bottom: -7 }); c.updateProjectionMatrix(); this.eye = new T.Vector3(0, 2.3, 1.4); this.aim = new T.Vector3(0, 0.5, -6); this.pose = null;
    this.yard(); this.boards(); this.bags(); this.moose = this.makeMoose(); this.film = null; this.lying = [];
  }
  lay(parent, order, solid, snow, wet, draw, glow = 0) { const g = new T.Group(); g.position.set(-128, 0, -128); parent.add(g); const l = new Flat(g, order, solid, glow); l.frost = [snow, wet]; draw(new Part(l, { x: 0, z: 0 })); for (const o of l.finish()) { o.frustumCulled = false; if (!solid) o.castShadow = false; } return l; }

  yard() {
    const s = this.scene, stone = [0xc2baa8, 0xb8b09d, 0xcac3b2, 0xb3ab9a, 0xbdb4a0];
    this.lay(s, -9, false, 0.96, 0.15, f => { f.flat(0, -20, 420, 420, 0x8db364, -0.06); f.flat(-30, -78, 120, 90, 0xd9bf62, -0.05); f.flat(62, -70, 60, 74, 0xa9b95c, -0.05); f.flat(0, -18, 60, 0.5, 0x7da356, -0.045); for (let i = 0; i < 9; i++) f.flat(-14 + i * 3.4, -14, 1.7, 9, 0x96bb6c, -0.05); });
    this.lay(s, -6, false, 0.8, 0.8, f => { f.flat(0, -3.4, 7.9, 14.6, 0x8f8877, -0.02); for (let i = 0; i < 8; i++) for (let j = 0; j < 15; j++) f.flat(-3.43 + i * 0.98, 3.4 - j * 0.98, 0.94, 0.94, stone[(i * 7 + j * 3 + i * j) % 5], -0.012); f.flat(0, -0.06, 1.7, 0.07, 0xf4f4ee, -0.006); });
    const pine = (f, x, z, k) => { f.tube(x, 0, z, 0.22 * k, 0.18 * k, 1.1 * k, 6, 0x6b4a32); for (const [y, r] of [[0.9, 1.7], [2.1, 1.35], [3.2, 0.95]]) f.tube(x, y * k, z, r * k, 0, 1.9 * k, 7, 0x4d7a49); }, round = (f, x, z, k) => { f.tube(x, 0, z, 0.24 * k, 0.2 * k, 1.8 * k, 6, 0x6b4a32); f.tube(x, 1.5 * k, z, 1.0 * k, 1.75 * k, 1.1 * k, 8, 0x6c9a4e); f.tube(x, 2.6 * k, z, 1.75 * k, 1.5 * k, 1.1 * k, 8, 0x76a656); f.tube(x, 3.7 * k, z, 1.5 * k, 0.5 * k, 0.9 * k, 8, 0x82b260); };
    const solid = this.lay(s, 0, true, 0.92, 0.3, f => {
      const log = 0xb98a5c, dark = 0x8a6440, trim = 0xf1ece0; // the lodge runs along the left
      for (let y = 0; y < 3; y += 0.3) { f.box(-4.9, y, -2, 0.5, 0.27, 11, y / 0.3 % 2 < 1 ? log : 0xb08254); } f.box(-4.95, 0, -2, 0.44, 3, 10.9, dark); f.box(-4.62, 3, -2, 1.7, 0.12, 11.6, 0x2f5d50); f.box(-5.6, 3.12, -2, 2.6, 0.5, 11.6, 0x2f5d50); f.box(-6.4, 3.6, -2, 2, 0.6, 11.4, 0x2a5348);
      for (const z of [-5.4, -2.6, 1.2]) { f.box(-4.66, 0.95, z, 0.1, 1.25, 1.35, trim); f.box(-4.6, 1.05, z, 0.06, 1.05, 1.15, 0x35505e); f.box(-4.58, 1.05, z, 0.07, 1.05, 0.06, trim); f.box(-4.56, 0.82, z, 0.26, 0.14, 1.3, 0x8a5f36); for (let i = 0; i < 5; i++) f.box(-4.54, 0.94, z - 0.48 + i * 0.24, 0.16, 0.16, 0.16, [0xc8322b, 0xf2c230, 0xe9e4f2][i % 3]); }
      for (const z of [0.9, -3.2, -7.6]) { f.box(3.95, 0, z, 0.14, 3, 0.14, dark); f.box(3.95, 0, z, 0.5, 0.42, 0.5, 0x8a5f36); f.box(3.95, 0.42, z, 0.44, 0.05, 0.44, 0x4a3222); } f.box(-4.2, 0, -7.75, 0.14, 3, 0.14, dark);
      // a cooler, a table with chairs, a grill and hay bales
      f.box(2.95, 0, -5.9, 0.6, 0.4, 0.38, 0xc8322b); f.box(2.95, 0.4, -5.9, 0.64, 0.08, 0.42, 0xf4f0e4); f.box(3.0, 0.68, -4.4, 0.95, 0.06, 1.5, 0xa9713f); for (const z of [-4.95, -3.85]) for (const x of [2.65, 3.35]) f.box(x, 0, z, 0.07, 0.68, 0.07, dark); f.box(2.3, 0.38, -4.4, 0.32, 0.05, 1.5, 0xa9713f); for (const z of [-4.95, -3.85]) f.box(2.3, 0, z, 0.26, 0.38, 0.07, dark); f.tube(2.9, 0.74, -4.1, 0.05, 0.05, 0.13, 8, 0x3f6f9a); f.tube(3.1, 0.74, -4.7, 0.16, 0.2, 0.07, 10, 0xf4f0e4); f.box(3.1, 0.79, -4.7, 0.2, 0.05, 0.18, 0xf0b92c);
      f.box(-3.3, 0.55, -8.2, 0.85, 0.34, 0.6, 0x24282c); f.box(-3.3, 0.89, -8.2, 0.85, 0.2, 0.56, 0x33383d); f.box(-3.3, 0.96, -7.88, 0.5, 0.04, 0.05, 0xc3cacd); for (const x of [-3.65, -2.95]) f.box(x, 0, -8.2, 0.06, 0.55, 0.5, 0x24282c); f.box(-2.68, 0.72, -8.2, 0.42, 0.05, 0.5, 0xa9713f);
      for (const [x, y, z] of [[1.75, 0, -10.6], [2.95, 0, -10.6], [2.35, 0.5, -10.6]]) { f.box(x, y, z, 1.1, 0.48, 0.55, 0xd9b84f, 0xe3c766); for (const k of [-0.3, 0.3]) f.box(x + k, y - 0.002, z, 0.04, 0.49, 0.56, 0xb08a3a); }
      for (let x = -30; x < 31; x += 2.4) { f.box(x, 0, -17.5, 0.14, 1.15, 0.14, 0xf4f0e4); if (x < 28) for (const y of [0.45, 0.85]) f.box(x + 1.2, y, -17.5, 2.4, 0.13, 0.06, 0xf4f0e4); }
      for (const [x, z, k] of [[-9, -21, 1.5], [-15, -24, 1.7], [10.5, -23, 1.6], [16, -20, 1.3], [-21, -19, 1.2]]) pine(f, x, z, k); for (const [x, z, k] of [[-5.6, -20, 1.2], [6.8, -21, 1.35], [22, -25, 1.8], [-28, -27, 1.9]]) round(f, x, z, k); for (let i = 0; i < 26; i++) round(f, -95 + i * 7.7, -118 - (i * 37 % 13), 2.2 + (i * 13 % 7) * 0.16);
      f.box(-19, 0, -58, 10, 6, 13, 0xa5342a); f.roof(-19, 6, -58, 10.6, 13.6, 4, 0x6d7679, 0xa5342a, true); f.box(-19, 0, -51.4, 3.4, 4, 0.1, 0xf4f0e4); f.tube(-11, 0, -60, 2.2, 2.2, 11, 12, 0xc3cacd); f.tube(-11, 11, -60, 2.2, 0.4, 1.4, 12, 0x9aa3a8);
    }); for (const o of solid.scene.children) { o.receiveShadow = true; }
    // strings of lights from the eave to the posts
    const wires = this.lay(s, 0, true, 0, 0, f => { for (const [a, b] of this.wires()) for (let i = 0; i < 12; i++) f.pipe(this.hang(a, b, i / 12), this.hang(a, b, (i + 1) / 12), 0.008, 0x2b2b2b, 3); }); for (const o of wires.scene.children) o.castShadow = false;
    this.bulbs = this.lay(s, 0, true, 0, 0, f => { for (const [a, b] of this.wires()) for (let i = 0; i < 9; i++) { const p = this.hang(a, b, (i + 0.5) / 9); f.tube(p[0], p[1] - 0.12, p[2], 0.03, 0.05, 0.1, 7, 0xfff0c8); } }, 0xffc56a).material; this.halos = []; for (const [a, b] of this.wires()) for (let i = 0; i < 9; i++) { const p = this.hang(a, b, (i + 0.5) / 9), o = this.glowAt(s, p[0], p[1] - 0.07, p[2], 0.6, 0xffc06a, 0); shine(o.material); this.halos.push(o); }
    this.sky.glow.push(n => { this.bulbs.emissiveIntensity = 0.35 + n * 1.1; for (const o of this.halos) o.material.opacity = 0.05 + n * 0.5; const l = this.sky.lamps[0]; l.intensity = n * 4.2; });
    const l = this.sky.lamps[0]; l.color.set(0xffd9a0); l.position.set(0.8, 5.4, 5.5); l.target.position.set(0, 0, -5.5); l.angle = 0.8; l.penumbra = 1; l.distance = 40; l.target.updateMatrixWorld();
  }
  wires() { return [[[-4.1, 2.95, -7.75], [3.95, 2.95, -3.2]], [[-4.1, 2.95, -3.2], [3.95, 2.95, -7.6]], [[-4.1, 2.95, -7.75], [3.95, 2.95, -7.6]], [[-4.1, 2.95, -0.4], [3.95, 2.95, -3.2]]]; }
  hang(a, b, k) { return [mix(a[0], b[0], k), mix(a[1], b[1], k) - 0.55 * 4 * k * (1 - k) * 0.6, mix(a[2], b[2], k)]; }

  boards() {
    const long = Math.hypot(LONG, LONG * RISE), [g, x] = canvas(256, 480), w = 256, px = 480 / LONG; g.fillStyle = '#e0b070'; g.fillRect(0, 0, w, 480); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#d9a765' : '#e4b678'; g.fillRect(i * 16, 0, 15, 480); g.fillStyle = '#c9924f55'; g.fillRect(i * 16 + 5, i * 67 % 300, 2, 150); }
    g.fillStyle = '#0a6248'; g.beginPath(); g.moveTo(0, 480); g.lineTo(0, 210); g.lineTo(w / 2, 480 - (HOLE.y - 0.3) * px); g.lineTo(w, 210); g.lineTo(w, 480); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 232); g.lineTo(w / 2, 502 - (HOLE.y - 0.3) * px); g.lineTo(w, 232); g.stroke(); g.strokeRect(5, 5, w - 10, 470);
    g.fillStyle = '#fff'; g.save(); g.translate(w / 2, 402); g.scale(2.1, 2.1); g.fillRect(-9, -12, 18, 26); g.fillRect(-6, 12, 12, 9); for (const k of [-1, 1]) { g.save(); g.scale(k, 1); g.fillRect(7, -20, 26, 6); for (const q of [13, 21, 29]) g.fillRect(q, -31, 4, 13); g.fillRect(9, -8, 8, 4); g.restore(); } g.fillStyle = '#0a6248'; for (const k of [-5, 3]) g.fillRect(k, -5, 3, 4); g.restore(); // a moose
    const cy = 480 - HOLE.y * px; g.fillStyle = '#7a4f26'; g.beginPath(); g.ellipse(w / 2, cy, HOLE.r * 320 + 4, HOLE.r * px + 4, 0, 0, 7); g.fill(); g.fillStyle = '#120c07'; g.beginPath(); g.ellipse(w / 2, cy, HOLE.r * 320, HOLE.r * px, 0, 0, 7); g.fill(); const q = g.createLinearGradient(0, cy - 40, 0, cy + 40); q.addColorStop(0, '#3a2717'); q.addColorStop(0.6, '#120c07'); g.fillStyle = q; g.beginPath(); g.ellipse(w / 2, cy, HOLE.r * 300, HOLE.r * px * 0.93, 0, 0, 7); g.fill();
    const top = new T.Mesh(new T.PlaneGeometry(WIDE, long), new T.MeshLambertMaterial({ map: x })); top.rotation.x = -Math.PI / 2 + Math.atan(RISE); top.position.set(0, up(LONG / 2), -REACH - LONG / 2); top.receiveShadow = true; this.scene.add(top);
    this.lay(this.scene, 0, true, 0.2, 0.3, f => { const c = 0xc9924f, z = y => -REACH - y, a = WIDE / 2, e = 0.004; for (const k of [-1, 1]) { const p = [f.p(k * a, 0.02, z(0)), f.p(k * a, 0.02 + LONG * RISE, z(LONG)), f.p(k * a, up(LONG) - e, z(LONG)), f.p(k * a, up(0) - e, z(0))]; if (k > 0) f.l.quad(...p, c); else f.l.quad(p[3], p[2], p[1], p[0], c); } f.l.quad(f.p(-a, 0.02, z(0)), f.p(a, 0.02, z(0)), f.p(a, up(0) - e, z(0)), f.p(-a, up(0) - e, z(0)), 0xb8823f); f.l.quad(f.p(a, 0.2, z(LONG)), f.p(-a, 0.2, z(LONG)), f.p(-a, up(LONG) - e, z(LONG)), f.p(a, up(LONG) - e, z(LONG)), 0xb8823f); for (const k of [-1, 1]) f.box(k * (a - 0.05), 0, z(LONG - 0.12), 0.05, up(LONG) - 0.06, 0.08, 0x8a5f36); });
    this.shade(this.scene, 0, 0.004, -REACH - LONG / 2, 1.5, 2.2, 0.45);
  }
  bags() { this.shape = pillow(); this.cloth = PAINTS.map(c => new T.MeshLambertMaterial({ color: c, flatShading: true })); this.pool = Array.from({ length: 9 }, () => { const o = new T.Mesh(this.shape, this.cloth[0]); o.castShadow = o.receiveShadow = true; o.visible = false; o.rotation.order = 'YXZ'; this.scene.add(o); return o; }); this.dots = Array.from({ length: 9 }, () => { const o = this.shade(this.scene, 0, 0.003, 0, 0.32, 0.32, 0.5); o.visible = false; return o; }); this.path = Array.from({ length: 9 }, () => { const o = this.shade(this.scene, 0, 0.002, 0, 0.16, 0.16, 0.6); o.material = new T.MeshBasicMaterial({ map: this.blotLight(), transparent: true, opacity: 0.8, depthWrite: false }); o.visible = false; return o; }); }
  blotLight() { return this.soft ||= (() => { const [g, x] = canvas(32, 32); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 12, 0, 7); g.fill(); return x; })(); }
  makeMoose() {
    const g = new T.Group(), body = new T.Group(), head = new T.Group(); this.scene.add(g); g.add(body, head); const part = (p, draw) => { for (const o of this.build(p, draw).scene.children) o.castShadow = true; };
    part(body, f => { f.box(0, 0.78, -0.02, 0.56, 0.62, 1.15, FUR); f.box(0, 1.2, 0.3, 0.46, 0.34, 0.5, 0x6d4830); f.box(0, 1.05, -0.62, 0.1, 0.22, 0.08, DARK); for (const [x, z] of [[-0.19, 0.42], [0.19, 0.42], [-0.19, -0.44], [0.19, -0.44]]) { f.box(x, 0.16, z, 0.15, 0.66, 0.17, FUR); f.box(x, 0, z, 0.13, 0.18, 0.15, DARK); } f.box(0, 1.24, 0.62, 0.34, 0.3, 0.12, 0xc8322b); f.box(0.02, 1.02, 0.67, 0.13, 0.24, 0.05, 0xa5281f); }); // a red bandana
    head.position.set(0, 1.42, 0.62); part(head, f => { f.box(0, -0.12, 0.1, 0.32, 0.36, 0.4, FUR); f.box(0, -0.16, 0.42, 0.28, 0.25, 0.34, PALE); f.box(0, -0.2, 0.56, 0.24, 0.05, 0.08, DARK); for (const k of [-1, 1]) { f.box(k * 0.09, -0.02, 0.595, 0.05, 0.05, 0.01, 0x2b1a10); f.box(k * 0.165, 0.08, 0.2, 0.02, 0.07, 0.07, 0x111111); f.box(k * 0.24, 0.12, 0.0, 0.18, 0.08, 0.06, DARK); f.box(k * 0.3, 0.24, 0.02, 0.34, 0.07, 0.14, HORN); f.box(k * 0.58, 0.26, 0.02, 0.34, 0.07, 0.3, HORN); for (const q of [0.38, 0.56, 0.72]) f.box(k * q, 0.31, 0.02, 0.06, 0.2, 0.09, HORN); } });
    const dot = this.shade(g, 0, 0.004, 0, 1.3, 1.9, 0.5); g.visible = false; return { g, head, dot, x: null, z: 0, h: Math.PI };
  }

  /* showing a throw. last: from toss.js. own: thrown on this phone, so it leaves from the thumb */
  play(last, own) { const frames = []; land(last.was, last.side, { x: last.x, y: last.y }, f => frames.push(f)); this.lying = last.was; this.film = { last, own, frames, t: own ? 0 : -0.5, gone: false, down: false, fell: new Map(), len: 0.95 + frames.length / 60 + 0.55 }; }
  get busy() { return !!this.film; }
  held(out) { const c = this.camera, v = new T.Vector3(0, -Math.tan(c.fov * Math.PI / 360) * 1.5 * 0.66, -1.5); v.x += (this.drag?.x || 0) * 1.5; v.y += (this.drag?.y || 0) * 1.5; return out.copy(v).applyMatrix4(c.matrixWorld); }
  put(i, s, x, y, z, turn, tilt, roll = 0, size = 1) { const o = this.pool[i]; o.material = this.cloth[s]; o.position.set(x, y, z); o.rotation.set(tilt, turn, roll); o.scale.setScalar(size); o.visible = true; return o; }
  rest(i, b, down = 0) { const on = b.w > 0, y = on ? up(b.y) : 0; if (b.w === 3 && down >= 1) return; this.put(i, b.s, b.x, y - (b.w === 3 ? down * down * 0.3 : 0), -REACH - b.y, 0, on ? Math.atan(RISE) : 0); this.pool[i].rotation.set(on ? Math.atan(RISE) : 0, 0, 0); this.pool[i].rotateY(i * 2.4 + b.s); if (!on) { const d = this.dots[i]; d.position.set(b.x, 0.003, -REACH - b.y); d.visible = true; } }

  // s: { time, wx, others: [{ id, name, paint }], thrower: an id or null, yours, side, drag: { x, y, lean } or null }
  draw(renderer, dt, s) {
    this.clock += dt; const c = this.camera, a = innerWidth / innerHeight, tall = a < 0.9, f = this.film; this.drag = s.drag; for (const o of this.pool) o.visible = false; for (const o of this.dots) o.visible = false;
    // where to look from: over your own shoulder, beside someone else, or following the bag
    const mine = s.yours || !!f?.own, chase = f ? ease(Math.min(1, Math.max(0, (f.t - 0.25) / 0.8))) * Math.min(1, Math.max(0, (f.len - f.t) / 0.25)) : 0, fov = mine ? tall ? 40 : 25 : tall ? 50 : 30, eye = mine ? [0, 2.35, 1.5] : tall ? [1.55, 2.45, 4.7] : [1.75, 2.2, 3.7], aim = mine ? [0, tall ? 0.15 : 0.45, -6.4] : tall ? [-0.4, 0.75, -3.4] : [-0.5, 0.8, -4.2];
    if (chase > 0) { const near = tall ? [0, 2.2, -2.6] : [0, 2.0, -2.2]; for (const i of [0, 1, 2]) { eye[i] = mix(eye[i], near[i], chase); aim[i] = mix(aim[i], [0, 0.1, -6.75][i], chase); } } const e = this.pose ? 1 - Math.exp(-dt * 6) : 1; this.pose = true;
    this.eye.lerp(this.v1 ||= new T.Vector3(), 0); this.v1.set(...eye); this.eye.lerp(this.v1, e); this.v1.set(...aim); this.aim.lerp(this.v1, e); this.zoom = mix(this.zoom ?? fov, fov, e); if (c.aspect !== a || Math.abs(c.fov - this.zoom) > 0.01) { c.aspect = a; c.fov = this.zoom; c.updateProjectionMatrix(); } c.position.copy(this.eye); c.lookAt(this.aim); c.updateMatrixWorld();
    this.crowd(s, dt);
    if (f) this.show(f, dt); else { this.lying.forEach((b, i) => this.rest(i, b, 1)); if (s.yours) { const p = this.held(this.v2 ||= new T.Vector3()); this.put(8, s.side, p.x, p.y, p.z, 0.25 + Math.sin(this.clock * 1.3) * 0.03, 0.5, 0, 0.92); this.pool[8].castShadow = false; } }
    this.path.forEach((o, i) => { const on = s.yours && !f && s.drag?.go; o.visible = !!on; if (on) { const k = (i + 1.5) / 10, y = -REACH + k * (REACH - 0.25); o.position.set(s.drag.lean * 0.37 * REACH * k, 0.012, -(y + REACH)); o.material.opacity = 0.85 - k * 0.45; } });
    this.sky.time(s.time, s.wx); this.storm.draw(dt, s.wx, c, this.sky.night, this.sky.u.low.value, null); this.sky.place({ x: 0, z: -4 }, c); renderer.render(this.scene, c);
  }
  show(f, dt) {
    f.t += dt; const L = f.last, n = f.frames[0].length - 1, last = f.frames.at(-1); if (!f.gone) { f.from = f.own ? (f.at ||= this.held(new T.Vector3())) : this.hand(L.by); if (f.t >= 0) { f.gone = true; this.on('throw', L); } }
    const fly = 0.95, k = Math.min(1, Math.max(0, f.t / fly)), on = f.frames[0][n].w > 0;
    if (k < 1) { L.was.forEach((b, i) => this.rest(i, b, 1)); const x = L.x, y = on || L.w ? up(L.y) : 0, z = -REACH - L.y, flat = Math.abs(L.x) <= WIDE / 2 && L.y >= 0 && L.y <= LONG ? up(L.y) : 0, p = f.from, o = this.put(n, L.side, mix(p.x, x, k), mix(p.y, flat, k) + 4 * 1.15 * k * (1 - k), mix(p.z, z, k), 0.25 + k * 5.2, 0.5 * (1 - k) + (flat ? Math.atan(RISE) : 0) * k, Math.sin(k * 6) * 0.12, mix(0.92, 1, k)); if (f.t < 0) o.position.y -= Math.sin((f.t + 0.5) * Math.PI * 2) * 0.12; const d = this.dots[n]; d.position.set(o.position.x, 0.003, o.position.z); d.visible = k > 0.1; return; }
    if (!f.down) { f.down = true; this.on('land', f.frames[0][n]); } const i = Math.min(f.frames.length - 1, Math.floor((f.t - fly) * 60)), now = f.frames[i];
    now.forEach((b, j) => { const was = L.was[j]?.w === 3; if (b.w === 3 && !was && !f.fell.has(j)) { f.fell.set(j, f.t); this.on('hole', b); } this.rest(j, b, was ? 1 : f.fell.has(j) ? Math.min(1, (f.t - f.fell.get(j)) / 0.3) : 0); });
    if (f.t >= f.len) { this.film = null; this.lying = last; this.on('done', L); }
  }
  hand(id) { const v = new T.Vector3(); if (id === 'moose') { const m = this.moose; return v.set(m.x + 0.12, 1.85 - m.head.rotation.x * 0.5, m.z - 0.75); } const p = this.people.get(id); return p ? v.set(p.x + 0.28, 0.95, p.z - 0.25) : v.set(LINE[0], 1, LINE[1]); }
  crowd(s, dt) { // everyone else out here. The one throwing steps up to the line
    for (const id of [...this.people.keys()]) if (!s.others.some(d => d.id === id)) this.drop(id);
    const up = this.film?.last.by ?? s.thrower, list = s.others.map(d => { const look = d.paint + d.name; let p = this.people.get(d.id); if (p && p.look !== look) { this.drop(d.id); p = null; } if (!p) { p = this.person(d.paint, d.name); p.look = look; p.g.traverse(o => { if (o.isMesh && o !== p.dot) o.castShadow = true; }); this.people.set(d.id, p); } return [d.id, p]; }); this.moose.g.visible = !!s.moose; if (s.moose) list.push(['moose', this.moose]); let n = 0;
    for (const [id, p] of list) {
      const [tx, tz] = id === up ? LINE : WAIT[n++ % 4], th = id === up || this.film ? Math.PI : Math.PI + (tx > 0 ? 0.5 : -0.5); if (p.x === null) Object.assign(p, { x: tx, z: tz, h: th }); const dx = tx - p.x, dz = tz - p.z, far = Math.hypot(dx, dz), go = far > 0.03, step = Math.min(far, dt * 2.6); if (go) { p.x += dx / far * step; p.z += dz / far * step; } const want = go && far > 0.4 ? Math.atan2(dx, dz) : th; p.h += Math.atan2(Math.sin(want - p.h), Math.cos(want - p.h)) * Math.min(1, dt * 8); p.g.position.set(p.x, 0, p.z); p.g.rotation.y = p.h;
      const f = this.film, t = f && !f.own && f.last.by === id ? f.t : null, dip = t === null ? 0 : t < 0 ? Math.sin((t + 0.5) * Math.PI * 2) * 0.35 : Math.max(0, 0.3 - t) * -0.9, w = this.clock * 1.7 + n * 2;
      if (id === 'moose') { p.head.rotation.set(dip * 1.4 + Math.sin(w) * 0.03, id === up ? 0 : Math.sin(w * 0.31) * 0.3, 0); p.g.position.y = go ? Math.abs(Math.sin(this.clock * 10)) * 0.05 : 0; continue; }
      p.sit.visible = false; p.up.visible = true; p.zs.visible = false; p.top.position.y = 0.82 + (go ? Math.abs(Math.sin(this.clock * 9)) * 0.04 : Math.sin(w) * 0.006); p.top.rotation.x = dip * 0.6; p.up.rotation.y = go ? Math.sin(this.clock * 9) * 0.16 : 0; p.head.rotation.y = go || id === up ? 0 : Math.sin(w * 0.3) * 0.35; p.tag.position.y = 1.98;
    }
  }
}
