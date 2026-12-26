import * as T from './three.module.min.js';
import * as S from './sim.js';
import { freshBoard, label, payFor, siteOf } from './loads.js';
import { buildWorld } from './world.js';
import * as Net from './net.js';
import * as Snd from './sounds.js';
import { Skids } from './skids.js';
import { EYE, makeCab } from './cab.js';

const $ = id => document.getElementById(id);
const touch = matchMedia('(pointer:coarse)').matches;

/* ---------- saved game (this phone only for now) ---------- */
const KEY = 'tamarack-haul-1';
const PAINT = ['#c8322b', '#1f5fa8', '#e8a317', '#2c7a4b', '#26292e', '#7a3f8f'];
let G = { company: '', driver: '', truckName: '', paint: PAINT[0], money: 0, runs: 0, perfect: 0, at: 'home', job: null, truck: null, assist: 'easy', sound: true, saver: false, seen: {}, code: null, me: null, pending: null, engine: 'stock', horn: 'air', kit: false, odo: 0 }; // odo: meters driven. kit: a sound choice the server has not heard yet
const APP = 5; // goes up when both phones need the new version. Must match server/index.js. It is separate from the map number there, which also makes new boards.
let C = null; // the shared company, as last heard from the server
try { G = { ...G, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* play without saving */ }
try { if (G.code) C = JSON.parse(localStorage.getItem(KEY + '-company')); } catch { /* it arrives again on connect */ }
const save = () => { G.truck = { ...t, v: 0 }; try { localStorage.setItem(KEY, JSON.stringify(G)); } catch { /* storage is off */ } };
let t = G.truck || S.newTruck(G.at);
t.gear ||= 1;
if (window.TAMARACK_PREVIEW && !G.code && !G.job && !G.seen.preview) { G.at = window.TAMARACK_PREVIEW; t = S.newTruck(G.at); G.seen.preview = 1; } // a private preview can start in a new town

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
const M = { asphalt: mat(0x555a5e), lot: mat(0x8b8f8e, { depthWrite: false }), white: mat(0xf4f4ee), yellow: mat(0xf2c230), dark: mat(0x22262a), chrome: mat(0xcfd6da), wall: mat(0xe9e6dc), glass: mat(0x35505e), wood: mat(0x8a6a48), tire: mat(0x1b1d1f) };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent, cast = true) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent?.add(o); return o; };

/* open ground follows the truck; everything else is drawn in world.js */
const ground = new T.Mesh(new T.PlaneGeometry(4200, 4200), mat(0x9fb765, { depthWrite: false })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.renderOrder = -10; scene.add(ground);
for (let i = 0; i < 26; i++) {
  const a = i / 26 * Math.PI * 2, d = 980 + (i * 37 % 11) * 22, h = 110 + (i * 53 % 17) * 11, x = 30 + Math.cos(a) * d, z = 20 + Math.sin(a) * d;
  if (S.toLocal(siteOf('port'), x, z).z > 330 || x < -700 || S.nearestRoad(x, z).d < 330) continue; // keep the bay and the prairie open
  const hill = new T.Mesh(new T.ConeGeometry(190 + (i * 29 % 13) * 9, h, 6), mat(i % 2 ? 0x6f9a7c : 0x7fa58c, { fog: false })); hill.position.set(x, h / 2 - 6, z); hill.rotation.y = i; scene.add(hill);
}

const labelTexture = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; return x; };
const fitText = (g, s, w, size) => { do g.font = `900 ${size}px Overpass, Arial, sans-serif`; while (g.measureText(s).width > w && (size -= 4) > 16); };

const words = (rows, f, x, y, z, w, h, bg, fg) => { // painted lettering on a building or sign
  rows = [].concat(rows); const map = labelTexture(512, Math.max(48, Math.round(512 * h / w)), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; rows.forEach((q, i) => { fitText(g, q, W - 40, H / rows.length * 0.74); g.fillText(q, W / 2, H * (i + 0.5) / rows.length + H * 0.03); }); });
  const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map })), c = Math.cos(f.h || 0), n = Math.sin(f.h || 0); o.position.set(f.x + x * c + z * n, y, f.z - x * n + z * c); o.rotation.y = f.h || 0; scene.add(o);
};
let showNear = () => {};

/* depots */
const target = new T.Group(); scene.add(target);
{
  const lane = new T.Mesh(new T.PlaneGeometry(4.2, 34), new T.MeshBasicMaterial({ color: 0x2bd07f, transparent: true, opacity: 0.5, depthWrite: false })); lane.rotation.x = -Math.PI / 2; lane.position.set(0, 0.2, S.DOCK_Z - 17); target.add(lane);
  const beam = new T.Mesh(new T.BoxGeometry(4.2, 40, 0.4), new T.MeshBasicMaterial({ color: 0x2bd07f, transparent: true, opacity: 0.3, depthWrite: false })); beam.position.set(0, 20, S.DOCK_Z - 0.3); target.add(beam);
}
function buildDepots() {
  for (const s of S.SITES) {
    const g = new T.Group(); g.position.set(s.x, 0, s.z); g.rotation.y = s.h; scene.add(g);
    const lot = new T.Mesh(new T.PlaneGeometry(83, 86), M.lot); lot.rotation.x = -Math.PI / 2; lot.position.set(0, 0.07, 45); lot.receiveShadow = true; lot.renderOrder = -4; lot.material.depthWrite = false; g.add(lot);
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
const cab = new T.Group(), shell = new T.Group(), trailer = new T.Group(), fronts = [], rollers = [];
scene.add(cab, trailer); cab.add(shell); // shell: the parts of the cab you would see from the inside
const paintMat = mat(PAINT[0]), tailMat = new T.MeshBasicMaterial({ color: 0x8c1d18 });
const wheel = (parent, x, z, wide = 0.5) => { const g = new T.Group(); g.position.set(x, 0.52, z); const r = new T.Group(); const tire = new T.Mesh(new T.CylinderGeometry(0.52, 0.52, wide, 14), M.tire); tire.rotation.z = Math.PI / 2; tire.castShadow = true; const hub = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, wide + 0.04, 6), M.chrome); hub.rotation.z = Math.PI / 2; r.add(tire, hub); g.add(r); parent.add(g); rollers.push(r); return g; };
{
  box(1.1, 0.35, 7, M.dark, 0, 0.85, 2.2, cab);
  box(2.4, 2.3, 2, paintMat, 0, 2.35, 2.9, shell); box(2.3, 0.75, 1.7, paintMat, 0, 3.8, 2.75, shell);        // sleeper and roof cap
  box(2.3, 1.9, 1.3, paintMat, 0, 2.15, 4.05, shell);                                                            // cab
  const wind = box(2.1, 0.85, 0.12, M.glass, 0, 2.75, 4.74, shell, false); wind.rotation.x = -0.18;
  for (const x of [-1.17, 1.17]) box(0.05, 0.75, 0.9, M.glass, x, 2.65, 4.1, shell, false);
  box(1.75, 1.15, 1.5, paintMat, 0, 1.65, 5.35, cab); box(1.35, 0.95, 0.1, M.chrome, 0, 1.6, 6.12, cab, false); // hood and grille
  box(2.4, 0.4, 0.35, M.chrome, 0, 0.72, 6.1, cab);
  for (const x of [-0.98, 0.98]) { box(0.5, 0.45, 1.4, paintMat, x, 1.25, 5.2, cab); box(0.36, 0.26, 0.1, new T.MeshBasicMaterial({ color: 0xfffbe0 }), x, 1.3, 5.95, cab, false); }
  for (const x of [-1.24, 1.24]) { const p = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 3.2, 8), M.chrome); p.position.set(x * 0.92, 3, 1.75); p.castShadow = true; cab.add(p); const k = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 1.5, 10), M.chrome); k.rotation.x = Math.PI / 2; k.position.set(x * 0.86, 0.9, 2.9); cab.add(k); box(0.3, 0.55, 0.12, M.dark, x * 1.15, 2.7, 4.68, cab); }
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
  const y = S.deck(p.x, p.z, p.h), nose = S.deck(p.x + Math.sin(p.h) * 5, p.z + Math.cos(p.h) * 5, p.h), tail = S.deck(p.x - Math.sin(p.th) * 9.5, p.z - Math.cos(p.th) * 9.5, p.th);
  cab.position.set(p.x, y + 0.1, p.z); cab.rotation.set(-Math.atan((nose - y) / 5), p.h, 0, 'YXZ'); trailer.position.set(p.x, y + 0.1, p.z); trailer.rotation.set(-Math.atan((y - tail) / 9.5), p.th, 0, 'YXZ');
  for (const w of fronts) w.rotation.y = p.steer; for (const r of rollers) r.rotation.x += p.v / 0.52 * dt;
  tailMat.color.set(braking ? 0xff3b2e : 0x8c1d18);
}
return { cab, shell, trailer, paintMat, dress, pose, trail: [], remove() { scene.remove(cab, trailer); } };
}
const mine = makeRig(), inside = makeCab(mine.cab, mine.paintMat, { mat, box, labelTexture }), skids = new Skids(scene, S);
const dress = () => mine.dress(G.paint, G.company, G.truckName);

/* reverse guide: where the back corners of the trailer are heading */
const marks = new T.InstancedMesh(new T.BoxGeometry(0.22, 0.03, 0.8), new T.MeshBasicMaterial({ color: 0xffe14a }), 28); marks.frustumCulled = false; scene.add(marks);
const ob = new T.Object3D();
function drawGuide(t) {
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
// Dragging the open part of the screen looks around. It eases back when let go.
const gaze = { on: false, id: null, x: 0, y: 0, yaw: 0, tilt: 0, fromYaw: 0, fromTilt: 0 };
const mayLook = () => playing && camMode !== 'top';
{
  const pad = $('pad');
  const THROW = 72, grab = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch { /* already lifted */ } };
  const center = () => { thumb.on = false; thumb.id = null; thumb.value = 0; };
  // The newest touch always takes the wheel, so a touch iOS never ended cannot lock it.
  pad.addEventListener('pointerdown', e => { thumb.on = true; thumb.id = e.pointerId; thumb.x = e.clientX; thumb.value = 0; grab(pad, e); wakeSound(); });
  // Past full turn the center follows the thumb, so sliding back responds right away.
  pad.addEventListener('pointermove', e => { if (!thumb.on || e.pointerId !== thumb.id) return; thumb.x = S.clamp(thumb.x, e.clientX - THROW, e.clientX + THROW); thumb.value = (e.clientX - thumb.x) / THROW; });
  const up = e => { if (e.pointerId === thumb.id) center(); };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, up);
  for (const id of ['gas', 'brake', 'horn']) {
    const b = $(id), set = v => { press[id] = v; b.classList.toggle('on', v); };
    b.addEventListener('pointerdown', e => { set(true); grab(b, e); wakeSound(); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => set(false));
  }
  const view = $('view');
  view.addEventListener('pointerdown', e => { if (!mayLook()) return; Object.assign(gaze, { on: true, id: e.pointerId, x: e.clientX, y: e.clientY, fromYaw: gaze.yaw, fromTilt: gaze.tilt }); grab(view, e); wakeSound(); });
  view.addEventListener('pointermove', e => { if (!gaze.on || e.pointerId !== gaze.id) return; const far = Math.min(innerWidth, 900), wide = camMode === 'cab' ? 2.3 : Math.PI; gaze.yaw = S.clamp(gaze.fromYaw + (e.clientX - gaze.x) / far * 5, -wide, wide); gaze.tilt = S.clamp(gaze.fromTilt + (e.clientY - gaze.y) / innerHeight * 1.2, -0.45, 0.45); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) view.addEventListener(n, e => { if (e.pointerId === gaze.id) { gaze.on = false; gaze.id = null; } });
  // iOS can drop the end of a touch. The list of fingers still down is always right, so check it on every touch.
  const fingers = e => {
    const down = el => [...e.touches].some(q => el.contains(q.target));
    if (thumb.on && !down(pad)) center();
    if (gaze.on && !down(view)) gaze.on = false;
    for (const id of ['gas', 'brake', 'horn']) if (press[id] && !down($(id))) { press[id] = false; $(id).classList.remove('on'); }
  };
  for (const n of ['touchstart', 'touchend', 'touchcancel']) document.addEventListener(n, fingers, { capture: true, passive: true });
  // Stops the iOS magnifier and text selection on a long press. The top buttons and CB list need their taps, so they are left out.
  for (const el of [$('view'), $('hud')]) el.addEventListener('touchstart', e => { if (e.cancelable && !e.target.closest('#tools, #cbs')) e.preventDefault(); }, { passive: false });
  addEventListener('blur', letGo);
  $('gear').addEventListener('pointerdown', () => shift());
  $('gear').addEventListener('click', e => { if (e.detail === 0) shift(); });
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (/^(Arrow|Space)/.test(e.code) && playing) e.preventDefault(); if (e.repeat) return; keys[e.code] = true; if (!playing) return; if (e.code === 'KeyR') shift(); if (e.code === 'KeyC') nextCam(); if (e.code === 'Escape') openPause(); });
  addEventListener('keyup', e => { keys[e.code] = false; });
  for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
}
function letGo() { Object.assign(press, { gas: false, brake: false, horn: false }); for (const id in press) $(id).classList.remove('on'); thumb.on = false; thumb.id = null; thumb.value = 0; gaze.on = false; for (const k in keys) keys[k] = false; }
function shift() { if (Math.abs(t.v) > 2.5) return toast('Slow down to change direction'); t.gear *= -1; camMode = t.gear < 0 ? 'top' : 'chase'; if (t.gear < 0 && !G.seen.back) { G.seen.back = 1; toast(G.assist === 'easy' ? 'Slide toward where you want the back of the trailer to go' : 'The trailer swings opposite to the way you steer', 4500); } showGear(); }
const showGear = () => { $('gD').classList.toggle('on', t.gear > 0); $('gR').classList.toggle('on', t.gear < 0); };

/* ---------- sound (the sounds themselves are in sounds.js) ---------- */
Snd.useSetting(() => G.sound);
const wakeSound = Snd.wake, blip = Snd.blip, hornLevel = Snd.hornLevel, myHorn = new Snd.Horn();
let nextBeep = 0, surpriseIn = 4 + Math.random() * 8, lastSurprise = '', rolling = false, coast = 0, demo = null;
// Over the backup beeps, a random sound every 4 to 12 seconds of backing up. The other driver hears it too.
function surprise() {
  const list = Snd.SURPRISES.filter(q => q !== lastSurprise), id = lastSurprise = list[Math.floor(Math.random() * list.length)];
  surpriseIn = 4 + Math.random() * 8; Snd.shot(id, 0.6); if (G.code) link.send({ t: 'fx', id });
}
const revs = v => v < 0.3 ? 0 : 0.25 + v % 6.5 / 6.5 * 0.75;
function sounds(dt) {
  const v = Math.abs(t.v), moving = playing && v > 0.15;
  myHorn.kind = G.horn; myHorn.set(playing && (press.horn || !!keys.KeyH));
  let rpm = revs(v), gas = input.gas, on = playing && G.sound;
  if (demo) { demo.at += dt; const d = demo.at; rpm = d < 0.5 ? 0 : d < 1.4 ? (d - 0.5) / 0.9 : Math.max(0, 1 - (d - 1.7) / 0.7); gas = d > 0.5 && d < 1.7 ? 1 : 0; on = G.sound; if (d > 2.7 || playing) demo = null; }
  Snd.engine(G.engine, rpm, gas, on);
  coast = moving && t.gear > 0 && v > 9 && !press.gas && input.gas < 0.05 ? coast + dt : 0; Snd.jakeBrake(coast > 0.2 && G.sound, rpm); // lets off the gas above 20 mph. Sound only.
  if (moving && t.gear < 0) {
    if (Snd.running() && Snd.time() > nextBeep) { blip(1150, 0.32, 0.03); nextBeep = Snd.time() + 0.95; }
    surpriseIn -= dt; if (surpriseIn <= 0) surprise();
  }
}

/* ---------- game flow ---------- */
let playing = false, camMode = 'chase', settled = 0, lastBump = 0, toastTimer;
function toast(m, ms = 2200) { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), ms); }
const driven = m => { const q = m / 1609 * 4; return (q < 100 ? q.toFixed(1) : Math.round(q).toLocaleString('en-US')) + ' mi'; };
const odoOf = d => d.id === G.me ? G.odo : Math.max(d.odo || 0, mates.get(d.id)?.odo || 0), companyOdo = () => C ? C.drivers.reduce((a, d) => a + odoOf(d), 0) : G.odo;
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const sheets = ['setup', 'join', 'board', 'pause', 'crew', 'atlas', 'shop'];
function show(id) { for (const s of sheets) $(s).hidden = s !== id; playing = !id; $('hud').hidden = !!id; $('cbs').hidden = true; if (id) $('toast').classList.remove('on'); letGo(); before = null; if (!id) last = 0; }
const nextCam = () => { const o = ['chase', 'cab', 'top']; camMode = o[(o.indexOf(camMode) + 1) % 3]; if (camMode !== 'top' && !G.seen.look) { G.seen.look = 1; toast(touch ? 'Drag the open part of the screen to look around' : 'Drag the view to look around', 4000); } };

function setTarget() { const j = G.job; target.visible = !!j; if (j) { const s = siteOf(j.to), p = S.toWorld(s, S.BAYS[j.bay], 0); target.position.set(p.x, 0, p.z); target.rotation.y = s.h; } }

const offers = () => C ? C.offers[G.at] : freshBoard(G.at, G.runs * 3);
let result = null, asking = false;
function startJob(j) {
  asking = false; G.job = { ...j, health: j.health ?? 100 }; t.load = j.weight / 42; t.gear = 1; camMode = 'chase'; settled = 0; wakeSound(); showGear(); setTarget(); show(null); save();
  if (!G.seen.start) { G.seen.start = 1; toast(touch ? 'Left thumb steers. Hold Gas to go.' : 'Arrow keys to drive, R for reverse, H for horn', 5000); }
}
function openBoard(done = null) { result = done; asking = false; drawBoard(); show('board'); $('board').scrollTop = 0; }
const line = ([a, b, c]) => { const d = document.createElement('div'), k = document.createElement('dt'), v = document.createElement('dd'); k.textContent = a; v.textContent = b; if (c) d.className = c; d.append(k, v); return d; };
function drawBoard() {
  const here = siteOf(G.at), done = result, waiting = G.code && !link.up;
  $('bTitle').textContent = done ? done.grade.name : `Dispatch at ${label(here)}`;
  $('bSub').textContent = done ? `${done.job.cargo} delivered to ${here.name}` : `${G.company}, driver ${G.driver}`;
  $('bSum').replaceChildren(...(done ? [['Load pay', money(done.job.pay)], ...(done.grade.bonus ? [[done.grade.name + ' bonus', '+' + money(done.grade.bonus)]] : []), ...(done.lost ? [['Cargo damage', '-' + money(done.lost)]] : []), ['Company bank', money(G.money), 'tot']] : []).map(line));
  $('bSum').hidden = !done;
  $('bInvite').hidden = !(C && C.drivers.length < 2); $('bCode').textContent = pretty(G.code);
  $('loads').replaceChildren(...offers().map(j => {
    const b = document.createElement('button'); b.className = 'load'; b.disabled = waiting || asking;
    const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; b.append(e); };
    el('b', '', j.cargo); el('b', 'pay', money(j.pay)); el('span', '', `To ${label(siteOf(j.to))}`); el('span', '', `${(j.dist / 1609 * 4).toFixed(1)} mi, ${j.weight} tons`);
    b.onclick = () => { wakeSound(); if (!G.code) return startJob(j); if (link.send({ t: 'accept', id: j.id })) { asking = true; drawBoard(); setTimeout(() => { if (asking) { asking = false; drawBoard(); } }, 6000); } };
    return b;
  }));
  const tally = `${G.runs} delivered, ${G.perfect} perfect ${G.perfect === 1 ? 'dock' : 'docks'}, ${driven(companyOdo())} driven.`;
  $('bHint').textContent = waiting ? 'Waiting for signal. New loads open when you reconnect.' : asking ? 'Claiming that load...' : missed || (done || G.runs ? `Pick your next load. ${tally}` : 'Pick a load. A straight, centered dock earns up to $250 extra.');
}
function delivered(d) {
  const j = G.job, p = payFor(j, j.health, d);
  if (G.code) { G.pending = { t: 'deliver', id: j.id, health: j.health, side: d.side, angle: d.angle, total: p.total, perfect: p.grade.bonus === 250 }; link.send(G.pending); }
  G.money += p.total; G.runs++; if (p.grade.bonus === 250) G.perfect++; G.at = j.to; G.job = null; t.v = 0; setTarget(); save(); report(true);
  [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.3, 0.06, 'triangle'), i * 120));
  openBoard({ job: j, ...p });
}
const WALLS = { edge: 'That is the edge of the map for now', closed: 'This road opens in a later update', bridge: 'Too low for trucks! Back out the way you came.' };
function bump(r, now) {
  if (r.jack) { if (now - lastBump > 1200) toast('Trailer is folded too tight. Pull forward to straighten out.', 3000); lastBump = now; return; }
  if (r.hit === 'truck') { if (now - lastBump > 900) { toast('You bumped your teammate'); blip(90, 0.25, 0.15, 'sawtooth'); shake = 0.3; } lastBump = now; return; }
  if (WALLS[r.hit] && r.speed <= 3) { if (now - lastBump > 1500) toast(WALLS[r.hit], 3000); lastBump = now; return; }
  if (r.speed > 0.9) { const dmg = Math.min(40, Math.round(r.speed * 2.2)); if (G.job) G.job.health = Math.max(20, G.job.health - dmg); toast(G.job ? `Bump! Cargo at ${G.job.health}%` : 'Bump!'); blip(70, 0.35, 0.25, 'sawtooth'); shake = Math.min(1, r.speed / 8); }
  else if (now - lastBump > 1500 && r.speed > 0.25) toast(WALLS[r.hit] || 'Touching something. Change direction.', 3000);
  lastBump = now;
}
const NOTES = { easy: 'Slide toward where the trailer should go. The cab steers itself to get it there.', lines: 'You steer the front wheels. Yellow marks show where the trailer is heading.', pro: 'You steer the front wheels with no marks.' };
function openPause() {
  $('pStats').textContent = `${G.company}: ${money(G.money)} in the bank, ${G.runs} delivered. You have driven ${driven(G.odo)}.`;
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
  Object.assign(t, S.towSpot(t, G.job && siteOf(G.job.to)));
  camMode = 'chase'; showGear(); snap = true; show(null); save();
};

$('paint').replaceChildren(...PAINT.map((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.background = p; b.setAttribute('aria-label', ['Red', 'Blue', 'Gold', 'Green', 'Black', 'Purple'][i]); b.setAttribute('aria-pressed', p === G.paint); b.onclick = () => { G.paint = p; for (const q of $('paint').children) q.setAttribute('aria-pressed', q === b); dress(); }; return b; }));

/* ---------- sound shop ---------- */
const sendKit = () => link.send({ t: 'kit', horn: G.horn, engine: G.engine });
function pick(kind, id) {
  G[kind] = id; wakeSound(); if (G.code) { G.kit = true; sendKit(); } save(); drawShop();
  if (kind === 'engine') demo = { at: 0 }; else { sample.kind = id; sample.set(false); sample.set(true); clearTimeout(sampleEnd); sampleEnd = setTimeout(() => sample.set(false), Snd.HORNS[id].hold ? 900 : 60); }
}
const sample = new Snd.Horn(); let sampleEnd;
function drawShop() {
  $('shopNote').textContent = G.sound ? 'Tap one to hear it and put it on your truck.' : 'Sound is off, so these are silent. Turn it on from the pause screen.';
  for (const [kind, all] of [['engine', Snd.ENGINES], ['horn', Snd.HORNS]]) $(kind + 's').replaceChildren(...Snd.GROUPS.map((g, i) => {
    const row = document.createElement('div'), h = document.createElement('span'); row.className = 'picks'; h.textContent = g; row.append(h);
    for (const [id, q] of Object.entries(all)) if (q.group === i) { const b = document.createElement('button'); b.type = 'button'; b.textContent = q.name; b.dataset.id = id; b.setAttribute('aria-pressed', G[kind] === id); b.onclick = () => pick(kind, id); row.append(b); }
    return row;
  }));
}
$('shopOpen').onclick = () => { wakeSound(); drawShop(); show('shop'); $('shop').scrollTop = 0; };
$('shopBack').onclick = () => { demo = null; sample.set(false); openPause(); };

/* pop-up when the other driver delivers */
let newsTimer;
function news(m) {
  const d = C?.drivers.find(q => q.id === m.id), to = siteOf(m.to); if (!d || !to) return;
  $('nWho').textContent = `${d.name} delivered ${m.cargo.toLowerCase()}`; $('nPay').textContent = '+' + money(m.pay); $('nHow').textContent = `${m.grade} at ${to.name}`;
  $('news').classList.toggle('best', m.grade === 'Perfect dock'); $('news').classList.add('on'); clearTimeout(newsTimer); newsTimer = setTimeout(() => $('news').classList.remove('on'), 6000);
  (m.grade === 'Perfect dock' ? [784, 988, 1175, 1568] : [784, 1175]).forEach((f, i) => setTimeout(() => blip(f, 0.25, 0.05, 'triangle'), i * 110));
}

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
  G.odo = Math.max(G.odo, me.odo || 0);
  if (G.kit && me.horn === G.horn && me.engine === G.engine) G.kit = false;
  if (!G.kit) { G.horn = me.horn || G.horn; G.engine = me.engine || G.engine; }
  if (redress) dress();
  try { localStorage.setItem(KEY + '-company', JSON.stringify(c)); } catch { /* storage is off */ }
  for (const d of c.drivers) if (d.id !== G.me) mate(d);
  save(); refresh();
}
function refresh() { if (!$('board').hidden) drawBoard(); if (!$('crew').hidden) drawCrew(); }
function hear(m) {
  if (m.t === 'hello' || m.t === 'state') {
    if (m.t === 'hello') {
      if (m.v > APP) { let again = false; try { again = sessionStorage.getItem('fresh') === String(m.v); sessionStorage.setItem('fresh', m.v); } catch { again = true; } if (!again) { save(); location.reload(); return; } }
      tries = 0;
      if (m.missed?.length) { const who = [...new Set(m.missed.map(l => l.driver))].join(' and '), n = m.missed.length; missed = `While you were away, ${who} delivered ${n} ${n === 1 ? 'load' : 'loads'} for ${money(m.missed.reduce((a, l) => a + l.amount, 0))}.`; if (playing) toast(missed, 5000); setTimeout(() => { missed = ''; }, 60000); }
      if (G.pending) link.send(G.pending);
      if (G.kit) sendKit();
    }
    const before = online; online = m.online; takeCompany(m.c); if (m.t === 'hello') report(true);
    for (const id of online) if (id !== G.me && !before.includes(id) && m.t === 'state') { toast(`${mates.get(id)?.d.name} is on the road`); report(true); }
  } else if (m.t === 'pos') { const q = mates.get(m.id); if (q) { q.track.add(m.p, m.s, performance.now()); q.heard = performance.now(); q.horn = !!(m.p[7] & 1); q.odo = Math.max(q.odo || 0, m.p[9] || 0); } }
  else if (m.t === 'fx') { const q = mates.get(m.id); if (q && live(q)) Snd.shot(m.fx, 0.6, q.away); }
  else if (m.t === 'drop') news(m);
  else if (m.t === 'cb') { const q = mates.get(m.id); if (q) { toast(`${q.d.name}: ${CB[m.i]}`, 4000); blip(620, 0.09, 0.05); setTimeout(() => blip(820, 0.12, 0.05), 90); } }
  else if (m.t === 'no') { asking = false; toast(m.why); refresh(); }
  else if (m.t === 'down') { online = []; for (const q of mates.values()) q.horn = false; if (m.code === 4001) toast('Your driver was opened on another phone', 6000); else if (m.code === 4004) toast('This company no longer has your driver', 6000); refresh(); }
}

/* teammates' trucks */
function tag(name) { const map = labelTexture(384, 96, (x, w, h) => { x.fillStyle = '#0a6248'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 22); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, name, w - 50, 54); x.fillText(name, w / 2, h / 2 + 5); }); const o = new T.Sprite(new T.SpriteMaterial({ map, depthTest: false, fog: false })); scene.add(o); return o; }
function mate(d) {
  let q = mates.get(d.id); const look = [d.paint, C.name, d.truckName, d.name].join('|');
  if (!q) { q = { rig: makeRig(), track: new Net.Track(), sound: new Snd.Horn(), heard: -1e9 }; mates.set(d.id, q); }
  if (q.look !== look) { q.look = look; q.rig.dress(d.paint, C.name, d.truckName); if (q.tag) { q.tag.material.map.dispose(); scene.remove(q.tag); } q.tag = tag(d.name); }
  q.sound.kind = d.horn || 'air'; q.d = d; return q;
}
const live = q => online.includes(q.d.id) && performance.now() - q.heard < 25000;
function moveMates(dt) {
  const now = performance.now();
  for (const q of mates.values()) {
    const p = q.d.pos, on = live(q);
    q.now = (on && q.track.at(now)) || (p ? { x: p[0], z: p[1], h: p[2], th: p[3], v: 0, steer: p[5], gear: p[6], flags: 0 } : null);
    q.rig.cab.visible = q.rig.trailer.visible = q.tag.visible = !!q.now; if (!q.now) continue;
    q.rig.pose(q.now, dt, !!(q.now.flags & 2)); skids.lay(q.rig.trail, q.now, on && !!(q.now.flags & 8), clock);
    q.away = Math.hypot(q.now.x - t.x, q.now.z - t.z);
    const see = camera.position.distanceTo(q.rig.cab.position), size = Math.max(5, see * 0.13);
    q.tag.position.set(q.now.x, S.deck(q.now.x, q.now.z, q.now.h) + 6 + size * 0.14, q.now.z); q.tag.scale.set(size, size / 4, 1); q.tag.material.opacity = on ? 1 : 0.55;
    q.sound.set(on && q.horn && now - q.heard < 3000, q.away);
    if (on && q.now.gear < 0 && Math.abs(q.now.v) > 0.15 && q.away < 150 && now > (q.beep || 0)) { blip(1150, 0.32, 0.03 * hornLevel(q.away)); q.beep = now + 950; }
  }
}
const solidMates = () => [...mates.values()].filter(q => q.now && live(q) && q.now.flags & 4).map(q => q.now);

/* tell the others where this truck is: often when close together, seldom when far apart or parked */
let sent = 0, sentKey = '', wasHorn = false;
function report(keep = false) {
  if (!link.up) return;
  const now = performance.now(), horn = press.horn || !!keys.KeyH, on = playing && horn && G.sound, near = [...mates.values()].some(q => live(q) && q.away < 350);
  const p = [t.x, t.z, t.h, t.th, playing ? t.v : 0, t.steer].map(v => Math.round(v * 1000) / 1000).concat(t.gear, (on ? 1 : 0) | (playing && input.brake > 0.1 ? 2 : 0) | (playing ? 4 : 0) | (playing && skidding ? 8 : 0), G.job?.health ?? 100, Math.round(G.odo)), key = p.join();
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
  G.code = out.code; G.me = out.me; G.pending = null; asking = false; G.odo = me.odo || 0; if (hired) { G.kit = false; G.horn = me.horn || 'air'; G.engine = me.engine || 'stock'; } if (hired) { G.job = null; G.at = me.at; t = me.pos ? { x: me.pos[0], z: me.pos[1], h: me.pos[2], th: me.pos[3], v: 0, steer: 0, gear: 1, load: 0.6 } : S.newTruck(me.at, (out.company.drivers.length - 1) % 2 ? -6 : 6); snap = true; showGear(); }
  takeCompany(out.company); history.replaceState(null, '', location.pathname); link.open(G.code, G.me);
  if (hired) G.job ? openPause() : openBoard();
}
$('form').onsubmit = async e => {
  e.preventDefault(); document.activeElement?.blur(); scrollTo(0, 0); wakeSound();
  const n = { company: $('fCo').value.trim() || G.company || 'Two Brothers Freight', driver: $('fDr').value.trim() || 'Driver', truckName: $('fTr').value.trim() || 'Big Red', paint: G.paint, horn: G.horn, engine: G.engine }, online_ = setupFor === 'share' || (setupFor === 'new' && canJoin);
  if (setupFor === 'edit' && G.code) { if (!link.send({ t: 'me', ...n })) { $('sErr').textContent = 'No connection right now. Try again in a moment.'; return; } return back(); }
  if (setupFor === 'hire' || online_) {
    $('sGo').disabled = true; $('sErr').textContent = 'Connecting...';
    try {
      if (setupFor === 'hire') enter(await Net.join(joinCode, n), true);
      else { const out = await Net.startCompany({ ...n, solo: { money: G.money, runs: G.runs, perfect: G.perfect, at: G.at, odo: G.odo } }); const lost = G.job; G.job = null; enter(out, false); openBoard(); if (lost) toast('Shared company created. Pick a load from the new board.', 4000); }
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
  $('cName').textContent = C.name; $('cSub').textContent = `${money(G.money)} in the bank, ${G.runs} delivered, ${G.perfect} perfect ${G.perfect === 1 ? 'dock' : 'docks'}, ${driven(companyOdo())} driven`; $('cCode').textContent = pretty(G.code); $('cLeave').textContent = 'Leave company'; 
  $('cDrivers').replaceChildren(...C.drivers.map(d => line([`${d.name}${d.id === G.me ? ' (you)' : ''}, ${online.includes(d.id) ? 'online' : 'offline'}`, `${d.runs} ${d.runs === 1 ? 'load' : 'loads'}, ${d.perfect} perfect, ${money(d.earned)}, ${driven(odoOf(d))}`])));
  $('cLog').replaceChildren(...C.log.slice(0, 15).map(l => line([`${l.driver} ${l.what}`, (l.amount ? '+' + money(l.amount) + ', ' : '') + ago(l.at)])));
}
$('cb').onclick = () => { $('cbs').hidden = !$('cbs').hidden; };
$('cbs').replaceChildren(...CB.map((w, i) => { const b = document.createElement('button'); b.textContent = w; b.onclick = () => { $('cbs').hidden = true; toast(link.send({ t: 'cb', i }) ? (online.length > 1 ? `You: ${w}` : 'Nobody else is on the road') : 'No signal'); }; return b; }));

document.addEventListener('visibilitychange', () => { if (document.hidden) { if (playing) openPause(); Snd.sleep(); if (G.code) { report(true); link.hang(); } } else if (G.code && !link.stopped) link.dial(); });
addEventListener('online', () => link.dial());
addEventListener('pagehide', () => { if (!leaving) save(); });

/* ---------- on-screen info ---------- */
const mapX = $('map').getContext('2d'), atlasX = $('atlasMap').getContext('2d'); let wide = false;
const roadPath = S.EDGES.map(e => { const p = new Path2D(); e.pts.forEach((q, i) => { if (i % 3 === 0 || i === e.pts.length - 1) p.lineTo(q.x, q.z); }); return { e, p, x0: Math.min(...e.pts.map(q => q.x)), x1: Math.max(...e.pts.map(q => q.x)), z0: Math.min(...e.pts.map(q => q.z)), z1: Math.max(...e.pts.map(q => q.z)) }; });
function paintMap(c, W, H, cx, cz, k, dot) { // center, pixels per meter, marker size
  const X = x => W / 2 + (x - cx) * k, Y = z => H / 2 + (z - cz) * k, hx = W / 2 / k, hz = H / 2 / k;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(k, 0, 0, k, W / 2 - cx * k, H / 2 - cz * k); c.lineCap = c.lineJoin = 'round';
  for (const pass of [0, 1]) for (const r of roadPath) { if (r.x1 < cx - hx || r.x0 > cx + hx || r.z1 < cz - hz || r.z0 > cz + hz) continue; const big = r.e.kind === 'interstate', small = ['street', 'lane', 'local'].includes(r.e.kind); if (pass !== (small ? 0 : 1)) continue; c.strokeStyle = big ? '#c8322b' : small ? '#c3cbc7' : '#7f8b86'; c.lineWidth = Math.max(big ? 24 : small ? 11 : 16, (big ? 6 : small ? 2.5 : 4.5) * dot / 10 / k); c.stroke(r.p); }
  c.setTransform(1, 0, 0, 1, 0, 0);
  const goal = G.job && siteOf(G.job.to);
  for (const s of S.SITES) { const on = goal === s, p = S.toWorld(s, 0, 25); let x = X(p.x), y = Y(p.z); const off = x < 0 || y < 0 || x > W || y > H; if (off && !on) continue; if (on) { x = S.clamp(x, dot * 1.2, W - dot * 1.2); y = S.clamp(y, dot * 1.2, H - dot * 1.2); } c.fillStyle = on ? '#f0651f' : '#0a6248'; c.strokeStyle = '#fff'; c.lineWidth = dot * 0.25; c.beginPath(); c.arc(x, y, on ? dot * 1.15 : dot * 0.75, 0, 7); c.stroke(); c.fill(); }
  for (const q of mates.values()) if (q.now) { const x = S.clamp(X(q.now.x), dot, W - dot), y = S.clamp(Y(q.now.z), dot, H - dot); c.fillStyle = q.d.paint; c.globalAlpha = live(q) ? 1 : 0.5; c.strokeStyle = '#fff'; c.lineWidth = dot * 0.4; c.beginPath(); c.arc(x, y, dot * 0.85, 0, 7); c.stroke(); c.fill(); c.globalAlpha = 1; }
  c.save(); c.translate(X(t.x), Y(t.z)); c.rotate(Math.PI - t.h); c.fillStyle = '#17231f'; c.strokeStyle = '#fff'; c.lineWidth = dot * 0.3; c.beginPath(); c.moveTo(0, -dot * 1.4); c.lineTo(dot, dot * 1.1); c.lineTo(-dot, dot * 1.1); c.closePath(); c.stroke(); c.fill(); c.restore();
  return { X, Y };
}
const drawMap = () => paintMap(mapX, 208, 192, t.x, t.z, 0.17, 10);
function drawAtlas() {
  const el = $('atlasMap'), d = Math.min(devicePixelRatio, 2), W = el.width = el.clientWidth * d, H = el.height = el.clientHeight * d;
  const box = wide ? [-3560, 640, -1840, 3060] : [t.x - 420, t.x + 420, t.z - 330, t.z + 330], k = Math.min(W / (box[1] - box[0]), H / (box[3] - box[2])) * 0.94;
  const { X, Y } = paintMap(atlasX, W, H, (box[0] + box[1]) / 2, (box[2] + box[3]) / 2, k, 8 * d);
  const used = [], put = (text, x, y, size, color) => { atlasX.font = `900 ${size * d}px Overpass, Arial`; const w = atlasX.measureText(text).width, a = S.clamp(x, w / 2 + 6 * d, W - w / 2 - 6 * d), q = [a - w / 2, y - size * d, a + w / 2, y + 4 * d]; if (used.some(u => q[0] < u[2] && q[2] > u[0] && q[1] < u[3] && q[3] > u[1]) || y < size * d || y > H) return; used.push(q); atlasX.textAlign = 'center'; atlasX.lineWidth = 4 * d; atlasX.strokeStyle = '#f3f6f1'; atlasX.strokeText(text, a, y); atlasX.fillStyle = color; atlasX.fillText(text, a, y); };
  for (const q of mates.values()) if (q.now) put(q.d.name, X(q.now.x), Y(q.now.z) - 13 * d, 14, '#17231f');
  const goal = G.job?.to; for (const s of [...S.SITES].sort((a, b) => (b.id === goal) - (a.id === goal))) { const p = S.toWorld(s, 0, 25); put(s.name, X(p.x), Y(p.z) + 24 * d, 13, s.id === goal ? '#b8440b' : '#0a6248'); }
  if (wide) put('PRINCETON', X(S.TOWN.x + 150), Y(S.TOWN.z - 340), 18, '#17231f'), put('TIMBER RIDGE', X(S.TOWN.x + 1600), Y(S.TOWN.z + 2560), 14, '#17231f'); else { const named = new Set(); for (const e of [...S.EDGES].sort((a, b) => b.len - a.len)) { if (named.has(e.label)) continue; const m = e.pts[e.pts.length >> 1], x = X(m.x), y = Y(m.z); if (x < 0 || y < 0 || x > W || y > H) continue; named.add(e.label); put(e.label, x, y + 4 * d, 12, '#4a5752'); } }
  $('aZoom').textContent = wide ? 'Zoom in' : 'Whole region';
}
$('map').onclick = () => { wide = false; show('atlas'); drawAtlas(); };
$('aZoom').onclick = () => { wide = !wide; drawAtlas(); }; $('aBack').onclick = () => show(null);
const miles = m => { const q = m / 1609 * 4; return q < 0.1 ? 'now' : `${q.toFixed(1)} mi`; };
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
  const turn = !yard && !r.back && r.turn && r.turn.in < 420 && r.turn;
  $('gName').textContent = r.back && !yard ? 'Turn around when safe' : turn ? `${turn.side} ${turn.on.startsWith('Exit') ? 'at' : 'on'} ${turn.on}` : s.name;
  $('gDist').textContent = yard ? 'Back into the green bay' : r.left < 60 ? 'Pull into the yard' : turn ? `${miles(turn.in)}, ${miles(r.left)} to go` : `${miles(r.left)}, on ${r.road}`;
  const d = S.dockState(t, s, G.job.bay), near = yard && t.gear < 0;
  $('dock').hidden = !near;
  if (near) { const set = (id, v, ok) => { $(id).textContent = v; $(id).className = ok ? 'ok' : ''; }; set('dSide', (Math.abs(d.side) * 3.28).toFixed(1) + ' ft', Math.abs(d.side) < 1.1); set('dAng', Math.abs(d.angle).toFixed(0) + '°', Math.abs(d.angle) < 7); set('dGap', Math.max(0, d.gap * 3.28).toFixed(0) + ' ft', d.gap < 1.1); }
}

/* ---------- camera ---------- */
const eye = new T.Vector3(), look = new T.Vector3(), wantEye = new T.Vector3(), wantLook = new T.Vector3(), wasEye = new T.Vector3(), wasLook = new T.Vector3(), aim = new T.Vector3(), seat = new T.Vector3(); let snap = true, shake = 0;
const lens = near => { if (camera.near !== near) { camera.near = near; camera.updateProjectionMatrix(); } }; // the dashboard is very close
// Eases toward a moving point. Exact for any frame length, so a dropped frame does not shift the truck on screen.
const follow = (p, was, want, rate, dt) => { const e = Math.exp(-dt * rate), g = (1 - e) / (dt * rate); for (const a of ['x', 'y', 'z']) { const d = want[a] - was[a]; p[a] = want[a] - d * g + (p[a] - was[a]) * e; } };
function moveCamera(dt, t) {
  const back = Math.exp(-dt * 7); if (!gaze.on || !mayLook()) { gaze.yaw *= back; gaze.tilt *= back; }
  lens(camMode === 'cab' ? 0.08 : 0.5);
  if (camMode === 'cab') { // bolted to the truck, so the dashboard never shakes against the view
    camera.position.copy(mine.cab.localToWorld(seat.set(...EYE))); if (shake > 0) { camera.position.y += Math.sin(shake * 60) * shake * 0.08; shake = Math.max(0, shake - dt * 2); }
    const y = gaze.yaw, x = gaze.tilt - 0.16, d = Math.cos(x) * 10; look.set(EYE[0] - Math.sin(y) * d, EYE[1] + Math.sin(x) * 10, EYE[2] + Math.cos(y) * d); mine.cab.localToWorld(look); eye.copy(camera.position); camera.lookAt(look); wasEye.set(0, 0, 0); return;
  }
  const yard = S.inYard(t.x, t.z), tall = camera.aspect < 0.9;
  if (camMode === 'top') { const c = S.trailerAt(t, t.gear < 0 ? (tall ? -9 : -13) : -3), d = [Math.sin(t.th), Math.cos(t.th)], y = tall ? 54 : 50; wantLook.set(c.x, 0, c.z); wantEye.set(c.x - d[0] * 7, y, c.z - d[1] * 7); }
  else { const mid = t.th + S.wrap(t.h - t.th) * 0.6, b = [Math.sin(mid), Math.cos(mid)], back = yard ? 21 : tall ? 25 : 21, up = yard ? 21 : 8.6; wantEye.set(t.x - b[0] * back, up, t.z - b[1] * back); wantLook.set(t.x + b[0] * (yard ? 6 : 13), 1, t.z + b[1] * (yard ? 6 : 13)); }
  const lift = S.deck(t.x, t.z, t.h); wantEye.y += lift; wantLook.y += lift;
  const rate = 4.5;
  if (snap) { eye.copy(wantEye); look.copy(wantLook); snap = false; } else if (dt > 0 && wasEye.lengthSq()) { follow(eye, wasEye, wantEye, rate, dt); follow(look, wasLook, wantLook, rate, dt); }
  if (dt > 0 || !wasEye.lengthSq()) { wasEye.copy(wantEye); wasLook.copy(wantLook); }
  camera.position.copy(eye); aim.copy(look);
  if (Math.abs(gaze.yaw) + Math.abs(gaze.tilt) > 0.001) { const c = Math.cos(gaze.yaw), n = Math.sin(gaze.yaw); for (const q of [camera.position, aim]) { const x = q.x - t.x, z = q.z - t.z; q.x = t.x + x * c - z * n; q.z = t.z + x * n + z * c; } camera.position.y = Math.max(lift + 2.2, camera.position.y + gaze.tilt * 22); } // circles the truck
  if (shake > 0) { camera.position.y += Math.sin(shake * 60) * shake * 0.5; shake = Math.max(0, shake - dt * 2); }
  camera.lookAt(aim);
}
function resize() { if (!$('atlas').hidden) setTimeout(drawAtlas, 50); const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, G.saver ? 1.25 : 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.9 ? 68 : 50; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);

/* ---------- main loop ---------- */
let last = 0, owed = 0, clock = 0, sinceSave = 0, frame = 0, undrawn = 0;
let skidding = false; // locked wheels: starts with hard braking above 15 mph and lasts until the stop or the brake is let go
function tick(dt, now) {
  const kb = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  input.steer = thumb.on ? thumb.value : kb ? S.clamp(input.steer + kb * dt * 3, -1, 1) : input.steer * Math.exp(-dt * 12);
  const ease = (v, on, up) => S.clamp(v + (on ? up : -8) * dt, 0, 1);
  input.gas = ease(input.gas, press.gas || keys.ArrowUp || keys.KeyW, 3.5); input.brake = ease(input.brake, press.brake || keys.ArrowDown || keys.KeyS || keys.Space, 6);
  const r = S.step(t, input, dt, G.assist === 'easy', solidMates()); if (r) bump(r, now); else G.odo += Math.abs(t.v) * dt;
  skidding = input.brake > 0.85 && Math.abs(t.v) > (skidding ? 0.4 : 6.7);
  if (r) rolling = false; else if (Math.abs(t.v) > 2.2) rolling = true; else if (rolling && Math.abs(t.v) < 0.05) { rolling = false; Snd.shot('hiss', 0.4); } // air brakes, once per stop
  if (G.job) { const d = S.dockState(t, siteOf(G.job.to), G.job.bay); settled = d.ok && Math.abs(t.v) < 0.2 ? settled + dt : 0; if (settled > 0.5) { settled = 0; delivered(d); } }
}
function pose(dt, t) {
  mine.pose(t, dt, input.brake > 0.1);
  sun.position.set(t.x - 45, 75, t.z - 38); sun.target.position.set(t.x, 0, t.z);
  ground.position.set(t.x, 0, t.z); showNear(t.x, t.z);
}
// The truck moves in fixed 60 Hz steps that rarely line up with the screen. Draw it part way between the last two.
let before = null;
function between(k) {
  const a = before; if (!a || Math.hypot(a.x - t.x, a.z - t.z) > 3) return t; // just placed or towed
  const mix = n => a[n] + (t[n] - a[n]) * k, turn = n => a[n] + S.wrap(t[n] - a[n]) * k;
  return { ...t, x: mix('x'), z: mix('z'), h: turn('h'), th: turn('th'), v: mix('v'), steer: mix('steer') };
}
export function render(dt = 0, seen = t) {
  pose(dt, seen); skids.lay(mine.trail, seen, playing && skidding, clock); moveMates(dt); skids.fade(clock); drawGuide(seen);
  const cabin = camMode === 'cab'; inside.group.visible = cabin; mine.shell.visible = !cabin; document.body.classList.toggle('cabin', cabin); if (cabin) inside.move(seen, revs(Math.abs(seen.v)), driven(G.odo), dt);
  moveCamera(dt, seen); if (playing) drawHud(); renderer.render(scene, camera);
}
function loop(now) {
  if (!window.rigHold) requestAnimationFrame(loop);
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; frame++;
  if (playing) { owed += dt; while (owed >= 1 / 60 && playing) { before = { ...t }; tick(1 / 60, now); owed -= 1 / 60; } sinceSave += dt; if (sinceSave > 5) { sinceSave = 0; save(); } }
  clock += dt; undrawn += dt; if (G.saver && frame % 2) return;
  if (!playing && !$('setup').hidden) { const a = clock * 0.12 + 0.7 + t.h; pose(0, t); moveMates(dt); camera.position.set(t.x + Math.sin(a) * 19, 6.5, t.z + Math.cos(a) * 19); camera.lookAt(t.x, 2, t.z); marks.visible = false; inside.group.visible = false; mine.shell.visible = true; renderer.render(scene, camera); snap = true; }
  else render(undrawn, playing ? between(owed * 60) : t);
  report(); sounds(undrawn); undrawn = 0;
}
await Promise.race([Promise.all(['600 20px Overpass', '900 20px Overpass'].map(f => document.fonts.load(f))).catch(() => 0), new Promise(r => setTimeout(r, 2500))]);
resize(); showNear = buildWorld(scene, S, words); buildDepots(); dress(); showGear(); setTarget();
const invited = location.hash.slice(1).toUpperCase().replace(Net.LETTERS, '');
if (C) { for (const d of C.drivers) if (d.id !== G.me) mate(d); }
if (G.code && !(invited.length === 8 && invited !== G.code)) { link.open(G.code, G.me); canJoin = true; G.job ? openPause() : C ? openBoard() : openPause(); }
else {
  if (G.company) G.job ? openPause() : openBoard(); else openSetup('new');
  Net.ping().then(ok => { canJoin = ok; if (!ok) return; if (invited.length === 8) return openJoin(invited); if (!$('setup').hidden && setupFor === 'new') $('sJoin').hidden = false; if (!$('pause').hidden) openPause(); });
}
window.rig = { shot(a, b) { pose(0, t); showNear(...[a[0], a[2]]); marks.visible = target.visible = false; camera.position.set(...a); camera.lookAt(...b); renderer.render(scene, camera); }, info: () => ({ ...renderer.info.render }), S, G, link, mates, live, report, get C() { return C; }, get online() { return online; }, get t() { return t; }, input, press, thumb, tick, render, get cam() { return camMode; }, set cam(v) { camMode = v; snap = true; }, myHorn, hornLevel, gaze, skids, inside, camera, get skidding() { return skidding; }, Snd, sample, get odo() { return G.odo; }, hurry() { surpriseIn = 0; }, get surprise() { return lastSurprise; }, get playing() { return playing; }, onScreen() { const p = mine.cab.position.clone().project(camera); return [p.x * innerWidth / 2, p.y * innerHeight / 2]; } };
requestAnimationFrame(loop);
