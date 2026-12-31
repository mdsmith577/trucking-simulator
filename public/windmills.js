// The real wind farms north and south of I-80 (TURBINES in west.js), each where it really stands. The closest are far beyond the haze, so they are drawn like the hills: small and pale on the horizon, in two draws. They turn slowly and all face the wind.
import * as T from './three.module.min.js';
import { TURBINES } from './west.js';
import { wild } from './land.js';
const N = TURBINES.length / 2, HUB = 95, BLADE = 55, NEAR = 1000; // as tall as in life. NEAR: they are pulled in to this distance and made smaller to match, so they look the same and stay inside the sky
const FROM = -2900, FULL = -3500; // they come out of the haze on the way out of Princeton
export class Windmills {
  constructor(scene) {
    const mesh = (parts, order) => { const p = []; for (const [a, b, c] of parts) p.push(...a, ...b, ...c); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.InstancedMesh(g, this.mat, N); m.frustumCulled = false; m.renderOrder = order; scene.add(m); return m; };
    this.mat = new T.MeshBasicMaterial({ color: 0xffffff, depthWrite: false, depthTest: false, fog: false, side: T.DoubleSide });
    const quad = (a, b, c, d) => [[a, b, c], [a, c, d]], blade = k => { const q = k * Math.PI * 2 / 3, c = Math.cos(q), s = Math.sin(q), at = (x, y) => [x * c - y * s, x * s + y * c, 0]; return quad(at(-1.1, 1), at(1.6, 2), at(0.5, BLADE), at(-0.35, BLADE)); };
    this.towers = mesh([...quad([-2.2, -60, 0], [2.2, -60, 0], [1.3, HUB, 0], [-1.3, HUB, 0]), ...quad([-2, HUB - 2, 0], [2, HUB - 2, 0], [2, HUB + 2.4, 0], [-2, HUB + 2.4, 0])], -25); this.rotors = mesh([0, 1, 2].flatMap(blade), -24.9);
    this.at = []; for (let i = 0; i < N; i++) { const x = TURBINES[i * 2], z = TURBINES[i * 2 + 1]; this.at.push({ x, z, y: wild(x, z), turn: i * 2.399, pace: 0.9 + (i * 37 % 10) / 50 }); } this.o = new T.Object3D(); this.hue = new T.Color(); this.red = new T.Color(0xff4a3a); this.see = 0;
    this.lamps = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: 0xff4a3a, size: 3, sizeAttenuation: false, depthWrite: false, depthTest: false, fog: false })); this.lamps.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(N * 3), 3)); this.lamps.frustumCulled = false; this.lamps.renderOrder = -24.8; scene.add(this.lamps);
  }
  // Every frame. clear: 0 in bad weather. low: the haze. sun: the light of the sun
  draw(clock, camera, x, { night, clear, low, sun }) {
    const k = Math.max(0, Math.min(1, (FROM - x) / (FROM - FULL))), see = this.see = k * k * (3 - 2 * k) * clear, on = see > 0.01; this.towers.visible = this.rotors.visible = on; this.lamps.visible = on && night > 0.25; if (!on) return;
    this.hue.set(0xffffff).lerp(sun, 0.25).multiplyScalar(1 - night * 0.72).lerp(low, 1 - see * 0.72); this.mat.color.copy(this.hue); /* mixed with the haze instead of see-through, because see-through things are drawn last, in front of the land */ const e = camera.position, o = this.o, p = this.lamps.geometry.attributes.position.array;
    this.at.forEach((q, i) => { const dx = q.x - e.x, dz = q.z - e.z, d = Math.hypot(dx, dz), s = Math.min(1, NEAR / d), y = e.y + (q.y - e.y) * s; o.position.set(e.x + dx * s, y, e.z + dz * s); o.scale.setScalar(s); o.rotation.set(0, Math.atan2(-dx, -dz), 0); o.updateMatrix(); this.towers.setMatrixAt(i, o.matrix);
      o.position.y = y + HUB * s; o.rotation.set(0, 0.6, 0); if (Math.abs(Math.sin(0.6 - Math.atan2(-dx, -dz))) > 0.9) o.rotation.y = 0.1; o.rotation.order = 'YXZ'; o.rotation.z = q.turn - clock * q.pace; o.updateMatrix(); this.rotors.setMatrixAt(i, o.matrix); p[i * 3] = e.x + dx * s; p[i * 3 + 1] = y + (HUB + 4) * s; p[i * 3 + 2] = e.z + dz * s; });
    this.towers.instanceMatrix.needsUpdate = this.rotors.instanceMatrix.needsUpdate = true; if (this.lamps.visible) { this.lamps.geometry.attributes.position.needsUpdate = true; this.lamps.material.color.copy(low).lerp(this.red, see * Math.min(1, night * 1.4) * (0.2 + 0.8 * (0.5 + 0.5 * Math.sin(clock * 1.5)) ** 2)); } // the red lamps come and go together, softly: never a flash
  }
}
