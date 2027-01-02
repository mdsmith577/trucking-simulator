// The real wind farms north and south of I-80 (TURBINES in west.js), each where it really stands. The closest are far beyond the haze, so they are drawn like the hills: small and pale on the horizon, in two draws. They turn slowly and all face the wind.
import * as T from './three.module.min.js';
import { TURBINES } from './west.js';
import { NORTH_Z, hill, north, wild } from './land.js';
import { MILLS } from './north.js';
import { MARKS } from './towns.js';
import { frost } from './storm.js';
const CITY = MARKS.filter(q => q.kind === 'mast'), SMALL = 65 / 95; // the two of the city of Geneseo, right beside Exit 19: 65 m to the hub, blades of 38 m, as in life. Close up they are solid (CityMills), far away they are drawn like the others
const HUB = 95, BLADE = 55, NEAR = 1000; // as tall as in life. NEAR: they are pulled in to this distance and made smaller to match, so they look the same and stay inside the sky
const FROM = -2900, FULL = -3500; // they come out of the haze on the way out of Princeton
const UPTO = NORTH_Z - 80, ALL = NORTH_Z - 620, CLOSE = 560, MOST = 48; // and on the way north on IL 26 (version 60): from UPTO on, all there at ALL. The ones that stand beside IL 26 (MILLS) are only seen from there, so nothing is new on the horizon of I-80. CLOSE: nearer than this they are solid (Solid), at most MOST of them
const soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, lampGlow = (night, clock) => Math.min(1, night * 1.4) * (0.2 + 0.8 * (0.5 + 0.5 * Math.sin(clock * 1.5)) ** 2); // the red lamps come and go together, softly: never a flash
export class Windmills {
  constructor(scene) {
    const spot = (x, z, i, big = 1) => ({ x, z, low: wild(x, z), high: z < -2200 && x > -4200 ? north(x, z) : wild(x, z), turn: i * 2.399, pace: 0.9 + (i * 37 % 10) / 50, big }), list = (l, n = 0) => Array.from({ length: l.length / 2 }, (_, i) => spot(l[i * 2], l[i * 2 + 1], i + n));
    const city = CITY.map(q => ({ x: q.x, z: q.z, low: hill(q.x, q.z), high: hill(q.x, q.z), turn: q.x, pace: 1.1, big: SMALL })); this.city = new CityMills(scene, city.map(q => ({ ...q, y: q.low })));
    this.west = new Far(scene, [...list(TURBINES), ...city]); this.north = new Far(scene, list(MILLS, 200)); this.solid = new Solid(scene, [...this.west.at, ...this.north.at].filter(q => q.x > -4200 && q.z < NORTH_Z)); this.see = 0;
  }
  // Every frame. clear: 0 in bad weather. low: the haze. sun: the light of the sun
  draw(clock, camera, x, z, sky) {
    this.city.draw(clock, camera, sky.night); const up = soft((UPTO - z) / (UPTO - ALL)), west = Math.max(soft((FROM - x) / (FROM - FULL)), up); this.see = west * sky.clear;
    this.solid.draw(clock, camera, up, sky); this.west.draw(clock, camera, west * sky.clear, up, sky); this.north.draw(clock, camera, up * sky.clear, up, sky);
  }
}
class Far { // at: where they stand. low, high: the ground there as I-80 knows it, and the real one that counts in the north
  constructor(scene, at) {
    this.at = at; const N = at.length; const mesh = (parts, order) => { const p = []; for (const [a, b, c] of parts) p.push(...a, ...b, ...c); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.InstancedMesh(g, this.mat, N); m.frustumCulled = false; m.renderOrder = order; scene.add(m); return m; };
    this.mat = new T.MeshBasicMaterial({ color: 0xffffff, depthWrite: false, depthTest: false, fog: false, side: T.DoubleSide });
    const quad = (a, b, c, d) => [[a, b, c], [a, c, d]], blade = k => { const q = k * Math.PI * 2 / 3, c = Math.cos(q), s = Math.sin(q), at = (x, y) => [x * c - y * s, x * s + y * c, 0]; return quad(at(-1.1, 1), at(1.6, 2), at(0.5, BLADE), at(-0.35, BLADE)); };
    this.towers = mesh([...quad([-2.2, -60, 0], [2.2, -60, 0], [1.3, HUB, 0], [-1.3, HUB, 0]), ...quad([-2, HUB - 2, 0], [2, HUB - 2, 0], [2, HUB + 2.4, 0], [-2, HUB + 2.4, 0])], -25); this.rotors = mesh([0, 1, 2].flatMap(blade), -24.9);
    this.o = new T.Object3D(); this.hue = new T.Color(); this.red = new T.Color(0xff4a3a); this.tint = new T.Color(1, 1, 1); this.tinted = false; for (let i = 0; i < N; i++) { this.towers.setColorAt(i, this.tint); this.rotors.setColorAt(i, this.tint); }
    this.lamps = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ vertexColors: true, size: 3, sizeAttenuation: false, depthWrite: false, depthTest: false, fog: false })); this.lamps.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(N * 3), 3)); this.lamps.geometry.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(N * 3), 3)); this.lamps.frustumCulled = false; this.lamps.renderOrder = -24.8; scene.add(this.lamps);
  }
  draw(clock, camera, see, up, { night, low, sun }) { // see: 0 to 1, how clearly. up: 0 to 1, how far north the truck is
    const on = see > 0.01; this.towers.visible = this.rotors.visible = on; this.lamps.visible = on && night > 0.25; if (!on) return;
    this.hue.set(0xffffff).lerp(sun, 0.25).multiplyScalar(1 - night * 0.72).lerp(low, 1 - see * 0.72); this.mat.color.copy(this.hue); /* mixed with the haze instead of see-through, because see-through things are drawn last, in front of the land */ const e = camera.position, o = this.o, p = this.lamps.geometry.attributes.position.array;
    const glow = this.lamps.visible ? see * lampGlow(night, clock) : -1, hues = this.lamps.geometry.attributes.color.array;
    this.at.forEach((q, i) => { const dx = q.x - e.x, dz = q.z - e.z, d = Math.hypot(dx, dz), u = Math.min(1, NEAR / d), y = e.y + (q.low + (q.high - q.low) * up - e.y) * u, s = u * q.big * ((q.big < 1 || q.solid) && d < CLOSE ? 0.001 : 1); o.position.set(e.x + dx * u, y, e.z + dz * u); o.scale.setScalar(s); o.rotation.set(0, Math.atan2(-dx, -dz), 0); o.updateMatrix(); this.towers.setMatrixAt(i, o.matrix); if (up || this.tinted) { const c = this.tint, k = up * 0.85 * soft((d - 900) / 2200); c.copy(this.hue).lerp(low, k); c.setRGB(c.r / this.hue.r, c.g / this.hue.g, c.b / this.hue.b); this.towers.setColorAt(i, c); this.rotors.setColorAt(i, c); } /* the far ones fade into the haze, or they stand on the horizon like a fence */
      o.position.y = y + HUB * s; o.rotation.set(0, 0.6, 0); if (Math.abs(Math.sin(0.6 - Math.atan2(-dx, -dz))) > 0.9) o.rotation.y = 0.1; o.rotation.order = 'YXZ'; o.rotation.z = q.turn - clock * q.pace; o.updateMatrix(); this.rotors.setMatrixAt(i, o.matrix); if (glow >= 0) { const c = this.tint.copy(low).lerp(this.red, glow * (1 - up * soft((d - 900) / 1600))); hues[i * 3] = c.r; hues[i * 3 + 1] = c.g; hues[i * 3 + 2] = c.b; } p[i * 3] = e.x + dx * u; p[i * 3 + 1] = y + (HUB + 4) * s; p[i * 3 + 2] = e.z + dz * u; });
    if (up || this.tinted) { this.towers.instanceColor.needsUpdate = this.rotors.instanceColor.needsUpdate = true; this.tinted = up > 0; }
    this.towers.instanceMatrix.needsUpdate = this.rotors.instanceMatrix.needsUpdate = true; if (this.lamps.visible) { this.lamps.geometry.attributes.position.needsUpdate = this.lamps.geometry.attributes.color.needsUpdate = true; }
  }
}

// How one looks from close by, 65 m to the hub: the tower, the box on top of it, the blades and the lamp. Worked out once
let made = null; const SHAPES = () => { if (made) return made;
    const shape = tris => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(tris.flat(2), 3)); g.computeVertexNormals(); return g; }, quad = (a, b, c, d) => [[a, b, c], [a, c, d]], ring = (r, y, n) => Array.from({ length: n + 1 }, (_, i) => [Math.sin(i / n * Math.PI * 2) * r, y, Math.cos(i / n * Math.PI * 2) * r]);
    const tower = [], rows = [[2.1, 0], [1.85, 22], [1.6, 44], [1.25, 63.4]].map(([r, y]) => ring(r, y, 14)); for (let k = 1; k < rows.length; k++) for (let i = 0; i < 14; i++) tower.push(...quad(rows[k - 1][i], rows[k - 1][i + 1], rows[k][i + 1], rows[k][i]));
    const box = (x, y, z, w, h, d) => { const a = w / 2, b = h / 2, c = d / 2, q = (i, j, k) => [x + i * a, y + j * b, z + k * c]; return [...quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1)), ...quad(q(1, -1, -1), q(-1, -1, -1), q(-1, 1, -1), q(1, 1, -1)), ...quad(q(1, -1, 1), q(1, -1, -1), q(1, 1, -1), q(1, 1, 1)), ...quad(q(-1, -1, -1), q(-1, -1, 1), q(-1, 1, 1), q(-1, 1, -1)), ...quad(q(-1, 1, 1), q(1, 1, 1), q(1, 1, -1), q(-1, 1, -1)), ...quad(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1))]; };
    const blades = []; for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3, c = Math.cos(a), s = Math.sin(a), p = (x, y, z) => [x * c - y * s, x * s + y * c, z], cut = [[1.2, 0.5, -0.5, 0.45], [7, 1.75, -0.75, 0.4], [20, 1.1, -0.5, 0.25], [38, 0.25, -0.2, 0.06]]; // from the hub, front edge, back edge, how thick
      for (let i = 1; i < cut.length; i++) { const [y, f, b, t] = cut[i - 1], [y2, f2, b2, t2] = cut[i]; blades.push(...quad(p(b, y, 0), p(0.1, y, t), p(0.1, y2, t2), p(b2, y2, 0)), ...quad(p(0.1, y, t), p(f, y, 0), p(f2, y2, 0), p(0.1, y2, t2)), ...quad(p(f, y, 0), p(b, y, -t * 0.4), p(b2, y2, -t2 * 0.4), p(f2, y2, 0))); } }
    const nose = [], face = ring(1.5, 0, 10).map(([x, , y]) => [x, y, -0.6]); for (let i = 0; i < 10; i++) nose.push([face[i], face[i + 1], [0, 0, 1.7]]); const G1 = shape(tower), G2 = shape(box(0, 0, -1.6, 3.4, 3.4, 7.4)), G3 = shape([...blades, ...nose]), G4 = shape(box(0, 2.2, -3.6, 0.7, 0.9, 0.7)); return made = [G1, G2, G3, G4]; };

// The two windmills of the city of Geneseo, seen from close by: they stand on the ground, in the haze, the snow and the light like anything else. Their red lamps are drawn here too
class CityMills {
  constructor(scene, at) {
    const m = new T.MeshLambertMaterial({ color: 0xf2f4f3, flatShading: true, side: T.DoubleSide }); frost(m, 0.25, 0.2); this.lamp = new T.MeshBasicMaterial({ color: 0x5a1a16 });
    const [G1, G2, G3, G4] = SHAPES();
    this.all = at.map(q => { const o = new T.Group(), head = new T.Group(), rotor = new T.Mesh(G3, m), mast = new T.Mesh(G1, m); o.position.set(q.x, q.y, q.z); head.position.y = 65; head.rotation.y = 0.6; rotor.position.z = 3; head.add(new T.Mesh(G2, m), new T.Mesh(G4, this.lamp), rotor); mast.castShadow = true; o.add(mast, head); scene.add(o); return { ...q, o, rotor }; }); this.red = new T.Color(0xff4a3a); this.dark = new T.Color(0x5a1a16);
  }
  draw(clock, camera, night) { for (const q of this.all) { q.o.visible = Math.hypot(q.x - camera.position.x, q.z - camera.position.z) < 900; q.rotor.rotation.z = q.turn - clock * q.pace; } this.lamp.color.copy(this.dark).lerp(this.red, Math.min(1, night * 1.4) * (0.2 + 0.8 * (0.5 + 0.5 * Math.sin(clock * 1.5)) ** 2)); } // the lamps come and go softly, like the ones on the horizon
}

// The ones near a truck on IL 26: solid, in the haze, the snow and the light, four draws for all of them. 95 m to the hub
class Solid {
  constructor(scene, at) {
    for (const q of at) q.solid = true; this.at = at; const m = new T.MeshLambertMaterial({ color: 0xf2f4f3, flatShading: true, side: T.DoubleSide }); frost(m, 0.25, 0.2); this.lamp = new T.MeshBasicMaterial({ color: 0x5a1a16 }); this.red = new T.Color(0xff4a3a); this.dark = new T.Color(0x5a1a16);
    this.all = SHAPES().map((g, i) => { const o = new T.InstancedMesh(g, i === 3 ? this.lamp : m, MOST); o.frustumCulled = false; o.castShadow = i < 3; o.visible = false; scene.add(o); return o; }); this.o = new T.Object3D(); this.o.rotation.order = 'YXZ'; this.near = []; this.x = this.z = 1e9;
  }
  draw(clock, camera, up, { night }) {
    const e = camera.position, [tower, box, rotor, lamp] = this.all, on = up > 0 && e.z < NORTH_Z + 200; if (!on) { for (const o of this.all) o.visible = false; return; }
    const still = Math.hypot(e.x - this.x, e.z - this.z) < 12; if (!still) { this.x = e.x; this.z = e.z; this.near = this.at.map(q => [Math.hypot(q.x - e.x, q.z - e.z), q]).filter(q => q[0] < CLOSE + 20).sort((a, b) => a[0] - b[0]).slice(0, MOST).map(q => q[1]); } // looked for again only after 12 m
    const o = this.o, K = HUB / 65, put = (mesh, i, y, ahead, turn, spin) => { const q = this.near[i]; o.position.set(q.x + Math.sin(turn) * ahead * K, q.high + y, q.z + Math.cos(turn) * ahead * K); o.rotation.set(0, turn, spin); o.scale.setScalar(Math.hypot(q.x - e.x, q.z - e.z) < CLOSE ? K : 0.001); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); };
    for (let i = 0; i < this.near.length; i++) { put(tower, i, 0, 0, 0, 0); put(box, i, HUB, 0, 0.6, 0); put(rotor, i, HUB, 3, 0.6, this.near[i].turn - clock * this.near[i].pace); put(lamp, i, HUB, 0, 0.6, 0); }
    for (const m of this.all) { m.count = this.near.length; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; } this.lamp.color.copy(this.dark).lerp(this.red, lampGlow(night, clock));
  }
}
