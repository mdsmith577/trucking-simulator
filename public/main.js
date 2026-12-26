import * as T from './three.module.min.js';
import * as S from './sim.js';
import { makeLoad, others, payFor, siteOf } from './loads.js';
import * as Net from './net.js';

const $ = id => document.getElementById(id);
const touch = matchMedia('(pointer:coarse)').matches;

/* ---------- saved game (this phone only for now) ---------- */
const KEY = 'tamarack-haul-1';
const PAINT = ['#c8322b', '#1f5fa8', '#e8a317', '#2c7a4b', '#26292e', '#7a3f8f'];
let G = { company: '', driver: '', truckName: '', paint: PAINT[0], money: 0, runs: 0, perfect: 0, at: 'home', job: null, truck: null, assist: 'easy', sound: true, saver: false, seen: {}, code: null, me: null, pending: null };
let C = null; // the shared company, as last heard from the server
try { G = { ...G, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* play without saving */ }
try { if (G.code) C = JSON.parse(localStorage.getItem(KEY + '-company')); } catch { /* it arrives again on connect */ }
const save = () => { G.truck = { ...t, v: 0 }; try { localStorage.setItem(KEY, JSON.stringify(G)); } catch { /* storage is off */ } };
let t = G.truck || S.newTruck(G.at);
t.gear ||= 1;

/* ---------- scene ---------- */
const renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene();
scene.background = new T.Color(0xa9d3e6);
scene.fog = new T.Fog(0xbcdcE8, 160, 760);
const camera = new T.PerspectiveCamera(55, 1, 0.5, 1600);
scene.add(new T.HemisphereLight(0xe8f4ff, 0x9a8f5c, 1.9));
const sun = new T.DirectionalLight(0xfff0d2, 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 10, far: 160 });
sun.shadow.bias = -0.0015;
scene.add(sun, sun.target);

const mat = (color, extra) => new T.MeshLambertMaterial({ color, flatShading: true, ...extra });
const M = { asphalt: mat(0x555a5e), lot: mat(0x8b8f8e), white: mat(0xf4f4ee), yellow: mat(0xf2c230), dark: mat(0x22262a), chrome: mat(0xcfd6da), wall: mat(0xe9e6dc), glass: mat(0x35505e), wood: mat(0x8a6a48), tire: mat(0x1b1d1f) };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent, cast = true) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent?.add(o); return o; };

/* ground, fields and road */
{
  const ground = new T.Mesh(new T.PlaneGeometry(4000, 4000), mat(0x9fb765)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const flat = (w, d, c, x, z, r, y = 0.03) => { const o = new T.Mesh(new T.PlaneGeometry(w, d), mat(c, { polygonOffset: true, polygonOffsetFactor: -1 })); o.rotation.set(-Math.PI / 2, 0, r); o.position.set(x, y, z); o.receiveShadow = true; scene.add(o); };
  flat(210, 130, 0xd9bf62, -190, -80, 0.1); flat(170, 110, 0xc4a94f, 40, -110, -0.2); flat(190, 120, 0xb7c46a, 190, 90, 0.4); flat(160, 130, 0xd2b75a, -250, 130, 0.25); flat(150, 90, 0x86a552, 40, 90, 0.05);
  // the bay behind Port Ansel
  const p = siteOf('port'), w = S.toWorld(p, 0, 420); flat(1500, 560, 0x4d9db5, w.x, w.z, p.h, 0.05);

  const ribbon = (from, to, m, y) => {
    const v = [], ix = [], n = S.ROAD.length;
    for (let i = 0; i <= n; i++) { const a = S.ROAD[i % n], b = S.ROAD[(i + 1) % n], c = S.ROAD[(i + n - 1) % n], dx = b.x - c.x, dz = b.z - c.z, l = Math.hypot(dx, dz); for (const o of [from, to]) v.push(a.x + dz / l * o, y, a.z - dx / l * o); if (i < n) { const k = i * 2; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals();
    const o = new T.Mesh(g, m.clone()); o.material.side = T.DoubleSide; o.receiveShadow = true; scene.add(o);
  };
  ribbon(-S.ROAD_HALF, S.ROAD_HALF, M.asphalt, 0.09);
  ribbon(-S.ROAD_HALF + 0.5, -S.ROAD_HALF + 0.75, M.white, 0.13); ribbon(S.ROAD_HALF - 0.75, S.ROAD_HALF - 0.5, M.white, 0.13);
  const dash = new T.InstancedMesh(new T.BoxGeometry(0.28, 0.02, 3.4), M.yellow, Math.floor(S.ROAD.length / 2)), o = new T.Object3D();
  for (let i = 0; i < dash.count; i++) { const a = S.ROAD[i * 2], b = S.ROAD[(i * 2 + 1) % S.ROAD.length]; o.position.set(a.x, 0.14, a.z); o.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); o.updateMatrix(); dash.setMatrixAt(i, o.matrix); }
  scene.add(dash);
}

/* trees, hills, barns */
{
  const n = S.TREES.length, o = new T.Object3D(), c = new T.Color();
  const low = new T.InstancedMesh(new T.ConeGeometry(2.7, 5.5, 7), mat(0xffffff), n), high = new T.InstancedMesh(new T.ConeGeometry(1.9, 4.8, 7), mat(0xffffff), n), trunk = new T.InstancedMesh(new T.CylinderGeometry(0.35, 0.45, 2.2, 5), M.wood, n);
  S.TREES.forEach((k, i) => {
    c.setHSL(0.3 + k.tint * 0.11, 0.34, 0.25 + k.tint * 0.09);
    for (const [m, y] of [[low, 4.2], [high, 7.6], [trunk, 1]]) { o.position.set(k.x, y * k.size, k.z); o.scale.setScalar(k.size); o.rotation.y = k.tint * 6; o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (m !== trunk) m.setColorAt(i, c); }
  });
  for (const m of [low, high, trunk]) { m.castShadow = true; m.frustumCulled = false; scene.add(m); }
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2, d = 980 + (i * 37 % 11) * 22, h = 110 + (i * 53 % 17) * 11, x = 30 + Math.cos(a) * d, z = 20 + Math.sin(a) * d;
    const p = siteOf('port'); if (S.toLocal(p, x, z).z > 330) continue; // keep the bay open
    const hill = new T.Mesh(new T.ConeGeometry(190 + (i * 29 % 13) * 9, h, 6), mat(i % 2 ? 0x6f9a7c : 0x7fa58c, { fog: false })); hill.position.set(x, h / 2 - 6, z); hill.rotation.y = i; scene.add(hill);
  }
  for (const [x, z, r] of [[-120, -30, 0.3], [150, 40, 1.2], [-230, 60, 2.1], [70, 150, 0.7]]) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = r; box(10, 6, 14, mat(0xa83c2e), 0, 3, 0, g);
    const roof = new T.Mesh(new T.CylinderGeometry(6.2, 6.2, 14.6, 3), M.chrome); roof.rotation.set(Math.PI / 2, Math.PI / 6 * 3, 0); roof.scale.set(1, 1, 0.55); roof.position.y = 7.4; g.add(roof);
    const silo = new T.Mesh(new T.CylinderGeometry(2.2, 2.2, 12, 10), M.chrome); silo.position.set(9, 6, -3); silo.castShadow = true; g.add(silo); scene.add(g);
  }
}

const labelTexture = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; return x; };
const fitText = (g, s, w, size) => { do g.font = `900 ${size}px Overpass, Arial, sans-serif`; while (g.measureText(s).width > w && (size -= 4) > 16); };

/* depots */
const target = new T.Group(); scene.add(target);
{
  const lane = new T.Mesh(new T.PlaneGeometry(4.2, 34), new T.MeshBasicMaterial({ color: 0x2bd07f, transparent: true, opacity: 0.5, depthWrite: false })); lane.rotation.x = -Math.PI / 2; lane.position.set(0, 0.2, S.DOCK_Z - 17); target.add(lane);
  const beam = new T.Mesh(new T.BoxGeometry(4.2, 40, 0.4), new T.MeshBasicMaterial({ color: 0x2bd07f, transparent: true, opacity: 0.3, depthWrite: false })); beam.position.set(0, 20, S.DOCK_Z - 0.3); target.add(beam);
}
function buildDepots() {
  for (const s of S.SITES) {
    const g = new T.Group(); g.position.set(s.x, 0, s.z); g.rotation.y = s.h; scene.add(g);
    const lot = new T.Mesh(new T.PlaneGeometry(83, 86), M.lot); lot.rotation.x = -Math.PI / 2; lot.position.set(0, 0.07, 45); lot.receiveShadow = true; g.add(lot);
    const c = mat(s.color);
    box(60, 9, 24, M.wall, 0, 4.5, 74, g); box(60.6, 1.6, 24.6, c, 0, 9, 74, g);
    for (const x of S.BAYS) {
      box(3.4, 3.4, 0.3, M.dark, x, 2.9, 61.95, g, false); box(3.9, 0.5, 0.9, c, x, 4.9, 61.7, g); box(3.2, 1, 0.35, M.dark, x, 0.6, 61.9, g, false);
      for (const e of [-2.1, 2.1]) box(0.18, 0.03, 26, M.yellow, x + e, 0.1, 49, g, false);
    }
    for (const x of [-18, 18]) { box(2.6, 2.8, 13, x < 0 ? M.white : c, x, 2.6, 55.2, g); box(2.2, 0.9, 2.4, M.tire, x, 0.55, 58, g); box(0.3, 1.1, 0.3, M.dark, x, 0.6, 50, g); }
    for (const x of [-41.5, 41.5]) { box(0.15, 2, 78, M.chrome, x, 1.2, 48.5, g, false); for (let z = 10; z <= 88; z += 13) box(0.3, 2.6, 0.3, M.dark, x, 1.3, z, g); }
    box(4, 3, 5, M.wall, -37, 1.5, 16.5, g); box(4.6, 0.4, 5.6, c, -37, 3.2, 16.5, g); box(0.1, 1.2, 3, M.glass, -34.95, 1.9, 16.5, g, false);
    const sign = labelTexture(1024, 160, (x, w, h) => { x.fillStyle = '#' + c.color.getHexString(); x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, s.name, w - 60, 110); x.fillText(s.name, w / 2, h / 2 + 8); });
    const board = new T.Mesh(new T.PlaneGeometry(26, 4), new T.MeshBasicMaterial({ map: sign })); board.position.set(0, 10.8, 61.4); board.rotation.y = Math.PI; g.add(board); box(26.4, 4.4, 0.4, M.dark, 0, 10.8, 61.7, g);
    for (const x of [-46, 46]) { const m = new T.Mesh(new T.PlaneGeometry(9, 1.6), new T.MeshBasicMaterial({ map: sign, side: T.FrontSide })); for (const r of [Math.PI / 2, -Math.PI / 2]) { const q = m.clone(); q.position.set(x + (r > 0 ? 0.12 : -0.12), 4.4, 14); q.rotation.y = r; g.add(q); } for (const z of [10.5, 17.5]) box(0.25, 5.4, 0.25, M.dark, x, 2.7, z, g); }
  }
}

/* ---------- trucks: yours and your teammates' ---------- */
function makeRig() {
const cab = new T.Group(), trailer = new T.Group(), fronts = [], rollers = [];
scene.add(cab, trailer);
const paintMat = mat(PAINT[0]), tailMat = new T.MeshBasicMaterial({ color: 0x8c1d18 });
const wheel = (parent, x, z, wide = 0.5) => { const g = new T.Group(); g.position.set(x, 0.52, z); const r = new T.Group(); const tire = new T.Mesh(new T.CylinderGeometry(0.52, 0.52, wide, 14), M.tire); tire.rotation.z = Math.PI / 2; tire.castShadow = true; const hub = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, wide + 0.04, 6), M.chrome); hub.rotation.z = Math.PI / 2; r.add(tire, hub); g.add(r); parent.add(g); rollers.push(r); return g; };
{
  box(1.1, 0.35, 7, M.dark, 0, 0.85, 2.2, cab);
  box(2.4, 2.3, 2, paintMat, 0, 2.35, 2.9, cab); box(2.3, 0.75, 1.7, paintMat, 0, 3.8, 2.75, cab);        // sleeper and roof cap
  box(2.3, 1.9, 1.3, paintMat, 0, 2.15, 4.05, cab);                                                            // cab
  const wind = box(2.1, 0.85, 0.12, M.glass, 0, 2.75, 4.74, cab, false); wind.rotation.x = -0.18;
  for (const x of [-1.17, 1.17]) box(0.05, 0.75, 0.9, M.glass, x, 2.65, 4.1, cab, false);
  box(1.75, 1.15, 1.5, paintMat, 0, 1.65, 5.35, cab); box(1.35, 0.95, 0.1, M.chrome, 0, 1.6, 6.12, cab, false); // hood and grille
  box(2.4, 0.4, 0.35, M.chrome, 0, 0.72, 6.1, cab);
  for (const x of [-0.98, 0.98]) { box(0.5, 0.45, 1.4, paintMat, x, 1.25, 5.2, cab); box(0.36, 0.26, 0.1, new T.MeshBasicMaterial({ color: 0xfffbe0 }), x, 1.3, 5.95, cab, false); }
  for (const x of [-1.24, 1.24]) { const p = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 3.2, 8), M.chrome); p.position.set(x * 0.92, 3, 1.75); p.castShadow = true; cab.add(p); const k = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 1.5, 10), M.chrome); k.rotation.x = Math.PI / 2; k.position.set(x * 0.86, 0.9, 2.9); cab.add(k); box(0.1, 0.55, 0.28, M.dark, x * 1.15, 2.7, 4.75, cab); }
  for (const x of [-1, 1]) { fronts.push(wheel(cab, x, S.WHEELBASE, 0.36)); for (const z of [-0.6, 0.55]) wheel(cab, x * 0.92, z, 0.62); }
  box(2.55, 2.8, 13, M.white, 0, 2.65, -5.5, trailer); box(2.6, 0.14, 13.05, M.chrome, 0, 1.24, -5.5, trailer, false);
  box(0.9, 0.3, 11, M.dark, 0, 1.05, -5.8, trailer); for (const x of [-0.7, 0.7]) box(0.16, 1, 0.16, M.dark, x, 0.65, -2.6, trailer);
  for (const z of [-S.TRAILER - 0.6, -S.TRAILER + 0.6]) for (const x of [-0.95, 0.95]) wheel(trailer, x, z, 0.6);
  box(0.05, 2.5, 0.05, M.dark, 0, 2.65, -12.02, trailer, false); box(2.4, 0.16, 0.1, M.yellow, 0, 0.62, -11.95, trailer, false);
  for (const x of [-0.95, 0.95]) box(0.4, 0.2, 0.06, tailMat, x, 1.05, -12.03, trailer, false);
}
const sideMat = [1, -1].map(d => { const m = new T.Mesh(new T.PlaneGeometry(12.6, 2.5), new T.MeshLambertMaterial()); m.position.set(1.285 * d, 2.7, -5.5); m.rotation.y = Math.PI / 2 * d; trailer.add(m); return m.material; });
const rearMat = new T.MeshLambertMaterial(); { const m = new T.Mesh(new T.PlaneGeometry(2.4, 2.5), rearMat); m.position.set(0, 2.7, -12.06); m.rotation.y = Math.PI; trailer.add(m); }
const doorMat = [1, -1].map(d => { const m = new T.Mesh(new T.PlaneGeometry(1.2, 0.4), new T.MeshBasicMaterial({ transparent: true })); m.position.set(1.21 * d, 1.75, 4.05); m.rotation.y = Math.PI / 2 * d; cab.add(m); return m.material; });
function dress(color, company, truckName) {
  paintMat.color.set(color);
  const side = labelTexture(1260, 250, (x, w, h) => { x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, w, h); x.fillStyle = color; x.fillRect(0, h - 34, w, 34); x.fillRect(0, h - 48, w, 7); x.textAlign = 'center'; x.textBaseline = 'middle'; const n = company || 'Tamarack Haul'; fitText(x, n, w - 120, 142); x.fillText(n, w / 2, h / 2 - 12); });
  const door = labelTexture(240, 80, (x, w, h) => { x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, truckName, w - 10, 50); x.fillText(truckName, w / 2, h / 2 + 4); });
  const rear = labelTexture(384, 400, (x, w, h) => { x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9cec9'; x.fillRect(w / 2 - 2, 0, 4, h); x.fillStyle = color; x.fillRect(0, h - 60, w, 60); x.textAlign = 'center'; x.textBaseline = 'middle'; const words = (company || 'Tamarack Haul').split(/\s+/), rows = words.length > 3 ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : words; rows.forEach((n, i) => { fitText(x, n, w - 44, 92); x.fillText(n, w / 2, 170 + (i - (rows.length - 1) / 2) * 96); }); });
  rearMat.map?.dispose(); rearMat.map = rear; rearMat.needsUpdate = true;
  for (const m of sideMat) { m.map?.dispose(); m.map = side; m.needsUpdate = true; }
  for (const m of doorMat) { m.map?.dispose(); m.map = door; m.needsUpdate = true; }
}
function pose(p, dt, braking) {
  cab.position.set(p.x, 0.1, p.z); cab.rotation.y = p.h; trailer.position.set(p.x, 0.1, p.z); trailer.rotation.y = p.th;
  for (const w of fronts) w.rotation.y = p.steer; for (const r of rollers) r.rotation.x += p.v / 0.52 * dt;
  tailMat.color.set(braking ? 0xff3b2e : 0x8c1d18);
}
return { cab, trailer, dress, pose, remove() { scene.remove(cab, trailer); } };
}
const mine = makeRig();
const dress = () => mine.dress(G.paint, G.company, G.truckName);

/* reverse guide: where the back corners of the trailer are heading */
const marks = new T.InstancedMesh(new T.BoxGeometry(0.22, 0.03, 0.8), new T.MeshBasicMaterial({ color: 0xffe14a }), 28); marks.frustumCulled = false; scene.add(marks);
const ob = new T.Object3D();
function drawGuide() {
  marks.visible = t.gear < 0 && G.assist !== 'pro' && !!G.job;
  if (!marks.visible) return;
  const g = { ...t }; let n = 0;
  for (let i = 0; i < 14; i++) {
    for (const x of [-1.25, 1.25]) { const p = S.trailerAt(g, -S.TRAILER_REAR - 0.5, x); ob.position.set(p.x, 0.26, p.z); ob.rotation.y = g.th; ob.updateMatrix(); marks.setMatrixAt(n++, ob.matrix); }
    for (let k = 0; k < 4; k++) { const d = -0.3, b = S.wrap(g.h - g.th); if (G.assist === 'easy') g.steer = S.wheelAngle(g, input.steer, true); g.x += Math.sin(g.h) * d; g.z += Math.cos(g.h) * d; g.h += d / S.WHEELBASE * Math.tan(g.steer); g.th += d / S.TRAILER * Math.sin(b); }
  }
  marks.instanceMatrix.needsUpdate = true;
}

/* ---------- controls ---------- */
const input = { steer: 0, gas: 0, brake: 0 }, keys = {}, thumb = { on: false, x: 0, value: 0 }, press = { gas: false, brake: false, horn: false };
{
  const pad = $('pad');
  pad.addEventListener('pointerdown', e => { if (thumb.on) return; thumb.on = true; thumb.id = e.pointerId; thumb.x = e.clientX; pad.setPointerCapture(e.pointerId); wakeSound(); });
  pad.addEventListener('pointermove', e => { if (thumb.on && e.pointerId === thumb.id) thumb.value = S.clamp((e.clientX - thumb.x) / 72, -1, 1); });
  const up = e => { if (e.pointerId === thumb.id) { thumb.on = false; thumb.id = null; thumb.value = 0; } };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, up);
  for (const id of ['gas', 'brake', 'horn']) {
    const b = $(id), set = v => { press[id] = v; b.classList.toggle('on', v); };
    b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); set(true); wakeSound(); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => set(false));
  }
  $('gear').addEventListener('pointerdown', () => shift());
  $('gear').addEventListener('click', e => { if (e.detail === 0) shift(); });
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (/^(Arrow|Space)/.test(e.code) && playing) e.preventDefault(); if (e.repeat) return; keys[e.code] = true; if (!playing) return; if (e.code === 'KeyR') shift(); if (e.code === 'KeyC') nextCam(); if (e.code === 'Escape') openPause(); });
  addEventListener('keyup', e => { keys[e.code] = false; });
  for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
}
function letGo() { Object.assign(press, { gas: false, brake: false, horn: false }); thumb.on = false; thumb.value = 0; for (const k in keys) keys[k] = false; }
function shift() { if (Math.abs(t.v) > 2.5) return toast('Slow down to change direction'); t.gear *= -1; camMode = t.gear < 0 ? 'top' : 'chase'; if (t.gear < 0 && !G.seen.back) { G.seen.back = 1; toast(G.assist === 'easy' ? 'Slide toward where you want the back of the trailer to go' : 'The trailer swings opposite to the way you steer', 4500); } showGear(); }
const showGear = () => { $('gD').classList.toggle('on', t.gear > 0); $('gR').classList.toggle('on', t.gear < 0); };

/* ---------- sound, made on the spot ---------- */
// Horn loudness by distance in meters: full beside you, fading to nothing at 900 m. Far horns also sound duller.
export const hornLevel = d => d >= 900 ? 0 : (1 - d / 900) / (1 + (d / 90) ** 2);
class Horn { // one per truck, so another driver's horn can use the same sound
  set(on, distance = 0) {
    const level = on && G.sound && ac?.state === 'running' ? hornLevel(distance) : 0;
    if (!this.out && !level) return;
    if (!this.out) {
      this.out = ac.createGain(); this.out.gain.value = 0; this.tone = ac.createBiquadFilter(); this.tone.type = 'lowpass'; this.tone.connect(this.out).connect(ac.destination);
      for (const f of [174, 220, 261, 311]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f; g.gain.value = 0.25; o.connect(g).connect(this.tone); o.start(); }
    }
    this.level = level;
    this.tone.frequency.setTargetAtTime(500 + 1500 / (1 + distance / 150), ac.currentTime, 0.05);
    this.out.gain.setTargetAtTime(level * 0.32, ac.currentTime, level ? 0.025 : 0.06);
  }
}
const myHorn = new Horn();
let ac, eng, engGain, engFilter, nextBeep = 0;
function wakeSound() {
  if (!G.sound) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      engFilter = ac.createBiquadFilter(); engFilter.type = 'lowpass'; engGain = ac.createGain(); engGain.gain.value = 0; engFilter.connect(engGain).connect(ac.destination);
      eng = [1, 1.51].map((r, i) => { const o = ac.createOscillator(); o.type = i ? 'square' : 'sawtooth'; o.ratio = r; o.connect(engFilter); o.start(); return o; });
    }
    if (ac.state !== 'running') ac.resume();
  } catch { ac = null; }
}
function blip(f, len, vol = 0.05, type = 'square') { if (!ac || !G.sound || ac.state !== 'running') return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + len); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + len); }
function engine() {
  if (!ac || !engGain) return;
  myHorn.set(playing && (press.horn || !!keys.KeyH));
  const v = Math.abs(t.v), g = v % 6.5 / 6.5, rpm = v < 0.3 ? 0 : 0.25 + g * 0.75, on = playing && G.sound;
  for (const o of eng) o.frequency.setTargetAtTime((34 + rpm * 46) * o.ratio, ac.currentTime, 0.08);
  engFilter.frequency.setTargetAtTime(170 + rpm * 240 + input.gas * 260, ac.currentTime, 0.08);
  engGain.gain.setTargetAtTime(on ? 0.05 + input.gas * 0.05 : 0, ac.currentTime, 0.1);
  if (on && t.gear < 0 && v > 0.15 && ac.currentTime > nextBeep) { blip(1150, 0.32, 0.025); nextBeep = ac.currentTime + 0.95; }
}

/* ---------- game flow ---------- */
let playing = false, camMode = 'chase', settled = 0, lastBump = 0, toastTimer;
function toast(m, ms = 2200) { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), ms); }
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const sheets = ['setup', 'join', 'board', 'pause', 'crew'];
function show(id) { for (const s of sheets) $(s).hidden = s !== id; playing = !id; $('hud').hidden = !!id; $('cbs').hidden = true; if (id) $('toast').classList.remove('on'); letGo(); if (!id) last = 0; }
const nextCam = () => { const o = ['chase', 'cab', 'top']; camMode = o[(o.indexOf(camMode) + 1) % 3]; };

function setTarget() { const j = G.job; target.visible = !!j; if (j) { const s = siteOf(j.to), p = S.toWorld(s, S.BAYS[j.bay], 0); target.position.set(p.x, 0, p.z); target.rotation.y = s.h; } }

const offers = () => C ? C.offers[G.at] : others(G.at).map((to, i) => makeLoad(G.at, to, G.runs * 3 + i));
let result = null, asking = false;
function startJob(j) {
  asking = false; G.job = { ...j, health: j.health ?? 100 }; t.load = j.weight / 42; t.gear = 1; camMode = 'chase'; settled = 0; wakeSound(); showGear(); setTarget(); show(null); save();
  if (!G.seen.start) { G.seen.start = 1; toast(touch ? 'Left thumb steers. Hold Gas to go.' : 'Arrow keys to drive, R for reverse, H for horn', 5000); }
}
function openBoard(done = null) { result = done; asking = false; drawBoard(); show('board'); $('board').scrollTop = 0; }
const line = ([a, b, c]) => { const d = document.createElement('div'), k = document.createElement('dt'), v = document.createElement('dd'); k.textContent = a; v.textContent = b; if (c) d.className = c; d.append(k, v); return d; };
function drawBoard() {
  const here = siteOf(G.at), done = result, waiting = G.code && !link.up;
  $('bTitle').textContent = done ? done.grade.name : `Dispatch at ${here.name}`;
  $('bSub').textContent = done ? `${done.job.cargo} delivered to ${here.name}` : `${G.company}, driver ${G.driver}`;
  $('bSum').replaceChildren(...(done ? [['Load pay', money(done.job.pay)], ...(done.grade.bonus ? [[done.grade.name + ' bonus', '+' + money(done.grade.bonus)]] : []), ...(done.lost ? [['Cargo damage', '-' + money(done.lost)]] : []), ['Company bank', money(G.money), 'tot']] : []).map(line));
  $('bSum').hidden = !done;
  $('bInvite').hidden = !(C && C.drivers.length < 2); $('bCode').textContent = pretty(G.code);
  $('loads').replaceChildren(...offers().map(j => {
    const b = document.createElement('button'); b.className = 'load'; b.disabled = waiting || asking;
    const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; b.append(e); };
    el('b', '', j.cargo); el('b', 'pay', money(j.pay)); el('span', '', `To ${siteOf(j.to).name}`); el('span', '', `${(j.dist / 1609 * 4).toFixed(1)} mi, ${j.weight} tons`);
    b.onclick = () => { wakeSound(); if (!G.code) return startJob(j); if (link.send({ t: 'accept', id: j.id })) { asking = true; drawBoard(); setTimeout(() => { if (asking) { asking = false; drawBoard(); } }, 6000); } };
    return b;
  }));
  const tally = `${G.runs} delivered, ${G.perfect} perfect ${G.perfect === 1 ? 'dock' : 'docks'}.`;
  $('bHint').textContent = waiting ? 'Waiting for signal. New loads open when you reconnect.' : asking ? 'Claiming that load...' : missed || (done || G.runs ? `Pick your next load. ${tally}` : 'Pick a load. A straight, centered dock earns up to $250 extra.');
}
function delivered(d) {
  const j = G.job, p = payFor(j, j.health, d);
  if (G.code) { G.pending = { t: 'deliver', id: j.id, health: j.health, side: d.side, angle: d.angle, total: p.total, perfect: p.grade.bonus === 250 }; link.send(G.pending); }
  G.money += p.total; G.runs++; if (p.grade.bonus === 250) G.perfect++; G.at = j.to; G.job = null; t.v = 0; setTarget(); save(); report(true);
  [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.3, 0.06, 'triangle'), i * 120));
  openBoard({ job: j, ...p });
}
function bump(r, now) {
  if (r.jack) { if (now - lastBump > 1200) toast('Trailer is folded too tight. Pull forward to straighten out.', 3000); lastBump = now; return; }
  if (r.hit === 'truck') { if (now - lastBump > 900) { toast('You bumped your teammate'); blip(90, 0.25, 0.15, 'sawtooth'); shake = 0.3; } lastBump = now; return; }
  if (r.speed > 0.9) { const dmg = Math.min(40, Math.round(r.speed * 2.2)); if (G.job) G.job.health = Math.max(20, G.job.health - dmg); toast(G.job ? `Bump! Cargo at ${G.job.health}%` : 'Bump!'); blip(70, 0.35, 0.25, 'sawtooth'); shake = Math.min(1, r.speed / 8); }
  else if (now - lastBump > 1500 && r.speed > 0.25) toast(r.hit === 'edge' ? 'That is the edge of the Basin' : 'Touching something. Change direction.');
  lastBump = now;
}
const NOTES = { easy: 'Slide toward where the trailer should go. The cab steers itself to get it there.', lines: 'You steer the front wheels. Yellow marks show where the trailer is heading.', pro: 'You steer the front wheels with no marks.' };
function openPause() {
  $('pStats').textContent = `${G.company}: ${money(G.money)} in the bank, ${G.runs} delivered`;
  for (const b of $('assist').children) b.setAttribute('aria-pressed', b.dataset.v === G.assist);
  $('assistNote').textContent = NOTES[G.assist]; $('sound').textContent = `Sound ${G.sound ? 'on' : 'off'}`; $('saver').textContent = `Battery saver ${G.saver ? 'on' : 'off'}`;
  $('team').hidden = !G.code && !canJoin; $('team').textContent = G.code ? 'Company and crew' : 'Play with a teammate';
  save(); show('pause');
}
$('assist').onclick = e => { const v = e.target.dataset.v; if (v) { G.assist = v; openPause(); } };
$('sound').onclick = () => { G.sound = !G.sound; wakeSound(); openPause(); };
$('saver').onclick = () => { G.saver = !G.saver; resize(); openPause(); };
$('resume').onclick = () => { wakeSound(); show(null); };
$('menu').onclick = openPause; $('cam').onclick = nextCam;
$('tow').onclick = () => {
  const n = S.nearestRoad(t.x, t.z), dir = G.job ? S.route(t, siteOf(G.job.to)).dir : 1; let k = n.i;
  for (let i = 0; i < 40; i++, k++) { const a = S.ROAD[k % S.ROAD.length], b = S.ROAD[(k + 1) % S.ROAD.length], h = Math.atan2((b.x - a.x) * dir, (b.z - a.z) * dir); Object.assign(t, { x: a.x - Math.cos(h) * 3, z: a.z + Math.sin(h) * 3, h, th: h, v: 0, steer: 0, gear: 1 }); if (!S.hits(t)) break; }
  camMode = 'chase'; showGear(); snap = true; show(null); save();
};

$('paint').replaceChildren(...PAINT.map((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.background = p; b.setAttribute('aria-label', ['Red', 'Blue', 'Gold', 'Green', 'Black', 'Purple'][i]); b.setAttribute('aria-pressed', p === G.paint); b.onclick = () => { G.paint = p; for (const q of $('paint').children) q.setAttribute('aria-pressed', q === b); dress(); }; return b; }));

/* ---------- the shared company ---------- */
let online = [], missed = '', canJoin = false, setupFor = 'new', joinCode = '', tries = 0;
const pretty = c => c ? c.slice(0, 4) + ' ' + c.slice(4) : '';
const mates = new Map(), CB = ['10-4', 'On my way', 'Wait for me', 'Need a hand', 'Nice dock!', 'Heading home'];
const link = new Net.Link(hear);

function takeCompany(c) {
  C = c; const me = c.drivers.find(d => d.id === G.me); if (!me) return;
  const redress = G.company !== c.name || G.truckName !== me.truckName || G.paint !== me.paint;
  if (G.pending && me.job?.id !== G.pending.id) G.pending = null;
  Object.assign(G, { company: c.name, driver: me.name, truckName: me.truckName, paint: me.paint, money: c.money + (G.pending?.total || 0), runs: c.runs + (G.pending ? 1 : 0), perfect: c.perfect + (G.pending?.perfect ? 1 : 0) });
  if (!G.pending) {
    if (me.job && G.job?.id !== me.job.id) { const claimed = asking; if (claimed || playing) startJob(me.job); else { G.job = { ...me.job, health: me.pos?.[8] ?? 100 }; setTarget(); if (!$('board').hidden) openPause(); } }
    else if (!me.job && G.job) { G.job = null; G.at = me.at; setTarget(); openBoard(); }
    else if (!me.job) G.at = me.at;
  }
  if (redress) dress();
  try { localStorage.setItem(KEY + '-company', JSON.stringify(c)); } catch { /* storage is off */ }
  for (const d of c.drivers) if (d.id !== G.me) mate(d);
  save(); refresh();
}
function refresh() { if (!$('board').hidden) drawBoard(); if (!$('crew').hidden) drawCrew(); }
function hear(m) {
  if (m.t === 'hello' || m.t === 'state') {
    if (m.t === 'hello') {
      tries = 0;
      if (m.missed?.length) { const who = [...new Set(m.missed.map(l => l.driver))].join(' and '), n = m.missed.length; missed = `While you were away, ${who} delivered ${n} ${n === 1 ? 'load' : 'loads'} for ${money(m.missed.reduce((a, l) => a + l.amount, 0))}.`; if (playing) toast(missed, 5000); setTimeout(() => { missed = ''; }, 60000); }
      if (G.pending) link.send(G.pending);
    }
    const before = online; online = m.online; takeCompany(m.c); if (m.t === 'hello') report(true);
    for (const id of online) if (id !== G.me && !before.includes(id) && m.t === 'state') { toast(`${mates.get(id)?.d.name} is on the road`); report(true); }
  } else if (m.t === 'pos') { const q = mates.get(m.id); if (q) { q.track.add(m.p, m.s, performance.now()); q.heard = performance.now(); q.horn = !!(m.p[7] & 1); } }
  else if (m.t === 'cb') { const q = mates.get(m.id); if (q) { toast(`${q.d.name}: ${CB[m.i]}`, 4000); blip(620, 0.09, 0.05); setTimeout(() => blip(820, 0.12, 0.05), 90); } }
  else if (m.t === 'no') { asking = false; toast(m.why); refresh(); }
  else if (m.t === 'down') { online = []; for (const q of mates.values()) q.horn = false; if (m.code === 4001) toast('Your driver was opened on another phone', 6000); else if (m.code === 4004) toast('This company no longer has your driver', 6000); refresh(); }
}

/* teammates' trucks */
function tag(name) { const map = labelTexture(384, 96, (x, w, h) => { x.fillStyle = '#0a6248'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 22); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, name, w - 50, 54); x.fillText(name, w / 2, h / 2 + 5); }); const o = new T.Sprite(new T.SpriteMaterial({ map, depthTest: false, fog: false })); scene.add(o); return o; }
function mate(d) {
  let q = mates.get(d.id); const look = [d.paint, C.name, d.truckName, d.name].join('|');
  if (!q) { q = { rig: makeRig(), track: new Net.Track(), sound: new Horn(), heard: -1e9 }; mates.set(d.id, q); }
  if (q.look !== look) { q.look = look; q.rig.dress(d.paint, C.name, d.truckName); if (q.tag) { q.tag.material.map.dispose(); scene.remove(q.tag); } q.tag = tag(d.name); }
  q.d = d; return q;
}
const live = q => online.includes(q.d.id) && performance.now() - q.heard < 25000;
function moveMates(dt) {
  const now = performance.now();
  for (const q of mates.values()) {
    const p = q.d.pos, on = live(q);
    q.now = (on && q.track.at(now)) || (p ? { x: p[0], z: p[1], h: p[2], th: p[3], v: 0, steer: p[5], gear: p[6], flags: 0 } : null);
    q.rig.cab.visible = q.rig.trailer.visible = q.tag.visible = !!q.now; if (!q.now) continue;
    q.rig.pose(q.now, dt, !!(q.now.flags & 2));
    q.away = Math.hypot(q.now.x - t.x, q.now.z - t.z);
    const see = camera.position.distanceTo(q.rig.cab.position), size = Math.max(5, see * 0.13);
    q.tag.position.set(q.now.x, 6 + size * 0.14, q.now.z); q.tag.scale.set(size, size / 4, 1); q.tag.material.opacity = on ? 1 : 0.55;
    q.sound.set(on && q.horn && now - q.heard < 3000, q.away);
  }
}
const solidMates = () => [...mates.values()].filter(q => q.now && live(q) && q.now.flags & 4).map(q => q.now);

/* tell the others where this truck is: often when close together, seldom when far apart or parked */
let sent = 0, sentKey = '', wasHorn = false;
function report(keep = false) {
  if (!link.up) return;
  const now = performance.now(), horn = press.horn || !!keys.KeyH, on = playing && horn && G.sound, near = [...mates.values()].some(q => live(q) && q.away < 350);
  const p = [t.x, t.z, t.h, t.th, playing ? t.v : 0, t.steer].map(v => Math.round(v * 1000) / 1000).concat(t.gear, (on ? 1 : 0) | (playing && input.brake > 0.1 ? 2 : 0) | (playing ? 4 : 0), G.job?.health ?? 100), key = p.join();
  const alone = online.length < 2, gap = key === sentKey && !on ? 9000 : alone ? 5000 : near ? 100 : 400;
  if (!keep && on === wasHorn && now - sent < gap) return;
  wasHorn = on; sent = now; sentKey = key; link.send({ t: 'pos', p, s: Math.round(now), ...(keep ? { keep: 1 } : {}) });
}

/* start, join, crew */
function openSetup(mode) {
  setupFor = mode; const edit = mode === 'edit', hire = mode === 'hire';
  $('sTitle').textContent = hire ? 'Join ' + hire_name : edit ? 'Names and paint' : 'Tamarack Haul'; $('sSub').textContent = hire ? 'Set up your driver and truck' : edit ? 'Everyone in the company sees these' : mode === 'share' ? 'Open your company to a teammate' : 'Start your trucking company';
  $('fCoBox').hidden = hire; $('fCo').required = !hire; $('fCo').value = hire ? '' : G.company; $('fDr').value = G.driver; $('fTr').value = G.truckName;
  $('sGo').textContent = edit ? 'Save' : mode === 'share' ? 'Create shared company' : 'Hit the road'; $('sJoin').hidden = !(mode === 'new' && canJoin); $('sBack').hidden = mode === 'new'; $('sErr').textContent = ''; $('sGo').disabled = false;
  show('setup');
}
let hire_name = '';
const back = () => G.job ? openPause() : G.company ? openBoard() : openSetup('new');
$('sBack').onclick = () => setupFor === 'hire' ? openJoin() : back();
$('sJoin').onclick = () => openJoin(); $('jBack').onclick = back;
$('rename').onclick = () => openSetup('edit');
function enter(out, hired) { // switch this phone to a shared company
  try { if (!G.code && G.company) localStorage.setItem(KEY + '-solo', JSON.stringify(G)); } catch { /* storage is off */ }
  const me = out.company.drivers.find(d => d.id === out.me);
  G.code = out.code; G.me = out.me; G.pending = null; asking = false; if (hired) { G.job = null; G.at = me.at; t = me.pos ? { x: me.pos[0], z: me.pos[1], h: me.pos[2], th: me.pos[3], v: 0, steer: 0, gear: 1, load: 0.6 } : S.newTruck(me.at, (out.company.drivers.length - 1) % 2 ? -6 : 6); snap = true; showGear(); }
  takeCompany(out.company); history.replaceState(null, '', location.pathname); link.open(G.code, G.me);
  if (hired) G.job ? openPause() : openBoard();
}
$('form').onsubmit = async e => {
  e.preventDefault(); document.activeElement?.blur(); scrollTo(0, 0); wakeSound();
  const n = { company: $('fCo').value.trim() || G.company || 'Two Brothers Freight', driver: $('fDr').value.trim() || 'Driver', truckName: $('fTr').value.trim() || 'Big Red', paint: G.paint }, online_ = setupFor === 'share' || (setupFor === 'new' && canJoin);
  if (setupFor === 'edit' && G.code) { if (!link.send({ t: 'me', ...n })) { $('sErr').textContent = 'No connection right now. Try again in a moment.'; return; } return back(); }
  if (setupFor === 'hire' || online_) {
    $('sGo').disabled = true; $('sErr').textContent = 'Connecting...';
    try {
      if (setupFor === 'hire') enter(await Net.join(joinCode, n), true);
      else { const out = await Net.startCompany({ ...n, solo: { money: G.money, runs: G.runs, perfect: G.perfect, at: G.at } }); const lost = G.job; G.job = null; enter(out, false); openBoard(); if (lost) toast('Shared company created. Pick a load from the new board.', 4000); }
    } catch (err) { $('sErr').textContent = plain(err); $('sGo').disabled = false; }
    return;
  }
  Object.assign(G, n); dress(); save(); G.job ? show(null) : openBoard();
};
const plain = err => /fetch|load failed|network|timed|abort|json|pattern/i.test(String(err.message || err.name)) ? 'Could not reach the company server. Check your signal and try again.' : err.message;
function openJoin(code = joinCode) { $('jCode').value = pretty(code); $('jErr').textContent = ''; $('jWho').replaceChildren(); $('jWhoBox').hidden = true; show('join'); if (code.length === 8) find(); }
async function find() {
  joinCode = $('jCode').value.toUpperCase().replace(Net.LETTERS, ''); $('jWhoBox').hidden = true;
  if (joinCode.length !== 8) { $('jErr').textContent = 'The code is 8 letters and numbers.'; return; }
  $('jErr').textContent = 'Looking it up...';
  try {
    const c = await Net.lookUp(joinCode); $('jErr').textContent = ''; $('jName').textContent = c.name; hire_name = c.name;
    const item = (name, sub, go) => { const b = document.createElement('button'), a = document.createElement('b'), s = document.createElement('span'); b.type = 'button'; b.className = 'load'; a.textContent = name; s.textContent = sub; b.append(a, s); b.onclick = go; return b; };
    $('jWho').replaceChildren(...(c.full ? [] : [item('I am a new driver', 'Set up name and truck', () => openSetup('hire'))]), ...c.drivers.map(d => item(`I am ${d.name}`, `Drives ${d.truckName}`, async () => { $('jErr').textContent = 'Connecting...'; try { enter(await Net.join(joinCode, { id: d.id }), true); } catch (err) { $('jErr').textContent = plain(err); } })));
    $('jWhoBox').hidden = false;
  } catch (err) { $('jErr').textContent = plain(err); }
}
$('jForm').onsubmit = e => { e.preventDefault(); document.activeElement?.blur(); find(); };
async function invite() {
  const url = `${location.origin}${location.pathname}#${G.code}`, words = `Drive with me for ${G.company} in Tamarack Haul. Company code: ${pretty(G.code)}. Add it to your Home Screen, then enter the code there.`;
  try { if (navigator.share) await navigator.share({ title: 'Tamarack Haul', text: words, url }); else { await navigator.clipboard.writeText(words + ' ' + url); toast('Invite copied'); } } catch (e) { if (e.name !== 'AbortError') toast('Share this code: ' + pretty(G.code), 6000); }
}
$('bSend').onclick = invite; $('cSend').onclick = invite;
$('team').onclick = () => { if (G.code) { drawCrew(); show('crew'); } else openSetup('share'); };
$('cBack').onclick = back;
let sure = 0; $('cLeave').onclick = () => {
  if (Date.now() - sure > 5000) { sure = Date.now(); $('cLeave').textContent = 'Tap again to leave'; return; }
  link.close(); for (const k of [KEY, KEY + '-company']) try { localStorage.removeItem(k); } catch { /* storage is off */ }
  try { const old = localStorage.getItem(KEY + '-solo'); if (old) localStorage.setItem(KEY, old); } catch { /* storage is off */ }
  leaving = true; location.reload();
};
let leaving = false;
const ago = at => { const m = Math.round((Date.now() - at) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : `${Math.round(m / 1440)} d ago`; };
function drawCrew() {
  $('cName').textContent = C.name; $('cSub').textContent = `${money(G.money)} in the bank, ${G.runs} delivered, ${G.perfect} perfect docks`; $('cCode').textContent = pretty(G.code); $('cLeave').textContent = 'Leave company'; 
  $('cDrivers').replaceChildren(...C.drivers.map(d => line([`${d.name}${d.id === G.me ? ' (you)' : ''}, ${online.includes(d.id) ? 'online' : 'offline'}`, `${d.runs} ${d.runs === 1 ? 'load' : 'loads'}, ${d.perfect} perfect, ${money(d.earned)}`])));
  $('cLog').replaceChildren(...C.log.slice(0, 15).map(l => line([`${l.driver} ${l.what}`, (l.amount ? '+' + money(l.amount) + ', ' : '') + ago(l.at)])));
}
$('cb').onclick = () => { $('cbs').hidden = !$('cbs').hidden; };
$('cbs').replaceChildren(...CB.map((w, i) => { const b = document.createElement('button'); b.textContent = w; b.onclick = () => { $('cbs').hidden = true; toast(link.send({ t: 'cb', i }) ? (online.length > 1 ? `You: ${w}` : 'Nobody else is on the road') : 'No signal'); }; return b; }));

document.addEventListener('visibilitychange', () => { if (document.hidden) { if (playing) openPause(); ac?.suspend(); if (G.code) { report(true); link.hang(); } } else if (G.code && !link.stopped) link.dial(); });
addEventListener('online', () => link.dial());
addEventListener('pagehide', () => { if (!leaving) save(); });

/* ---------- on-screen info ---------- */
const mapX = $('map').getContext('2d');
function drawMap() {
  const k = 0.2, X = x => 104 + (x - 30) * k, Y = z => 96 + (z - 20) * k * 0.98; mapX.clearRect(0, 0, 208, 192);
  mapX.beginPath(); S.ROAD.forEach((p, i) => i % 6 ? 0 : mapX.lineTo(X(p.x), Y(p.z))); mapX.closePath(); mapX.lineWidth = 7; mapX.strokeStyle = '#8b9692'; mapX.stroke();
  for (const s of S.SITES) { const on = G.job?.to === s.id, p = S.toWorld(s, 0, 25); mapX.fillStyle = on ? '#f0651f' : '#0a6248'; mapX.beginPath(); mapX.arc(X(p.x), Y(p.z), on ? 13 : 8, 0, 7); mapX.fill(); }
  for (const q of mates.values()) if (q.now) { mapX.fillStyle = q.d.paint; mapX.globalAlpha = live(q) ? 1 : 0.5; mapX.strokeStyle = '#fff'; mapX.lineWidth = 4; mapX.beginPath(); mapX.arc(X(q.now.x), Y(q.now.z), 9, 0, 7); mapX.stroke(); mapX.fill(); mapX.globalAlpha = 1; }
  mapX.save(); mapX.translate(X(t.x), Y(t.z)); mapX.rotate(Math.PI - t.h); mapX.fillStyle = '#17231f'; mapX.strokeStyle = '#fff'; mapX.lineWidth = 3; mapX.beginPath(); mapX.moveTo(0, -14); mapX.lineTo(10, 11); mapX.lineTo(-10, 11); mapX.closePath(); mapX.stroke(); mapX.fill(); mapX.restore();
}
function drawHud() {
  $('mph').textContent = Math.round(Math.abs(t.v) * 2.237);
  $('knob').style.transform = `translateX(${input.steer * ($('track').offsetWidth / 2 - 36)}px)`;
  drawMap();
  const q = [...mates.values()].filter(live).sort((a, b) => a.away - b.away)[0];
  $('mate').hidden = !G.code; $('cb').hidden = !G.code; $('mate').classList.toggle('on', !!q && link.up);
  $('mate').textContent = !G.code ? '' : !link.up ? 'No signal' : q ? `${q.d.name}, ${q.away < 200 ? Math.round(q.away * 3.28) + ' ft' : (q.away / 1609 * 4).toFixed(1) + ' mi'}` : 'Driving alone';
  if (!G.job) return;
  const s = siteOf(G.job.to), r = S.route(t, s), yard = S.inYard(t.x, t.z) === s, bay = S.toWorld(s, S.BAYS[G.job.bay], 40), aim = yard ? bay : r.aim;
  const rel = S.wrap(t.h - Math.atan2(aim.x - t.x, aim.z - t.z));
  $('arrow').setAttribute('transform', `rotate(${(rel * 180 / Math.PI).toFixed(0)} 17 17)`);
  $('gName').textContent = s.name;
  $('gDist').textContent = yard ? 'Back into the green bay' : r.left < 60 ? 'Pull into the yard' : `${(r.left / 1609 * 4).toFixed(1)} mi`;
  const d = S.dockState(t, s, G.job.bay), near = yard && t.gear < 0;
  $('dock').hidden = !near;
  if (near) { const set = (id, v, ok) => { $(id).textContent = v; $(id).className = ok ? 'ok' : ''; }; set('dSide', (Math.abs(d.side) * 3.28).toFixed(1) + ' ft', Math.abs(d.side) < 1.1); set('dAng', Math.abs(d.angle).toFixed(0) + '°', Math.abs(d.angle) < 7); set('dGap', Math.max(0, d.gap * 3.28).toFixed(0) + ' ft', d.gap < 1.1); }
}

/* ---------- camera ---------- */
const eye = new T.Vector3(), look = new T.Vector3(), wantEye = new T.Vector3(), wantLook = new T.Vector3(); let snap = true, shake = 0;
function moveCamera(dt) {
  const f = [Math.sin(t.h), Math.cos(t.h)], yard = S.inYard(t.x, t.z), tall = camera.aspect < 0.9;
  if (camMode === 'top') { const c = S.trailerAt(t, t.gear < 0 ? (tall ? -9 : -13) : -3), d = [Math.sin(t.th), Math.cos(t.th)], y = tall ? 54 : 50; wantLook.set(c.x, 0, c.z); wantEye.set(c.x - d[0] * 7, y, c.z - d[1] * 7); }
  else if (camMode === 'cab') { wantEye.set(t.x + f[0] * 4.9, 3.1, t.z + f[1] * 4.9); wantLook.set(t.x + f[0] * 40, 1.2, t.z + f[1] * 40); }
  else { const mid = t.th + S.wrap(t.h - t.th) * 0.6, b = [Math.sin(mid), Math.cos(mid)], back = yard ? 21 : tall ? 25 : 21, up = yard ? 21 : 8.6; wantEye.set(t.x - b[0] * back, up, t.z - b[1] * back); wantLook.set(t.x + b[0] * (yard ? 6 : 13), 1, t.z + b[1] * (yard ? 6 : 13)); }
  const k = snap ? 1 : 1 - Math.exp(-dt * (camMode === 'cab' ? 30 : 4.5)); eye.lerp(wantEye, k); look.lerp(wantLook, k); snap = false;
  camera.position.copy(eye); if (shake > 0) { camera.position.y += Math.sin(shake * 60) * shake * 0.5; shake = Math.max(0, shake - dt * 2); }
  camera.lookAt(look);
}
function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, G.saver ? 1.25 : 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.9 ? 68 : 50; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);

/* ---------- main loop ---------- */
let last = 0, owed = 0, clock = 0, sinceSave = 0, frame = 0;
function tick(dt, now) {
  const kb = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  input.steer = thumb.on ? thumb.value : kb ? S.clamp(input.steer + kb * dt * 3, -1, 1) : input.steer * Math.exp(-dt * 12);
  const ease = (v, on, up) => S.clamp(v + (on ? up : -8) * dt, 0, 1);
  input.gas = ease(input.gas, press.gas || keys.ArrowUp || keys.KeyW, 3.5); input.brake = ease(input.brake, press.brake || keys.ArrowDown || keys.KeyS || keys.Space, 6);
  const r = S.step(t, input, dt, G.assist === 'easy', solidMates()); if (r) bump(r, now);
  if (G.job) { const d = S.dockState(t, siteOf(G.job.to), G.job.bay); settled = d.ok && Math.abs(t.v) < 0.2 ? settled + dt : 0; if (settled > 0.5) { settled = 0; delivered(d); } }
}
function pose(dt) {
  mine.pose(t, dt, input.brake > 0.1);
  sun.position.set(t.x - 45, 75, t.z - 38); sun.target.position.set(t.x, 0, t.z);
}
export function render(dt = 0) { pose(dt); moveMates(dt); drawGuide(); moveCamera(dt); if (playing) drawHud(); renderer.render(scene, camera); }
function loop(now) {
  if (!window.rigHold) requestAnimationFrame(loop);
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; frame++;
  if (playing) { owed += dt; while (owed >= 1 / 60 && playing) { tick(1 / 60, now); owed -= 1 / 60; } sinceSave += dt; if (sinceSave > 5) { sinceSave = 0; save(); } }
  clock += dt; if (G.saver && frame % 2) return;
  if (!playing && !$('setup').hidden) { const a = clock * 0.12 + 0.7 + t.h; pose(0); moveMates(dt); camera.position.set(t.x + Math.sin(a) * 19, 6.5, t.z + Math.cos(a) * 19); camera.lookAt(t.x, 2, t.z); marks.visible = false; renderer.render(scene, camera); snap = true; }
  else render(G.saver ? dt * 2 : dt);
  report(); engine();
}
await Promise.race([Promise.all(['600 20px Overpass', '900 20px Overpass'].map(f => document.fonts.load(f))).catch(() => 0), new Promise(r => setTimeout(r, 2500))]);
resize(); buildDepots(); dress(); showGear(); setTarget();
const invited = location.hash.slice(1).toUpperCase().replace(Net.LETTERS, '');
if (C) { for (const d of C.drivers) if (d.id !== G.me) mate(d); }
if (G.code && !(invited.length === 8 && invited !== G.code)) { link.open(G.code, G.me); canJoin = true; G.job ? openPause() : C ? openBoard() : openPause(); }
else {
  if (G.company) G.job ? openPause() : openBoard(); else openSetup('new');
  Net.ping().then(ok => { canJoin = ok; if (!ok) return; if (invited.length === 8) return openJoin(invited); if (!$('setup').hidden && setupFor === 'new') $('sJoin').hidden = false; if (!$('pause').hidden) openPause(); });
}
window.rig = { S, G, link, mates, live, report, get C() { return C; }, get online() { return online; }, get t() { return t; }, input, press, thumb, tick, render, set cam(v) { camMode = v; snap = true; }, myHorn, hornLevel, get playing() { return playing; } };
requestAnimationFrame(loop);
