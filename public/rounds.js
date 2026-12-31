// What a parcel route looks like on the road: the driver walking to the porch, the parcels left there and the green places to stop. The rules are in parcels.js, the shape of the driver in courier.js.
import * as T from './three.module.min.js';
import * as S from './sim.js';
import { Courier, parcel, parcelMat } from './courier.js';
const OUT = 0.35, DOWN = 0.6; // seconds to climb out, seconds to set the parcel down
const FLOOR = 0.07;
// One trip to a porch and back. i: the house in its route. truck: the van, standing still. Nothing is sent: each phone starts one when it sees a van stop at a house.
export class Errand {
  constructor(stop, i, truck) {
    const c = Math.cos(truck.h), s = Math.sin(truck.h), side = (stop.step.x - truck.x) * c - (stop.step.z - truck.z) * s > 0 ? 1 : -1, at = (f, w) => ({ x: truck.x + s * f + c * w, z: truck.z + c * f - s * w });
    this.stop = stop; this.i = i; this.age = 0; const a = at(4.1, side * 1.65), b = stop.step, u = stop.up, long = (p, q) => Math.hypot(p.x - q.x, p.z - q.z), pace = this.pace = S.clamp(long(a, b) / 2.7, 2.6, 4.6), one = long(a, b) / pace, two = long(b, u) / Math.min(3, pace); // a long front yard is walked faster, so a stop takes about 8 seconds
   
    this.legs = [[a, b, FLOOR, FLOOR, one], [b, u, FLOOR, stop.high + 0.02, two]]; this.there = OUT + one + two; this.set = this.there + DOWN * 0.6; this.end = this.there + DOWN + one + two + OUT; this.mid = { x: (a.x + u.x) / 2, z: (a.z + u.z) / 2 }; this.a = a; this.truck = { x: truck.x, z: truck.z, h: truck.h, th: truck.h, solo: true }; this.far = long(a, u); this.eyes = {};
  }
  step(dt) { this.age += dt; }
  get dropped() { return this.age >= this.set; }
  get over() { return this.age >= this.end; }
  // Where the driver is now, or null in the van. going: 0 to 1, how much he walks
  now() {
    const t = this.age, total = this.legs[0][4] + this.legs[1][4]; let on, back = false; if (t < OUT || t > this.end - OUT) return null;
    if (t < this.there) on = t - OUT; else if (t < this.there + DOWN) { const [, u, , y] = this.legs[1], d = this.stop.drop; return { x: u.x, y, z: u.z, h: Math.atan2(d.x - u.x, d.z - u.z), k: 0, going: 0, carry: !this.dropped, bend: Math.sin((t - this.there) / DOWN * Math.PI) }; } else { on = this.end - OUT - t; back = true; }
    const leg = on < this.legs[0][4] ? 0 : 1, [p, q, y0, y1, long] = this.legs[leg], f = Math.min(1, (leg ? on - this.legs[0][4] : on) / (long || 1)), up = leg ? Math.min(1, Math.max(0, (f - 0.2) / 0.3)) : 0;
    return { x: p.x + (q.x - p.x) * f, y: y0 + (y1 - y0) * up, z: p.z + (q.z - p.z) * f, h: Math.atan2(q.x - p.x, q.z - p.z) + (back ? Math.PI : 0), k: Math.min(on, total) * this.pace / 1.7, going: 1, carry: !back, bend: 0 };
  }
  // A camera that sees the driver, the van and the porch, with no house, tree or van in the way. tall: the phone is upright, so it looks along the walk instead of across it
  view(tall) {
    if (this.eyes[tall]) return this.eyes[tall]; const { a, stop, truck } = this, u = stop.up, l = this.far || 1, ax = (u.x - a.x) / l, az = (u.z - a.z) / l, C = S.scenery(), near = C.TREES.filter(t => Math.hypot(t.x - u.x, t.z - u.z) < 45), van = { x: truck.x + Math.sin(truck.h) * 2.5, z: truck.z + Math.cos(truck.h) * 2.5 }; let best = null;
    for (const side of [1, -1]) for (const out of tall ? [4, 7, 10] : [6, 9, 12]) for (const back of tall ? [6, 9, 12] : [2, 5, 8]) {
      const e = { x: a.x - ax * back + az * side * out, z: a.z - az * back - ax * side * out }, away = p => Math.atan2(p.x - e.x, p.z - e.z); let bad = C.solidAt(e.x, e.z) ? 40 : 0;
      for (const [p, much] of [[a, 1], [this.mid, 2], [u, 3]]) { for (let i = 1; i < 14; i++) { const x = e.x + (p.x - e.x) * i / 14, z = e.z + (p.z - e.z) * i / 14; if (C.solidAt(x, z)) bad += much; if (S.runsOver(truck, { x, z })) bad += much * 1.5; }
        for (const t of near) { const vx = p.x - e.x, vz = p.z - e.z, k = S.clamp(((t.x - e.x) * vx + (t.z - e.z) * vz) / (vx * vx + vz * vz), 0, 1), d = Math.hypot(e.x + vx * k - t.x, e.z + vz * k - t.z); if (d < (t.kind === 'pine' ? 2.6 : 3.4) * t.size) bad += much * (k < 0.05 ? 6 : 1.6); } }
      const wide = Math.max(Math.abs(S.wrap(away(u) - away(a))), Math.abs(S.wrap(away(u) - away(van)))); bad += Math.max(0, wide - (tall ? 0.5 : 1)) * 14 + Math.hypot(u.x - e.x, u.z - e.z) * 0.06;
      if (!best || bad < best.bad) best = { bad, e };
    }
    const at = { x: this.mid.x * 0.6 + u.x * 0.4, z: this.mid.z * 0.6 + u.z * 0.4 }; return this.eyes[tall] = { eye: [best.e.x, tall ? 6.4 : 4.4, best.e.z], at: [at.x, tall ? 0.4 : 1.2, at.z], bad: best.bad };
  }
}
// Everything drawn for routes. walks: by driver, 'me' for your own.
export class Rounds {
  constructor(scene) {
    this.scene = scene; this.mat = parcelMat(); this.walks = new Map(); this.people = new Map(); this.boxes = [0.7, 0.3, 1, 0.5, 0.1, 0.85].map(k => { const o = parcel(this.mat, k); o.visible = false; scene.add(o); return o; }); this.porch = null; // porch: { key, list, got }, the newest route seen. Its parcels stay until the next one starts
    const green = new T.MeshBasicMaterial({ color: 0x2bd07f, transparent: true, opacity: 0.4, depthWrite: false }), pad = new T.PlaneGeometry(3, 10); this.pads = this.boxes.map(() => { const o = new T.Mesh(pad, green); o.rotation.order = 'YXZ'; o.rotation.x = -Math.PI / 2; o.visible = false; scene.add(o); return o; });
    this.beam = new T.Mesh(new T.BoxGeometry(1, 24, 1), new T.MeshBasicMaterial({ color: 0x2bd07f, transparent: true, opacity: 0.26, depthWrite: false })); this.beam.visible = false; scene.add(this.beam);
  }
  clear() { this.walks.clear(); this.porch = null; for (const p of this.people.values()) p.remove(); this.people.clear(); }
  see(key, list, got) { if (this.porch?.key !== key) this.porch = { key, list, got: new Set() }; for (const i of got) this.porch.got.add(i); }
  // Every frame. me: where you are. paints: the color of each driver. aim: the house the directions lead to, or -1. on: whether the green places show
  draw(me, paints, aim, on) {
    const P = this.porch, held = new Set(); for (const [id, w] of this.walks) {
      const q = w.now(), paint = paints(id); let p = this.people.get(id); if (p && p.paint !== paint) { p.remove(); this.people.delete(id); p = null; } if (!p) { p = new Courier(this.scene, this.mat, paint); p.paint = paint; this.people.set(id, p); }
      p.g.visible = !!q; if (q) p.pose(q.x, q.y, q.z, q.h, q.k, q.carry, q.going, q.bend); if (w.dropped) P?.got.add(w.i); else held.add(w.i);
    }
    for (const [id, p] of this.people) if (!this.walks.has(id)) { p.remove(); this.people.delete(id); }
    this.beam.visible = false; for (let i = 0; i < this.boxes.length; i++) {
      const s = P?.list[i], near = s && Math.hypot(s.x - me.x, s.z - me.z) < 260, done = near && P.got.has(i) && !held.has(i), b = this.boxes[i], o = this.pads[i]; b.visible = !!done; if (done) { b.position.set(s.drop.x, s.high + 0.01, s.drop.z); b.rotation.y = s.h + (i % 3 - 1) * 0.22; }
      o.visible = !!(near && on && !P.got.has(i) && !held.has(i)); if (o.visible) { o.position.set(s.pad.x, 0.2, s.pad.z); o.rotation.y = s.pad.h; if (i === aim && Math.hypot(s.pad.x - me.x, s.pad.z - me.z) > 20) { this.beam.visible = true; this.beam.position.set(s.pad.x, 14, s.pad.z); } }
    }
  }
}
