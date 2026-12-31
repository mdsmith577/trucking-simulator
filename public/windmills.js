// The real wind farms north and south of I-80 (TURBINES in west.js), each where it really stands. The closest are far beyond the haze, so they are drawn like the hills: small and pale on the horizon, in two draws. They turn slowly and all face the wind.
import * as T from './three.module.min.js';
import { TURBINES } from './west.js';
import { hill, wild } from './land.js';
import { MARKS } from './towns.js';
import { frost } from './storm.js';
const CITY = MARKS.filter(q => q.kind === 'mast'), SMALL = 65 / 95; // the two of the city of Geneseo, right beside Exit 19: 65 m to the hub, blades of 38 m, as in life. Close up they are solid (CityMills), far away they are drawn like the others
const N = TURBINES.length / 2 + CITY.length, HUB = 95, BLADE = 55, NEAR = 1000; // as tall as in life. NEAR: they are pulled in to this distance and made smaller to match, so they look the same and stay inside the sky
const FROM = -2900, FULL = -3500; // they come out of the haze on the way out of Princeton
export class Windmills {
  constructor(scene) {
    const mesh = (parts, order) => { const p = []; for (const [a, b, c] of parts) p.push(...a, ...b, ...c); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.InstancedMesh(g, this.mat, N); m.frustumCulled = false; m.renderOrder = order; scene.add(m); return m; };
    this.mat = new T.MeshBasicMaterial({ color: 0xffffff, depthWrite: false, depthTest: false, fog: false, side: T.DoubleSide });
    const quad = (a, b, c, d) => [[a, b, c], [a, c, d]], blade = k => { const q = k * Math.PI * 2 / 3, c = Math.cos(q), s = Math.sin(q), at = (x, y) => [x * c - y * s, x * s + y * c, 0]; return quad(at(-1.1, 1), at(1.6, 2), at(0.5, BLADE), at(-0.35, BLADE)); };
    this.towers = mesh([...quad([-2.2, -60, 0], [2.2, -60, 0], [1.3, HUB, 0], [-1.3, HUB, 0]), ...quad([-2, HUB - 2, 0], [2, HUB - 2, 0], [2, HUB + 2.4, 0], [-2, HUB + 2.4, 0])], -25); this.rotors = mesh([0, 1, 2].flatMap(blade), -24.9);
    this.at = []; for (let i = 0; i < TURBINES.length / 2; i++) { const x = TURBINES[i * 2], z = TURBINES[i * 2 + 1]; this.at.push({ x, z, y: wild(x, z), turn: i * 2.399, pace: 0.9 + (i * 37 % 10) / 50, big: 1 }); } for (const q of CITY) this.at.push({ x: q.x, z: q.z, y: hill(q.x, q.z), turn: q.x, pace: 1.1, big: SMALL }); this.city = new CityMills(scene, this.at.slice(-CITY.length)); this.o = new T.Object3D(); this.hue = new T.Color(); this.red = new T.Color(0xff4a3a); this.see = 0;
    this.lamps = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: 0xff4a3a, size: 3, sizeAttenuation: false, depthWrite: false, depthTest: false, fog: false })); this.lamps.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(N * 3), 3)); this.lamps.frustumCulled = false; this.lamps.renderOrder = -24.8; scene.add(this.lamps);
  }
  // Every frame. clear: 0 in bad weather. low: the haze. sun: the light of the sun
  draw(clock, camera, x, { night, clear, low, sun }) {
    this.city.draw(clock, camera, night);
    const k = Math.max(0, Math.min(1, (FROM - x) / (FROM - FULL))), see = this.see = k * k * (3 - 2 * k) * clear, on = see > 0.01; this.towers.visible = this.rotors.visible = on; this.lamps.visible = on && night > 0.25; if (!on) return;
    this.hue.set(0xffffff).lerp(sun, 0.25).multiplyScalar(1 - night * 0.72).lerp(low, 1 - see * 0.72); this.mat.color.copy(this.hue); /* mixed with the haze instead of see-through, because see-through things are drawn last, in front of the land */ const e = camera.position, o = this.o, p = this.lamps.geometry.attributes.position.array;
    this.at.forEach((q, i) => { const dx = q.x - e.x, dz = q.z - e.z, d = Math.hypot(dx, dz), u = Math.min(1, NEAR / d), y = e.y + (q.y - e.y) * u, s = u * q.big * (q.big < 1 && d < 560 ? 0.001 : 1); o.position.set(e.x + dx * u, y, e.z + dz * u); o.scale.setScalar(s); o.rotation.set(0, Math.atan2(-dx, -dz), 0); o.updateMatrix(); this.towers.setMatrixAt(i, o.matrix);
      o.position.y = y + HUB * s; o.rotation.set(0, 0.6, 0); if (Math.abs(Math.sin(0.6 - Math.atan2(-dx, -dz))) > 0.9) o.rotation.y = 0.1; o.rotation.order = 'YXZ'; o.rotation.z = q.turn - clock * q.pace; o.updateMatrix(); this.rotors.setMatrixAt(i, o.matrix); p[i * 3] = e.x + dx * u; p[i * 3 + 1] = y + (HUB + 4) * s; p[i * 3 + 2] = e.z + dz * u; });
    this.towers.instanceMatrix.needsUpdate = this.rotors.instanceMatrix.needsUpdate = true; if (this.lamps.visible) { this.lamps.geometry.attributes.position.needsUpdate = true; this.lamps.material.color.copy(low).lerp(this.red, see * Math.min(1, night * 1.4) * (0.2 + 0.8 * (0.5 + 0.5 * Math.sin(clock * 1.5)) ** 2)); } // the red lamps come and go together, softly: never a flash
  }
}

// The two windmills of the city of Geneseo, seen from close by: they stand on the ground, in the haze, the snow and the light like anything else. Their red lamps are drawn here too
class CityMills {
  constructor(scene, at) {
    const m = new T.MeshLambertMaterial({ color: 0xf2f4f3, flatShading: true, side: T.DoubleSide }); frost(m, 0.25, 0.2); this.lamp = new T.MeshBasicMaterial({ color: 0x5a1a16 });
    const shape = tris => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(tris.flat(2), 3)); g.computeVertexNormals(); return g; }, quad = (a, b, c, d) => [[a, b, c], [a, c, d]], ring = (r, y, n) => Array.from({ length: n + 1 }, (_, i) => [Math.sin(i / n * Math.PI * 2) * r, y, Math.cos(i / n * Math.PI * 2) * r]);
    const tower = [], rows = [[2.1, 0], [1.85, 22], [1.6, 44], [1.25, 63.4]].map(([r, y]) => ring(r, y, 14)); for (let k = 1; k < rows.length; k++) for (let i = 0; i < 14; i++) tower.push(...quad(rows[k - 1][i], rows[k - 1][i + 1], rows[k][i + 1], rows[k][i]));
    const box = (x, y, z, w, h, d) => { const a = w / 2, b = h / 2, c = d / 2, q = (i, j, k) => [x + i * a, y + j * b, z + k * c]; return [...quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1)), ...quad(q(1, -1, -1), q(-1, -1, -1), q(-1, 1, -1), q(1, 1, -1)), ...quad(q(1, -1, 1), q(1, -1, -1), q(1, 1, -1), q(1, 1, 1)), ...quad(q(-1, -1, -1), q(-1, -1, 1), q(-1, 1, 1), q(-1, 1, -1)), ...quad(q(-1, 1, 1), q(1, 1, 1), q(1, 1, -1), q(-1, 1, -1)), ...quad(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1))]; };
    const blades = []; for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3, c = Math.cos(a), s = Math.sin(a), p = (x, y, z) => [x * c - y * s, x * s + y * c, z], cut = [[1.2, 0.5, -0.5, 0.45], [7, 1.75, -0.75, 0.4], [20, 1.1, -0.5, 0.25], [38, 0.25, -0.2, 0.06]]; // from the hub, front edge, back edge, how thick
      for (let i = 1; i < cut.length; i++) { const [y, f, b, t] = cut[i - 1], [y2, f2, b2, t2] = cut[i]; blades.push(...quad(p(b, y, 0), p(0.1, y, t), p(0.1, y2, t2), p(b2, y2, 0)), ...quad(p(0.1, y, t), p(f, y, 0), p(f2, y2, 0), p(0.1, y2, t2)), ...quad(p(f, y, 0), p(b, y, -t * 0.4), p(b2, y2, -t2 * 0.4), p(f2, y2, 0))); } }
    const nose = [], face = ring(1.5, 0, 10).map(([x, , y]) => [x, y, -0.6]); for (let i = 0; i < 10; i++) nose.push([face[i], face[i + 1], [0, 0, 1.7]]); const G1 = shape(tower), G2 = shape(box(0, 0, -1.6, 3.4, 3.4, 7.4)), G3 = shape([...blades, ...nose]), G4 = shape(box(0, 2.2, -3.6, 0.7, 0.9, 0.7));
    this.all = at.map(q => { const o = new T.Group(), head = new T.Group(), rotor = new T.Mesh(G3, m), mast = new T.Mesh(G1, m); o.position.set(q.x, q.y, q.z); head.position.y = 65; head.rotation.y = 0.6; rotor.position.z = 3; head.add(new T.Mesh(G2, m), new T.Mesh(G4, this.lamp), rotor); mast.castShadow = true; o.add(mast, head); scene.add(o); return { ...q, o, rotor }; }); this.red = new T.Color(0xff4a3a); this.dark = new T.Color(0x5a1a16);
  }
  draw(clock, camera, night) { for (const q of this.all) { q.o.visible = Math.hypot(q.x - camera.position.x, q.z - camera.position.z) < 900; q.rotor.rotation.z = q.turn - clock * q.pace; } this.lamp.color.copy(this.dark).lerp(this.red, Math.min(1, night * 1.4) * (0.2 + 0.8 * (0.5 + 0.5 * Math.sin(clock * 1.5)) ** 2)); } // the lamps come and go softly, like the ones on the horizon
}
