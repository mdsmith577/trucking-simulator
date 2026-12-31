// The small driver who carries a parcel from the van to the porch, and the parcels. +z is ahead, like a truck. The same colors as the drivers in the headquarters.
import * as T from './three.module.min.js';
const SKIN = 0xe2b08a, JEAN = 0x3f5a7d, BOOT = 0x4a3222, CREAM = 0xf4f0e4, CARD = 0xc9965a, TAPE = 0xf3ecd9;
const merge = (list, mat) => { const p = [], c = [], q = new T.Color(); for (const [w, h, d, color, x, y, z] of list) { const g = new T.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); p.push(...g.attributes.position.array); q.set(color); for (let i = 0; i < 36; i++) c.push(q.r, q.g, q.b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const o = new T.Mesh(g, mat); o.castShadow = o.receiveShadow = true; return o; };
export const parcelMat = () => new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
// size: 0 to 1. A cardboard box with tape and a label
export function parcel(mat, size = 0.5) { const w = 0.42 + size * 0.22, h = 0.26 + size * 0.16, d = 0.34 + size * 0.14; return merge([[w, h, d, CARD, 0, h / 2, 0], [0.09, h + 0.012, d + 0.012, TAPE, 0, h / 2, 0], [0.15, 0.1, 0.012, 0xffffff, w * 0.29, h * 0.62, d / 2 + 0.004]], mat); }
export class Courier {
  constructor(scene, mat, paint) {
    const coat = new T.Color(paint).getHex(), dark = new T.Color(paint).multiplyScalar(0.7).getHex(), g = this.g = new T.Group(), pivot = (x, y, list) => { const p = new T.Group(); p.position.set(x, y, 0); p.add(merge(list, mat)); g.add(p); return p; }; scene.add(g); g.scale.setScalar(1.05);
    this.legs = [-1, 1].map(k => pivot(k * 0.11, 0.84, [[0.17, 0.74, 0.2, JEAN, 0, -0.37, 0], [0.17, 0.1, 0.31, BOOT, 0, -0.79, 0.05]]));
    g.add(merge([[0.44, 0.6, 0.26, coat, 0, 1.12, 0], [0.13, 0.55, 0.012, CREAM, 0, 1.14, 0.134], [0.45, 0.05, 0.27, 0x2b2017, 0, 0.83, 0], [0.13, 0.07, 0.13, SKIN, 0, 1.45, 0],
      [0.27, 0.29, 0.26, SKIN, 0, 1.62, 0], [0.06, 0.07, 0.04, 0xd49c76, 0, 1.6, 0.145], [0.035, 0.045, 0.01, 0x22262a, 0.065, 1.67, 0.132], [0.035, 0.045, 0.01, 0x22262a, -0.065, 1.67, 0.132], [0.29, 0.16, 0.24, 0x5b3a22, 0, 1.65, -0.03], [0.3, 0.13, 0.29, coat, 0, 1.77, 0], [0.26, 0.03, 0.18, dark, 0, 1.72, 0.2], [0.12, 0.08, 0.01, CREAM, 0, 1.77, 0.148]], mat));
    this.arms = [-1, 1].map(k => pivot(k * 0.285, 1.37, [[0.13, 0.46, 0.18, dark, 0, -0.2, 0], [0.11, 0.12, 0.14, SKIN, 0, -0.48, 0]]));
    this.box = parcel(mat, 0.4); this.box.position.set(0, 0.98, 0.4); g.add(this.box);
  }
  // k: how far through a stride, in turns. carry: whether the parcel is in the arms. going: 0 standing, 1 walking
  pose(x, y, z, h, k, carry, going = 1, bend = 0) { // bend: 0 to 1, crouching to set the parcel down
    const s = Math.sin(k * Math.PI * 2) * going; this.g.scale.y = 1.05 * (1 - bend * 0.3); this.g.position.set(x, y + Math.abs(Math.cos(k * Math.PI * 2)) * 0.05 * going, z); this.g.rotation.y = h; this.legs.forEach((o, i) => { o.rotation.x = (i ? 1 : -1) * s * 0.62; }); this.arms.forEach((o, i) => { o.rotation.x = carry ? -1.3 : (i ? -1 : 1) * s * 0.55; }); this.box.visible = !!carry; }
  remove() { this.g.parent?.remove(this.g); this.g.traverse(o => o.geometry?.dispose()); }
}
