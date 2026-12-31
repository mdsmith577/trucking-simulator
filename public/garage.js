// The inside of the garage at the headquarters: one truck up close on a turntable. It has a scene, lights and materials of its own, like the room in room.js, so nothing outside is rebuilt. What can be bought is in fleet.js, the screen around it in main.js.
import * as T from './three.module.min.js';
import { Stage, canvas, fit } from './room.js';
import { Body, Glow, fitHubs, fixedMat, lampMat, setAxles, spotsOf } from './rigs.js';
import { Skin, vanArt } from './livery.js';
import { lookKey } from './parts.js';
import { trailerArt } from './stickers.js';
import { makeCab } from './cab.js';
const MID = 2.5, WALL = -9.5, WIDE = 15; // the middle of a truck, ahead of its hitch pin. The back wall. Half the width of the room

export class Garage extends Stage {
  constructor(spark) {
    super(); this.spark = spark; const s = this.scene = new T.Scene(); s.background = new T.Color(0x8f9a96); this.camera = new T.PerspectiveCamera(30, 1, 0.08, 90); this.people = new Map();
    s.add(new T.HemisphereLight(0xffffff, 0x8f8a80, 2.1)); const a = new T.DirectionalLight(0xfff0d8, 2.2); a.position.set(6, 9, 11); s.add(a); const b = new T.DirectionalLight(0xcfe0ff, 0.7); b.position.set(-8, 5, 2); s.add(b);
    this.yaw = 0.62; this.spin = 0; this.held = false; this.inside = false; this.gaze = { yaw: 0, tilt: 0 }; this.busy = true; this.key = ''; this.area = null; this.show = 0;
    this.aim = null; this.lean = 0; this.what = 'truck'; this.shell(); this.stand(); this.haul();
  }
  mat(color, extra) { return new T.MeshLambertMaterial({ color, flatShading: true, ...extra }); }

  shell() {
    this.build(this.scene, f => {
      const wall = 0xd9d5c8, low = 0x2f5d50, steel = 0xb9c0c1, dark = 0x2b2f33;
      f.box(0, -0.2, 0, WIDE * 2, 0.2, 44, 0xa8aaa6); for (let x = -12; x <= 12; x += 6) f.box(x, 0, 0, 0.05, 0.004, 44, 0x8f918d); for (let z = -6; z <= 18; z += 6) f.box(0, 0, z, WIDE * 2, 0.004, 0.05, 0x8f918d);
      f.box(0, 0, WALL - 0.1, WIDE * 2, 9, 0.2, wall); f.box(0, 0, WALL + 0.03, WIDE * 2, 1.5, 0.06, low); f.box(0, 1.5, WALL + 0.05, WIDE * 2, 0.1, 0.1, 0xf2c230); for (const k of [-1, 1]) { f.box(k * WIDE, 0, 0, 0.2, 9, 44, wall); f.box(k * (WIDE - 0.12), 0, 0, 0.06, 1.5, 44, low); }
      f.box(0, 9, 0, WIDE * 2, 0.2, 44, 0xc9c9c0); for (const z of [-6, 0, 6]) f.box(0, 8.5, z, WIDE * 2, 0.5, 0.3, steel);
      // a bench with tools over it, a red tool chest, tires, an oil drum and a lift post
      f.box(-8.5, 0, WALL + 0.8, 6, 0.95, 1.2, 0x8a6440); f.box(-8.5, 0.95, WALL + 0.8, 6.2, 0.1, 1.3, 0xb98a5c); f.box(-8.5, 1.9, WALL + 0.08, 5.6, 2, 0.08, 0xc79a63); for (let i = 0; i < 9; i++) { const x = -10.8 + i * 0.57, h = 0.5 + (i * 7 % 5) * 0.2; f.box(x, 3.5 - h, WALL + 0.16, 0.09, h, 0.06, i % 3 ? steel : 0xc8322b); f.box(x, 3.5, WALL + 0.16, 0.26, 0.16, 0.06, i % 3 ? steel : dark); }
      f.box(-6.6, 1.05, WALL + 0.8, 0.5, 0.35, 0.4, 0x1f5fa8); f.box(-9.6, 1.05, WALL + 0.8, 0.9, 0.25, 0.5, 0xc8322b);
      f.box(-3.3, 0.12, WALL + 0.7, 2.1, 1.5, 1, 0xc8322b); for (const y of [0.3, 0.6, 0.9, 1.2]) f.box(-3.3, y, WALL + 1.22, 1.9, 0.04, 0.04, steel); for (const k of [-0.8, 0.8]) f.tube(-3.3 + k, 0, WALL + 0.9, 0.1, 0.1, 0.14, 8, dark);
      for (const [x, n] of [[9.2, 4], [10.7, 3]]) for (let i = 0; i < n; i++) { f.tube(x, i * 0.4, WALL + 1, 0.66, 0.66, 0.36, 14, 0x1b1d1f, 0x2b2e31); f.tube(x, i * 0.4 + 0.005, WALL + 1, 0.3, 0.3, 0.36, 10, 0xcfd6da); }
      f.tube(12.3, 0, WALL + 1, 0.45, 0.45, 1.25, 12, 0x1f5fa8, 0x174a84); f.box(5.2, 0, WALL + 0.3, 2.2, 2.9, 0.12, 0xf1ece0); f.box(5.2, 0.06, WALL + 0.36, 1.9, 2.7, 0.06, 0x9b2f2a); f.box(5.9, 1.3, WALL + 0.42, 0.12, 0.12, 0.08, 0xe0b04a);
      f.tube(0, 0, 0, 5.1, 5.1, 0.1, 40, 0xf2c230, 0x787d7e); f.tube(0, 0.1, 0, 4.9, 4.9, 0.02, 40, 0x6f7475, 0x7f8586); // the turntable
    });
    for (const x of [-6, 6]) for (const z of [-3, 5]) this.plane(this.scene, 5, 0.5, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), x, 8.4, z).rotation.x = Math.PI / 2;
    this.sign = this.plane(this.scene, 7.4, 1.4, new T.MeshBasicMaterial({ color: 0xffffff }), 0, 5.7, WALL + 0.12);
  }
  // A truck with wheels that do not roll, on the turntable
  stand() {
    this.table = new T.Group(); this.table.rotation.order = 'XYZ'; this.table.position.y = 0.12; this.scene.add(this.table); const cab = this.cab = new T.Group(); cab.position.z = -MID; this.table.add(cab);
    this.paint = this.mat(0xc8322b); this.skin = new Skin(160); this.mats = { paint: this.skin.mat, fixed: fixedMat(), lamp: lampMat() }; this.body = new Body(cab, this.mats); this.wheels = new T.Group(); cab.add(this.wheels); this.fronts = []; this.backs = []; this.hubs = []; this.glow = new Glow(cab, new T.MeshBasicMaterial({ map: this.spark, transparent: true, opacity: 0.4, blending: T.AdditiveBlending, depthWrite: false }));
    const tire = this.mat(0x1b1d1f), hub = this.mat(0xcfd6da), dark = this.mat(0x22262a), red = this.mat(0x8c1d18), box = (w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); cab.add(o); }, disc = (r, h, m, y) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 14), m); o.position.set(0, y, 0); cab.add(o); };
    const wheel = (x, z, w) => { const g = new T.Group(); for (const [r, l, m, n] of [[0.52, w, tire, 18], [0.27, w + 0.04, hub, 6]]) { const o = new T.Mesh(new T.CylinderGeometry(r, r, l, n), m); o.rotation.z = Math.PI / 2; g.add(o); if (m === hub) this.hubs.push({ o, w, geo: o.geometry, mat: m }); } g.position.set(x, 0.52, z); this.wheels.add(g); return g; };
    box(1.1, 0.35, 7, dark, 0, 0.85, 2.2); for (const x of [1, -1]) { this.fronts.push(wheel(x, 5, 0.36)); for (const z of [-0.6, 0.55]) this.backs.push(wheel(x * 0.92, z, 0.62)); box(0.6, 0.7, 0.05, tire, x * 0.95, 0.72, -1.28); box(0.34, 0.16, 0.06, red, x * 0.95, 1, -1.34); } disc(0.55, 0.14, tire, 1.12); disc(0.2, 0.1, hub, 1.17);
    this.names = [1, -1].map(d => { const m = this.plane(cab, 1.2, 0.4, new T.MeshBasicMaterial({ transparent: true }), 0, 0, 0, Math.PI / 2 * d); return m; }); this.banner = [1, -1].map(d => { const m = this.plane(cab, 1, 0.28, new T.MeshLambertMaterial({ transparent: true }), 0, 0, 0, Math.PI / 2 * d); m.visible = false; return m; }); // the company on a parcel van
    const under = this.under = this.shade(this.table, 0, 0.012, 0, 4.2, 9.6, 0.62); under.position.z = 0;
  }
  // The company's trailer, shown instead of the truck while it is being designed
  haul() {
    const v = this.van = new T.Group(); v.visible = false; this.table.add(v); const dark = this.mat(0x22262a), chrome = this.mat(0xcfd6da), tire = this.mat(0x1b1d1f), white = this.mat(0xf4f1ea), box = (w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); v.add(o); };
    box(2.55, 2.8, 13, white, 0, 2.65, 0); box(2.6, 0.14, 13.05, chrome, 0, 1.24, 0); box(0.9, 0.3, 11, dark, 0, 1.05, -0.3); for (const x of [-0.7, 0.7]) box(0.16, 1, 0.16, dark, x, 0.5, 2.9); for (const z of [-3.9, -5.1]) for (const x of [-0.95, 0.95]) for (const [r, w, m, n] of [[0.52, 0.6, tire, 18], [0.27, 0.64, chrome, 6]]) { const o = new T.Mesh(new T.CylinderGeometry(r, r, w, n), m); o.rotation.z = Math.PI / 2; o.position.set(x, 0.52, z); v.add(o); }
    const flat = () => new T.MeshLambertMaterial(); this.sideMat = flat(); this.backMat = flat(); for (const d of [1, -1]) { const o = new T.Mesh(new T.PlaneGeometry(12.6, 2.5), this.sideMat); o.position.set(1.285 * d, 2.7, 0); o.rotation.y = Math.PI / 2 * d; v.add(o); } const o = new T.Mesh(new T.PlaneGeometry(2.4, 2.5), this.backMat); o.position.set(0, 2.7, -6.56); o.rotation.y = Math.PI; v.add(o);
    this.sheets = { side: canvas(1260, 250), back: canvas(384, 400) }; this.sideMat.map = this.sheets.side[1]; this.backMat.map = this.sheets.back[1];
  }
  show3(what) { if (this.what === what) return; this.what = what; this.cab.visible = what === 'truck'; this.van.visible = what === 'trailer'; this.under.visible = what === 'truck'; this.show = 1; this.busy = true; }
  putTrailer(look, name, paint, art) { const key = JSON.stringify([look, name, paint, Object.keys(art || {})]); if (key === this.vanKey) return; this.vanKey = key; this.busy = true; for (const [p, [g, t]] of Object.entries(this.sheets)) { g.save(); trailerArt(g, t.image.width, t.image.height, p, look, name, paint, art, fit); g.restore(); t.needsUpdate = true; } }
  // Turns to one side and stays there while a decal is moved. place: side, top, back or null. meters: how much one point on the screen is
  face(place) { if (this.aim === place) return; if (!place && this.aim) this.yaw = this.aim === 'back' ? Math.PI - 0.5 : 0.62; this.aim = place; this.spin = 0; this.busy = true; }

  // What stands on the turntable: { type, paint, name, look }. company: for the sign on the wall. art: the company's drawings. fine: how sharp the paint is drawn
  put(k, company, art, fine) {
    const key = [k.type, k.paint, k.name, lookKey(k.look), fine, company, Object.keys(art || {})].join('|'); if (key !== this.key) {
      if (this.key && k.type !== this.type) this.show = 1; this.key = key; this.paint.color.set(k.paint); this.busy = true;
      const seat = [k.type, k.look?.cabin, k.look?.toy].join(); if (this.seatKey !== seat) { this.seatKey = seat; this.seat?.remove(); this.seat = null; } this.type = k.type; this.look = k.look || null; this.body.set(k.type, k.look); this.skin.wear(k.type, k.look, k.paint, art, fine); this.glow.wear(k.look); fitHubs(this.hubs, k.look, this.mats.fixed); const q = spotsOf(k.type), [x, y, z, w] = q.door; setAxles(this.backs, q.van); this.banner.forEach((m, i) => { m.visible = !!q.van; if (!q.van) return; const [bx, by, bz, bw] = q.side; m.position.set(i ? -bx : bx, by, bz); m.scale.setScalar(bw); if (i) { m.material.map = this.banner[0].material.map; m.material.needsUpdate = true; return; } const [c, t] = canvas(1024, 287); vanArt(c, 1024, 287, company, fit); m.material.map?.dispose(); m.material.map = t; m.material.needsUpdate = true; }); this.fronts.forEach((g, i) => { g.position.x = (i ? -1 : 1) * q.axle[0]; g.position.z = q.axle[1]; });
      const [c, t] = canvas(240, 80); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, k.name, 224, 50); if (k.look?.bare) c.fillStyle = 'transparent'; else if (k.look?.style || k.look?.decals) { c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = '#1b1d1f'; c.strokeText(k.name, 120, 44); } c.fillText(k.name, 120, 44); this.names.forEach((m, i) => { m.material.map?.dispose(); m.material.map = t; m.material.needsUpdate = true; m.position.set(x * (i ? -1 : 1), y, z); m.scale.set(w / 1.2, w / 1.2, 1); });
    }
    if (company !== this.company) { this.company = company; const [c, t] = canvas(1024, 193); c.fillStyle = '#2f5d50'; c.fillRect(0, 0, 1024, 193); c.strokeStyle = '#f1ece0'; c.lineWidth = 7; c.strokeRect(12, 12, 1000, 169); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, `${company} Garage`, 940, 104); c.fillText(`${company} Garage`, 512, 104); this.sign.material.map?.dispose(); this.sign.material.map = t; this.sign.material.needsUpdate = true; }
  }
  gazeAt(yaw, tilt) { this.gaze.yaw = yaw; this.gaze.tilt = tilt; this.busy = true; }
  enter() { this.was = false; this.yaw = 0.62; this.spin = 0; this.inside = false; this.key = ''; this.turned = false; this.aim = null; this.lean = 0; this.show3('truck'); }
  sit(on) { this.inside = on; if (this.inside !== this.was) this.gaze.yaw = this.gaze.tilt = 0; this.was = on; this.busy = true; if (on && !this.seat) this.seat = makeCab(this.cab, this.paint, { mat: (c, x) => this.mat(c, x), box: (w, h, d, m, x = 0, y = 0, z = 0, p) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p?.add(o); return o; }, labelTexture: (w, h, draw) => { const [c, t] = canvas(w, h); draw(c, w, h); return t; } }, this.type, this.look); }
  turn(dx, dy) { // a drag, in points
    this.busy = true; if (this.aim && !this.inside) return; if (this.inside) { this.gaze.yaw = Math.max(-2.3, Math.min(2.3, this.gaze.yaw + dx * 0.006)); this.gaze.tilt = Math.max(-0.5, Math.min(0.5, this.gaze.tilt + dy * 0.004)); } else { this.yaw += dx * 0.011; this.spin = dx * 0.6; } if (Math.abs(dx) > 1) this.turned = true;
  }
  // area: the part of the screen that no card covers, { x, y, w, h }, so the truck sits in the middle of it
  draw(renderer, dt, area, gauges) {
    const w = innerWidth, h = innerHeight, c = this.camera; if (!this.held && Math.abs(this.spin) > 0.02) { this.yaw += this.spin * dt; this.spin *= Math.exp(-dt * 3.2); } else if (!this.held) this.spin = 0;
    this.show = Math.max(0, this.show - dt * 2.4); if (this.aim) { const to = { side: Math.PI / 2, top: 0, back: Math.PI }[this.aim], d = Math.atan2(Math.sin(to - this.yaw), Math.cos(to - this.yaw)); this.yaw += Math.abs(d) < 0.002 ? d : d * (1 - Math.exp(-dt * 9)); this.settled = Math.abs(d) < 0.03; if (Math.abs(d) >= 0.002) this.busy = true; } const lean = this.aim === 'top' && !this.inside ? 0.78 : 0; this.lean += Math.abs(lean - this.lean) < 0.002 ? lean - this.lean : (lean - this.lean) * (1 - Math.exp(-dt * 9)); this.table.rotation.set(this.lean, 0, 0); this.table.position.y = 0.12 + this.lean * 1.9; this.under.material.visible = this.lean < 0.05;
    this.table.rotation.y = this.inside ? Math.PI : this.yaw + this.show * this.show * 0.9; // from the seat the bench and the sign are ahead
    this.body.shell.visible = !this.inside; if (this.seat) this.seat.group.visible = this.inside; for (const m of this.names) m.visible = !this.inside;
    c.aspect = w / h;
    if (this.inside) { const k = Math.tan((w < h ? 33 : 26) * Math.PI / 180); c.fov = Math.min(105, Math.atan(k * h / area.h) * 360 / Math.PI); c.setViewOffset(w, h, w / 2 - (area.x + area.w / 2), h / 2 - (area.y + area.h / 2), w, h); const [x, y, z] = this.seat.eye, a = this.gaze.yaw, b = this.gaze.tilt - 0.16; this.seat.move({ x: 0, z: 0, h: 0, v: 0, steer: 0 }, 0, gauges.miles, dt, gauges.fuel, gauges.shape); this.table.updateMatrixWorld(true); c.position.copy(this.cab.localToWorld(new T.Vector3(x, y, z))); c.lookAt(this.cab.localToWorld(new T.Vector3(x - Math.sin(a) * Math.cos(b) * 10, y + Math.sin(b) * 10, z + Math.cos(a) * Math.cos(b) * 10))); }
    else { // far enough back that the whole truck fits the free part of the screen at any angle
      c.fov = 30; const k = Math.tan(c.fov * Math.PI / 360), van = this.what === 'trailer', across = van ? this.aim === 'side' ? 13.4 : this.aim === 'back' ? 5 : 13.8 : this.aim ? 7.8 : 8.7, tall = van ? 4.6 : 5.3, far = Math.max(across / 2 / (k * area.w / h), tall / 2 / (k * area.h / h)) + 1.5; this.meters = 2 * k * (far - (this.aim === 'back' ? 6.5 : this.aim === 'top' ? 1.5 : 1.25)) / h; c.position.set(0, 2.1 + (this.aim ? 0 : Math.min(5.5, far * 0.13)), far); c.lookAt(0, 2.15, 0); c.setViewOffset(w, h, w / 2 - (area.x + area.w / 2), h / 2 - (area.y + area.h / 2), w, h); }
    c.updateProjectionMatrix(); renderer.render(this.scene, c); this.busy = this.held || this.show > 0 || Math.abs(this.lean - lean) > 0.001 || (this.aim && !this.settled) || Math.abs(this.spin) > 0.02 || this.inside;
  }
}
