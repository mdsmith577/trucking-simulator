// Draws the small things along Princeton's streets, knocks them over, and looks after the parked cars. Where they stand is in street.js. The parked cars are drawn by cars.js.
import * as T from './three.module.min.js';
import { Spot } from './world.js';
import { frost, shine } from './storm.js';
import { street } from './street.js';

const RISE = 30, MOST = 150, IRON = 0x24352f, UP = new T.Vector3(0, 1, 0); // seconds until something knocked over stands up again
// One shape made of boxes and tubes, with the same tools as the buildings in world.js.
function shape(draw) {
  const p = [], c = [], col = new T.Color(), l = { tri(a, b, d, hex) { p.push(...a, ...b, ...d); col.set(hex); for (let i = 0; i < 3; i++) c.push(col.r, col.g, col.b); }, quad(a, b, d, e, hex) { this.tri(a, b, d, hex); this.tri(a, d, e, hex); } };
  draw(new Spot(l, { x: 0, z: 0, h: 0 }), l); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
const BLOOMS = [0xd9417a, 0xf2c230, 0x8c4fb8, 0xe8651a, 0xf4f0f4];
const basket = (f, x, y, z) => { f.tube(x, y - 0.28, z, 0.13, 0.3, 0.28, 6, 0x5b4632, null); f.tube(x, y, z, 0.36, 0.2, 0.2, 6, 0x5b8a50); for (let i = 0; i < 6; i++) f.box(x + Math.sin(i * 1.05) * 0.24, y + 0.06 + (i % 2) * 0.09, z + Math.cos(i * 1.05) * 0.24, 0.17, 0.15, 0.17, BLOOMS[(i + (x > 0 ? 2 : 0)) % 5]); };
const post = f => { f.tube(0, 0, 0, 0.27, 0.2, 0.55, 8, IRON); f.tube(0, 0.55, 0, 0.1, 0.075, 3.75, 6, IRON, null); f.tube(0, 4.25, 0, 0.17, 0.22, 0.16, 8, IRON); f.tube(0, 5.02, 0, 0.2, 0.02, 0.26, 8, IRON); f.box(0, 3.42, 0, 1.24, 0.06, 0.06, IRON); for (const x of [-0.56, 0.56]) { f.box(x, 3.05, 0, 0.03, 0.4, 0.03, IRON); basket(f, x, 2.98, 0); } };
// The front of everything looks at the road.
const SHAPES = {
  flag: shape((f, l) => { post(f); const dir = [0, 0.72, 0.69], fly = [0, -0.66, 0.75], at = (u, v, w = 0) => f.p(Math.sin(v * 3.6 + u) * 0.07 * v + w, 2.45 + dir[1] * u + fly[1] * v, 0.08 + dir[2] * u + fly[2] * v); // the staff, then thirteen stripes along it
    f.pipe([0, 2.4, 0.03], [0, 2.45 + dir[1] * 1.95, 0.08 + dir[2] * 1.95], 0.03, 0xd8c9a0, 4);
    const cut = [0, 0.7, 1.2, 1.68]; for (let i = 0; i < 13; i++) for (let k = 0; k < 3; k++) { const u = 0.72 + i * 0.088; l.quad(at(u, cut[k]), at(u + 0.088, cut[k]), at(u + 0.088, cut[k + 1]), at(u, cut[k + 1]), i > 5 && !k ? 0x27356b : i % 2 ? 0xf4f4ee : 0xb3202e); }
    for (const w of [-0.02, 0.02]) for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { const u = 1.34 + i * 0.18, v = 0.1 + k * 0.2; l.quad(at(u, v, w), at(u + 0.07, v, w), at(u + 0.07, v + 0.07, w), at(u, v + 0.07, w), 0xf4f4ee); } }),
  banner: shape(f => { post(f); for (const y of [1.5, 3.25]) f.box(0, y, 0.5, 0.05, 0.05, 1, IRON); }),
  bench: shape(f => { for (const x of [-0.75, 0.75]) { f.box(x, 0, 0.18, 0.08, 0.45, 0.08, IRON); f.box(x, 0, -0.22, 0.08, 0.95, 0.08, IRON); f.box(x, 0.62, 0, 0.07, 0.06, 0.5, IRON); } for (const z of [0.18, 0, -0.18]) f.box(0, 0.45, z, 1.8, 0.06, 0.15, 0x9a6638); for (const y of [0.6, 0.8]) f.box(0, y, -0.25, 1.8, 0.15, 0.06, 0x9a6638); }),
  can: shape(f => { f.tube(0, 0, 0, 0.27, 0.31, 0.85, 8, 0x2f5d50); f.tube(0, 0.85, 0, 0.34, 0.2, 0.16, 8, 0x22262a); }),
  planter: shape(f => { f.tube(0, 0, 0, 0.42, 0.62, 0.55, 8, 0xb8b2a4, 0x5b4632); f.tube(0, 0.5, 0, 0.6, 0.3, 0.32, 7, 0x5b8a50); for (let i = 0; i < 9; i++) f.box(Math.sin(i * 0.7) * 0.44, 0.62 + (i % 3) * 0.07, Math.cos(i * 0.7) * 0.44, 0.2, 0.18, 0.2, BLOOMS[i % 5]); f.tube(0, 0.75, 0, 0.16, 0, 0.6, 5, 0x6b9a48); }),
  hydrant: shape(f => { f.tube(0, 0, 0, 0.2, 0.2, 0.08, 8, 0x9b2f2a); f.tube(0, 0.08, 0, 0.14, 0.14, 0.5, 8, 0xc8322b); f.tube(0, 0.58, 0, 0.18, 0.06, 0.18, 8, 0xf2c230); f.box(0, 0.36, 0, 0.44, 0.13, 0.13, 0xf2c230); f.box(0, 0.33, 0.15, 0.17, 0.17, 0.1, 0xf2c230); }),
  mailbox: shape(f => { f.box(0, 0, 0, 0.1, 1.02, 0.1, 0x8a6440); f.box(0, 1, 0.05, 0.22, 0.2, 0.52, 0x3b4650, 0x4a5661); f.box(0, 1.2, 0.05, 0.14, 0.05, 0.52, 0x4a5661); f.box(0.13, 1.12, -0.02, 0.03, 0.2, 0.12, 0xc8322b); }),
  post: shape(f => f.box(0, 0, 0, 0.16, 3.6, 0.16, 0x8a9094)),
};
const FAR = { flag: 250, banner: 250, mailbox: 130, hydrant: 130, post: 1e9 }, SIZE = { bench: [-0.7, 0, 0.7] }; // how far each one is drawn, 170 m if it is not here

export class Props {
  // picture: labelTexture in main.js. posts: the street name signs from world.js. glow: sky.glow. clang(meters away)
  constructor(scene, S, { picture, spark, posts, glow, clang, beep }) {
    const Q = street(S); this.S = S; this.clang = clang; this.beep = beep; this.at = null; this.time = 0; this.o = new T.Object3D(); this.q = new T.Object3D().quaternion; this.v = new T.Vector3();
    this.all = [...Q.things, ...posts.map(p => { const group = new T.Group(); group.position.set(p.x, 0, p.z); scene.add(group); group.updateMatrixWorld(true); for (const m of p.labels) group.attach(m); return { kind: 'post', x: p.x, z: p.z, h: p.h, group }; })];
    this.cars = Q.cars.map(c => ({ ...c, home: { x: c.x, z: c.z, h: c.h, v: 0 }, at: { x: c.x, z: c.z, h: c.h, v: 0 }, fade: 0, alarm: false, hit: null, away: false }));
    this.mat = frost(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide }), 0.85, 0.2);
    const many = (geo, mat, shadow = false) => { const m = new T.InstancedMesh(geo, mat, MOST); m.frustumCulled = false; m.count = 0; m.castShadow = shadow; scene.add(m); return m; };
    this.meshes = Object.fromEntries(Object.entries(SHAPES).map(([k, g]) => [k, many(g, this.mat, ['bench', 'planter'].includes(k))]));
    // banners: a picture on both sides
    const map = picture(192, 448, (g, w, h) => { g.fillStyle = '#26405e'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c7a4b'; g.fillRect(0, h * 0.7, w, h * 0.3); g.strokeStyle = '#f4f0e4'; g.lineWidth = 7; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(w / 2, 40); g.bezierCurveTo(w * 0.95, 110, w * 0.85, 210, w / 2, 262); g.bezierCurveTo(w * 0.15, 210, w * 0.05, 110, w / 2, 40); g.fill(); g.strokeStyle = '#26405e'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, 62); g.lineTo(w / 2, 290); for (let i = 0; i < 4; i++) for (const k of [-1, 1]) { g.moveTo(w / 2, 130 + i * 34); g.lineTo(w / 2 + k * (54 - i * 9), 96 + i * 34); } g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 34px Overpass, Arial, sans-serif'; g.fillText('CITY OF', w / 2, 350); g.font = '900 50px Overpass, Arial, sans-serif'; g.fillText('ELMS', w / 2, 398); });
    const cloth = new T.BufferGeometry(), p = [], uv = []; for (const k of [1, -1]) { const a = k > 0 ? 0.92 : 0.12, b = 1.04 - a, x = k * 0.015; for (const [z, y, u, v] of [[a, 1.55, 0, 0], [b, 1.55, 1, 0], [b, 3.25, 1, 1], [a, 1.55, 0, 0], [b, 3.25, 1, 1], [a, 3.25, 0, 1]]) { p.push(x, y, z); uv.push(u, v); } } cloth.setAttribute('position', new T.Float32BufferAttribute(p, 3)); cloth.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); cloth.computeVertexNormals();
    this.cloth = many(cloth, new T.MeshLambertMaterial({ map }));
    // the lamps: a globe that lights up, a soft halo and a pool of light on the ground. Pictures only, no real lights
    const globe = new T.MeshBasicMaterial({ color: 0xe6e8e0 }), dim = new T.Color(0xdfe2da), warm = new T.Color(0xffedc0), pool = shine(new T.MeshBasicMaterial({ map: spark, color: 0xffcf8f, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
    this.globes = many(new T.SphereGeometry(0.33, 8, 6).translate(0, 4.72, 0), globe); this.pools = many(new T.PlaneGeometry(15, 15).rotateX(-Math.PI / 2).translate(0, 0.19, 1.5), pool); this.pools.renderOrder = -1;
    glow.push(n => { globe.color.copy(dim).multiplyScalar(1 - Math.min(1, n * 1.5) * 0.4).lerp(warm, n); pool.opacity = n * 0.42; pool.visible = n > 0.01; });
  }
  // Every frame. see: { on (this driver wants parked cars), me, going, mates and ghosts (trucks of teammates with them on and off), lot (parked trailers) }
  move(dt, see, cars) {
    this.time += dt; const { me } = see, now = this.time;
    if (!this.at || Math.hypot(me.x - this.at.x, me.z - this.at.z) > 12) { this.at = { x: me.x, z: me.z }; this.near = this.all.filter(q => Math.hypot(q.x - me.x, q.z - me.z) < (FAR[q.kind] || 170)); this.nearCars = this.cars.filter(q => Math.hypot(q.home.x - me.x, q.home.z - me.z) < 215); this.stale = true; }
    const trucks = [...(see.going ? [me] : []), ...see.mates, ...see.ghosts], busy = (x, z, r) => trucks.some(t => Math.hypot(t.x - x, t.z - z) < r);
    /* things that fall over */
    for (const q of this.near) {
      if (!q.fall) { for (const t of trucks) if (Math.abs(t.v) > 0.25 && Math.hypot(t.x - q.x, t.z - q.z) < 20 && (SIZE[q.kind] || [0]).some(a => this.S.runsOver(t, { x: q.x + Math.cos(q.h) * a, z: q.z - Math.sin(q.h) * a }))) { this.knock(q, t); break; } }
      if (!q.fall) continue; this.stale = true; const f = q.fall; f.t += dt;
      if (f.t > RISE && !f.up) { if (busy(q.x, q.z, 19)) f.t = RISE - 3; else f.up = now; }
      if (f.up && now - f.up > 0.8) q.fall = null;
    }
    if (this.stale) this.fill(now);
    /* parked cars */
    if ((this.check = (this.check || 0) - dt) < 0) { this.check = 1; for (const q of this.nearCars) q.taken = see.lot.some(r => Math.hypot(r.x - q.home.x, r.z - q.home.z) < 20 && this.S.strikes(this.S.asParked(r), q.home)); } // a trailer was left in the space
    cars.still = []; if (this.nearCars) for (const q of this.nearCars) {
      const gone = Math.hypot(q.at.x - me.x, q.at.z - me.z); q.lamps = gone < 80 || q.alarm; let want = see.on && !q.taken && !q.away && gone < 185 ? 1 : 0; for (const t of see.ghosts) want = Math.min(want, Math.max(0, Math.min(1, (Math.hypot(t.x - q.at.x, t.z - q.at.z) - 16) / 10))); // nobody sees a teammate without them drive through one
      if (q.away && !q.hit && !busy(q.home.x, q.home.z, 24)) q.away = false;
      if (q.hit) { const h = q.hit; h.t += dt; const k = 1 - Math.exp(-h.t * 5); q.at.x = q.home.x + h.x * k; q.at.z = q.home.z + h.z * k; q.at.h = q.home.h + h.turn * k; q.alarm = h.t < 9; if (h.t > RISE) { want = 0; if (q.fade < 0.02) { q.hit = null; q.away = true; Object.assign(q.at, q.home); } } }
      else if (see.on && see.mates.length && want) for (const t of see.mates) if (Math.abs(t.v) > 0.3 && this.S.strikes(t, q.at)) { this.shove(q, t, me); break; }
      q.fade += Math.max(-dt * 2, Math.min(dt * 1.4, want - q.fade)); if (q.fade > 0.02) cars.still.push(q);
    }
  }
  // The parked cars this truck can touch now. One that is in the way of a truck standing still, like after a tow, leaves without a fuss.
  *touching(t) { if (this.nearCars) for (const q of this.nearCars) if (!q.hit && q.fade > 0.5 && Math.hypot(q.at.x - t.x, q.at.z - t.z) < 22 && this.S.strikes(t, q.at)) { if (Math.abs(t.v) < 0.3) q.away = true; else yield q; } }
  shove(q, t, me) { const v = Math.min(3, Math.abs(t.v) * 0.3) * Math.sign(t.v), x = Math.sin(t.h) * v, z = Math.cos(t.h) * v, side = (q.at.x - t.x) * Math.cos(t.h) - (q.at.z - t.z) * Math.sin(t.h); q.hit = { t: 0, x: x + Math.cos(t.h) * Math.sign(side) * 0.5, z: z - Math.sin(t.h) * Math.sign(side) * 0.5, turn: Math.sign(side) * Math.min(0.5, Math.abs(t.v) * 0.05) }; const away = Math.hypot(q.at.x - me.x, q.at.z - me.z); if (away < 120) for (let i = 0; i < 5; i++) setTimeout(() => this.beep(away), 250 + i * 850); }
  knock(q, t) { const s = Math.sign(t.v), dx = Math.sin(t.h) * s, dz = Math.cos(t.h) * s, side = (q.x - t.x) * Math.cos(t.h) - (q.z - t.z) * Math.sin(t.h), x = dx + Math.cos(t.h) * Math.sign(side) * 0.45, z = dz - Math.sin(t.h) * Math.sign(side) * 0.45, l = Math.hypot(x, z); q.fall = { t: 0, x: x / l, z: z / l, far: Math.min(2.2, Math.abs(t.v) * 0.16) }; this.clang(Math.hypot(q.x - this.at.x, q.z - this.at.z)); }
  // Puts every shape where it stands or lies.
  fill(now) {
    this.stale = false; this.lamps = []; /* the ones standing, for wet.js */ const n = {}, o = this.o; let lamps = 0, lit = 0, cloths = 0;
    for (const q of this.near) {
      const f = q.fall, m = this.meshes[q.kind], i = n[q.kind] = (n[q.kind] ?? -1) + 1; if (i >= MOST) { n[q.kind]--; continue; }
      o.quaternion.setFromAxisAngle(UP, q.h); o.position.set(q.x, 0, q.z); o.scale.setScalar(1);
      if (f) { const up = f.up ? 1 - Math.min(1, (now - f.up) / 0.8) : 1, k = Math.min(1, f.t / 0.55), down = k * k * (1 + Math.sin(Math.max(0, f.t - 0.55) * 16) * 0.04 * Math.exp(-Math.max(0, f.t - 0.55) * 5)) * up, slide = (1 - Math.exp(-f.t * 4)) * f.far * up; o.quaternion.premultiply(this.q.setFromAxisAngle(this.v.set(f.z, 0, -f.x), down * 1.5)); o.position.x += f.x * slide; o.position.z += f.z * slide; o.position.y = 0.12 * down; }
      if (q.group) { q.group.position.copy(o.position); q.group.quaternion.setFromAxisAngle(UP, 0); if (f) q.group.quaternion.copy(o.quaternion); }
      o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (q.kind === 'banner') this.cloth.setMatrixAt(cloths++, o.matrix); if ((q.kind === 'banner' || q.kind === 'flag') && lamps < MOST) { if (!f) { this.pools.setMatrixAt(lit++, o.matrix); this.lamps.push(q); } this.globes.setMatrixAt(lamps++, o.matrix); }
    }
    for (const [k, m] of Object.entries(this.meshes)) { m.count = (n[k] ?? -1) + 1; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }
    for (const [m, c] of [[this.cloth, cloths], [this.globes, lamps], [this.pools, lit]]) { m.count = c; m.visible = c > 0; m.instanceMatrix.needsUpdate = true; }
  }
}
