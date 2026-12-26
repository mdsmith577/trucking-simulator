// Tire marks. One shared strip of dark patches for every truck: the oldest are reused, and each fades away.
import * as T from './three.module.min.js';
const MAX = 1400, LIFE = 25, STEP = 1.1, HALF = 0.3, DARK = 0.75;
export class Skids {
  constructor(scene, S) {
    this.S = S; this.next = 0; this.born = new Float32Array(MAX).fill(-1e9); this.count = 0; this.faded = 0;
    const g = this.geo = new T.BufferGeometry(), index = [], ink = new Float32Array(MAX * 16);
    for (let i = 0; i < MAX; i++) { const a = i * 4; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); ink.fill(0.07, i * 16, i * 16 + 16); for (let k = 0; k < 4; k++) ink[i * 16 + k * 4 + 3] = 0; }
    g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(MAX * 12), 3)); g.setAttribute('color', new T.Float32BufferAttribute(ink, 4)); g.setIndex(index); // four numbers a corner, so each can fade on its own
    this.mesh = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); this.mesh.frustumCulled = false; this.mesh.renderOrder = -3; this.mesh.visible = false; scene.add(this.mesh);
  }
  // Call every frame for each truck. trail belongs to that truck; p is where it is drawn.
  lay(trail, p, on, now) {
    if (!on) { trail.length = 0; return; }
    const S = this.S, at = (h, along, side) => ({ x: p.x + Math.sin(h) * along + Math.cos(h) * side, z: p.z + Math.cos(h) * along - Math.sin(h) * side, h });
    [at(p.h, 0, 0.92), at(p.h, 0, -0.92), ...(p.solo ? [] : [at(p.th, -S.TRAILER, 0.95), at(p.th, -S.TRAILER, -0.95)])].forEach((w, i) => {
      const was = trail[i], d = was ? Math.hypot(w.x - was.x, w.z - was.z) : 0; if (was && d < STEP) return;
      w.y = S.deck(w.x, w.z, w.h) + 0.17; const h = d ? Math.atan2(w.x - was.x, w.z - was.z) : w.h, c = Math.cos(h) * HALF, s = Math.sin(h) * HALF;
      w.l = [w.x + c, w.y, w.z - s]; w.r = [w.x - c, w.y, w.z + s];
      if (was && d < 8 && (S.inYard(w.x, w.z) || S.nearestRoad(w.x, w.z, w.h).over < 0.5)) this.patch([...was.l, ...was.r, ...w.l, ...w.r], now); // pavement only
      trail[i] = w;
    });
  }
  patch(corners, now) { const i = this.next; this.next = (i + 1) % MAX; this.count = Math.min(MAX, this.count + 1); this.born[i] = now; this.geo.attributes.position.array.set(corners, i * 12); this.geo.attributes.position.needsUpdate = true; this.ink(i, now); this.mesh.visible = true; }
  ink(i, now) { const a = DARK * Math.max(0, Math.min(1, (LIFE - (now - this.born[i])) / (LIFE * 0.6))), c = this.geo.attributes.color; for (let k = 0; k < 4; k++) c.array[i * 16 + k * 4 + 3] = a; c.needsUpdate = true; return a > 0; }
  fade(now) { if (!this.mesh.visible || now - this.faded < 0.2) return; this.faded = now; let any = false; for (let i = 0; i < this.count; i++) if (this.born[i] > 0 && this.ink(i, now)) any = true; else this.born[i] = -1e9; if (!any) this.mesh.visible = false; }
  clear() { this.born.fill(-1e9); this.mesh.visible = false; for (let i = 0; i < this.count; i++) this.ink(i, 0); }
  get alive() { return this.born.reduce((n, b) => n + (b > -1e8), 0); }
}
