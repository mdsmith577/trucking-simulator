import * as T from './three.module.min.js';
import * as S from './sim.js';
import * as Gears from './gears.js';
import { HARD, ROLES, TYPES, bayless, freshBoard, frozen, goalOf, isLoaded, keepHeld, label, leaves, makeLoad, named, payFor, shares, siteOf, span, tidy, towTrailer, worth } from './loads.js';
import { buildWorld } from './world.js';
import * as Net from './net.js';
import * as Snd from './sounds.js';
import * as Voice from './voice.js';
import { Skids } from './skids.js';
import { makeCab } from './cab.js';
import * as Saves from './saves.js';
import { Arrival, outdoors } from './arrival.js';
import { check, drawFresh, drawHome, foldHome, homeScreen, openFresh, openManage, paintHome, stayHome } from './home.js';
import { Sky } from './sky.js';
import { LIGHTS, START, dateText, hourOf, lightAt, lightOf, lightsOn, timeText } from './clock.js';
import * as Cost from './costs.js';
import * as Goal from './goals.js';
import { KINDS, UNLOCKS, chance, win } from './unlocks.js';
import { Weird } from './weird.js';
import { FINES, WORLD } from './living.js';
import { STEP, Traffic, ranRed } from './traffic.js';
import { Cars } from './cars.js';
import { Props } from './props.js';
import * as Wx from './weather.js';
import { Storm, frost, shine } from './storm.js';
import { PAVED, Thunder, Wet } from './wet.js';
import * as Talk from './speech.js';
import * as Guide from './guide.js';
import * as Facts from './facts.js';
import { Offer } from './refuel.js';
import { APP, DATE, VERSION } from './version.js';
import * as Hq from './hq.js';
import { Room, THINGS } from './room.js';
import { Patio } from './patio.js';
import * as Toss from './toss.js';
import { FEATURES, LESSONS, lessonOf } from './help.js';
import * as Parcels from './parcels.js';
import { Errand, Rounds } from './rounds.js';
import { FIRST, PAINT, PAINTS, SALE, about as truckOf, trait, typeOf } from './trucks.js';
import * as Fleet from './fleet.js';
import { BARE, LOADS, Load, lookOf, warm } from './cargo.js';
import { Rolloff } from './autos.js';
import { Body, Glow, fitHubs, fixedMat, lampMat, setAxles, spotsOf } from './rigs.js';
import { Skin, vanArt } from './livery.js';
import { trailerArt, bandArt } from './stickers.js';
import { BAY, againBay, bay, bayColor, bayDo, bayTab, bayTruck, bayTry, bayWait, closeBay, desk, drawBay, drawGarage, garageScreen, goGarage, goSlot, inBay, leaveBay, lookAtBay, ours, refuseBay, tryPart } from './bay.js';
import { COLORS, PARTS, SLOTS, cleanLook, cleanParts, lookKey, partsIn, secondOf, tintOf } from './parts.js';
import { Fade, ahead, country } from './fade.js';
import { MOMENTS, Moments, hush, momentOf } from './moments.js';
import { Windmills } from './windmills.js';
import { River } from './river.js';
import { ISLE, SHORE } from './moline.js';
import { all } from './cities.js';
import { EAST_X, EDGE, NORTH_Z, shade, wilds } from './land.js';
import { Nature } from './nature.js';
import { pauseScreen } from './pause.js';
import { Tint } from './tint.js';
import { MOODS, QUICK, SHOW, Tour } from './tour.js';
import { dropFingers, feel, fingers, gaze, keys, mind, press, thumb } from './touch.js';

const $ = id => document.getElementById(id);
const touch = matchMedia('(pointer:coarse)').matches;

/* ---------- the game being played. The three saved games are kept in saves.js ---------- */
const BLANK = { company: '', driver: '', truckName: '', paint: PAINT[0], money: 0, runs: 0, perfect: 0, at: 'home', job: null, truck: null, assist: 'easy', manual: false, sound: true, silly: false, odd: true, saver: false, rumble: 2, voice: true, cargo: true, light: 'game', dome: true, quiet: true, moments: true, learned: {}, seen: {}, code: null, me: null, pending: null, engine: 'stock', horn: 'air', kit: false, odo: 0, trailers: [], parked: 0, taken: 0, aim: null, hold: null, spot: null, time: START, knocks: 0, dry: null, breaks: null, rent: null, fed: 0, rested: 0, earned: null, tally: null, badges: null, mark: null, goals: null, weird: null, wear: [], world: {}, hits: 0, reds: 0, wx: 0, hq: null, toss: null, type: FIRST, ride: null, first: null, fleet: null, bought: 0, look: null, parts: null, trailer: null, art: null, drawn: 0, designs: null, saved: 0, round: null, rounds: 0, owe: [], stop: null }; // round, rounds: a solo game's parcel route, see parcels.js. owe: houses done that the server has not counted yet, { n, i }. stop: a house picked on the map, { n, i }
// type, ride, first, fleet, bought: the truck being driven and the company's trucks in a solo game, see fleet.js. In a shared game the trucks are C.fleet.
// knocks, dry, breaks: fuel and wear, see costs.js. rent: the last day it was paid in a solo game. The server owns dry, breaks, rent and fed in a shared one. fed, rested: how long food and a nap last, see costs.js. earned, tally, badges, mark, goals: a solo game's goals, see goals.js. weird: its unlocks, see unlocks.js. wear: the ones this driver has on. odd: the switch for all of them. world: the Living world switches, shared by the three games, see living.js: true, false, or missing until this driver was asked. hits, reds: cars hit and red lights run so far
// hq: a solo game's headquarters, see hq.js. In a shared game it is C.hq. toss: a solo game of cornhole, see toss.js. In a shared game it is C.toss.
// wx: what a solo game's weather follows from, see weather.js. In a shared game the server's is used.
// // time: the game clock, in minutes. The server owns it in a shared game. hold: the next pickup in a solo game. spot: a place picked on the map, { x, z }. trailers: the parked ones in a solo game, parked: how many so far, taken: loads taken, aim: the parked trailer to head for. odo: meters driven. kit: a sound choice the server has not heard yet
let slot = 0; // the game being played, 1 to 3. 0 on the home screen: nothing is saved or connected then, and G is only the truck in the picture.
let G = structuredClone(BLANK), C = null; // C: the shared company, as last heard from the server
let t = S.newTruck(G.at);
const save = () => { if (!slot) return; G.truck = { ...t, v: 0 }; Saves.save(slot, G); };

/* ---------- scene ---------- */
const renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true, stencil: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(55, 1, 0.5, 1600);
const sky = new Sky(scene); // the sky, sun, moon and headlights are in sky.js

const mat = (color, extra) => new T.MeshLambertMaterial({ color, flatShading: true, ...extra });
const M = { asphalt: mat(0x555a5e), lot: mat(0x8b8f8e, { depthWrite: false }), white: mat(0xf4f4ee), yellow: mat(0xf2c230), dark: mat(0x22262a), chrome: mat(0xcfd6da), wall: mat(0xe9e6dc), glass: mat(0x35505e), wood: mat(0x8a6a48), tire: mat(0x1b1d1f), steel: mat(0xc3cacd), corn: mat(0xf0b92c) };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent, cast = true) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; parent?.add(o); return o; };

/* open ground follows the truck; everything else is drawn in world.js */
const ground = new T.Mesh(new T.PlaneGeometry(4200, 4200), frost(mat(0x9fb765, { depthWrite: false }), 0.96, 0.15)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.renderOrder = -10; scene.add(ground);
// Princeton's flat ground writes no depth, so the valley west of EDGE would be drawn right over the fields and I-80 in front of it. This sheet just under the flat ground is never seen, but hides what lies behind and below it.
// It reaches 9 m past EDGE, where the ground is still higher than it, or a thin line stays open there. Reflections of a rainy night are drawn below the ground too, so then it leaves out what is close and the rest of town.
const brink = new T.Mesh(new T.PlaneGeometry(EAST_X - EDGE + 9, 5600), new T.ShaderMaterial({ colorWrite: false, uniforms: { wet: { value: 0 } }, vertexShader: 'varying vec3 vAt; void main() { vec4 p = modelMatrix * vec4( position, 1.0 ); vAt = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: `uniform float wet; varying vec3 vAt; void main() { float e = min( vAt.x - ( ${EDGE.toFixed(1)} ), vAt.z - ( ${NORTH_Z.toFixed(1)} ) ); if ( vAt.z < ${(NORTH_Z - 9).toFixed(1)} || ( wet > 0.01 && ( length( vAt.xz - cameraPosition.xz ) < ( e < 30.0 ? 28.0 : 50.0 ) || e > 400.0 ) ) ) discard; gl_FragColor = vec4( 1.0 ); }` })); brink.rotation.x = -Math.PI / 2; brink.position.set((EAST_X + EDGE - 9) / 2, -0.25, -900); brink.renderOrder = -0.5; scene.add(brink);
const labelTexture = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; return x; };
const fitText = (g, s, w, size) => { do g.font = `900 ${size}px Overpass, Arial, sans-serif`; while (g.measureText(s).width > w && (size -= 4) > 16); };

const words = (rows, f, x, y, z, w, h, bg, fg) => { // painted lettering on a building or sign
  rows = [].concat(rows); const map = labelTexture(512, Math.max(48, Math.round(512 * h / w)), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; rows.forEach((q, i) => { fitText(g, q, W - 40, H / rows.length * 0.74); g.fillText(q, W / 2, H * (i + 0.5) / rows.length + H * 0.03); }); });
  const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map })), c = Math.cos(f.h || 0), n = Math.sin(f.h || 0); o.position.set(f.x + x * c + z * n, y, f.z - x * n + z * c); o.rotation.y = f.h || 0; scene.add(o); return o;
};
let showNear = () => {};
const spark = labelTexture(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.35, '#8a8a8a'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }); // a soft round glow

const letterZ = labelTexture(64, 64, (g, w, h) => { g.font = '900 60px Overpass, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#17231f'; g.strokeText('Z', w / 2, h / 2 + 4); g.fillStyle = '#fff'; g.fillText('Z', w / 2, h / 2 + 4); }); // for naps

/* depots */
const target = new T.Group(); scene.add(target);
{
  const lane = new T.Mesh(new T.PlaneGeometry(4.2, 34), new T.MeshBasicMaterial({ color: 0x2bd07f, transparent: true, opacity: 0.5, depthWrite: false })); lane.rotation.x = -Math.PI / 2; lane.position.set(0, 0.2, S.DOCK_Z - 17); target.add(lane);
  const beam = new T.Mesh(new T.BoxGeometry(4.2, 40, 0.4), new T.MeshBasicMaterial({ color: 0x2bd07f, transparent: true, opacity: 0.3, depthWrite: false })); beam.position.set(0, 20, S.DOCK_Z - 0.3); target.add(beam);
}
const yardLamps = []; // where the lights of the yards and truck stops hang
function buildDepots() {
  Object.assign(frost(M.lot, 0.4, 0.9), PAVED); M.lot2 = Object.assign(frost(mat(0x8b8f8e, { depthWrite: false }), 0.4, 0.9), PAVED, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }); // lot2: for yards in the hills, where the ground has depth frost(M.wall, 0.92, 0.2);
  const pool = shine(new T.MeshBasicMaterial({ map: spark, color: 0xffc98a, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })), bulb = new T.MeshBasicMaterial({ color: 0x8b8f8e }), dim = new T.Color(0x8b8f8e), warm = new T.Color(0xffe6b0); sky.glow.push(n => { pool.opacity = n * 0.4; pool.visible = n > 0; bulb.color.copy(dim).lerp(warm, n); });
  for (const s of S.THRU) for (const x of [-34, 0, 34]) { const p = new T.Mesh(new T.PlaneGeometry(56, 60), pool), q = S.toWorld(s, x, 42); p.rotation.x = -Math.PI / 2; p.position.set(q.x, S.hill(s.x, s.z) + 0.16, q.z); p.renderOrder = -2; scene.add(p); if (x) { const g = new T.Group(); g.position.set(q.x, S.hill(s.x, s.z), q.z); g.rotation.y = s.h; scene.add(g); box(0.3, 10, 0.3, M.dark, 0, 5, 12, g); box(0.5, 0.3, 2.4, M.dark, 0, 10, 11, g, false); box(1, 0.25, 0.8, bulb, 0, 9.8, 10, g, false); } }
  for (const s of S.PUMPS) { // lights under the roof over the pumps and along the building
    const g = new T.Group(); g.position.set(s.x, S.hill(s.x, s.z), s.z); g.rotation.y = s.h; scene.add(g); for (const [x, z, w, d] of [[0, 44, 46, 50], [-20, 58, 44, 26], [22, 58, 44, 26]]) { const p = new T.Mesh(new T.PlaneGeometry(w, d), pool); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.16, z); p.renderOrder = -2; g.add(p); }
    for (const z of [...S.PUMP_LANES]) for (const x of [-3.5, 3.5]) box(1.6, 0.1, 0.8, bulb, x, 5.88, z, g, false); for (const x of [-27, -7, 15, 31]) box(1.1, 0.25, 0.6, bulb, x, 4.3, 62.5, g, false);
  }
  { const s = S.BASE, g = new T.Group(); g.position.set(s.x, 0, s.z); g.rotation.y = s.h; scene.add(g); for (const [x, z, w, d] of [[0, 44, 62, 48], [-10, 60, 30, 20], [22, 58, 36, 22], [43, 69, 26, 24]]) { const p = new T.Mesh(new T.PlaneGeometry(w, d), pool); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.16, z); p.renderOrder = -2; g.add(p); } for (const x of [16, 28]) box(1, 0.25, 0.6, bulb, x, 5.3, 63.2, g, false); for (const x of [-16, -4]) box(0.35, 0.5, 0.35, bulb, x, 3.6, 63.9, g, false); } // the headquarters
  for (const s of S.SITES) {
    const west = wilds(s.x, s.z), g = new T.Group(); g.position.set(s.x, S.hill(s.x, s.z), s.z); g.rotation.y = s.h; scene.add(g);
    for (const [w, d, x, z] of [[83, 86, 0, 45], ...(s.side ? [[s.side, 38, 41.5 + s.side / 2, 21]] : [])]) { const lot = new T.Mesh(new T.PlaneGeometry(w, d), west ? M.lot2 : M.lot); lot.rotation.x = -Math.PI / 2; lot.position.set(x, 0.07, z); lot.receiveShadow = true; lot.renderOrder = west ? 0.15 : -4; g.add(lot); }
    if (s.car) { const { x, z } = s.car; for (const k of [-1, 1]) box(27, 0.03, 0.2, M.white, x, 0.1, z + k * 2.1, g, false); for (const k of [-1, 1]) box(0.2, 0.03, 4.2, M.white, x + k * 13.4, 0.1, z, g, false); for (let i = 0; i < 7; i++) for (const k of [-1, 1]) box(0.14, 0.03, 4.6, M.white, x + k * (18.6 + i * 3.1), 0.1, 14.6, g, false); box(s.side, 2, 0.15, M.chrome, 41.5 + s.side / 2, 1.2, 41, g, false); box(0.15, 2, 30, M.chrome, 106, 1.2, 26, g, false); for (let k = 0; k < 6; k++) box(0.3, 2.6, 0.3, M.dark, 45 + k * 12, 1.3, 41, g); for (const k of [12, 26, 41]) box(0.3, 2.6, 0.3, M.dark, 106, 1.3, k, g); for (const k of [52, 90]) box(1.1, 0.3, 0.7, bulb, k, 7.4, 39.6, g, false), box(0.3, 7.4, 0.3, M.dark, k, 3.7, 40.4, g); const p = new T.Mesh(new T.PlaneGeometry(66, 40), pool); p.rotation.x = -Math.PI / 2; p.position.set(x + 6, 0.16, 24); p.renderOrder = -2; g.add(p); } // the painted spot for car haulers, in a part of the yard of its own
    const c = frost(mat(s.color), 0.92, 0.2);
    box(60, 9, 24, M.wall, 0, 4.5, 74, g); box(60.6, 1.6, 24.6, c, 0, 9, 74, g);
    for (const x of S.BAYS) {
      box(3.4, 3.4, 0.3, M.dark, x, 2.9, 61.95, g, false); box(3.9, 0.5, 0.9, c, x, 4.9, 61.7, g); box(3.2, 1, 0.35, M.dark, x, 0.6, 61.9, g, false);
      for (const e of [-2.1, 2.1]) box(0.18, 0.03, 26, M.yellow, x + e, 0.1, 49, g, false);
    }
    for (const x of [-24, -12, 0, 12, 24]) box(1.1, 0.3, 0.7, bulb, x, 7.4, 61.6, g, false); // yard lights and the light they throw
    { const p = new T.Mesh(new T.PlaneGeometry(80, 84), pool); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.16, 44); p.renderOrder = -2; g.add(p); }
    for (const x of [-18, 18]) { box(2.6, 2.8, 13, x < 0 ? M.white : c, x, 2.6, 55.2, g); box(2.2, 0.9, 2.4, M.tire, x, 0.55, 58, g); box(0.3, 1.1, 0.3, M.dark, x, 0.6, 50, g); }
    for (const x of [-41.5, 41.5]) { const from = s.side && x > 0 ? 41 : 9.5; box(0.15, 2, 87.5 - from, M.chrome, x, 1.2, (87.5 + from) / 2, g, false); for (let z = from + 0.5; z <= 88; z += 13) box(0.3, 2.6, 0.3, M.dark, x, 1.3, z, g); }
    box(4, 3, 5, M.wall, -37, 1.5, 16.5, g); box(4.6, 0.4, 5.6, c, -37, 3.2, 16.5, g); box(0.1, 1.2, 3, M.glass, -34.95, 1.9, 16.5, g, false);
    for (const { x, back } of S.PLACES.slice(S.SPOT)) { // painted spots beside the building, with a concrete stop
      for (const e of [-1.75, 1.75]) box(0.2, 0.03, 15, M.white, x + e, 0.1, back - 6.7, g, false); box(3.7, 0.03, 0.2, M.white, x, 0.1, back + 0.7, g, false); box(3, 0.45, 0.45, M.chrome, x, 0.3, back + 1.45, g);
    }
    const sign = labelTexture(1024, 160, (x, w, h) => { x.fillStyle = '#' + c.color.getHexString(); x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, s.name, w - 60, 110); x.fillText(s.name, w / 2, h / 2 + 8); });
    const board = new T.Mesh(new T.PlaneGeometry(26, 4), new T.MeshBasicMaterial({ map: sign })); board.position.set(0, 10.8, 61.4); board.rotation.y = Math.PI; g.add(board); box(26.4, 4.4, 0.4, M.dark, 0, 10.8, 61.7, g);
    for (const x of [-46, 46 + (s.side || 0)]) { const m = new T.Mesh(new T.PlaneGeometry(9, 1.6), new T.MeshBasicMaterial({ map: sign, side: T.FrontSide })); for (const r of [Math.PI / 2, -Math.PI / 2]) { const q = m.clone(); q.position.set(x + (r > 0 ? 0.12 : -0.12), 4.4, 14); q.rotation.y = r; g.add(q); } for (const z of [10.5, 17.5]) box(0.25, 5.4, 0.25, M.dark, x, 2.7, z, g); }
  }
  scene.updateMatrixWorld(true); scene.traverse(o => { if (o.material === bulb) { const v = o.getWorldPosition(new T.Vector3()); if (Math.abs(S.hill(v.x, v.z)) < 0.5) yardLamps.push({ x: v.x, y: v.y, z: v.z }); /* reflections work only at the height of Princeton */ } });
}

/* ---------- trucks: yours and your teammates' ---------- */
let house = { trailer: null, art: {}, key: '' }; // what the whole company shares: the look of its trailers and its drawings
function housework(c) { const key = JSON.stringify([c?.trailer || 0, Object.keys(c?.art || {})]); if (key === house.key) return false; house = { trailer: c?.trailer || null, art: c?.art || {}, key }; return true; }
function makeRig() {
const cab = new T.Group(), trailer = new T.Group(), van = new T.Group(), bin = new T.Group(), fronts = [], rollers = [], wheels = [], backs = [], halo = new T.SpriteMaterial({ map: spark, color: 0xfff0c8, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false });
scene.add(cab, trailer); trailer.add(van, bin); bin.visible = false;
const paintMat = mat(PAINT[0]), skin = new Skin(100), hubs = [], under = new Glow(cab, shine(new T.MeshBasicMaterial({ map: spark, transparent: true, blending: T.AdditiveBlending, depthWrite: false }))), body = new Body(cab, { paint: skin.mat, fixed: M.rig ||= fixedMat(), lamp: M.lamp ||= lampMat() }), shell = body.shell, glows = [], names = [], // the shape of the cab is in rigs.js. shell: the parts you would see from the inside
  tailMat = new T.MeshBasicMaterial({ color: 0x8c1d18 });
const wheel = (parent, x, z, wide = 0.5) => { const g = new T.Group(); g.position.set(x, 0.52, z); const r = new T.Group(); const tire = new T.Mesh(new T.CylinderGeometry(0.52, 0.52, wide, 14), M.tire); tire.rotation.z = Math.PI / 2; tire.castShadow = true; const hub = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, wide + 0.04, 6), M.chrome); hub.rotation.z = Math.PI / 2; if (parent === cab) hubs.push({ o: hub, w: wide, geo: hub.geometry, mat: M.chrome }); r.add(tire, hub); g.add(r); parent.add(g); rollers.push(r); wheels.push(g); return g; };
{
  box(1.1, 0.35, 7, M.dark, 0, 0.85, 2.2, cab);
  for (const x of [-0.98, 0.98]) { const s = new T.Sprite(halo); s.position.set(x, 1.3, 6.4); cab.add(s); glows.push(s); }
  for (const x of [-1, 1]) { fronts.push(wheel(cab, x, S.WHEELBASE, 0.36)); for (const z of [-0.6, 0.55]) backs.push(wheel(cab, x * 0.92, z, 0.62)); }
  { const plate = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.14, 12), M.tire); plate.position.set(0, 1.12, 0); cab.add(plate); const pin = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.1, 10), M.chrome); pin.position.set(0, 1.17, 0); cab.add(pin); } // the hitch plate, seen when the cab is alone
  for (const x of [-0.95, 0.95]) { box(0.6, 0.7, 0.05, M.tire, x, 0.72, -1.28, cab); box(0.34, 0.16, 0.06, tailMat, x, 1.0, -1.34, cab, false); } box(2.3, 0.1, 0.1, M.dark, 0, 1.05, -1.28, cab, false);
  box(2.55, 2.8, 13, M.white, 0, 2.65, -5.5, van); box(2.6, 0.14, 13.05, M.chrome, 0, 1.24, -5.5, van, false);
  box(0.9, 0.3, 11, M.dark, 0, 1.05, -5.8, trailer); for (const x of [-0.7, 0.7]) box(0.16, 1, 0.16, M.dark, x, 0.65, -2.6, trailer);
  for (const z of [-S.TRAILER - 0.6, -S.TRAILER + 0.6]) for (const x of [-0.95, 0.95]) wheel(trailer, x, z, 0.6);
  box(0.05, 2.5, 0.05, M.dark, 0, 2.65, -12.02, van, false); box(2.4, 0.16, 0.1, M.yellow, 0, 0.62, -11.95, trailer, false);
  for (const x of [-0.95, 0.95]) box(0.4, 0.2, 0.06, tailMat, x, 1.05, -12.03, trailer, false);
}
// Blinkers, left then right: a lens and a glow at the front of the cab, at its back, halfway down the trailer and at the back of it.
const fore = [], blinks = [1, -1].map(d => {
  const lens = new T.MeshBasicMaterial({ color: 0x7a4a12 }), glow = new T.SpriteMaterial({ map: spark, color: 0xff9a1a, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }), g = [];
  for (const [parent, x, y, z, w, l] of [[cab, 1.26, 1.32, 5.75, 0.1, 0.3], [cab, 1.18, 1, -1.34, 0.16, 0.06], [trailer, 1.31, 1.25, -5.5, 0.05, 0.3], [trailer, 1.18, 1.05, -12.04, 0.22, 0.06]]) { const b = box(w, 0.2, l, lens, x * d, y, z, parent, false), s = new T.Sprite(glow); if (!g.length) fore.push([b, s]); s.position.set(x * d * 1.08, y, z + (z > 0 ? 0.25 : -0.2)); s.scale.setScalar(1.9); s.visible = false; parent.add(s); g.push(s); }
  return { lens, g, on: false };
});
function blinker(left, right) { [left, right].forEach((on, i) => { const q = blinks[i]; if (q.on === on) return; q.on = on; q.lens.color.set(on ? 0xffa81f : 0x7a4a12); for (const s of q.g) s.visible = on; }); }
const sideMat = [1, -1].map(d => { const m = new T.Mesh(new T.PlaneGeometry(12.6, 2.5), new T.MeshLambertMaterial()); m.position.set(1.285 * d, 2.7, -5.5); m.rotation.y = Math.PI / 2 * d; van.add(m); const k = new T.Mesh(new T.PlaneGeometry(8.4, 1.67), m.material); k.position.set(1.31 * d, 2.72, -5.5); k.rotation.y = Math.PI / 2 * d; bin.add(k); return m.material; });
const rearMat = new T.MeshLambertMaterial(); { const m = new T.Mesh(new T.PlaneGeometry(2.4, 2.5), rearMat); m.position.set(0, 2.7, -12.06); m.rotation.y = Math.PI; van.add(m); }
// The grain trailer: an open top and two hoppers underneath. corn is the heap inside.
const corn = new T.Group(), kernels = new T.Mesh(new T.BoxGeometry(2.36, 1, 12.7), M.corn), heap = new T.Mesh(new T.CylinderGeometry(0.08, Math.SQRT1_2, 1, 4, 1), M.corn);
{
  for (const x of [-1.25, 1.25]) box(0.08, 2.2, 12.95, M.steel, x, 2.7, -5.5, bin); for (const z of [0.95, -11.95]) box(2.5, 2.2, 0.08, M.steel, 0, 2.7, z, bin); box(2.42, 0.06, 12.8, M.dark, 0, 1.68, -5.5, bin, false);
  for (const x of [-1.27, 1.27]) box(0.12, 0.14, 13.05, M.chrome, x, 3.82, -5.5, bin, false); for (const z of [0.98, -11.98]) box(2.6, 0.14, 0.12, M.chrome, 0, 3.82, z, bin, false);
  for (const x of [-1.3, 1.3]) for (let i = 0; i < 6; i++) { const z = i < 3 ? 0.7 - i * 0.65 : -11.7 + (i - 3) * 0.65; box(0.06, 2.1, 0.1, M.chrome, x, 2.7, z, bin, false); }
  for (const z of [-2.7, -8.3]) { const g = new T.CylinderGeometry(Math.SQRT1_2, 0.2, 0.95, 4, 1); g.rotateY(Math.PI / 4); const h = new T.Mesh(g, M.steel); h.scale.set(2.4, 1, z < -5 ? 4 : 5); h.position.set(0, 1.15, z); h.castShadow = true; bin.add(h); }
  heap.geometry.rotateY(Math.PI / 4); heap.scale.set(2.36, 0.5, 12.7); corn.add(kernels, heap); corn.position.z = -5.5; bin.add(corn);
}
const strips = [new T.MeshLambertMaterial(), new T.MeshLambertMaterial()], load = new Load(trailer, ...strips); let shown = '', inked = ''; // strips: the company's color and name on an open trailer, sides and back
function ink() { const key = `${wears.join('|')}|${house.key}`; if (inked === key || !wears.length) return; inked = key; strips.forEach((m, i) => { m.map?.dispose(); m.map = labelTexture(i ? 512 : 2048, i ? 104 : 57, (x, w, h) => bandArt(x, w, h, house.trailer, wears[0], wears[1], !i, fitText)); m.needsUpdate = true; }); }
let wears = [];
function fill(grain, level, job, roll) { // which trailer to show, how full of corn it is, 0 to 1, and the load on it. roll: the cars rolling off it, see autos.js
  const cargo = !grain && (job?.kind === 'cars' || roll) ? roll ? BARE : job.cargo : !grain && job && G.cargo && job.kind !== 'corn' && job.cargo !== 'Empty trailer' ? job.cargo : '', k = `${grain ? level : -1} ${cargo}`; if (roll && cargo) load.deck(roll.ramp, roll.sunk); if (k === shown) return; shown = k; const on = load.show(cargo); if (cargo) ink(); van.visible = !grain && on === 'van'; bin.visible = !!grain || on === 'grain'; corn.visible = level > 0.01; if (!corn.visible) return;
  const h = 0.1 + level * 1.75; kernels.scale.y = h; kernels.position.y = 1.72 + h / 2; heap.scale.y = 0.15 + level * 0.5; heap.position.y = 1.72 + h + heap.scale.y / 2;
}
fill(false, 0);
const doorMat = [1, -1].map(d => { const m = new T.Mesh(new T.PlaneGeometry(1.2, 0.4), new T.MeshBasicMaterial({ transparent: true })); names.push(m); m.position.set(1.21 * d, 1.75, 4.05); m.rotation.y = Math.PI / 2 * d; cab.add(m); return m.material; });
const banner = [1, -1].map(d => { const m = new T.Mesh(new T.PlaneGeometry(1, 0.28), new T.MeshLambertMaterial({ transparent: true })); m.rotation.y = Math.PI / 2 * d; m.visible = false; cab.add(m); return m; }); // the company on the side of a parcel van
// Changes the truck type: the shape, and everything fastened to it.
function become(type, look) {
  if (!body.set(type, look) && out.spots) return; const q = out.spots = spotsOf(type);
  setAxles(backs, q.van); banner.forEach((m, i) => { m.visible = !!q.van; if (q.van) { const [x, y, z, w] = q.side; m.position.set(i ? -x : x, y, z); m.scale.setScalar(w); } }); // a parcel van has one axle at the back and the company on its sides
  fronts.forEach((g, i) => { g.position.x = (i ? 1 : -1) * q.axle[0]; g.position.z = q.axle[1]; }); glows.forEach((s, i) => s.position.set((i ? 1 : -1) * q.lamp[0], q.lamp[1], q.lamp[2]));
  [1, -1].forEach((d, i) => { const [x, y, z, w] = q.door, [bx, by, bz] = q.blink; names[i].position.set(x * d, y, z); names[i].scale.set(w / 1.2, w / 1.2, 1); fore[i][0].position.set(bx * d, by, bz); fore[i][1].position.set(bx * d * 1.08, by, bz + 0.25); });
}
function dress(color, company, truckName, type, look = null) { // look: the parts from the shop, see parts.js
  wears = [company || 'Tamarack Haul', color]; if (load.cargo) ink(); become(type, look); fitHubs(hubs, look, M.rig); under.wear(look); skin.wear(type, look, color, house.art);
  paintMat.color.set(color);
  const side = labelTexture(1260, 250, (x, w, h) => trailerArt(x, w, h, 'side', house.trailer, company || 'Tamarack Haul', color, house.art, fitText));
  const door = labelTexture(240, 80, (x, w, h) => { x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, look?.bare ? '' : truckName, w - 16, 50); if (look?.bare) return; if (look?.style || look?.decals) { x.lineJoin = 'round'; x.lineWidth = 9; x.strokeStyle = '#1b1d1f'; x.strokeText(truckName, w / 2, h / 2 + 4); } x.fillText(truckName, w / 2, h / 2 + 4); });
  const rear = labelTexture(384, 400, (x, w, h) => trailerArt(x, w, h, 'back', house.trailer, company || 'Tamarack Haul', color, house.art, fitText));
  rearMat.map?.dispose(); rearMat.map = rear; rearMat.needsUpdate = true;
  for (const m of sideMat) { m.map?.dispose(); m.map = side; m.needsUpdate = true; }
  for (const m of doorMat) { m.map?.dispose(); m.map = door; m.needsUpdate = true; }
  if (out.spots.van) { const art = labelTexture(1024, 287, (x, w, h) => vanArt(x, w, h, company || 'Tamarack Haul', fitText)); banner[0].material.map?.dispose(); for (const m of banner) { m.material.map = art; m.material.needsUpdate = true; } }
}
function pose(p, dt, braking, lit = 0) { // lit: headlights, 0 off, 1 on, 2 brights
  const y = S.deck(p.x, p.z, p.h, p.up), nose = S.deck(p.x + Math.sin(p.h) * 5, p.z + Math.cos(p.h) * 5, p.h, p.up), tail = S.deck(p.x - Math.sin(p.th) * 9.5, p.z - Math.cos(p.th) * 9.5, p.th, p.up);
  cab.position.set(p.x, y + 0.1, p.z); cab.rotation.set(-Math.atan((nose - y) / 5), p.h, 0, 'YXZ'); trailer.position.set(p.x, y + 0.1, p.z); trailer.rotation.set(-Math.atan((y - tail) / 9.5), p.th, 0, 'YXZ'); if (p.solo) trailer.visible = false;
  for (const w of fronts) w.rotation.y = p.steer; for (const r of rollers) r.rotation.x += p.v / 0.52 * dt;
  tailMat.color.set(braking ? 0xff3b2e : lit ? 0xc2261c : 0x8c1d18); if (under.mesh.visible) under.mat.opacity = 0.2 + sky.night * 0.7; for (const m of doorMat) m.color.setScalar(1 - sky.night * 0.6); halo.visible = lit > 0; halo.opacity = lit > 1 ? 1 : 0.7; if (halo.size !== lit) { halo.size = lit; for (const o of cab.children) if (o.isSprite) o.scale.setScalar(lit > 1 ? 3.4 : 2.1); }
}
const zs = new T.Group(); cab.add(zs); zs.visible = false; for (let i = 0; i < 3; i++) zs.add(new T.Sprite(new T.SpriteMaterial({ map: letterZ, transparent: true, depthWrite: false, fog: false })));
function doze(on) { // Zzz over the cab while the driver naps. Bigger from far away, like the name tags
  zs.visible = on; if (!on) return; const far = Math.max(1, camera.position.distanceTo(cab.position) / 26);
  zs.children.forEach((o, i) => { const k = (clock * 0.3 + i / 3) % 1; o.position.set((-0.6 - k * 2.6 - Math.sin(k * 9) * 0.3) * far, 4.4 + k * 4.2 * far, 3.4); o.scale.setScalar((0.8 + k * 1.3) * far); o.material.opacity = Math.min(1, k * 6, (1 - k) * 3); });
}
const out = { cab, shell, trailer, wheels, bin, zs, doze, paintMat, blinks, blinker, dress, pose, fill, seen: () => ({ cargo: load.cargo in LOADS ? load.cargo : '', on: lookOf(load.cargo), van: van.visible, bin: bin.visible }), body, skin, spots: null, trail: [], remove() { scene.remove(cab, trailer); skin.drop(); } }; become(FIRST); return out;
}
let inside = null; // your own cab from the inside, made again when the truck type changes
function sitIn(type, look) { const key = [type, look?.cabin, look?.toy].join(); if (inside?.key === key) return; inside?.remove(); inside = makeCab(mine.cab, mine.paintMat, { mat, box, labelTexture }, type, look); inside.type = type; inside.key = key; }
const mine = makeRig(); sitIn(FIRST);
const  skids = new Skids(scene, S), weird = new Weird(scene, { S, mat, box, spark, metal: M.chrome }), cars = new Cars(scene, S, spark), storm = new Storm(scene), wet = new Wet(scene), thunder = new Thunder(), moments = new Moments(), nature = new Nature(scene), mills = new Windmills(scene), river = new River(scene);
// The company's name on the headquarters, on the porch and on the sign by the road
const nameplate = [new T.MeshLambertMaterial(), new T.MeshLambertMaterial()];
for (const [m, x, y, z, w, h, turn] of [[0, -10, 6.5, 61.55, 7.6, 1.5, Math.PI], [1, 0, 3.2, 11.28, 8.2, 2.6, Math.PI], [1, 0, 3.2, 11.72, 8.2, 2.6, 0]]) { const o = new T.Mesh(new T.PlaneGeometry(w, h), nameplate[m]), p = S.toWorld(S.BASE, x, z); o.position.set(p.x, y, p.z); o.rotation.y = S.BASE.h + turn; scene.add(o); }
const dress = () => { housework(G.code ? C : G); t.van = isVan(); mine.dress(G.paint, G.company, G.truckName, G.type, G.look); sitIn(typeOf(G.type), G.look); const name = G.company || 'Tamarack Haul'; if (nameplate.name === name) return; nameplate.name = name; nameplate.forEach((m, i) => { m.map?.dispose(); m.map = labelTexture(i ? 512 : 640, i ? 162 : 126, (g, w, h) => { g.fillStyle = '#2f5d50'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f1ece0'; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, name, w - 50, i ? 74 : 72); g.fillText(name, w / 2, h * (i ? 0.42 : 0.54)); if (i) { g.font = '600 32px Overpass, Arial, sans-serif'; g.fillStyle = '#ffd98a'; g.fillText('HEADQUARTERS', w / 2, h * 0.76); } }); m.needsUpdate = true; }); };

/* ---------- parked trailers ---------- */
// In a shared game the server keeps the list. A trailer left with no signal is shown until the server has it.
const lot = () => { const l = C ? C.trailers || [] : G.trailers; return G.pending?.drop ? [...l, { id: 'left', ...G.pending.drop, job: null, legs: {}, paint: G.paint }] : l; };
const parkedRigs = new Map(), spare = [], cargoOf = r => r.grain && !r.job?.full ? 'Empty grain trailer' : r.job && r.job.cargo !== 'Empty trailer' ? r.job.cargo : 'Empty trailer';
function drawParked(on = true) {
  const list = on ? [...lot(), ...stands()] : [];
  for (const [id, q] of parkedRigs) if (!list.some(r => r.id === id)) { q.trailer.visible = false; parkedRigs.delete(id); spare.push(q); }
  for (const r of list) {
    let q = parkedRigs.get(r.id); if (!q) { q = spare.pop() || makeRig(); q.cab.visible = false; q.at = ''; parkedRigs.set(r.id, q); }
    const look = r.paint + '|' + G.company + house.key, at = `${r.x} ${r.z} ${r.h}`; if (q.look !== look) { q.look = look; q.dress(r.paint, G.company, ''); } if (q.at !== at) { q.at = at; q.pose({ ...S.asParked(r), v: 0, steer: 0 }, 0, false); }
    q.fill(!!r.grain, r.job?.full ? 1 : 0, r.job); q.trailer.visible = Math.hypot(r.x - t.x, r.z - t.z) < 800;
  }
}
// The trailers that stand beside the bay of every squeeze delivery under way, yours or a teammate's.
let standKey = '', standList = [];
function stands() {
  const jobs = [G.job, ...(C ? C.drivers.filter(d => d.id !== G.me).map(d => d.job) : [])].filter(j => j?.hard === 'squeeze'), key = jobs.map(j => `${j.id} ${j.bay}`).join();
  if (key !== standKey) { standKey = key; standList = jobs.flatMap(j => S.props(j)).map((p, i) => ({ ...p, paint: ['#6b7a86', '#8a6a48'][i % 2] })); } return standList;
}
const waiting = () => lot().filter(r => r.id !== 'left' && (r.job || !S.inYard(r.x, r.z))); // worth listing: empties in a yard are taken in on their own
const goalTrailer = () => t.solo && !isVan() && G.aim ? lot().find(r => r.id === G.aim) || null : null;
const pin = new T.Group(); scene.add(pin); // the green lane in front of the trailer to hitch
const pinMat = new T.MeshBasicMaterial({ color: 0x2bd07f, transparent: true, opacity: 0.5, depthWrite: false });
{ const lane = new T.Mesh(new T.PlaneGeometry(1.4, 13), pinMat); lane.rotation.x = -Math.PI / 2; lane.position.set(0, 0.2, 7.6); const beam = new T.Mesh(new T.BoxGeometry(1.4, 26, 0.3), new T.MeshBasicMaterial({ color: 0x2bd07f, transparent: true, opacity: 0.28, depthWrite: false })); beam.position.set(0, 17, -5.5); pin.add(lane, beam); pin.beam = beam; }
function drawPin(t) {
  const r = goalTrailer() || (t.solo && t.gear < 0 ? S.nearHitch(t, lot(), 20) : null); pin.visible = !!r; if (!r) return;
  const q = S.hitchState(t, r); pin.position.set(r.x, S.deck(r.x, r.z, r.h, r.up), r.z); pin.rotation.y = r.h; pin.beam.visible = r.id === G.aim && Math.hypot(t.x - r.x, t.z - r.z) > 18; pinMat.opacity = q.ok ? 0.85 : q.lined ? 0.65 : 0.45;
}

/* the yellow box where a blind side delivery starts */
const box0 = new T.Group(); scene.add(box0);
{ const m = new T.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0.85, depthWrite: false }), side = (w, d, x, z) => { const o = new T.Mesh(new T.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.position.set(x, 0.21, z); box0.add(o); };
  for (const x of [-2.6, 2.6]) side(0.35, 25, x, -3.5); for (const z of [-16, 9]) side(5.55, 0.35, 0, z); for (const k of [-1, 1]) { const o = new T.Mesh(new T.PlaneGeometry(0.4, 2.6), m); o.rotation.set(-Math.PI / 2, 0, k * 0.75); o.position.set(k * 0.85, 0.21, 6.6); box0.add(o); } }
function drawBox() { drawChute(); drawCarSpot(); const j = G.job, on = j?.hard === 'blind' && !j.set; box0.visible = on; target.visible = !!j && !on && !bayless(j); if (on) { const b = S.boxAt(j); box0.position.set(b.x, S.hill(b.x, b.z), b.z); box0.rotation.y = b.h; } }

/* corn hauls: the green lane through the elevator or the plant, falling corn, and steam over the plant */
const chuteMark = new T.Mesh(new T.PlaneGeometry(62, 5), new T.MeshBasicMaterial({ color: 0x2bd07f, transparent: true, opacity: 0.4, depthWrite: false })); chuteMark.rotation.order = 'YXZ'; chuteMark.rotation.x = -Math.PI / 2; scene.add(chuteMark);
const KERNELS = 90, kernelsFall = new T.InstancedMesh(new T.BoxGeometry(0.16, 0.24, 0.16), M.corn, KERNELS); kernelsFall.frustumCulled = false; scene.add(kernelsFall);
const steam = [0, 1, 2, 3, 4, 5, 6, 7].map(() => { const o = new T.Sprite(new T.SpriteMaterial({ map: labelTexture(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false })); scene.add(o); return o; });
// The spot for a car haul: a green lane to pull into, with a white outline where the trailer stops and arrows the way to go.
const carSpot = new T.Group(); scene.add(carSpot);
{ const flat = (w, d, x, z, m, y = 0.21, turn = 0) => { const o = new T.Mesh(new T.PlaneGeometry(w, d), m); o.rotation.set(-Math.PI / 2, 0, turn); o.position.set(x, y, z); carSpot.add(o); }, green = new T.MeshBasicMaterial({ color: 0x2bd07f, transparent: true, opacity: 0.42, depthWrite: false }), white = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false });
  flat(3.6, 27, 0, 0.6, green, 0.2); for (const x of [-1.9, 1.9]) flat(0.22, 19, x, 3, white); for (const z of [-6.6, 12.6]) flat(4, 0.22, 0, z, white); for (const z of [-10.5, -8.4]) for (const k of [-1, 1]) flat(0.3, 1.9, k * 0.6, z, white, 0.22, k * 0.75); }
function drawCarSpot() { const j = G.job; carSpot.visible = j?.kind === 'cars'; if (!carSpot.visible) return; const s = siteOf(j.to), d = S.carWay(t, s), q = S.carAt(s, d), p = S.toWorld(s, q.x, q.z); carSpot.position.set(p.x, S.hill(p.x, p.z), p.z); carSpot.rotation.y = s.h + d * Math.PI / 2; }
// Cars rolling off a car hauler, yours ('me') and every teammate's, by driver. Each phone starts one when it sees the truck standing in its spot.
const rolls = new Map();
const unloading = () => G.job?.kind === 'cars' && rolls.get('me')?.id === G.job.id; // your cars are on their way off, so the brakes are set
function unloadCars() { // one step of the delivery
  const j = G.job, s = siteOf(j.to), q = rolls.get('me'), here = S.inYard(t.x, t.z) === s && S.carSpot(t, s).ok;
  if (q?.id === j.id) { if (!here) { rolls.delete('me'); return; } if (q.done) delivered({ side: 0, angle: 0 }); return; }
  if (!here || still < 0.5) return; t.v = 0; t.steer = 0; rolls.set('me', new Rolloff(s, t, j, 0)); clunk(); Snd.shot('hiss', 0.4); toast('Ramps down. Here they come.', 3500); camMode = 'chase'; save();
}
function moveRolls(dt) { // every frame: the cars on the ground, yours and your teammates'
  const own = rolls.get('me'); if (own) { if (own.gone >= 1 && (G.job || t.solo)) rolls.delete('me'); else rollOn(own, playing || !unloading() ? dt : 0, t); }
  for (const q of mates.values()) {
    const id = q.d.id, j = q.d.job, on = live(q) && q.now && !q.d.solo; let r = rolls.get(id); if (r && (!live(q) || !q.now || r.gone >= 1 && (j || q.d.solo) || j?.kind === 'cars' && j.id !== r.id && q.stood > 0.5)) { rolls.delete(id); r = null; }
    if (on && j?.kind === 'cars' && j.id !== r?.id) { const s = siteOf(j.to); q.stood = Math.abs(q.now.v) < 0.15 && S.inYard(q.now.x, q.now.z) === s && S.carSpot(q.now, s).ok ? (q.stood || 0) + dt : 0; if (q.stood > 0.5 && !r) { r = new Rolloff(s, q.now, j); rolls.set(id, r); } }
    if (r) { if (j?.id === r.id && Math.hypot(q.now.x - r.at.x, q.now.z - r.at.z) > 3) rolls.delete(id); else rollOn(r, dt, q.now); }
  }
  for (const id of rolls.keys()) if (id !== 'me' && !mates.has(id)) rolls.delete(id);
  for (const r of rolls.values()) { const floor = S.hill(r.at.x, r.at.z), l = r.list(); for (const q of l) q.at.y += floor; cars.still.push(...l); }
}
const rollFor = (id, job, solo) => { const r = rolls.get(id); return r && !solo && (!job || job.id === r.id) ? r : null; }; // the trailer stays the empty car hauler until the next load
function rollOn(r, dt, at) { const was = r.age; r.step(dt, at); const near = Math.hypot(at.x - t.x, at.z - t.z); if (near < 90) for (const k of [r.OUT, ...r.SINKS]) if (was < k && r.age >= k) blip(k === r.OUT ? 95 : 70, 0.18, 0.14 * (1 - near / 100), 'square'); }

/* ---------- parcel routes: the rules are in parcels.js, what they look like in rounds.js ---------- */
// The company has one route at a time, and every driver in a van works on the same six houses. A house counts when the parcel is on the porch. The phone pays right away and tells the server, and keeps it in G.owe until the server has counted it, so nothing is lost with no signal.
const rounds = new Rounds(scene); let errand = null, errandCam = 'chase', towardKey = '', toward = null, endSure = false, offered = false; // errand: your walk to a porch. toward: the house the directions lead to
const isVan = () => Fleet.isVan(G.type), firm = () => G.code ? C : G, myRound = () => isVan() ? firm()?.round || null : null;
const houses = () => { const r = myRound(); return r ? Parcels.routeOf(r.area, r.n) : []; }, owes = (r, i) => (G.owe || []).some(q => q.n === r.n && q.i === i), toDo = i => { const r = myRound(); return !!r && Parcels.undone(r, i) && !owes(r, i); }, leftNow = () => [0, 1, 2, 3, 4, 5].filter(toDo).length;
const owing = r => (G.owe || []).length * Parcels.PAY + (r && (G.owe || []).length && Parcels.left(r) === G.owe.length ? Parcels.BONUS : 0);
const mayStart = () => isVan() && !firm()?.round && !errand && (S.inBase(t.x, t.z) || (firm()?.rounds || 0) > 0); // the first one at the headquarters, the next ones anywhere
function stopAt() { // the house to go to: the one picked on the map, or the nearest by road. It stays the same until it is done
  const r = myRound(); if (!r) { towardKey = ''; return toward = null; } const pick = G.stop?.n === r.n && toDo(G.stop.i) ? G.stop.i : -1, key = `${r.area} ${r.n} ${pick}`; if (towardKey === key && toward && toDo(toward.i)) return toward;
  towardKey = key; const l = houses(), place = i => ({ ...S.placeOf({ id: 'stop ' + i, x: l[i].curb.x, z: l[i].curb.z }), id: `stop ${r.n} ${i}` }), open = [0, 1, 2, 3, 4, 5].filter(toDo); if (!open.length) return toward = null;
  const i = pick >= 0 ? pick : open.map(i => [S.route(t, place(i)).left, i]).sort((a, b) => a[0] - b[0])[0][1]; return toward = { i, s: l[i], place: place(i) };
}
function openRoute() {
  wakeSound(); t.v = 0; $('rtSay').textContent = `${Parcels.STOPS} houses in any order, no timer. ${money(Parcels.PAY)} a house and ${money(Parcels.BONUS)} for finishing.${C && C.drivers.length > 1 ? ' A teammate in a van can help with the same route.' : ''}`;
  $('rtList').replaceChildren(...Object.entries(Parcels.AREAS).map(([id, q]) => { const b = el('button', 'load'); b.type = 'button'; b.dataset.area = id; b.append(el('b', '', q.name), el('b', 'pay', money(Parcels.STOPS * Parcels.PAY + Parcels.BONUS)), el('span', '', q.say)); b.onclick = () => startRound(id); return b; })); show('route');
}
$('rtBack').onclick = () => show(null);
function startRound(area) {
  wakeSound(); G.stop = null; if (G.code) { show(null); if (!link.send({ t: 'route', do: 'start', area })) toast('No signal. Try again when it is back.'); return; }
  if (!Parcels.act(G, 'me', { do: 'start', area })) return show(null); save(); show(null); started();
}
function started() { [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.2, 0.05, 'triangle'), i * 110)); toast(`${Parcels.STOPS} parcels loaded for ${Parcels.AREAS[firm().round.area].name}. Any order, no hurry.`, 5000); }
function endRound() { if (G.code) { if (!link.send({ t: 'route', do: 'end' })) return toast('No signal. Try again when it is back.'); } else { Parcels.act(G, 'me', { do: 'end' }); save(); } show(null); toast('Route ended. The houses you did are paid.', 3500); }
function routeNews(m) { // from the server: what happened to the company's route
  if (!isVan()) return; const who = C?.drivers.find(d => d.id === m.id)?.name || 'A teammate', mine = m.id === G.me; if (m.what === 'start') { if (mine) return started(); return toast(`${who} started a route in ${Parcels.AREAS[m.area]?.name}. Help out in any order.`, 5000); }
  if (rounds.porch && Number.isInteger(m.i)) rounds.porch.got.add(m.i); if (mine) return; toast(m.what === 'drop' ? `${who} did stop ${m.i + 1}` : m.what === 'done' ? `${who} did the last stop. ${money(Parcels.BONUS)} for the company.` : `${who} ended the route`, 3500); blip(740, 0.12, 0.05, 'triangle');
}
function dropped(w) { // the parcel is on the porch
  const r = myRound(), i = w.i; blip(150, 0.1, 0.12, 'triangle'); if (!r || r.n !== w.n || !toDo(i)) return toast('A teammate already did this one', 3000);
  const last = leftNow() === 1; if (drill) drill.x.drops = (drill.x.drops || 0) + 1;
  if (G.code) { G.owe = [...G.owe || [], { n: r.n, i }]; link.send({ t: 'route', do: 'drop', n: r.n, i, o: Math.round(G.odo), k: G.knocks }); G.money += Parcels.PAY + (last ? Parcels.BONUS : 0); }
  else { const out = Parcels.act(G, 'me', { do: 'drop', n: r.n, i }); if (!drill) { soloGoals(); G.earned = (G.earned || 0) + out.total; } G.money += out.total; if (!drill) soloGoals(); }
  save(); (last ? [523, 659, 784, 1047] : [659, 880]).forEach((f, k) => setTimeout(() => blip(f, 0.22, 0.05, 'triangle'), 150 + k * 110)); toast(last ? `Route done. ${money(Parcels.PAY)} and ${money(Parcels.BONUS)} more for finishing.` : `Delivered, ${money(Parcels.PAY)}. ${leftNow()} to go.`, last ? 5000 : 3000);
}
function runRound(dt) { // every step in a van
  if (errand) { const was = errand.dropped; errand.step(dt); if (!was && errand.dropped) dropped(errand); if (errand.over) { errand = null; rounds.walks.delete('me'); if (camMode !== errandCam) camMode = errandCam; snap = errandCam === 'cab'; } return; }
  const r = myRound(); if (!r) { if (!offered && !drill && still > 1 && mayStart()) { offered = true; toast('Tap Start a parcel route to load up', 4000); } return; }
  if (still < 0.6 || waitFor || t.gear < 0 && still < 1.2) return; const l = houses(), i = nearestStop(t, l, toDo); if (i < 0) return;
  t.v = 0; t.steer = 0; errand = new Errand(l[i], i, t); errand.n = r.n; errandCam = camMode; if (camMode !== 'chase') { camMode = 'chase'; snap = true; } rounds.walks.set('me', errand); blip(120, 0.12, 0.12, 'square'); // the van door
}
function nearestStop(p, l, open) { let best = -1, d = Infinity; l.forEach((s, i) => { if (!open(i) || !Parcels.beside(p, s)) return; const q = Math.hypot(s.curb.x - p.x, s.curb.z - p.z); if (q < d) { d = q; best = i; } }); return best; }
function moveErrands(dt) { // every frame: yours and your teammates' walks, and the parcels on the porches
  if (errand && (!isVan() || rounds.walks.get('me') !== errand)) { errand = null; rounds.walks.delete('me'); }
  const r = firm()?.round; if (r) rounds.see(`${slot} ${r.area} ${r.n}`, Parcels.routeOf(r.area, r.n), [...Object.keys(r.got).map(Number), ...(G.owe || []).filter(q => q.n === r.n).map(q => q.i)]);
  for (const q of mates.values()) { // a teammate's walk starts when the van is seen standing at a house
    const id = q.d.id, on = live(q) && q.now && Fleet.isVan(q.d.type), w = rounds.walks.get(id); if (w) { if (!on || Math.hypot(q.now.x - w.at.x, q.now.z - w.at.z) > 3) rounds.walks.delete(id); else { w.step(dt); if (w.over) rounds.walks.delete(id); } continue; }
    if (!on || !r) { q.idle = 0; continue; } q.idle = Math.abs(q.now.v) < 0.15 ? (q.idle || 0) + dt : 0; if (q.idle < 0.6) continue; const l = Parcels.routeOf(r.area, r.n), i = nearestStop(q.now, l, i => Parcels.undone(r, i)); if (i >= 0) { const e = new Errand(l[i], i, q.now); e.at = { x: q.now.x, z: q.now.z }; rounds.walks.set(id, e); }
  }
  for (const id of rounds.walks.keys()) if (id !== 'me' && !mates.has(id)) rounds.walks.delete(id);
  rounds.draw(t, id => id === 'me' ? G.paint : mates.get(id)?.d.paint || G.paint, errand ? -1 : stopAt()?.i ?? -1, !!myRound());
}
function drawChute() {
  const j = G.job, s = j?.kind === 'corn' ? goalOf(j) : null; chuteMark.visible = !!s; kernelsFall.visible = !!s && playing && pouring;
  if (s) { const p = S.toWorld(s, 0, S.LANE); chuteMark.position.set(p.x, S.hill(p.x, p.z) + 0.2, p.z); chuteMark.rotation.y = s.h; }
  if (kernelsFall.visible) {
    const c = S.trailerAt(t, -5.5), spout = S.toWorld(s, 0, S.LANE), top = j.full ? 1 : 6.4, low = j.full ? 0.1 : 2 + cornLevel() * 2, floor = S.hill(c.x, c.z);
    for (let i = 0; i < KERNELS; i++) { const k = (clock * (j.full ? 2.2 : 1.7) + i * 0.618) % 1, a = i * i * 1.7, r = (0.06 + i * 13 % 17 * 0.02) * (1 + k * 0.8), at = j.full ? S.trailerAt(t, i % 2 ? -2.7 : -8.3) : spout; ob.position.set(at.x + Math.sin(a) * r, floor + top + (low - top) * k * k, at.z + Math.cos(a) * r); ob.rotation.set(a, clock * 5 + i, 0); ob.updateMatrix(); kernelsFall.setMatrixAt(i, ob.matrix); }
    ob.rotation.set(0, 0, 0); kernelsFall.instanceMatrix.needsUpdate = true;
  }
  const plant = ['plant', 'mud'].map(siteOf).reduce((a, b) => Math.hypot(a.x - t.x, a.z - t.z) < Math.hypot(b.x - t.x, b.z - t.z) ? a : b), near = Math.hypot(plant.x - t.x, plant.z - t.z) < 900, up = S.hill(plant.x, plant.z); steam.forEach((o, i) => { o.visible = near; if (!near) return; const k = (clock * 0.09 + i / 8) % 1, p = S.toWorld(plant, 47 + k * 16, 78); o.position.set(p.x, up + 44 + k * 26, p.z); o.scale.setScalar(5 + k * 15); o.material.opacity = Math.min(1, k * 8) * (1 - k) * 0.75; o.material.color.setScalar(1 - sky.night * 0.65); });
}

/* the blue marker on the spot picked on the map */
const flag = new T.Group(); scene.add(flag);
for (const [a, b, h, y, o] of [[1.1, 1.1, 60, 30, 0.35], [4.5, 4.5, 0.3, 0.25, 0.55]]) { const m = new T.Mesh(new T.CylinderGeometry(a, b, h, 20, 1, h > 1), new T.MeshBasicMaterial({ color: 0x1f6fd6, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, fog: false })); m.position.y = y; flag.add(m); }
function drawFlag() { const p = spotOf(); flag.visible = !!p; if (p) flag.position.set(p.ix, p.e.kind === 'interstate' && p.ix > -24000 ? S.hill(p.ix, p.iz) : S.deck(p.ix, p.iz, null, p.e.kind === 'interstate' ? 1 : 0), p.iz); }

/* reverse guide: where the back corners of the trailer are heading */
const marks = new T.InstancedMesh(new T.BoxGeometry(0.22, 0.03, 0.8), new T.MeshBasicMaterial({ color: 0xffe14a }), 28); marks.frustumCulled = false; scene.add(marks);
const ob = new T.Object3D();
function drawGuide(t) {
  const hook = t.solo && t.gear < 0 ? S.nearHitch(t, lot(), 25) : null;
  marks.visible = t.gear < 0 && G.assist !== 'pro' && !!(t.solo ? hook : G.job);
  if (!marks.visible) return;
  const g = { ...t }; let n = 0;
  for (let i = 0; i < 14; i++) {
    for (const x of [-1.25, 1.25]) { const p = t.solo ? { x: g.x + Math.cos(g.h) * x * 0.5, z: g.z - Math.sin(g.h) * x * 0.5 } : S.trailerAt(g, -S.TRAILER_REAR - 0.5, x); ob.position.set(p.x, 0.26, p.z); ob.rotation.y = t.solo ? g.h : g.th; ob.updateMatrix(); marks.setMatrixAt(n++, ob.matrix); }
    for (let k = 0; k < 4; k++) { const d = -0.3, b = S.wrap(g.h - g.th); if (G.assist === 'easy') g.steer = S.wheelAngle(g, input.steer, true, hook); g.x += Math.sin(g.h) * d; g.z += Math.cos(g.h) * d; g.h += d / S.WHEELBASE * Math.tan(g.steer); g.th += d / S.TRAILER * Math.sin(b); }
  }
  marks.instanceMatrix.needsUpdate = true;
}

/* ---------- controls ---------- */
const input = { steer: 0, gas: 0, brake: 0 };
// Cruise control: the speed it holds in m/s, 0 when off. Steering stays with the driver. Braking, a bump, reverse, limping and any screen turn it off.
let cruise = 0;
const cruiseReady = () => t.gear > 0 && t.v > 6.7 && !t.limp; // about 15 mph
function setCruise() {
  if (!playing) return; if (cruise) { cruise = 0; blip(320, 0.04, 0.04); return drawCruise(); }
  if (!cruiseReady()) return toast('Cruise works above 15 mph');
  cruise = Math.min(t.v, S.topSpeed(t) - 0.1, Gears.topOf(t) - 0.1); blip(520, 0.04, 0.04); if (!G.seen.cruise) { G.seen.cruise = 1; toast('Cruise is holding your speed. You still steer. Brake to turn it off.', 4500); } drawCruise();
}
function drawCruise() { const b = $('cruise'), n = Math.round(cruise * 2.237), say = cruise ? `${n}` : ''; b.hidden = !cruise && !cruiseReady(); if (b.dataset.at === say) return; b.dataset.at = say; b.classList.toggle('on', !!cruise); $('cSet').textContent = say; b.setAttribute('aria-label', cruise ? `Cruise is holding ${n} miles an hour. Tap to turn it off.` : 'Hold this speed with cruise control'); }
const mayLook = () => playing && camMode !== 'top';
feel({ get quiet() { return fade.on; }, wake: () => wakeHud(), get playing() { return playing; }, get touring() { return !!tour; }, get cam() { return camMode; }, get manual() { return G.manual; }, mayLook, letGo, shift, lever, flip, blinkBy, fire, act, showFacts, openPause, setCruise, wakeSound: () => wakeSound(), nextCam: () => nextCam() }); // touch.js reads the fingers, the mouse and the keyboard
function letGo() { cruise = 0; burnOut(); Object.assign(press, { gas: false, brake: false, horn: false }); for (const id in press) $(id).classList.remove('on'); thumb.on = false; thumb.value = 0; gaze.on = false; gaze.id = null; fingers.clear(); dropFingers(); for (const k in keys) keys[k] = false; }
function shift() { if (Math.abs(t.v) > 2.5) return toast('Slow down to change direction'); t.gear *= -1; camMode = t.gear < 0 ? 'top' : 'chase'; if (t.solo) { if (t.gear < 0 && !G.seen.hitch && S.nearHitch(t, lot())) { G.seen.hitch = 1; toast(G.assist === 'easy' ? 'Hold Gas. The cab lines itself up. Slide the wheel to help it.' : 'Put the yellow marks on the green lane', 4500); } } else if (t.gear < 0 && !G.seen.back) { G.seen.back = 1; toast(G.assist === 'easy' ? 'Slide toward where you want the back of the trailer to go' : 'The trailer swings opposite to the way you steer', 4500); } showGear(); }
const showGear = () => { $('gD').classList.toggle('on', t.gear > 0); $('gR').classList.toggle('on', t.gear < 0); drawShifter(); };

/* ---------- manual shifting ---------- */
// The rules are in gears.js. G.manual is this driver's own switch, shared by the three games. rolled: whether the truck was moving at the last step. settledAt: when a stop last put it back in first.
let shifterKey = '', rolled = false, settledAt = -9;
function lever(way) {
  if (!playing || !G.manual) return; if (way < 0 && t.gear > 0 && t.cog === 1 && clock - settledAt < 0.7) return; // a tap meant for the gear before the stop must not land in reverse
  const did = Gears.tap(t, way); if (did === 'turn') { const was = t.gear; shift(); if (t.gear !== was) Snd.shot('lever', 0.3); }
  else if (did === 'grind') { Snd.shot('grind', 0.35); toast(`Too fast for ${Gears.NAMES[t.cog - 1]}. Slow down first.`); } else if (did) Snd.shot('lever', 0.3);
  drawShifter();
}
function minding() { // every step: keeps the gear in line with the switch, and puts it back in first at a full stop
  if (!G.manual) { t.cog = 0; return; } if (!t.cog) t.cog = Gears.fit(t.v);
  const v = Math.abs(t.v); if (rolled && v <= 0.1 && t.cog > 1) { t.cog = 1; t.gap = 0; settledAt = clock; } rolled = v > 0.1;
}
const gearHint = () => Gears.hint(t, t.limp ? S.LIMP : S.topSpeed(t));
function drawShifter() {
  const on = !!G.manual, say = !on ? '' : t.gear < 0 ? 'R' : `${t.cog || 1}`, h = on ? gearHint() : 0, key = `${on} ${say} ${h}`; if (key === shifterKey) return; shifterKey = key;
  document.body.classList.toggle('manual', on); $('gear').hidden = on; $('shifter').hidden = !on; $('cog').textContent = say; $('shUp').classList.toggle('now', h > 0); $('shDown').classList.toggle('now', h < 0);
}

/* ---------- blinkers ---------- */
// side: 1 left, -1 right, 0 off, the way the truck's heading turns. hazard flashes both and hides side until it is off. turned: how far the truck has turned that way since.
let side = 0, hazard = false, turned = 0, straight = 0, headed = 0, blinkFrom = 0, lit = false;
const BLINK = 0.8; // seconds from one flash to the next
function blinkBy(id) {
  if (!playing || !id) return; if (id === 'hazard') hazard = !hazard; else { const s = id === 'blinkL' ? 1 : -1; side = side === s ? 0 : s; turned = straight = 0; headed = t.h; }
  if (hazard || side) { blinkFrom = clock; lit = false; } drawBlinks(); report();
}
function watchTurn(dt) { // like a real truck: off once the turn is made and the wheel is back near straight
  if (!side) return; const d = S.wrap(t.h - headed) * side; headed = t.h; turned = Math.max(0, turned + d * (t.gear > 0 ? 1 : 0)); straight = turned > 0.55 && Math.abs(t.steer) < 0.07 ? straight + dt : 0; if (straight > 0.25) { side = 0; drawBlinks(); }
}
const flashing = () => hazard || (side && playing) ? (clock - blinkFrom) % BLINK < BLINK / 2 : false;
function drawBlinks() {
  const on = flashing(), left = on && (hazard || side > 0), right = on && (hazard || side < 0); mine.blinker(left, right); if (on !== lit) { lit = on; if (playing && (hazard || side || !on)) Snd.shot(on ? 'tick' : 'tock', 0.16); }
  for (const [id, use, now] of [['blinkL', side > 0, left], ['hazard', hazard, on && hazard], ['blinkR', side < 0, right]]) { const b = $(id); if (b.on !== use) { b.on = use; b.setAttribute('aria-pressed', use); } if (b.now !== now) { b.now = now; b.classList.toggle('lit', now); } }
  return { left, right };
}

/* ---------- the clock and headlights ---------- */
// Runs while you drive. In a shared game it is the company's clock and also runs while only a teammate drives. With no signal the phone keeps its own time and tells the server later.
let brights = false, teamDriving = false, catching = false, toldDriving = null, clockText = '';
let air = Wx.CLEAR, wx = Wx.CLEAR, tryWx = null, wxTold = 'clear', airAt = -1; // air: the weather out there. wx: what this driver gets, clear with the switch off. tryWx: picked in the private preview
let shown = wx; // the weather this phone shows and plays: wx, plus the rain of the Rainy night light. Driving, pay and the badge follow wx
const seed = () => C?.wx || G.wx;
function readSky() { // the weather changes slowly, so ten times a second is plenty
  if (Math.abs(clock - airAt) > 0.1) { airAt = clock; air = tryWx || Wx.weatherAt(seed(), G.time); } wx = (slot || !drill) && worldOn('weather') ? air : Wx.CLEAR; { const rain = lightOf(G.light).rain ? Math.max(wx.rain, 1 - Math.min(1, wx.snow + wx.fog * 3)) : wx.rain; shown = rain > wx.rain ? { ...wx, rain } : wx; } // real snow and fog win, because they matter for driving
  if (!playing) return; const k = wx.fog > 0.3 ? 'fog' : wx.rain > 0.3 ? 'rain' : wx.snow > 0.3 ? 'snow' : 'clear'; if (k === wxTold) return; const was = wxTold; wxTold = k;
  toast({ rain: 'Rain. The road is slick, so brake early.', snow: 'Snow. Brake early and slow down for turns.', fog: 'Fog. Slow down, it is hard to see.', clear: was === 'fog' ? 'The fog has cleared' : 'The weather has cleared' }[k], 4000);
}
const looks = () => lightAt(G.light, G.time); // the time the sky shows on this phone. Use it for anything about light, and G.time for everything else
const dim = () => lightsOn(looks()) || Wx.gloomy(wx), beams = () => dim() ? brights && playing ? 2 : 1 : 0; // they come on by themselves
function flip() { if (!playing || !dim()) return; brights = !brights; blip(brights ? 420 : 320, 0.04, 0.04); showClock(); }
function runClock(dt) {
  if (!slot) return; if (playing || (C && link.up && teamDriving)) G.time += Math.min(dt, 2); soloRent();
  if (G.code && link.up && toldDriving !== playing) sendDriving();
}
function sendDriving(time) { toldDriving = playing; link.send({ t: 'drive', on: playing, ...(time === undefined ? {} : { m: Math.round(time * 100) / 100 }) }); }
function hearClock(q) { if (!q || !Number.isFinite(q.m)) return; teamDriving = !!q.run; if (Math.abs(G.time - q.m) > 0.75) G.time = q.m; }
const WX_ART = Object.fromEntries(Object.entries({ clear: '<circle cx="12" cy="12" r="4.500"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>', rain: '<path d="M7 14a4 4 0 0 1 .3-8 5.500 5.500 0 0 1 10.500 1.300A3.400 3.400 0 0 1 17 14zM8 17.500L7 21M12.500 17.500l-1 3.500M17 17.500L16 21"/>', snow: '<path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200L3.800 16.800M9.500 4L12 6.500 14.500 4M9.500 20l2.500-2.500 2.500 2.500"/>', fog: '<path d="M4 7h12M8 11h12M3 15h13M8 19h11"/>' }).map(([k, v]) => [k, `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${v}</svg>`]));
function showClock() {
  const lit = beams(), key = `${timeText(G.time)} ${dateText(G.time, true)} ${lit} ${worldOn('weather') ? wx.kind : ''}`; if (key === clockText) return; clockText = key;
  $('time').textContent = timeText(G.time); $('date').textContent = dateText(G.time, true); { const on = worldOn('weather'); $('wx').hidden = !on; if (on) { $('wx').innerHTML = WX_ART[wx.kind]; $('wx').setAttribute('aria-label', Wx.NAMES[wx.kind]); } } $('beam').hidden = !lit; if (!lit) brights = false; $('beam').classList.toggle('on', lit > 1); $('beam').setAttribute('aria-label', lit > 1 ? 'Brights are on. Tap for low beams.' : 'Low beams are on. Tap for brights.');
  if (lit && playing && !G.seen.night) { G.seen.night = 1; toast('Headlights are on. Tap the light button for brights.', 4500); }
}

/* ---------- sound (the sounds themselves are in sounds.js) ---------- */
Snd.useSetting(() => G.sound);
const wakeSound = Snd.wake, blip = Snd.blip, hornLevel = Snd.hornLevel, myHorn = new Snd.Horn();
let nextBeep = 0, surpriseIn = 4 + Math.random() * 8, lastSurprise = '', rolling = false, demo = null;
// Over the backup beeps, a random sound every 4 to 12 seconds of backing up. The other driver hears it too.
function surprise() {
  const list = Snd.SURPRISES.filter(q => q !== lastSurprise), id = lastSurprise = list[Math.floor(Math.random() * list.length)];
  surpriseIn = 4 + Math.random() * 8; Snd.shot(id, 0.6); if (G.code) link.send({ t: 'fx', id });
}
const revs = v => v < 0.3 ? 0 : t.cog && t.gear > 0 ? S.clamp(0.12 + v / Gears.TOPS[t.cog - 1] * 0.88, 0, 1) : 0.25 + v % 6.5 / 6.5 * 0.75;
let swept = 0; // wipes heard
function sounds(dt) {
  const v = Math.abs(t.v), moving = playing && v > 0.15;
  myHorn.kind = has('yodel') ? 'yodel' : G.horn; myHorn.set(playing && (press.horn || !!keys.KeyH));
  let rpm = revs(v), gas = t.gap > 0 && t.cog ? 0 : input.gas, on = playing && G.sound;
  if (demo) { demo.at += dt; const d = demo.at; rpm = d < 0.5 ? 0 : d < 1.4 ? (d - 0.5) / 0.9 : Math.max(0, 1 - (d - 1.7) / 0.7); gas = d > 0.5 && d < 1.7 ? 1 : 0; on = G.sound; if (d > 2.7 || playing) demo = null; }
  { const out = atHome() ? outdoors(hourOf(looks()), shown) : null; Snd.meadow(out || (playing && (G.moments || tour) ? outdoors(hourOf(looks()), shown) : null), out ? 1 : tour ? 1.5 : hush(v)); Snd.rain(playing ? shown.rain : out ? out.rain * 0.55 : 0, playing && camMode === 'cab'); } if (playing && camMode === 'cab' && shown.rain > 0.3 && inside.sweeps !== swept) Snd.shot('swish', 0.05 * Snd.hushed()); swept = inside.sweeps;
  if (thunder.step(dt, playing && rainy() > 0.6)) Snd.shot('thunder', 0.3 * Snd.hushed()); sky.u.bolt.value = thunder.glow * rainy(); sky.u.toward.value.set(...thunder.toward);
  Snd.engine(G.engine, rpm, gas, on, demo ? rpm * 7.8 : v, dt, demo || t.gear < 0 ? 0 : t.cog || 0);
  if (moving && t.gear < 0) {
    if (Snd.running() && Snd.time() > nextBeep) { blip(1150, 0.32, 0.03); nextBeep = Snd.time() + 0.95; }
    surpriseIn -= dt; if (surpriseIn <= 0) { if (G.silly) surprise(); else surpriseIn = 1; }
  }
}

/* ---------- game flow ---------- */
let playing = false, camMode = 'chase', settled = 0, lastBump = 0, toastTimer;
let later = null; // something to say once the one-time question is answered
function toast(m, ms = 2200) { if (!$('ask').hidden) { later = [m, ms]; return; } $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), ms); }
const driven = m => { const q = m / 1609 * 4; return (q < 100 ? q.toFixed(1) : Math.round(q).toLocaleString('en-US')) + ' mi'; };
const odoOf = d => d.id === G.me ? G.odo : Math.max(d.odo || 0, mates.get(d.id)?.odo || 0), companyOdo = () => C ? C.drivers.reduce((a, d) => a + odoOf(d), C.past || 0) : G.odo; // past: miles by drivers who quit
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const sheets = ['home', 'fresh', 'manage', 'setup', 'join', 'board', 'pause', 'crew', 'atlas', 'shop', 'lot', 'stop', 'nap', 'goals', 'weird', 'hq', 'patio', 'garage', 'ask', 'offer', 'help', 'taught', 'features', 'clips', 'tour', 'route'];
function show(id) { if (inBay && !BAY.includes(id)) { leaveBay(); } if (indoors && !INSIDE.includes(id)) { indoors = false; hqAt = null; sendRoom(null); } if (id === null && slot && unasked()) return askWorld(); if (id !== 'nap' && nap) { if (camMode !== nap.cam) { camMode = nap.cam; snap = true; } nap = null; report(true); } document.body.classList.toggle('driving', !id); for (const s of sheets) $(s).hidden = s !== id; playing = !id; $('hud').hidden = !!id; fade.wake(); showFade(); $('cbs').hidden = true; if (id) { hideFacts(); $('toast').classList.remove('on'); } letGo(); before = null; if (!id) last = 0; else cutVoice(); }
const nextCam = () => { const o = ['chase', 'cab', 'top']; camMode = o[(o.indexOf(camMode) + 1) % 3]; if (camMode !== 'top' && !G.seen.look) { G.seen.look = 1; toast(touch ? 'Drag the open part of the screen to look around' : 'Drag the view to look around', 4000); } };

function setTarget() { const j = G.job; target.visible = !!j && !bayless(j); if (j && !bayless(j)) { const s = siteOf(j.to), { x, back } = S.PLACES[j.bay], p = S.toWorld(s, x, back - S.DOCK_Z); target.position.set(p.x, S.hill(p.x, p.z), p.z); target.rotation.y = s.h; } }

// The next pickup can be held at any depot. In a shared game the load stays on its board with by: the driver's id, in a solo game it is G.hold.
const held = () => C ? Object.values(C.offers).flat().find(o => o.by === G.me) || null : G.hold, isMine = j => !!j.by && (!C || j.by === G.me);
function soloBoard(from) { // the held load keeps its place when the board changes
  const l = freshBoard(from, G.runs * 7 + G.taken * 5), h = G.hold; return h?.from === from ? keepHeld(l, { ...h, by: 'me' }) : l;
}
const offers = from => [...C ? C.offers[from] : soloBoard(from)].sort((a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role));
const atDock = () => S.inYard(t.x, t.z)?.id === G.at, roaming = () => !!(isVan() || G.job || goalTrailer() || G.spot || (held() && held().from !== G.at) || !atDock()), rest = () => roaming() ? show(null) : openBoard();
let seeing = 'home', roadside = false, booking = null; // seeing: the depot on the board. roadside: looking from the road, so loads can only be held. booking: a hold the server has not answered yet
let result = null, asking = false, waitFor = null, still = 0, told = false; // waitFor: a hitch or unhitch the server has not answered yet
const weigh = () => { t.load = isLoaded(G.job) ? G.job.weight / 42 : t.grain ? 0.15 : 0.1; };
const wait = r => { clearTimeout(waitFor?.timer); waitFor = r && { r, timer: setTimeout(() => { waitFor = null; }, 5000) }; };
function cut() { t.solo = true; t.grain = false; t.th = t.h; t.steer = 0; G.job = null; before = null; settled = 0; setTarget(); } // the cab comes off
function couple(r, job) { // the cab goes on
  t.solo = false; if (r) t.grain = !!r.grain; if (r) Object.assign(t, { x: r.x, z: r.z, th: r.h }); Object.assign(t, { v: 0, steer: 0, gear: 1 }); before = null; G.aim = null; G.job = job ? { ...job, health: job.health ?? 100, used: job.used || 0, rough: job.rough || 0 } : null; weigh(); setTarget(); showGear(); camMode = 'chase'; settled = 0; told = false;
}
const clunk = () => { blip(95, 0.16, 0.22, 'square'); setTimeout(() => blip(62, 0.2, 0.2, 'square'), 70); };
const brief = j => [j.rush ? `Rush job: ${span(j.par)} to get there.` : '', TYPES[j.type]?.note || '', HARD[j.hard]?.note || '', j.kind === 'cars' ? 'Pull forward into the painted spot in the yard and stop. No backing up.' : j.kind !== 'corn' ? '' : j.full ? 'Drive over the grate at the plant to dump it.' : 'Fill it under the spout at the elevator, then dump it at the plant. No backing up.'].filter(Boolean).join(' '); // said once, when a load that is not plain starts
function hitched() { clunk(); toast(G.job ? `${!isLoaded(G.job) ? 'Grain trailer hitched' : G.job.cargo === 'Empty trailer' ? 'Empty trailer hitched' : G.job.cargo + ' hitched'}. ${brief(G.job) || `Next stop, ${goalOf(G.job).name}.`}` : 'Empty trailer hitched', G.job && brief(G.job) ? 5500 : 3500); save(); report(true); }
function unhitched(r) { clunk(); setTimeout(() => Snd.shot('hiss', 0.4), 180); t.gear = 1; camMode = 'chase'; showGear(); toast(r?.job ? 'Trailer parked. It is on your map.' : 'Trailer parked', 3000); save(); report(true); }
function act(what) { // the buttons at the bottom of the screen
  if (drill && !drill.step.allow?.includes(what)) return;
  if (!playing || waitFor || asking || Math.abs(t.v) > 0.3) return; wakeSound();
  if (what === 'pickup') {
    const s = S.inYard(t.x, t.z), j = held(); if (!s || G.job || j?.from !== s.id) return; G.at = s.id; t.v = 0; take(j); if (G.code && !asking) toast('No signal. Try again when it is back.');
  } else if (what === 'pump' && S.atPump(t) || what === 'rescue' && Cost.limping(G)) { t.v = 0; openStop(what === 'rescue');
  } else if (what === 'rest' && resting()) { t.v = 0; openStop(false);
  } else if (what === 'loads') {
    const s = S.inYard(t.x, t.z); if (!s || G.job) return;
    if (G.at !== s.id) { G.at = s.id; if (G.code) link.send({ t: 'at', id: s.id }); } t.v = 0; save(); openBoard();
  } else if (what === 'inside') { goInside();
  } else if (what === 'garage') { goGarage();
  } else if (what === 'route') { if (mayStart()) openRoute();
  } else if (what === 'unhitch' && !t.solo) {
    const at = { x: t.x, z: t.z, h: t.th, up: t.up ? 1 : 0 }; t.v = 0;
    if (G.job && leaves(G.job)) { const d = docking(); if (d.ok) return delivered(d, at); }
    if (G.code) { if (link.send({ t: 'unhitch', ...at, health: G.job?.health ?? 100, used: Math.round(G.job?.used || 0), rough: Math.round(G.job?.rough || 0), full: !!G.job?.full, ...(G.job?.traffic === false ? { traffic: false } : {}), ...(G.job?.weather === false ? { weather: false } : {}), o: Math.round(G.odo) })) wait('unhitch'); else toast('No signal. Try again when it is back.'); return; }
    const r = { id: 't' + ++G.parked, ...at, job: G.job, legs: {}, paint: G.paint, grain: !!t.grain }; G.trailers.push(r); cut(); G.aim = r.job ? r.id : null; unhitched(r);
  } else if (what === 'hitch' && t.solo) {
    const r = S.nearHitch(t, lot(), 3); if (!r || !S.hitchState(t, r).ok) return; t.v = 0;
    if (G.code) { if (r.id !== 'left' && link.send({ t: 'hitch', id: r.id, o: Math.round(G.odo) })) wait(r); else toast('No signal. Try again when it is back.'); return; }
    G.trailers = G.trailers.filter(q => q !== r); couple(r, r.job); hitched();
  }
}
let actKey = '';
function drawActs() {
  const list = [], add = (id, text, big) => list.push([id, text, big]), yard = S.inYard(t.x, t.z), stop = still > 0.4 && !waitFor && !asking, next = stop && yard && !isVan() && !G.job && !goalTrailer() ? held() : null, ready = next?.from === yard?.id && next;
  if (ready) add('pickup', ready.kind === 'corn' ? 'Start the corn haul' : `Pick up ${named(ready.cargo)}`, true);
  const at = stop && S.atGarage(t); if (at) add('garage', 'Pull into the garage', true); if (stop && S.inBase(t.x, t.z)) add('inside', 'Go inside', !at);
  if (stop && mayStart()) add('route', 'Start a parcel route', !at); const pump = stop && S.atPump(t); if (pump) add('pump', 'Fuel, repairs and food', true); else if (stop && resting()) add('rest', 'Take a break', true); else if (still > 0.4 && Cost.limping(G)) add('rescue', 'Get a rescue');
  if (t.solo) { const r = S.nearHitch(t, lot(), 3); if (r && r.id !== 'left' && Math.abs(t.v) < 0.3 && !waitFor && S.hitchState(t, r).ok) add('hitch', 'Hitch', !ready && (!!r.job || !yard)); const busy = goalTrailer(); if (stop && yard && !isVan() && !(busy && t.gear < 0)) add('loads', 'See loads', !busy && !list.some(q => q[2])); }
  else if (stop && !pump && !resting()) { const done = G.job && leaves(G.job) && docking().ok; if (!G.job && yard) add('loads', 'See loads', !ready); if (!unloading()) add('unhitch', done ? 'Unhitch and deliver' : 'Unhitch', done); }
  if (drill) list.splice(0, 9, ...list.filter(q => drill.step.allow?.includes(q[0]))); const key = JSON.stringify(list); if (key === actKey) return; actKey = key;
  $('acts').replaceChildren(...list.map(([id, text, big]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.do = id; b.textContent = text; if (big) b.className = 'big'; return b; }));
}
const resting = () => { const s = S.inRest(t.x, t.z); return s && S.toLocal(s, t.x, t.z).z > 24 ? s : null; }; // parked at a rest area, not on the road past it
function pickLoad(j) { if (canTake()) take(j); else reserve(j); } // from the board
const canTake = () => !isVan() && !roadside && !G.job && seeing === G.at;
function reserve(j) { // holds a load as the next pickup
  wakeSound(); if (isMine(j)) return;
  if (!G.code) { const { by, ...load } = j; G.hold = load; return reserved(); }
  if (link.send({ t: 'hold', id: j.id, from: j.from })) { booking = j.id; drawBoard(); setTimeout(() => { if (booking === j.id) { booking = null; refresh(); } }, 6000); }
}
function reserved() {
  const j = held(), s = siteOf(j.from); booking = null;
  if (G.job) toast(`Held. Your next pickup is at ${s.name}.`, 3500); else { G.aim = null; goTo(null); show(null); toast(`Held for you at ${s.name}. Directions are on.`, 4000); }
  save(); refresh();
}
function letLoadGo() { if (G.code) { if (!link.send({ t: 'hold', id: null })) toast('No signal. Try again when it is back.'); return; } G.hold = null; save(); drawBoard(); }
// A spot picked on the map. Directions lead there first, and the other drivers see it on their maps.
const spotKey = p => p ? `${p.x} ${p.z}` : '', sendSpot = () => link.send({ t: 'spot', ...(G.spot || {}) });
let place = null; // the spot with its road and name
const spotOf = () => { const k = spotKey(G.spot); if (!k) return null; if (place?.key !== k) place = { ...S.spotPlace(G.spot), key: k }; return place; };
function goTo(p) { if (spotKey(p) === spotKey(G.spot)) return; G.spot = p; if (G.code) sendSpot(); save(); }
function arrived() {
  const name = spotOf().name; made = name; goTo(null); [659, 880].forEach((f, i) => setTimeout(() => blip(f, 0.22, 0.05, 'triangle'), i * 120));
  toast(G.job ? `You made it to ${name}. Back to your delivery.` : `You made it to ${name}`, 3500);
}
function take(j) { // starts a load at this depot. A cab on its own finds it on a trailer in the yard.
  wakeSound(); const was = G.hold; if (!G.code && (j.by || j === was)) { j = was; G.hold = null; }
  if (G.code) { if (link.send({ t: 'accept', id: j.id, at: G.at, o: Math.round(G.odo) })) { asking = true; drawBoard(); setTimeout(() => { if (asking) { asking = false; drawBoard(); } }, 6000); } return; }
  if (!t.solo) { G.taken++; return startJob(j); }
  const p = S.parkSpot(siteOf(G.at), G.trailers, [t]); if (!p) { G.hold = was; return toast('The yard is full. Pull away from the parked trailers and try again.', 4000); }
  const r = { id: 't' + ++G.parked, ...p, job: { ...j, health: 100 }, legs: {}, paint: G.paint, grain: j.kind === 'corn' }; G.taken++; G.trailers.push(r); fetchIt(r.id);
}
function fetchIt(id) { asking = false; G.aim = id; camMode = 'chase'; snap = true; show(null); toast('Your load is waiting in the yard. Drive in front of it, back up and hitch.', 5000); save(); }
function startJob(j) {
  asking = false; told = false; G.job = { ...(G.code || j.used ? {} : { traffic: true, weather: true }), ...j, health: j.health ?? 100, used: j.used || 0, rough: j.rough || 0 }; t.grain = j.kind === 'corn'; weigh(); t.gear = 1; camMode = 'chase'; settled = 0; wakeSound(); showGear(); setTarget(); show(null); save();
  if (!G.seen.start) { G.seen.start = 1; toast(touch ? 'Left thumb steers. Hold Gas to go.' : 'Arrow keys to drive, R for reverse, H for horn', 5000); if (brief(j)) setTimeout(() => { if (playing && G.job?.id === j.id) toast(brief(j), 5500); }, 5200); } else if (brief(j) && !j.used) toast(brief(j), 5500);
}
function openLoads(id = held()?.from || (S.inYard(t.x, t.z) || S.nearestSite(t.x, t.z)).id) { // every depot's board, from the road
  const s = S.inYard(t.x, t.z); if (s?.id === id && !G.job && !goalTrailer() && Math.abs(t.v) < 0.3) { if (G.at !== id) { G.at = id; if (G.code) link.send({ t: 'at', id }); save(); } return openBoard(); }
  result = null; seeing = id; roadside = true; chipKey = ''; drawBoard(); show('board'); $('board').scrollTop = 0; const on = $('bDepots').querySelector('[aria-pressed=true]'); $('bDepots').scrollLeft = on.offsetLeft - $('bDepots').offsetLeft - 20;
}
let chipKey = '';
function drawChips() { // closest depot first
  const key = G.at + roadside; if (chipKey !== key) { chipKey = key; const far = s => Math.hypot(s.ix - t.x, s.iz - t.z); $('bDepots').replaceChildren(...[...S.ALL].sort((a, b) => far(a) - far(b)).map(s => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = s.id; b.textContent = s.name; b.onclick = () => { seeing = s.id; drawBoard(); }; return b; })); $('bDepots').scrollLeft = 0; }
  for (const b of $('bDepots').children) b.setAttribute('aria-pressed', b.dataset.id === seeing);
}
function openBoard(done = null) { result = done; asking = false; seeing = G.at; roadside = false; chipKey = ''; drawBoard(); show('board'); $('board').scrollTop = 0; }
const line = ([a, b, c]) => { const d = document.createElement('div'), k = document.createElement('dt'), v = document.createElement('dd'); k.textContent = a; v.textContent = b; if (c) d.className = c; d.append(k, v); return d; };
function drawBoard() {
  const here = siteOf(seeing), done = seeing === G.at ? result : null, waiting = G.code && !link.up, hold = held(), taking = canTake(); drawChips();
  $('bTitle').textContent = done ? done.grade.name : taking ? `Dispatch at ${label(here)}` : `Loads at ${label(here)}`;
  $('bNext').hidden = !hold; if (hold) { const from = siteOf(hold.from); $('bnName').textContent = `Next pickup: ${hold.cargo}`; $('bnSub').textContent = `At ${from.name}, going to ${siteOf(hold.to).name} for ${money(worth(hold))}`; $('bnDrop').disabled = waiting; }
  $('bSub').textContent = done ? `${done.job.cargo} delivered to ${here.name}` : `${G.company}, driver ${G.driver}`;
  $('bSum').replaceChildren(...(done ? [['Load pay', money(done.job.pay)], ...[['Rush bonus', done.rush], ['Early', done.early], ['No damage', done.care], ['Traffic', done.traffic], ['Bad weather', done.weather]].filter(q => q[1]).map(([a, n]) => [a, '+' + money(n)]), ...(done.late ? [['Rush bonus', 'Missed']] : []), ...(done.grade.bonus ? [[done.grade.name + ' bonus', '+' + money(done.grade.bonus)]] : []), ...(done.lost ? [['Damage', '-' + money(done.lost)]] : []), ...(done.thaw ? [['Thawed', '-' + money(done.thaw)]] : []), ['Company bank', money(G.money), 'tot'], ...(done.help || [])] : []).map(line));
  $('bSum').hidden = !done;
  $('bExit').hidden = roadside; $('bGo').textContent = roadside ? 'Keep driving' : hold && hold.from !== G.at ? 'Drive to your next pickup' : t.solo ? 'Drive off in just the cab' : 'Drive on without a load';
  $('bRace').hidden = !goalLine() || roadside; $('brName').textContent = goalLine(); $('brSub').textContent = raceSub();
  $('bInvite').hidden = roadside || !(C && C.drivers.length < 2); $('bCode').textContent = pretty(G.code);
  $('loads').replaceChildren(...offers(seeing).map(j => {
    const b = document.createElement('button'); b.className = 'load'; const my = isMine(j), other = j.by && !my && C?.drivers.find(d => d.id === j.by); b.classList.toggle('mine', my); b.disabled = waiting || asking || !!booking || !!other || (my && !taking);
    const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; b.append(e); };
    const kind = j.kind || 'reload'; el('b', '', j.cargo); el('b', 'pay', money(worth(j))); el('span', '', j.kind === 'corn' ? `Fill at ${siteOf('farm').name}, dump at ${siteOf(j.to).name}` : `To ${label(siteOf(j.to))}`); el('span', '', `${(j.dist / 1609 * 4).toFixed(1)} mi, ${kind === 'empty' ? 'light' : j.weight + ' tons'}`); if (j.type) el('span', 'say', TYPES[j.type].note); const tags = document.createElement('span'); tags.className = 'tags'; b.append(tags); const chip = (cls, text) => { const e = document.createElement('span'); e.className = 'kind ' + cls; e.textContent = text; tags.append(e); };
    if (j.rush) chip('rush', `Rush: ${span(j.par)} limit, ${money(j.rush)} of the pay`); if (j.hard) chip('hard', HARD[j.hard].name); if (j.type) chip(j.type, TYPES[j.type].name);
    if (kind === 'corn') chip('corn', 'Corn haul, no backing up'); else if (kind === 'cars') chip('cars', 'Car haul, no backing up'); else if (j.hard !== 'spot') chip(kind, { reload: 'Unload and keep the trailer', drop: 'Leave the trailer, 15% more pay', empty: 'Leave an empty trailer' }[kind]); if (j.par && !j.rush) chip('early', `Early pay under ${span(j.par)}`); if (my || other) el('span', 'kind held', my ? taking ? 'Held for you. Tap to load it' : 'Held for you' : `Held by ${other.name}`);
    b.onclick = () => pickLoad(j);
    return b;
  }));
  if (window.TAMARACK_PREVIEW && taking && !drill) $('loads').prepend(tryHard());
  const tally = `${G.runs} delivered, ${G.perfect} perfect ${G.perfect === 1 ? 'dock' : 'docks'}, ${driven(companyOdo())} driven.`;
  $('bHint').textContent = waiting ? (link.over === 4004 ? 'Your driver is no longer in this company. Save and exit, then free this slot from the home screen.' : link.over === 4001 ? 'Your driver is open on another phone. Save and exit, then come back in to drive here.' : 'Waiting for signal. New loads open when you reconnect.') : asking || booking ? 'Claiming that load...' : !taking ? hold ? 'Tap another load to hold it instead. You can hold one at a time.' : 'Tap a load to hold it for your next pickup. It waits for you until you get there.' : t.solo && !missed ? 'You are in just the cab. The load you pick will be on a trailer in the yard, ready to hitch.' : missed || (done || G.runs ? `Pick your next load. ${tally}` : 'Pick a load. A straight, centered dock earns up to $250 extra.');
}
function tryHard() { // only in the private preview: starts a hard delivery or a corn haul just outside the yard
  const row = el('div', 'chips'); row.append(...Object.entries(HARD).map(([id, q]) => { const b = el('button', '', q.name.replace('Hard:', 'Try')); b.dataset.hard = id; b.onclick = () => {
    const to = G.at === 'mill' ? 'home' : 'mill'; let n = G.runs, j; do j = makeLoad(G.at, to, n++, 'hard'); while (j.hard !== id); G.taken++; t.solo = false; startJob(j); const s = siteOf(to), p = S.toWorld(s, 0, -2); Object.assign(t, S.towSpot({ ...t, x: p.x, z: p.z }, s, lot())); snap = true; save();
  }; return b; }), ...['farm', 'plant'].map(id => { const b = el('button', '', id === 'farm' ? 'Try: fill with corn' : 'Try: dump the corn'); b.dataset.corn = id; b.onclick = () => {
    const s = siteOf(id); G.taken++; t.solo = false; startJob({ ...makeLoad(G.at, 'plant', G.runs, 'corn'), full: id === 'plant' }); const p = S.toWorld(s, id === 'farm' ? -150 : -160, 0); Object.assign(t, S.towSpot({ ...t, x: p.x, z: p.z }, s, lot())); snap = true; save();
  }; return b; }), (() => { const b = el('button', '', 'Try: deliver cars'); b.dataset.cars = 1; b.onclick = () => {
    const s = siteOf(G.at === 'mill' ? 'home' : 'mill'), p = S.toWorld(s, -70, 0); G.taken++; t.solo = false; startJob(makeLoad(G.at, s.id, G.runs, 'cars')); Object.assign(t, S.towSpot({ ...t, x: p.x, z: p.z }, s, lot())); snap = true; save();
  }; return b; })(), (() => { const b = el('button', '', 'Try: rush hour'); b.dataset.rush = 1; b.onclick = () => { // downtown at 7 on a weekday morning, headed for the stoplight at Main and Peru
    setWorld('traffic', true); setWorld('parked', true); const day = Math.floor(G.time / 1440) + 1; G.time = (day % 7 > 4 ? day + 7 - day % 7 : day) * 1440 + 425; t.solo = false; startJob(makeLoad(G.at, 'timber', G.runs)); Object.assign(t, { x: S.TOWN.x + 3.5, z: S.TOWN.z + 145, h: Math.PI, th: Math.PI, v: 0, steer: 0, gear: 1 }); snap = true; save();
  }; return b; })(), (() => { const b = el('button', '', 'Try: parcel route'); b.dataset.parcel = 1; b.onclick = () => { // a van in Timber Ridge with a route under way
    t.solo = true; G.job = null; if (!isVan()) Fleet.act(G, G, { do: 'buy', type: 'parcel', paint: '#2c7a4b' }, 1e6); if (!G.round) Parcels.act(G, 'me', { do: 'start', area: 'ridge' }); dress(); setTarget(); const s = houses()[0]; Object.assign(t, S.towSpot({ ...t, x: s.curb.x + 40, z: s.curb.z + 40 }, stopAt()?.place, lot())); snap = true; show(null); save();
  }; return b; })(), (() => { const b = el('button', '', 'Try: headquarters'); b.dataset.hq = 1; b.onclick = () => { const p = S.toWorld(S.BASE, -13, S.PARK[0].z), h = S.wrap(S.BASE.h + Math.PI / 2); Object.assign(t, { x: p.x, z: p.z, h, th: h, v: 0, steer: 0, gear: 1 }); G.money = Math.max(G.money, 25000); snap = true; show(null); save(); }; return b; })(), (() => { const b = el('button', '', 'Try: garage'); b.dataset.garage = 1; b.onclick = () => { const p = S.toWorld(S.BASE, S.MARK.x - 2.5, 51.5), h = S.wrap(S.BASE.h + Math.PI / 2); Object.assign(t, { x: p.x, z: p.z, h, th: h, v: 0, steer: 0, gear: 1 }); G.money = Math.max(G.money, 250000); snap = true; show(null); if (playing) goGarage(); }; return b; })(), (() => { const b = el('button', '', 'Try: cornhole'); b.dataset.toss = 1; b.onclick = () => { $('loads').querySelector('[data-hq]').onclick(); (G.hq ||= Hq.fresh()).got.cornhole ||= Date.now(); goInside(); goOut(); if (!Toss.playing(G.toss)) tossDo({ do: 'moose', level: 'easy' }); }; return b; })(), ...[['pump', 'Try: truck stop'], ['dry', 'Try: run out of gas']].map(([id, name]) => { const b = el('button', '', name); b.dataset.pump = id; b.onclick = () => {
    const s = nearPump(), p = S.toWorld(s, -75, 0); t.solo = false; startJob(makeLoad(G.at, G.at === 'mill' ? 'home' : 'mill', G.runs)); Object.assign(t, S.towSpot({ ...t, x: p.x, z: p.z }, s, lot())); G.money = Math.max(G.money, 4000); G.dry = Math.round(G.odo + Cost.RANGE * (id === 'dry' ? 0.004 : 0.3)); G.breaks = Math.round(G.odo + G.knocks + Cost.LIFE * 0.55); snap = true; save();
  }; return b; })); return row;
}
function delivered(d, drop) { // drop: where the trailer was left, for loads that end that way
  if (drill) { drill.x.docked = G.job.kind === 'cars' ? { name: 'All cars off' } : S.gradeDock(d); G.job = null; t.v = 0; return setTarget(); } // practice pays nothing
  const j = G.job, p = payFor(j, j.health, d, Math.round(j.used || 0), Math.round(j.rough || 0)), me = C?.drivers.find(q => q.id === G.me); let help = [];
  if (me?.legs) { const part = shares({ ...me.legs, [G.me]: (me.legs[G.me] || 0) + Math.max(0, G.odo - (me.since ?? G.odo)) }, G.me, p.total); help = C.drivers.filter(q => q.id !== G.me && part[q.id] !== undefined).map(q => [`Credit to ${q.name}`, money(part[q.id])]); }
  if (G.code) { G.pending = { t: 'deliver', id: j.id, health: j.health, used: Math.round(j.used || 0), rough: Math.round(j.rough || 0), traffic: !!j.traffic, weather: !!j.weather, ...(j.full ? { full: true } : {}), side: d.side, angle: d.angle, total: p.total, k: G.knocks, perfect: p.grade.bonus === 250, o: Math.round(G.odo), ...(drop ? { drop } : {}) }; link.send(G.pending); }
  if (!G.code) { soloGoals(); G.earned += p.total; Goal.tallyUp(G, j, p, j.health, lightsOn(G.time)); }
  G.money += p.total; G.runs++; if (p.grade.bonus === 250) G.perfect++; soloGoals(true); G.at = j.to; G.job = null; t.v = 0; weigh(); if (drop) { if (!G.code) G.trailers.push({ id: 't' + ++G.parked, ...drop, job: null, legs: {}, paint: G.paint }); cut(); t.gear = 1; showGear(); clunk(); } setTarget(); save(); report(true);
  [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.3, 0.06, 'triangle'), i * 120));
  openBoard({ job: j, help, ...p });
}
// Where the trailer is compared with where it should end up. A blind side delivery counts only after stopping in the yellow box.
function docking() { if (bayless(G.job)) return { side: 0, gap: 0, angle: 0, ok: false }; const d = S.dockState(t, siteOf(G.job.to), G.job.bay); return G.job.hard === 'blind' && !G.job.set ? { ...d, ok: false } : d; }
// Ten seconds under the spout fills the trailer, eight over the grate empties it. Rolling away only pauses it.
let pouring = false, pourSound = 0;
function pourCorn(dt) {
  const j = G.job, s = goalOf(j); pouring = Math.abs(t.v) < 0.3 && S.inYard(t.x, t.z) === s && S.chute(t, s).ok; if (!pouring) return;
  j.pour = (j.pour || 0) + dt / (j.full ? 8 : 10); if ((pourSound -= dt) < 0) { pourSound = 0.95; Snd.shot('grain', 0.35); } if (j.pour < 1) return;
  pouring = false; j.pour = 0; if (j.full) return delivered({ side: 0, angle: 0 });
  j.full = true; j.health = 100; weigh(); if (G.code) link.send({ t: 'fill', id: j.id }); [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.2, 0.05, 'triangle'), i * 110)); toast(`Full of corn. Next stop, ${goalOf(j).name}.`, 4000); save();
}
const cornLevel = () => !G.job || G.job.kind !== 'corn' ? 0 : G.job.full ? 1 - (G.job.pour || 0) : G.job.pour || 0;
const blindSide = () => G.job?.hard === 'blind' && S.inYard(t.x, t.z)?.id === G.job.to;
function setUp() {
  const j = G.job; if (j.hard !== 'blind') return;
  if (!j.set) { if (Math.abs(t.v) < 0.3 && S.inBox(t, j)) { j.set = true; [659, 880].forEach((f, i) => setTimeout(() => blip(f, 0.2, 0.05, 'triangle'), i * 110)); toast('Set. Shift to R and back in on your blind side.', 4000); } }
  else if (S.leftSide(t, j)) { j.set = false; if (S.inYard(t.x, t.z)?.id === j.to) toast('That is the easy side. Start again from the yellow box.', 4000); }
}
const WALLS = { edge: 'That is the edge of the map for now', closed: 'This road opens in a later update', bridge: 'Too low for trucks! Back out the way you came.' };
function hurt(speed, say = '') { // a crash: wear on the truck, damage to the load, and what to tell the driver
  G.knocks += Cost.knock(speed); const dmg = Math.min(40, Math.round(speed * (G.job?.type === 'fragile' ? 4.4 : 2.2))), full = isLoaded(G.job); if (full) G.job.health = Math.max(20, G.job.health - dmg); toast((say || 'Bump!') + (full ? ` ${G.job.cargo === 'Empty trailer' ? 'Trailer' : 'Cargo'} at ${G.job.health}%` : ''), say ? 3500 : 2200); blip(70, 0.35, 0.25, 'sawtooth'); shake = Math.min(1, speed / 8);
}
function bump(r, now) {
  if (r.latch) { if (now - lastBump > 1500) { clunk(); toast('Lined up. Tap Hitch.', 2500); } lastBump = now; return; }
  if (r.jack) { if (now - lastBump > 1200) toast('Trailer is folded too tight. Pull forward to straighten out.', 3000); lastBump = now; return; }
  if (r.hit === 'truck') { if (now - lastBump > 900) { toast('You bumped your teammate'); blip(90, 0.25, 0.15, 'sawtooth'); shake = 0.3; } lastBump = now; return; }
  if (WALLS[r.hit] && r.speed <= 3) { if (now - lastBump > 1500) toast(WALLS[r.hit], 3000); lastBump = now; return; }
  if (r.speed > 0.9) hurt(r.speed);
  else if (now - lastBump > 1500 && r.speed > 0.25) toast(WALLS[r.hit] || 'Touching something. Change direction.', 3000);
  lastBump = now;
}
// The pause screen is in pause.js. Everything here is read when it is needed, because most of it is replaced or made later.
const pauseOpen = pauseScreen({ get G() { return G; }, get t() { return t; }, get drill() { return drill; }, get waitFor() { return waitFor; }, get server() { return server; }, worldOn: id => worldOn(id), seed: () => seed(), money, driven, pc: v => pc(v), bonusText, nearPump: () => nearPump(), chiliNote, setSpoken, sendWeird: () => sendWeird(), resize, owned: () => owned(), drawVersion, checkVersion, keepSettings: () => keepSettings(), goalLine, waiting: () => waiting(), save: () => save(), show, minding, showGear: () => showGear(), setWorld, tryWeather, say: words => voice.say(words), rev() { demo = { at: 0 }; } });
function openPause() { if (tour && !drill) return endTour(); pauseOpen(); }
const backToSettings = () => pauseOpen(true); // from a screen that opens from the settings
// The menus take the colors of the sky outside, also in the garage and the headquarters. While driving nothing is worked out.
const tint = new Tint(); let tinted = false;
function drawTint(dt) { if (playing) { tinted = false; return; } const q = tint.step(dt, looks(), shown || {}, !tinted || matchMedia('(prefers-reduced-motion:reduce)').matches); tinted = true; if (q) for (const [k, v] of Object.entries(q)) document.documentElement.style.setProperty('--m-' + k, v); if (q && !$('atlas').hidden) soon(); }
$('resume').onclick = () => { wakeSound(); show(null); };
$('menu').onclick = openPause; $('cam').onclick = nextCam; $('info').onclick = showFacts; $('facts').onclick = hideFacts;
$('tow').onclick = () => {
  Object.assign(t, S.towSpot(t, G.job && goalOf(G.job), lot()));
  camMode = 'chase'; showGear(); snap = true; show(null); save();
};

$('paint').replaceChildren(...PAINT.map((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.background = p; b.setAttribute('aria-label', PAINTS[i]); b.setAttribute('aria-pressed', p === G.paint); b.onclick = () => { G.paint = p; for (const q of $('paint').children) q.setAttribute('aria-pressed', q === b); dress(); }; return b; }));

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
function openShop(from) { shopFrom = from; wakeSound(); drawShop(); show('shop'); $('shop').scrollTop = 0; }
$('shopOpen').onclick = () => openShop('pause');
$('shopBack').onclick = () => { demo = null; sample.set(false); if (shopFrom === 'garage') { show('garage'); againBay(); } else backToSettings(); };

/* ---------- fuel, repairs and rescues (the prices are in costs.js) ---------- */
const pc = v => v > 0 && v < 1 ? '1%' : Math.floor(v + 0.001) + '%', gaugeClass = v => 'gauge' + (v <= 0 ? ' out' : v < Cost.LOW ? ' low' : '');
const nearPump = () => { let best = null, d = Infinity; for (const s of S.PUMPS) { const n = S.route(t, s).left; if (n < d) { d = n; best = s; } } return best; };
$('pumpGo').onclick = () => { const s = nearPump(); goTo(S.spotAt(s.ix, s.iz)); wakeSound(); show(null); toast(`Directions to ${s.name}`, 3000); };
let rescuing = false, paying = null, lowTold = {}; // rescuing: the screen was opened on the road. paying: a purchase the server has not answered yet. lowTold: which warnings were given
function openStop(road) { rescuing = road; paying = null; drawStop(); show('stop'); $('stop').scrollTop = 0; save(); }
function pay(what, n = 0) {
  if (paying) return; wakeSound();
  if (G.code) { if (!link.send({ t: 'buy', what, n, o: Math.ceil(G.odo), k: G.knocks })) return drawStop('No signal. Try again when it is back.'); paying = { what, timer: setTimeout(() => { paying = null; drawStop('No answer. Try again.'); }, 6000) }; return drawStop(); }
  const cost = what === 'rescue' ? Cost.rescue(G, G.money) : Cost.FOOD[what] ? Cost.eat(G, what, G.money) : Cost.buy(G, what, n, G.money); G.money -= cost; save(); paid(what, cost);
}
function paid(what, cost) {
  if (paying) clearTimeout(paying.timer); paying = null; if (cost) { lowTold = {}; if (what === 'fuel') [320, 380, 450, 540].forEach((f, i) => setTimeout(() => blip(f, 0.14, 0.05, 'sine'), i * 110)); else if (Cost.FOOD[what]) [0, 210, 420, 630].forEach((ms, i) => setTimeout(() => blip(170 + i % 2 * 50, 0.09, 0.12, 'triangle'), ms)); else if (what === 'fix') [0, 130, 260].forEach(ms => setTimeout(() => blip(1500, 0.06, 0.06, 'square'), ms)); else [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.2, 0.05, 'triangle'), i * 110)); }
  if (what === 'rescue' && cost) { show(null); return toast('Back in business. Find a truck stop soon.', 4000); } drawStop();
}
function drawStop(say = '') {
  const lot = S.inRest(t.x, t.z), s = lot || S.inStop(t.x, t.z), off = !!paying, waiting = G.code && !link.up, short = rescuing && G.money < Cost.RESCUE, dead = Cost.fuel(G) <= 0;
  $('stTitle').textContent = rescuing ? dead ? 'Out of fuel' : 'Broken down' : s?.name || 'Truck stop'; $('stSub').textContent = `${money(G.money)} in the bank`; $('stBack').textContent = rescuing ? 'Limp on at 20 mph' : 'Back on the road'; $('stBack').className = rescuing ? 'plain' : 'main';
  $('stSay').textContent = say || (waiting ? 'Waiting for signal. You can pay when you reconnect.' : rescuing ? short ? `A rescue costs ${money(Cost.RESCUE)}, more than the bank holds. You can still limp to a truck stop or finish your delivery.` : `A rescue truck can come out right here. It brings the tank up to 25% and the truck up to 40%. A truck stop is much cheaper.` : ''); $('stSay').hidden = !$('stSay').textContent;
  const part = (kind, name, v, sub) => {
    const box = el('div', 'part'), top = el('div', ''), bar = el('div', gaugeClass(v)), buys = el('div', 'buys'); top.append(el('b', '', name), el('span', '', sub)); bar.style.setProperty('--p', v + '%'); box.append(top, bar); if (rescuing) return box;
    const room = 100 - v, add = (n, text, cls = '') => { const b = el('button', cls, text); b.dataset.buy = `${kind} ${n}`; b.disabled = off || waiting; b.onclick = () => pay(kind, n); buys.append(b); }, q = Cost.quote(G, kind, 100, G.money);
    if (room < 0.5) buys.append(el('span', '', kind === 'fuel' ? 'The tank is full.' : 'Good as new.')); else if (q.cost < 1) buys.append(el('span', '', 'The bank is empty. Deliver a load first.'));
    else { add(100, `${q.all ? kind === 'fuel' ? 'Fill up' : 'Fix everything' : `Up to ${pc(v + q.points)}`}, ${money(q.cost)}`, 'go'); for (const n of [25, 50]) if (n < room - 1) { const p = Cost.quote(G, kind, n, G.money); if (p.all) add(n, `Add ${n}%, ${money(p.cost)}`); } }
    box.append(buys); return box;
  };
  if (lot && !rescuing) return $('stParts').replaceChildren(menu(s, off || waiting), bunk());
  const f = Cost.fuel(G), w = Cost.shape(G); $('stParts').replaceChildren(part('fuel', 'Fuel', f, `${pc(f)}, about ${Math.round(Cost.range(G))} miles`), part('fix', 'Truck', w, w <= 0 ? 'Broken down' : `${pc(w)}, ${w < Cost.LOW ? 'needs work' : w < 60 ? 'a bit worn' : 'in good shape'}`), ...(rescuing ? [] : [menu(s, off || waiting)]));
  if (rescuing && !short) { const b = el('button', 'main', off ? 'Calling...' : `Pay ${money(Cost.RESCUE)} for a rescue`); b.id = 'stPay'; b.disabled = off || waiting; b.onclick = () => pay('rescue'); $('stParts').append(b); }
}
function bunk() { // the sleeper, at a rest area
  const box = el('div', 'part'), top = el('div', ''), bar = el('div', 'gauge'), left = Cost.rested(G), b = el('button', 'go', 'Take a nap'), buys = el('div', 'buys'); top.append(el('b', '', 'Sleeper'), el('span', '', left > 0 ? `Rested for ${far(left)}` : 'Sleepy')); bar.style.setProperty('--p', left / 27 * 100 + '%'); b.id = 'stNap'; b.disabled = left > 26; b.onclick = lieDown; buys.append(left > 26 ? el('span', '', 'You are wide awake.') : b);
  box.append(top, bar, el('p', 'hint', 'Ten quiet seconds. 10% better pickup and brakes until it wears off.'), buys); return box;
}
function menu(s, off) { // what there is to eat here
  const box = el('div', 'part'), top = el('div', ''), bar = el('div', 'gauge'), left = Cost.fed(G); top.append(el('b', '', 'Food'), el('span', '', left > 0 ? `Fed for ${far(left)}` : 'Hungry')); bar.style.setProperty('--p', left / 27 * 100 + '%');
  box.append(top, bar, el('p', 'hint', '10% better pickup and brakes until it wears off.'), ...Object.entries(Cost.FOOD).filter(([id]) => !s || !Cost.MENU[s.id] || Cost.MENU[s.id][id]).map(([id, f]) => {
    const b = el('button', 'load'), full = !Cost.hungry(G, id); b.dataset.buy = id; b.disabled = off || full || G.money < f.cost; b.onclick = () => pay(id);
    b.append(el('b', '', (Cost.MENU[s?.id] || Cost.MENU.moose)[id]), el('b', 'pay', money(f.cost)), el('span', '', full ? 'You are too full for this' : G.money < f.cost ? 'More than the bank holds' : `${f.name}, lasts ${f.miles} miles`)); return b;
  })); return box;
}
$('stBack').onclick = () => { wakeSound(); show(null); };
const far = n => { const q = Math.max(1, Math.round(n)); return `${q} ${q === 1 ? 'mile' : 'miles'}`; }; // miles of a bonus left
function bonusText() { const a = [['Fed', Cost.fed(G)], ['Rested', Cost.rested(G)]].filter(q => q[1] > 0).map(([k, v]) => `${k} for ${far(v)}`); return a.length ? ` ${a.join('. ')}.` : ''; }

/* naps: ten seconds in the sleeper, anywhere the truck is stopped. Nothing else moves for this driver meanwhile. A teammate's horn close by ends it. */
let nap = null, needKey = ''; // nap: { t: seconds slept, snore: seconds to the next snore, cam: the view to go back to }
const EARSHOT = 100; // meters
function lieDown() { if (Math.abs(t.v) > 0.3 || waitFor || Cost.rested(G) > 26) return; wakeSound(); t.v = 0; nap = { t: 0, snore: 0.4, cam: camMode }; if (camMode !== 'chase') { camMode = 'chase'; snap = true; } $('napBar').style.setProperty('--p', '0%'); $('napSay').textContent = indoors ? 'The old couch creaks a little.' : 'Your load can wait.'; if (indoors) sendRoom('nap'); show('nap'); report(true); save(); }
function sleepOn(dt) {
  if ((nap.snore -= dt) < 0) { nap.snore = 5; Snd.shot('snore', 0.13); } nap.t += dt; $('napBar').style.setProperty('--p', Math.min(100, nap.t / Cost.NAP * 100) + '%'); if (nap.t < Cost.NAP) return;
  G.rested = Math.max(G.rested || 0, Cost.slept(G)); if (G.code) sendNap(); save(); getUp('Rested. 10% better pickup and brakes for 27 miles.'); [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.25, 0.05, 'triangle'), i * 120));
}
const sendNap = () => link.send({ t: 'nap', r: G.rested, o: Math.ceil(G.odo) });
function getUp(say) { if (indoors) { show('hq'); sendRoom('couch'); hqKey = ''; drawHq(); } else show(null); toast(say, 4500); }
$('napGo').onclick = lieDown; $('napUp').onclick = () => getUp('Up early. No bonus from that nap.');
function drawNeeds() { // the two small gauges, and a word when one runs low
  const f = Cost.fuel(G), w = Cost.shape(G), e = Cost.fed(G) / 27 * 100, z = Cost.rested(G) / 27 * 100, key = [f, w, e, z].map(Math.ceil).join(' '); if (key === needKey) return; needKey = key;
  for (const [id, v, name] of [['gFuel', f, 'Fuel'], ['gTruck', w, 'Truck']]) { $(id).className = gaugeClass(v); $(id).style.setProperty('--p', v + '%'); $(id).setAttribute('aria-label', `${name} ${pc(v)}`); }
  for (const [id, v, name] of [['gFed', e, 'Fed'], ['gRest', z, 'Rested']]) { $(id).hidden = v <= 0; $(id).style.setProperty('--p', v + '%'); $(id).setAttribute('aria-label', `${name} for ${far(v * 0.27)}`); }
  $('needs').classList.toggle('bare', e <= 0 && z <= 0);
  let worst = 0, say = ''; // with two at once, the worse one is said
  for (const [k, v, low, out] of [['fuel', f, 'Fuel is low. Pause for the nearest truck stop.', 'Out of fuel. You can limp along, or stop and get a rescue.'], ['truck', w, 'The truck needs repairs. Pause for the nearest truck stop.', 'The truck broke down. You can limp along, or stop and get a rescue.']]) {
    const now = v <= 0 ? 2 : v < Cost.LOW ? 1 : 0; if (now > (lowTold[k] || 0) && now > worst) { worst = now; say = now > 1 ? out : low; } lowTold[k] = now;
  }
  for (const [k, v, gone] of [['fed', e, 'Getting hungry. The food bonus has worn off.'], ['rest', z, 'Getting sleepy. The nap bonus has worn off.']]) { if (v <= 0 && lowTold[k]) say ||= gone; lowTold[k] = v > 0; }
  if (say) { toast(say, 5000); blip(440, 0.25, 0.06, 'triangle'); }
}
function rentPaid(due, cost) { toast(cost < due ? `Rent for the headquarters was ${money(due)}. The bank had ${money(cost)}, and the rest is forgiven.` : `Rent paid for the headquarters: ${money(cost)}`, 4500); }
function soloRent() { if (G.code || !slot) return; const q = Cost.rentDue(G.rent, G.time, G.money); if (q.day === G.rent) return; G.rent = q.day; G.money -= q.cost; if (q.due) rentPaid(q.due, q.cost); save(); }

/* ---------- the headquarters: the screen around the room (the rules are in hq.js, the room itself in room.js) ---------- */
// While indoors the room is drawn instead of the road, and nothing moves for this driver, like on any other menu. Teammates inside show up in the room.
const INSIDE = ['hq', 'nap', 'goals', 'patio']; let indoors = false, room = null, hqAt = null, hqWait = null, hqSaid = '', hqKey = '', roomTold = null, potWas = 0; // hqAt: the thing picked. hqWait: a purchase the server has not answered yet. roomTold: where the server thinks this driver is
const base = () => (G.code ? C?.hq : G.hq) || Hq.NONE, inRoom = () => C ? C.drivers.filter(d => d.id !== G.me && d.room && d.room !== 'garage' && online.includes(d.id)) : [];
const sendRoom = at => { if (at === roomTold && at) return; roomTold = at; if (G.code) link.send({ t: 'room', at }); };
const span2 = m => { const q = Math.ceil(m), h = Math.floor(q / 60), r = q % 60; return [h ? `${h} ${h === 1 ? 'hour' : 'hours'}` : '', r ? `${r} min` : ''].filter(Boolean).join(' ') || 'a minute'; };
function chiliNote() { const p = Hq.pot(base(), G.time); return p && !p.left ? '. Chili is ready' : ''; }
function goInside() {
  if (!S.inBase(t.x, t.z) || Math.abs(t.v) > 0.3 || waitFor) return; wakeSound(); t.v = 0; room ||= new Room(spark, Goal.BADGES, ART); room.enter(); indoors = true; hqAt = null; hqSaid = ''; hqKey = ''; roomTold = null; show('hq'); sendRoom('door'); drawHq(); save(); report(true); [0, 170].forEach((ms, i) => setTimeout(() => blip(i ? 105 : 150, 0.09, 0.1, 'triangle'), ms)); // the door
}
$('hqGo').onclick = () => { if (S.inBase(t.x, t.z)) return goInside(); goTo(S.spotAt(S.BASE.ix, S.BASE.iz)); wakeSound(); show(null); toast('Directions to headquarters', 3000); };
function hqPick(id) { if (!THINGS[id]) return; wakeSound(); hqAt = id; hqSaid = ''; room.lookAt(id); sendRoom(id); blip(520, 0.04, 0.03); drawHq(); }
function hqDo(what, more = {}) { // something that changes the headquarters. The server decides in a shared game
  if (hqWait) return; wakeSound(); hqSaid = '';
  if (G.code) { if (!link.send({ t: 'hq', do: what, ...more, o: Math.ceil(G.odo), k: G.knocks })) { hqSaid = 'No signal. Try again when it is back.'; return drawHq(); } const fed = G.fed; hqWait = { what, done: () => what === 'buy' ? Hq.owns(base(), more.id) : what === 'cook' ? !!base().pot : what === 'bowl' ? G.fed !== fed : base().tv === more.ch, timer: setTimeout(() => { hqWait = null; hqSaid = 'No answer. Try again.'; drawHq(); }, 6000) }; return drawHq(); }
  const out = Hq.act(G.hq ||= Hq.fresh(), G, { do: what, ...more }, G.time, G.money); if (!out) return drawHq(); G.money -= out.cost; save(); hqDone(what);
}
function hqDone(what) {
  clearTimeout(hqWait?.timer); hqWait = null; if (what === 'buy') [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.22, 0.05, 'triangle'), i * 110)); else if (what === 'bowl') munch(); else if (what === 'cook') [0, 160, 320].forEach(ms => setTimeout(() => blip(240, 0.05, 0.08, 'square'), ms)); else blip(700, 0.05, 0.04, 'square');
  if (what === 'bowl') hqSaid = 'That is good chili. 10% better pickup and brakes for 27 miles.'; drawHq();
}
const munch = () => [0, 210, 420, 630].forEach((ms, i) => setTimeout(() => blip(170 + i % 2 * 50, 0.09, 0.12, 'triangle'), ms));
function sip() { if (!Hq.wantsCup(G)) return; wakeSound(); G.rested = Math.max(G.rested || 0, Hq.cup(G)); if (G.code) sendNap(); save(); [0, 260].forEach(ms => setTimeout(() => blip(310, 0.14, 0.05, 'sine'), ms)); hqSaid = 'Ahh. Rested for 9 miles.'; drawHq(); }
const TV = ['Tri-County Weather', 'Haul News Tonight', 'Moose Cops', 'Cooking with Diesel Dan', 'Slowest Police Chases', 'The Great Corn Off'];
function hqCard() { // what the card says about the thing picked: { name, say, acts: [text, what it does, look, off] }
  const hq = base(), u = Hq.UPGRADES.find(q => q.id === hqAt), waiting = G.code && !link.up, off = !!hqWait || waiting, p = Hq.pot(hq, G.time), acts = [], game = tossGame();
  if (!hqAt && game?.open && !Toss.people(game).includes(tossMe())) { acts.push(['Go out and join', goOut, 'go', off]); return { name: `${tossName(Toss.people(game)[0])} wants to play cornhole`, say: game.size === 1 ? 'One against one, out on the patio.' : 'Two against two, out on the patio.', acts }; }
  if (!hqAt) { const near = inRoom(), left = Hq.UPGRADES.filter(q => !Hq.owns(hq, q.id)).length; return { name: near.length ? `${near.map(d => d.name).join(' and ')} ${near.length > 1 ? 'are' : 'is'} here` : 'Make yourself at home', say: `Drag to look around. Tap something to use it.${left ? ` ${left} ${left === 1 ? 'upgrade is' : 'upgrades are'} for sale.` : ''}`, acts }; }
  if (u && !Hq.owns(hq, u.id)) { const short = G.money < u.cost; acts.push([hqWait ? 'Buying...' : `Buy for ${money(u.cost)}`, () => hqDo('buy', { id: u.id }), 'go', off || short]); return { name: u.name, say: waiting ? 'Waiting for signal. You can buy it when you reconnect.' : short ? `${u.say} The bank has ${money(G.money)}, so deliver a few more loads first.` : `${u.say} The company pays for it.`, acts }; }
  if (hqAt === 'cornhole') { const on = game && !game.over, by = on ? Toss.people(game).filter(id => id !== tossMe()).map(tossName) : []; acts.push([on && Toss.people(game).includes(tossMe()) ? 'Back to the game' : 'Go out to the patio', goOut, 'go', false]); return { name: 'The patio', say: on ? by.length ? `${by.join(' and ')} ${by.length > 1 ? 'are' : 'is'} out there with a game on.` : 'Your game is waiting.' : 'Cornhole against a teammate or the moose. First to 21 wins.', acts }; }
  if (hqAt === 'couch') { const left = Cost.rested(G); acts.push([left > 26 ? 'Wide awake' : 'Nap for 10 seconds', lieDown, 'go', left > 26]); return { name: 'The old couch', say: 'It came with the building. One spring has opinions, but it naps just fine.', acts }; }
  if (hqAt === 'coffee') { const want = Hq.wantsCup(G); acts.push([want ? 'Drink a cup' : 'Wide awake', sip, 'go', !want]); return { name: 'Coffee maker', say: want ? 'Hot and free. A cup keeps you rested for 9 miles.' : `You are rested for ${far(Cost.rested(G))}. Save some for later.`, acts }; }
  if (hqAt === 'trophies') { const crew = G.code ? C?.drivers || [] : [G], n = Goal.BADGES.filter(b => crew.some(d => d.badges?.[b.id])).length; acts.push(['See every badge', () => openGoals('hq'), 'go', false]); return { name: 'Trophy wall', say: `${n} of ${Goal.BADGES.length} badges won${crew.length > 1 ? '. The dots show who has each one' : ''}.`, acts }; }
  if (hqAt === 'tv') { const ch = hq.tv || 0; acts.push(['Next channel', () => hqDo('tv', { ch: (ch + 1) % Hq.CHANNELS }), 'go', off]); return { name: TV[ch], say: waiting ? 'Waiting for signal to change the channel.' : `Channel ${ch + 1} of ${Hq.CHANNELS}.${G.code ? ' Everyone in the room sees the same one.' : ''}`, acts }; }
  if (hqAt === 'kitchen') {
    if (waiting) return { name: 'Kitchen', say: 'Waiting for signal. The chili will keep.', acts };
    if (window.TAMARACK_PREVIEW && p?.left) acts.push(['Try: 6 hours later', () => { G.time += 360; drawHq(); }, '', false]);
    if (!p) { const short = G.money < Hq.POT.cost; acts.push([`Start a pot for ${money(Hq.POT.cost)}`, () => hqDo('cook'), 'go', off || short]); return { name: 'Slow-cooked chili', say: 'Six hours on the game clock, then four hot meals. It cooks while anyone is driving.', acts }; }
    if (p.left > 0) return { name: 'Chili is cooking', say: `Ready in ${span2(p.left)} on the game clock. It cooks while anyone is driving.`, acts };
    const room = Cost.hungry(G, 'meal'); acts.push([room ? 'Eat a bowl' : 'Too full for a bowl', () => hqDo('bowl'), 'go', off || !room]); return { name: 'The chili is ready', say: `${p.bowls} ${p.bowls === 1 ? 'bowl' : 'bowls'} left. Each one is a full meal: 27 miles.`, acts };
  }
  return { name: '', say: '', acts };
}
const HQ_ART = { cornhole: '<path d="M8 4h8l3 16H5z"/><path d="M10.400 8.500a1.600 1.300 0 1 0 3.200 0a1.600 1.300 0 1 0-3.200 0M8.500 15.500h3v2.500h-3z"/>', couch: '<path d="M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3M2.500 13a2 2 0 0 1 4 0v2h11v-2a2 2 0 0 1 4 0v5h-19zM5 18v2M19 18v2"/>', coffee: '<path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10.500h2a2.500 2.500 0 0 1 0 5h-2M8 3.500v2.500M12 3.500v2.500"/>', trophies: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.500H3.500C3.500 9 5 10.500 7.500 10.500M17 5.500h3.500c0 3.500-1.500 5-4 5M12 14v3M8 20h8M9.500 20l.5-3h4l.5 3"/>', tv: '<path d="M3 5h18v12H3zM8 21h8M12 17v4"/>', kitchen: '<path d="M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM2.500 12H5M19 12h2.500M4 10h16M9 6.500c0-1.500 1.500-1.500 1.500-3M13.500 6.500c0-1.500 1.500-1.500 1.500-3"/>', out: '<path d="M13 4H5v16h8M10 12h11M17.500 8l4 4-4 4"/>' };
$('hqBar').append(...[...Object.entries(THINGS).map(([id, q]) => [id, q.name]), ['out', 'Leave']].map(([id, name]) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HQ_ART[id]}</svg>`; b.append(name); if (id === 'out') { b.id = 'hqOut'; b.setAttribute('aria-label', 'Leave and go back to the truck'); b.onclick = () => { wakeSound(); show(null); }; } else { b.dataset.thing = id; b.onclick = () => hqPick(id); } return b; }));
const hqTags = Object.fromEntries(Object.keys(THINGS).map(id => { const e = document.createElement('span'); $('hqTags').append(e); return [id, e]; }));
function drawHq() {
  if ($('hq').hidden) return; const hq = base(), q = hqCard(), p = Hq.pot(hq, G.time), key = JSON.stringify([q.name, q.say, q.acts.map(a => [a[0], a[3]]), hqSaid, hqAt, G.money, hq.got, p && [p.left > 0, p.bowls], hq.tv]); if (key === hqKey) return; hqKey = key;
  $('hqBank').textContent = `${money(G.money)} in the bank`; $('hqWhat').textContent = q.name; $('hqSay').textContent = hqSaid || q.say; $('hqActs').replaceChildren(...q.acts.map(([text, go, cls, off]) => { const b = el('button', cls, text); b.type = 'button'; b.disabled = off; b.onclick = go; return b; }));
  for (const b of $('hqBar').querySelectorAll('[data-thing]')) b.setAttribute('aria-pressed', b.dataset.thing === hqAt);
  for (const [id, e] of Object.entries(hqTags)) { const u = Hq.UPGRADES.find(q => q.id === id), sale = u && !Hq.owns(hq, id), more = sale ? money(u.cost) : id === 'kitchen' && p ? p.left ? 'Cooking' : 'Ready' : ''; e.className = [sale ? 'sale' : more === 'Ready' ? 'good' : '', id === hqAt ? 'on' : ''].join(' ').trim(); e.replaceChildren(sale ? u.name : id === 'kitchen' && p ? 'Chili' : THINGS[id].name, ...(more ? [el('i', '', more)] : [])); }
}
function tvInfo() { // what the weather and news channels need
  const day = Math.floor(G.time / 1440), log = G.code ? (C?.log || []).slice(0, 3).map(l => `${l.driver} ${l.what}`) : [`${G.driver} has delivered ${G.runs} ${G.runs === 1 ? 'load' : 'loads'}`, `${driven(G.odo)} on the odometer`, `${G.perfect} perfect ${G.perfect === 1 ? 'dock' : 'docks'} so far`];
  return { days: [0, 1, 2].map(i => Wx.dayOf(seed(), day + i)), news: log.length ? log : ['Quiet day at the company'], crawl: `${G.company} has ${money(G.money)} in the bank. ${driven(companyOdo())} driven. Local moose declines to comment.` };
}
function drawRoom(dt) {
  if (hqWait?.done()) hqDone(hqWait.what); sky.time(looks(), shown); // what the window and the patio door show
  room.draw(renderer, dt, { hq: base(), time: G.time, crew: G.code ? C?.drivers || [] : [{ name: G.driver, badges: G.badges, paint: G.paint }], mates: inRoom().filter(d => d.room !== 'patio'), night: sky.night, sky: sky.seen(), wx: shown, paint: G.paint, company: G.company || 'Tamarack Haul', info: tvInfo });
  const on = !$('hq').hidden; $('hqTags').hidden = !on; if (!on) return; const low = $('hqLow').getBoundingClientRect(), used = room.names();
  for (const id of Object.keys(THINGS)) { const e = hqTags[id], p = room.spot(!Hq.owns(base(), id) && THINGS[id].sale || THINGS[id].tag), w = e.offsetWidth || 80, h = e.offsetHeight || 30, x = p ? p[0] - w / 2 : 0, y = p ? p[1] - h : 0, top = $('hqTop').getBoundingClientRect(), hit = (a, b, c, d) => x < c && x + w > a && y < d && y + h > b, ok = p && id !== hqAt && x > -w * 0.4 && x < innerWidth - w * 0.6 && y > 0 && y + h < low.top && !hit(top.left, top.top, top.right, top.bottom) && !used.some(q => hit(...q)); e.style.visibility = ok ? 'visible' : 'hidden'; if (ok) { e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; used.push([x, y, x + w, y + h]); } }
}
{ // drag to look around, tap to pick
  const v = $('hqView'); let at = null, moved = 0; mind(v, () => at ? [[at.id, at.x, at.y]] : [], id => { if (at?.id === id) { at = null; room.held = false; } });
  v.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); // no iOS magnifier
  v.addEventListener('pointerdown', e => { if (at) return; at = { id: e.pointerId, x: e.clientX, y: e.clientY }; moved = 0; room.held = true; wakeSound(); try { v.setPointerCapture(e.pointerId); } catch { /* already lifted */ } });
  v.addEventListener('pointermove', e => { if (at?.id !== e.pointerId) return; const dx = e.clientX - at.x, dy = e.clientY - at.y; moved += Math.hypot(dx, dy); at.x = e.clientX; at.y = e.clientY; if (moved > 8) { room.looked = true; room.turn(dx, dy); } });
  for (const n of ['pointerup', 'pointercancel']) v.addEventListener(n, e => { if (at?.id !== e.pointerId) return; at = null; room.held = false; if (n === 'pointerup' && moved <= 8) { const id = room.pick(e.clientX, e.clientY); if (id) hqPick(id); else { hqAt = null; hqSaid = ''; room.lookAt(null); drawHq(); } } });
  setInterval(() => { if (indoors) drawHq(); }, 1000); // the pot keeps cooking while a teammate drives
}

/* ---------- cornhole on the patio: the screen around it (the rules are in toss.js, the picture in patio.js) ---------- */
// A shared game is C.toss and only the server changes it. A solo game is G.toss. seenToss: what this phone has shown so far, because a throw takes longer to watch than to hear about.
let patio = null, seenToss = { k: 0, score: [0, 0], settled: true }, tossWait = 0, pauseTill = 0, mooseIn = 0, tossLevel = 'easy', ptKey = '', offBy = 0, shoutTimer, ptSaid = '', thrown = 0; // thrown: bags thrown on this phone since the game was opened. tossWait: when a throw was sent that the server has not answered. pauseTill: the end of a round is being shown. mooseIn: seconds until the moose throws in a solo game. offBy: the server's clock less this phone's
const tossGame = () => (G.code ? C?.toss : G.toss) || null, tossMe = () => G.code ? G.me : 'me', outside = () => !$('patio').hidden, onPatio = () => G.code ? [...inRoom().filter(d => d.room === 'patio').map(d => d.id), G.me] : ['me'];
const tossName = id => id === 'moose' ? 'The moose' : id === tossMe() ? 'You' : C?.drivers.find(d => d.id === id)?.name || 'A teammate', sideName = (g, i) => g.sides[i].map(id => id === 'moose' ? 'Moose' : id === tossMe() ? 'You' : tossName(id)).join(' + ') || 'Open';
const SIDES = ['Red', 'Blue'], MUTTERS = ['The moose is lining it up.', 'The moose chews on it.', 'The moose squints at the hole.', 'The moose is feeling it.'], EXCUSES = ['The moose blames the wind.', 'The moose looks at his hooves.', 'The moose says that was practice.'];
function goOut() { if (!Hq.owns(base(), 'cornhole')) return; wakeSound(); patio ||= new Patio(spark, tossHeard); catchUp(); patio.pose = null; ptKey = ptSaid = ''; $('ptShout').classList.remove('on'); $('ptPow').classList.remove('on'); show('patio'); sendRoom('patio'); drawPatioCard(); blip(150, 0.09, 0.1, 'triangle'); }
$('ptIn').onclick = () => { wakeSound(); patio.film = null; show('hq'); sendRoom('cornhole'); hqAt = null; room.lookAt(null); hqKey = ''; drawHq(); };
function catchUp() { const g = tossGame(); seenToss = { k: g?.k || 0, score: g && !g.open ? [...g.score] : [0, 0], settled: true }; tossWait = pauseTill = thrown = 0; mooseIn = 1.2; if (patio) { patio.film = null; patio.lying = g?.bags || []; } } // nothing left to show
function tossDo(q) { // anything but a throw
  wakeSound(); if (G.code) { if (!link.send({ t: 'toss', ...q })) toast('No signal. Try again when it is back.'); return; }
  const c = { toss: G.toss }; if (!Toss.ask(c, 'me', q, ['me'], Date.now())) return; G.toss = c.toss || null; if (drill && q.do === 'moose') G.toss.first = 0; catchUp(); save(); drawPatioCard();
}
const tossTurn = () => { const g = tossGame(); return !patio?.busy && clock >= pauseTill && g && seenToss.k === g.k && seenToss.settled ? Toss.turn(g) : null; }, myToss = () => tossTurn()?.id === tossMe() && (!G.code || link.up);
function throwBag(lean, fast) {
  if (!myToss()) return; const g = tossGame(), side = Toss.sideOf(g, tossMe()), q = { do: 'throw', k: g.k, lean: Math.round(lean * 1e4) / 1e4, fast: Math.round(fast) }, spot = Toss.aimed(q.lean, q.fast);
  $('ptPow').style.setProperty('--at', `${Toss.power(q.fast) * 100}%`); $('ptPow').classList.add('on'); ptSaid = '';
  if (G.code) { if (!link.send({ t: 'toss', ...q })) return toast('No signal. Try again when it is back.'); tossWait = performance.now(); patio.play({ by: G.me, side, x: spot.x, y: spot.y, was: g.bags }, true); seenToss.k = g.k + 1; }
  else { const c = { toss: G.toss }; if (!Toss.ask(c, 'me', q, ['me'], Date.now())) return; soloWin(); patio.play(G.toss.last, true); seenToss.k = G.toss.k; save(); }
  thrown++; seenToss.settled = false; mooseIn = 0.7 + Math.random() * 0.8;
}
function soloWin() { const w = Toss.winners(G.toss); if (w) { G.tally ||= {}; G.tally[w.kind] = (G.tally[w.kind] || 0) + 1; } }
function shout(big, small = '', cls = '') { $('ptShout').className = cls; $('ptShout').replaceChildren(el('b', '', big), ...(small ? [el('span', '', small)] : [])); void $('ptShout').offsetWidth; $('ptShout').classList.add('on'); clearTimeout(shoutTimer); shoutTimer = setTimeout(() => $('ptShout').classList.remove('on'), small ? 2300 : 1300); }
function tossHeard(what, b) { // from the picture: sounds, and a word about the throw
  if (what === 'throw') blip(260, 0.12, 0.035, 'sine'); else if (what === 'land') { if (b.w === 3) return; blip(b.w ? 135 : 75, 0.1, 0.16, 'triangle'); if (b.w) setTimeout(() => blip(210, 0.05, 0.05, 'triangle'), 25); }
  else if (what === 'hole') { shout('Cornhole!', '', b.s ? 'blue' : 'red'); [[165, 0], [659, 60], [988, 150]].forEach(([f, at]) => setTimeout(() => blip(f, 0.16, f < 200 ? 0.14 : 0.05, 'triangle'), at)); }
  else if (what === 'done') { const w = patio.lying.at(-1)?.w; if (b.by === tossMe()) { if (w === 1) shout('On the board'); else if (!w) shout(Toss.WIDE / 2 < Math.abs(b.x) ? b.x < 0 ? 'Wide left' : 'Wide right' : b.y < 0 ? 'Short' : b.y > Toss.LONG - 0.3 ? 'Long' : 'Slid off'); } else if (b.by === 'moose' && !w && Math.random() < 0.6) ptSaid = EXCUSES[Math.floor(Math.random() * 3)]; $('ptPow').classList.remove('on'); }
}
function settleToss(g) { // the newest throw has been shown and the answer is here: now the score may change
  seenToss.settled = true; tossWait = 0; const end = g.last?.end; if (end) { pauseTill = clock + (g.over ? 1.2 : 2.6); const [a, b] = end.p; if (end.gain) { shout(`${SIDES[end.side]} scores ${end.gain}`, a && b ? `${Math.max(a, b)} less ${Math.min(a, b)} for the other side` : '', end.side ? 'blue' : 'red'); [523, 659].forEach((f, i) => setTimeout(() => blip(f, 0.14, 0.05, 'triangle'), i * 110)); } else shout('No points', a ? `${a} each, so they cancel out` : 'Nobody hit the board'); }
  seenToss.score = [...(g.last?.score || g.score)]; if (g.over && g.over.side !== null) { const won = g.sides[g.over.side].includes(tossMe()), lost = g.sides[1 - g.over.side].includes(tossMe()); (won || !lost ? [523, 659, 784, 1047, 1319] : [392, 330, 262]).forEach((f, i) => setTimeout(() => blip(f, 0.24, 0.05, 'triangle'), 500 + i * 120)); if (won && G.silly && g.sides[1 - g.over.side].includes('moose')) setTimeout(() => Snd.shot('cow', 0.4), 1300); }
}
function drawPatio(dt) {
  const g = tossGame(), now = performance.now();
  if (!g || g.open) { if (!patio.busy) { patio.lying = []; seenToss.k = g?.k || 0; seenToss.settled = true; } }
  else if (!patio.busy) {
    if (seenToss.k > g.k) { if (!tossWait || now - tossWait > 6000 || (G.code && !link.up)) { if (tossWait) toast('That throw did not get through. Try again.', 3500); catchUp(); } }
    else if (!seenToss.settled && seenToss.k === g.k) settleToss(g);
    else if (clock >= pauseTill) {
      if (g.k > seenToss.k) { if (g.last) patio.play(g.last, false); seenToss.k = g.k; seenToss.settled = !g.last; }
      else { patio.lying = g.bags; if (!g.last) seenToss.score = [...g.score]; if (!G.code && Toss.turn(g)?.id === 'moose' && (mooseIn -= dt) < 0) { ptSaid = ''; Toss.toss(G.toss, Toss.mooseAim(g.level), Date.now()); soloWin(); save(); } }
    }
  }
  const next = tossTurn(), yours = myToss(), who = onPatio(), k = 2 * Math.tan(patio.camera.fov * Math.PI / 360) / innerHeight;
  patio.draw(renderer, dt, { time: looks(), wx: shown, others: G.code ? inRoom().filter(d => who.includes(d.id)) : [], thrower: next?.id ?? null, yours, moose: !g || g.open || g.sides.flat().includes('moose'), side: g && !g.open ? Math.max(0, Toss.sideOf(g, tossMe())) : 0, drag: yours && swipe && { x: S.clamp(swipe.x - swipe.x0, -90, 90) * k, y: S.clamp(swipe.y0 - swipe.y, -40, 170) * k, go: swipe.y0 - swipe.y > 22, lean: S.clamp((swipe.x - swipe.x0) / Math.max(1, swipe.y0 - swipe.y), -1.3, 1.3) } });
  if (frame % 6 < 2) drawPatioCard();
}
function patioCard(g) { // the card at the bottom, or null while there is nothing to pick: { name, say, acts, seg }
  const off = G.code && !link.up, me = tossMe(), here = onPatio(), wins = G.code ? C?.drivers.find(d => d.id === G.me)?.tally : G.tally, acts = [], fresh = { t: `Play the moose`, go: () => tossDo({ do: 'moose', level: tossLevel }) };
  const menu = () => { acts.push([fresh.t, fresh.go, 'go', off]); if (G.code) acts.push(['Play a teammate', () => tossDo({ do: 'open', size: 1 }), '', off], ['2 against 2', () => tossDo({ do: 'open', size: 2 }), '', off]); return acts; }, tally = wins?.toss || wins?.moose ? `You have won ${wins.moose || 0} against the moose${G.code ? ` and ${wins.toss || 0} against teammates` : ''}.` : 'First to 21 wins.';
  if (off) return { name: 'Waiting for signal', say: 'The game is kept for you. A shared company needs signal to play.', acts };
  if (!g) return { name: 'Cornhole', say: `Swipe to throw. 1 for the board, 3 for the hole. ${tally}`, acts: menu(), seg: true };
  if (g.open) {
    const mine = g.sides.flat().includes(me), n = g.size * 2 - g.sides.flat().length, host = Toss.people(g)[0], join = (side, text, cls) => acts.push([text, () => tossDo({ do: 'join', side }), cls, off]);
    if (g.size === 1) { if (!mine) join(g.sides[0].length ? 1 : 0, 'Join the game', 'go'); } else for (const i of [0, 1]) if (g.sides[i].length < 2 && !g.sides[i].includes(me)) join(i, `${mine ? 'Switch to' : 'Join'} ${SIDES[i].toLowerCase()}`, i ? 'blue' : 'red');
    if (mine) acts.push(['Call it off', () => tossDo({ do: 'end' }), '', off]); return { name: mine ? `Waiting for ${n === 1 ? 'one more driver' : `${n} more drivers`}` : `${tossName(host)} wants to play`, say: g.size === 1 ? mine ? 'A teammate at the headquarters can join from there.' : 'One against one, first to 21.' : `Red: ${sideName(g, 0)}. Blue: ${sideName(g, 1)}.`, acts };
  }
  if (patio.busy || !seenToss.settled || clock < pauseTill || seenToss.k !== g.k) return null;
  if (g.over) { const s = g.over.side, won = s !== null && g.sides[s].includes(me), a = s !== null && g.score[s], b = s !== null && g.score[1 - s], two = g.sides[0].length > 1; fresh.t = g.sides.flat().includes('moose') && !g.swap ? 'Play the moose again' : fresh.t; return { name: s === null ? 'Game over' : won ? `You win, ${a} to ${b}!` : `${g.sides[s].map(tossName).join(' and ')} ${two ? 'win' : 'wins'}, ${a} to ${b}`, say: s === null ? 'It was ended early, so no win is counted.' : g.swap ? 'The moose stood in, so no win is counted.' : tally, acts: menu(), seg: true }; }
  const mine = Toss.people(g).includes(me), at = Date.now() + offBy, gone = G.code && mine && Toss.missing(g, here, at);
  if (gone && gone !== me) { const away = !here.includes(gone); acts.push(['Let the moose finish', () => tossDo({ do: 'sub' }), 'go', off], ['End the game', () => tossDo({ do: 'end' }), '', off]); return { name: away ? `${tossName(gone)} has been gone a minute` : `${tossName(gone)} has not thrown for a minute`, say: 'Keep waiting, or pick one. No win is counted either way.', acts }; }
  if (!mine && !Toss.people(g).some(id => here.includes(id) || at - (g.away?.[id] ?? at) < Toss.HOLD)) return { name: 'Nobody is playing', say: 'The last game was left behind.', acts: menu(), seg: true };
  return null;
}
function patioLine(g) { // the line under the score
  if (!g || g.open || g.over) return ''; const t = tossTurn(); if (!t) return ptSaid || ' '; const here = onPatio(), away = Toss.people(g).find(id => !here.includes(id)), at = Date.now() + offBy;
  if (t.id === tossMe()) return g.k < 3 || !G.seen.toss ? 'Your turn. Swipe up to throw.' : 'Your turn'; if (away && G.code) { const s = Math.ceil((Toss.HOLD - (at - (g.away?.[away] ?? at))) / 1000); if (s > 0) return `${tossName(away)} stepped away. Holding the place for ${s} s.`; }
  return t.id === 'moose' ? ptSaid || MUTTERS[g.k % 4] : `${tossName(t.id)} is up`;
}
function drawPatioCard() {
  if (!outside()) return; const g = tossGame(), q = patioCard(g), on = g && !g.open, line = q ? '' : patioLine(g), quit = on && !g.over && Toss.people(g).length === 1 && g.sides.flat().includes(tossMe()), pts = on && !g.over ? Toss.points(patio.lying) : [0, 0], n = on ? g.thrown : 0, left = on ? [0, 1].map(i => g.over ? 0 : Toss.BAGS - Math.floor((n + (g.first === i ? 1 : 0)) / 2)) : [4, 4], key = JSON.stringify([q && [q.name, q.say, q.acts.map(a => [a[0], a[3]]), q.seg], line, on && [g.sides, seenToss.score, g.round, pts, left], tossLevel, quit, !!g?.over, G.code && C?.drivers.map(d => d.name)]);
  if (key === ptKey) return; ptKey = key; $('ptTop').hidden = !on; $('ptQuit').hidden = !quit; $('ptLine').textContent = line; $('ptLine').hidden = !line.trim(); $('ptLine').classList.toggle('you', tossTurn()?.id === tossMe());
  if (on) { for (const i of [0, 1]) { $('ptName' + i).textContent = sideName(g, i); $('ptScore' + i).textContent = seenToss.score[i]; $('ptBags' + i).replaceChildren(...[0, 1, 2, 3].map(j => el('i', j < left[i] ? 'on' : ''))); } $('ptMid').replaceChildren(el('b', '', g.over ? 'Final' : `Round ${g.round}`), el('span', '', g.over ? `${g.round} ${g.round === 1 ? 'round' : 'rounds'}` : `${pts[0]} to ${pts[1]}`)); }
  $('ptCard').hidden = !q; if (!q) return; $('ptWhat').textContent = q.name; $('ptSay').textContent = q.say; $('ptSeg').hidden = !q.seg; $('ptSeg').replaceChildren(...(q.seg ? Toss.LEVELS.map(l => { const b = el('button', '', l.name); b.type = 'button'; b.dataset.level = l.id; b.setAttribute('aria-pressed', l.id === tossLevel); b.onclick = () => { tossLevel = l.id; blip(520, 0.04, 0.03); drawPatioCard(); }; return b; }) : []));
  $('ptActs').replaceChildren(...q.acts.map(([text, go, cls, off]) => { const b = el('button', cls, text); b.type = 'button'; b.disabled = off; b.onclick = go; return b; }));
}
$('ptQuit').onclick = () => tossDo({ do: 'end' });
$('ptPow').style.setProperty('--a', `${Toss.LIMITS[0] * 100}%`); $('ptPow').style.setProperty('--z', `${Toss.LIMITS[1] * 100}%`);
let swipe = null; // the thumb on the patio: where it landed, where it is, and its last moves
{ // Swipe up to throw. Speed comes from the last tenth of a second and direction from a little more, so a thumb can rest or aim before the flick.
  const v = $('ptView'), add = e => { for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) swipe.at.push([q.clientX, q.clientY, q.timeStamp]); swipe.x = e.clientX; swipe.y = e.clientY; if (swipe.at.length > 60) swipe.at.splice(0, 20); };
  v.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); // no iOS magnifier
  mind(v, () => swipe ? [[swipe.id, swipe.x, swipe.y]] : [], id => { if (swipe?.id === id) swipe = null; });
  v.addEventListener('pointerdown', e => { if (swipe) return; wakeSound(); swipe = { id: e.pointerId, x0: e.clientX, y0: e.clientY, at: [] }; add(e); try { v.setPointerCapture(e.pointerId); } catch { /* already lifted */ } });
  v.addEventListener('pointermove', e => { if (swipe?.id === e.pointerId) add(e); });
  v.addEventListener('pointercancel', e => { if (swipe?.id === e.pointerId) swipe = null; });
  v.addEventListener('pointerup', e => {
    if (swipe?.id !== e.pointerId) return; const at = swipe.at, end = at.at(-1), back = ms => at.find(q => end[2] - q[2] <= ms), a = back(100), b = back(170), up = b[1] - end[1], across = end[0] - b[0], took = (end[2] - a[2]) / 1000, fast = took > 0.008 ? Math.hypot(end[0] - a[0], end[1] - a[1]) / took : 0, rested = e.timeStamp - end[2] > 90; swipe = null; if (!myToss()) return; // a thumb may land before the turn begins
    if (up < 28 || Math.abs(across) > up * 1.4 || fast < 120 || rested) { shout('Swipe up to throw'); return; } G.seen.toss = 1; throwBag(across / up, fast);
  });
}

/* the list of parked trailers */
function drawLot() {
  const list = waiting(); $('lotSub').textContent = t.solo ? 'Pick one to go and hitch' : 'Unhitch your trailer first to pick one of these up';
  $('lots').replaceChildren(...list.map(r => {
    const row = el('div', 'lot'), text = el('div', ''), box = el('div', ''), s = S.inYard(r.x, r.z), far = Math.hypot(r.x - t.x, r.z - t.z), ways = Object.keys(r.legs || {}).filter(id => id !== G.me).map(id => C?.drivers.find(d => d.id === id)?.name).filter(Boolean);
    text.style.display = 'block'; text.append(el('b', '', cargoOf(r)), el('span', '', `${s ? 'At ' + s.name : 'On ' + S.nearestRoad(r.x, r.z, null, 0, r.up).e.label}, ${(far / 1609 * 4).toFixed(1)} mi away`)); if (r.job) text.append(el('span', '', `Going to ${siteOf(r.job.to).name}, ${money(worth(r.job))}${ways.length ? `. Started by ${ways.join(' and ')}` : ''}`));
    const add = (name, go) => { const b = el('button', '', name); b.onclick = go; box.append(b); };
    if (t.solo) add('Take me there', () => { G.aim = r.id; goTo(null); save(); show(null); });
    add('Tow to a depot', () => { if (G.code) { if (!link.send({ t: 'towtrailer', id: r.id })) toast('No signal. Try again when it is back.'); return; } const to = towTrailer(r, G.trailers, [t]); toast(to ? `Towed to ${to.name}` : 'Every yard is full right now', 3000); G.trailers = tidy(G.trailers, [t]); save(); drawLot(); });
    row.append(text, box); return row;
  }));
  if (!list.length) $('lots').replaceChildren(el('p', 'hint', 'No trailers are parked right now.'));
}
$('lotOpen').onclick = () => { drawLot(); show('lot'); $('lot').scrollTop = 0; }; $('lotBack').onclick = () => openPause();
$('loadsOpen').onclick = () => { wakeSound(); openLoads(); }; $('bnDrop').onclick = letLoadGo;
$('bGo').onclick = () => { wakeSound(); show(null); };

/* pop-up when the other driver delivers */
let newsTimer, cheers = [];
// One pop-up at a time. A teammate's delivery goes first, goals wait their turn.
function pop({ who, how, pay = '', best = false, notes = [784, 1175] }) {
  $('nWho').textContent = who; $('nPay').textContent = pay; $('nHow').textContent = how; $('news').classList.toggle('best', best); $('news').classList.add('on'); clearTimeout(newsTimer); newsTimer = setTimeout(() => { $('news').classList.remove('on'); newsTimer = setTimeout(nextCheer, 350); }, 6000);
  notes.forEach((f, i) => setTimeout(() => blip(f, 0.25, 0.05, 'triangle'), i * 110));
}
const nextCheer = () => { const q = cheers.shift(); if (q) pop(q); };
function news(m) {
  const d = C?.drivers.find(q => q.id === m.id), to = siteOf(m.to); if (!d || !to) return;
  const mine = m.part?.[G.me], best = m.grade === 'Perfect dock'; pop({ who: mine !== undefined ? `${d.name} finished your load` : `${d.name} delivered ${named(m.cargo)}`, pay: '+' + money(m.pay), best, notes: best ? [784, 988, 1175, 1568] : [784, 1175], how: (m.rush ? 'Rush job on time. ' : '') + (mine !== undefined ? `${money(mine)} of it is credited to you` : `${m.grade} at ${to.name}`) });
}

/* ---------- goals: badges, the leaderboard, the daily race and the weekly goal (the rules are in goals.js) ---------- */
let goalsIn = 0, goalsFrom = 'pause', since = 'week', shelf = null; // since: which leaderboard. shelf: whose badges
const book = () => { const b = G.code ? C : { drivers: [G], goals: G.goals }; return b?.goals && b.drivers.every(d => d.mark) ? b : null; }; // null until the server has been heard
const mineIn = b => b.drivers.find(d => d.id === G.me) || b.drivers[0], fullOf = d => G.code ? { ...d, odo: odoOf(d) } : d, nameOf = d => !G.code || d.id === G.me ? 'You' : d.name;
function soloGoals(done = false) { // done: a load was just delivered
  if (G.code || !slot) return; const c = { drivers: [G], goals: G.goals, money: G.money, weird: G.weird }, was = G.goals?.day, out = Goal.advance(c, Date.now(), true); out.push(...win(c, done ? G : null)); G.goals = c.goals; G.money = c.money; G.weird = c.weird; if (out.length || was !== G.goals.day) save(); if (out.length) { cheer(out); refresh(); } }
function cheer(list) {
  const b = book(); if (!b) return; const solo = !G.code;
  for (const e of list) {
    const d = e.id && b.drivers.find(q => q.id === e.id), me = solo || e.id === G.me; if (!solo && e.id && !d) continue;
    if (e.what === 'race') cheers.push({ who: e.won ? solo ? 'You beat the clock!' : `${me ? 'You' : d.name} won today\u2019s race!` : `${me ? 'You' : d.name} finished today\u2019s race`, how: Goal.raceOf(b.goals.day).say, pay: '+' + money(e.prize), best: e.won, notes: e.won ? [523, 659, 784, 1047, 1319] : [659, 784, 1047] });
    else if (e.what === 'week') cheers.push({ who: solo ? 'Weekly goal done!' : 'Team goal done!', how: Goal.weekOf(b.goals.week, solo).say, pay: '+' + money(e.prize), best: true, notes: [523, 659, 784, 1047, 784, 1047] });
    else if (e.what === 'weird') { const q = UNLOCKS.find(u => u.id === e.got); if (q && G.odd) cheers.push({ who: `${e.id ? `${me ? 'You' : d.name} unlocked` : 'Weekly prize:'} ${q.name}!`, how: 'Pause and tap Weird stuff to turn it on', best: true, notes: [392, 523, 466, 698, 622, 932] }); }
    else if (e.what === 'badges') { const all = e.got.map(id => Goal.BADGES.find(q => q.id === id)).filter(Boolean); if (all.length) cheers.push({ who: `${me ? 'You' : d.name} earned ${all.length > 1 ? `${all.length} badges` : 'a badge'}`, how: all.length > 3 ? `${all.slice(0, 2).map(q => q.name).join(', ')} and ${all.length - 2} more` : all.map(q => q.name).join(', '), notes: [988, 1319] }); }
  }
  if (!$('news').classList.contains('on')) { clearTimeout(newsTimer); nextCheer(); }
}
const tell = (of, v, n) => of === 'odo' ? n ? `${(Math.min(v, n) / 402.25).toFixed(1)} of ${Math.round(n / 402.25).toLocaleString('en-US')} mi` : driven(v) : of === 'earned' ? n ? `${money(Math.min(v, n))} of ${money(n)}` : money(v) : n ? `${Math.min(v, n)} of ${n}` : String(v);
const hours = ms => { const m = Math.ceil(ms / 6e4), h = Math.floor(m / 60); return h >= 48 ? `${Math.floor(h / 24)} days` : h > 1 ? `${h} hours` : `${m} minutes`; };
function goalLine() { const b = book(); return b ? `Today\u2019s race: ${Goal.raceOf(b.goals.day).say.split(':')[0]}` : ''; }
function raceSub() { const b = book(); if (!b) return ''; const q = Goal.raceOf(b.goals.day), me = fullOf(mineIn(b)); return me.mark.done ? me.mark.done === 1 ? 'Done. You won it!' : 'Done' : tell(q.of, Goal.since(me, 'day', q.of), q.n) + (b.goals.first ? `. ${b.drivers.find(d => d.id === b.goals.first)?.name || 'A teammate'} finished first` : ''); }
const ART = {
  truck: '<path d="M2 6h12v10H2zM14 9h4l4 4v3h-8z"/><circle cx="6.500" cy="17.500" r="2"/><circle cx="17.500" cy="17.500" r="2"/>', road: '<path d="M8 3 4 21M16 3l4 18M12 4v3M12 10.500v3M12 17v3"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  flame: '<path d="M12 2.500c1 4 6 6 6 11.500a6 6 0 0 1-12 0c0-2.500 1.500-4 2.500-5 .3 2 1 3 2 3.500C10 9 10.500 5 12 2.500z"/>', cash: '<path d="M12 2.500v19M16.500 6.500C15.500 5.300 14 5 12 5c-2.500 0-4.500 1-4.500 3.300C7.500 13 16.800 10.700 16.800 15.500c0 2.300-2.100 3.500-4.800 3.500-2.300 0-4-.7-5-2.200"/>',
  corn: '<path d="M12 2.500c3 2 4 5 4 8s-1.500 7-4 7-4-4-4-7 1-6 4-8zM12 21.500c-4 0-7-3-7.500-8 2 .3 3.300 1.200 4 2.500M12 21.500c4 0 7-3 7.500-8-2 .3-3.300 1.200-4 2.500M9 8h6M8.500 12h7M12 4v13"/>', clock: '<circle cx="12" cy="13" r="8.500"/><path d="M12 8v5l3.500 2M9.500 1.800h5"/>', box: '<path d="M2.500 4v16M21.500 4v16M7.500 5h9v14h-9zM7.500 9.500h9"/>',
  eye: '<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12zM4 20 20 4"/>', egg: '<path d="M12 3c4 0 6.500 6 6.500 10.500a6.500 6.500 0 0 1-13 0C5.500 9 8 3 12 3zM9 12l2 2 2-2.500 2 2"/>', duck: '<path d="M8.500 10.500A4 4 0 1 1 15 8.500c0 1.500-.6 2.300-.6 3 2 1 4.600.3 6.600-1.500 0 6-3 10-9 10-5.500 0-8-3-8-6 0-1.500.5-2.300 1.500-3.500M7.500 6.500 3.500 8l4 1.500M11.500 7h.1"/>',
  moon: '<path d="M19.500 14.500A8.500 8.500 0 1 1 9.500 4.500a7 7 0 0 0 10 10z"/>', pin: '<path d="M12 21.500S5 15 5 9.500a7 7 0 0 1 14 0c0 5.500-7 12-7 12z"/><circle cx="12" cy="9.500" r="2.500"/>', flag: '<path d="M5 22V3h14l-3 5 3 5H5"/>', star: '<path d="m12 2.500 2.900 6.100 6.700.9-4.900 4.600 1.200 6.700L12 17.600l-5.900 3.200 1.200-6.700L2.400 9.500l6.700-.9z"/>',
};
function bar(v, n, cls = '') { const e = el('div', 'bar ' + cls); e.style.setProperty('--p', Math.min(100, v / n * 100) + '%'); return e; }
function drawGoals() {
  const b = book(), body = $('glBody'); if (!b) return body.replaceChildren(el('p', 'hint', 'Waiting for signal. Your goals will show when you reconnect.'));
  const solo = !G.code, now = Goal.today(), all = b.drivers.map(fullOf), me = all.find(d => solo || d.id === G.me) || all[0], race = Goal.raceOf(b.goals.day), goal = Goal.weekOf(b.goals.week, solo), stale = b.goals.day !== now.day;
  const card = (title, side) => { const c = el('div', 'goal'), top = el('div', 'top'); top.append(el('h3', '', title), el('span', '', side)); c.append(top); return c; };
  // the daily race
  const day = card('Today\u2019s race', stale ? 'A new one is coming' : `${hours(now.left)} left`); day.id = 'glRace'; day.append(el('b', 'big', race.say));
  for (const d of solo ? [me] : [...all].sort((a, c) => (a.mark.done || 9) - (c.mark.done || 9) || Goal.since(c, 'day', race.of) - Goal.since(a, 'day', race.of))) { const v = Goal.since(d, 'day', race.of), row = el('div', 'who'); row.append(el('span', '', nameOf(d)), el('span', d.mark.done ? 'won' : '', d.mark.done ? d.mark.done === 1 ? solo ? `Beat the clock, ${money(Goal.PRIZE.first)}` : `Won ${money(Goal.PRIZE.first)}` : `Finished, ${money(Goal.PRIZE.next)}` : tell(race.of, v, race.n))); day.append(row, bar(d.mark.done ? 1 : v, d.mark.done ? 1 : race.n, d.mark.done === 1 ? 'gold' : '')); }
  if (solo) { const left = race.par * 60 - Goal.since(me, 'day', 'secs'); if (!me.mark.done) day.append(el('p', 'hint', left > 0 ? `${money(Goal.PRIZE.first)} if you finish in ${span(left)} of driving, ${money(Goal.PRIZE.next)} after that.` : `The clock ran out. Finish it for ${money(Goal.PRIZE.next)}.`)); } else day.append(el('p', 'hint', `First to finish wins ${money(Goal.PRIZE.first)}. Finishing after that pays ${money(Goal.PRIZE.next)}. It goes in the company bank.`));
  // the weekly goal
  const sum = Goal.teamSum({ drivers: all, goals: b.goals }), week = card(solo ? 'This week\u2019s goal' : 'This week\u2019s team goal', stale && b.goals.week !== now.week ? 'A new one is coming' : `${hours(now.weekLeft)} left`), row = el('div', 'who'); week.id = 'glWeek'; row.append(el('span', '', solo ? 'You' : all.map(d => `${nameOf(d)} ${tell(goal.of, Goal.since(d, 'week', goal.of))}`).join(', ')), el('span', b.goals.team ? 'won' : '', b.goals.team ? 'Done!' : tell(goal.of, sum, goal.n)));
  week.append(el('b', 'big', goal.say), row, bar(b.goals.team ? 1 : sum, b.goals.team ? 1 : goal.n, b.goals.team ? 'gold' : ''), el('p', 'hint', b.goals.team ? `Paid ${money(Goal.PRIZE.week)} and a weird unlock.` : `${solo ? 'Pays' : 'Everyone adds to it. Pays'} ${money(Goal.PRIZE.week)} and a weird unlock.`));
  // the leaderboard
  const table = card(solo ? 'Your numbers' : 'Leaderboard', ''), seg = el('div', 'seg'), grid = el('div', 'board'), throws = el('div', 'tosses'), cols = [['earned', 'Earned'], ['runs', 'Loads'], ['perfect', 'Perfect'], ['odo', 'Miles']], get = (d, k) => since === 'week' ? Goal.since(d, 'week', k) : Goal.count(d, k); table.id = 'glTable';
  for (const [id, name] of [['week', 'This week'], ['all', 'All time']]) { const q = el('button', '', name); q.dataset.v = id; q.setAttribute('aria-pressed', since === id); q.onclick = () => { since = id; drawGoals(); }; seg.append(q); }
  grid.append(el('span', '', ''), ...cols.map(([, n]) => el('span', '', n))); for (const d of [...all].sort((a, c) => get(c, 'earned') - get(a, 'earned'))) grid.append(el('b', 'name', nameOf(d)), ...cols.map(([k]) => { const v = get(d, k), top = all.length > 1 && v > 0 && all.every(q => q === d || get(q, k) < v); return el('span', top ? 'lead' : 'num', k === 'odo' ? driven(v).replace(' mi', '') : tell(k, v)); }));
  if (Hq.owns(base(), 'cornhole') || all.some(d => Goal.count(d, 'toss') || Goal.count(d, 'moose'))) for (const [k, name] of solo ? [['moose', 'Cornhole wins against the moose']] : [['toss', 'Cornhole wins against teammates'], ['moose', 'Cornhole wins against the moose']]) { const row = el('div', 'throws'); row.dataset.k = k; row.append(el('b', '', name), ...all.map(d => { const v = get(d, k), top = all.length > 1 && v > 0 && all.every(q => q === d || get(q, k) < v); return el('span', top ? 'lead' : '', solo ? String(v) : `${nameOf(d)} ${v}`); })); throws.append(row); }
  table.append(seg, grid, ...(throws.children.length ? [throws] : [])); if (all.length > 1) table.append(el('p', 'hint', 'Green is in the lead.'));
  // badges
  const who = all.find(d => d.id === shelf) || me, have = Goal.BADGES.filter(q => who.badges?.[q.id]).length, wall = card('Badges', `${have} of ${Goal.BADGES.length}`), tiles = el('div', 'tiles'); wall.id = 'glBadges';
  if (all.length > 1) { const pick = el('div', 'seg'); for (const d of all) { const q = el('button', '', nameOf(d)); q.setAttribute('aria-pressed', d === who); q.onclick = () => { shelf = d.id; drawGoals(); }; pick.append(q); } wall.append(pick); }
  tiles.append(...[...Goal.BADGES].sort((a, c) => !!who.badges?.[c.id] - !!who.badges?.[a.id]).map(q => { const got = !!who.badges?.[q.id], v = Goal.count(who, q.of), e = el('div', `badge r${q.rank}${got ? ' got' : ''}`), art = el('i', ''), text = el('div', ''); art.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ART[q.art]}</svg>`; text.append(el('b', '', q.name), el('span', '', q.say)); if (!got && q.n > 1) text.append(bar(v, q.n), el('small', '', tell(q.of, v, q.n))); e.append(art, text); return e; })); wall.append(tiles);
  body.replaceChildren(day, week, table, wall, ...(window.TAMARACK_PREVIEW && solo ? [tryGoals(race, goal)] : []));
}
function tryGoals(race, goal) { // only in the private preview
  const row = el('div', 'chips'), add = (name, q, when) => { const b = el('button', '', name); b.onclick = () => { const more = Math.ceil(q.n - Goal.since(G, when, q.of)); if (more > 0) { if (['runs', 'perfect', 'earned', 'odo'].includes(q.of)) G[q.of] += more; else G.tally[q.of] = (G.tally[q.of] || 0) + more; } soloGoals(); drawGoals(); }; row.append(b); }; add('Try: finish the race', race, 'day'); add('Try: finish the weekly goal', goal, 'week'); return row;
}
function openGoals(from) { goalsFrom = from; shelf = null; wakeSound(); soloGoals(); drawGoals(); show('goals'); $('goals').scrollTop = 0; }
$('goalsOpen').onclick = () => openGoals('pause'); $('bRace').onclick = () => openGoals('board'); $('glBack').onclick = () => { if (goalsFrom === 'hq') { show('hq'); hqKey = ''; drawHq(); } else if (goalsFrom === 'board') { drawBoard(); show('board'); } else openPause(); };
setInterval(() => { if (!$('goals').hidden) { soloGoals(); drawGoals(); } }, 20000); // the time left, and a teammate's miles

/* ---------- the garage at the headquarters: trucks to buy, switch, paint and sell (the rules are in fleet.js, the picture in garage.js) ---------- */
// Works like the room next door: while in it nothing moves for this driver. In a shared game the server decides and the phone waits for it.
let shopFrom = 'pause';
garageScreen({ get G() { return G; }, get C() { return C; }, get t() { return t; }, get online() { return online; }, get waitFor() { return waitFor; }, get link() { return link; }, get house() { return house; }, get drill() { return drill; }, get snap() { return snap; }, set snap(v) { snap = v; }, set roomTold(v) { roomTold = v; }, set lowTold(v) { lowTold = v; }, set needKey(v) { needKey = v; }, wakeSound, report, spark, show, sendRoom, save, dress, money, pc, renderer, driven, openShop }); // the screen is in bay.js
// The door outside. It rolls up while a cab stands in the yellow box.
const door = new T.Group(); let doorUp = 0;
function buildDoor() { const p = S.toWorld(S.BASE, S.DOOR.x, S.DOOR.z), cream = mat(0xf1ece0), slat = mat(0xb9b2a0), y0 = 4.9, wallAt = (x, y, z, w, h, m) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m), q = S.toWorld(S.BASE, x, z); o.position.set(q.x, y, q.z); o.rotation.y = S.BASE.h + Math.PI; scene.add(o); return o; };
  door.position.set(p.x, y0, p.z); door.rotation.y = S.BASE.h; scene.add(door); box(8, 4.9, 0.12, cream, 0, -2.45, -0.06, door); for (const y of [1.2, 2.4, 3.6]) box(8, 0.1, 0.06, slat, 0, y - y0, -0.14, door, false); box(6, 0.6, 0.05, M.glass, 0, 4 - y0, -0.14, door, false);
  const view = labelTexture(512, 314, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#5d6462'); l.addColorStop(1, '#8b908c'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = '#c4c0b3'; g.fillRect(90, 50, w - 180, 170); g.fillStyle = '#2f5d50'; g.fillRect(90, 185, w - 180, 35); g.fillStyle = '#777c7a'; g.beginPath(); g.moveTo(90, 220); g.lineTo(w - 90, 220); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = '#fff8e0'; for (const x of [150, 300]) g.fillRect(x, 22, 70, 10); g.fillStyle = '#c79a63'; g.fillRect(120, 90, 110, 55); g.fillStyle = '#c8322b'; g.fillRect(270, 150, 60, 66); g.fillStyle = '#22262a'; for (let i = 0; i < 3; i++) g.fillRect(360, 200 - i * 22, 48, 18); g.fillStyle = '#f2c230'; g.beginPath(); g.ellipse(w / 2, 266, 150, 26, 0, 0, 7); g.fill(); g.fillStyle = '#6f7475'; g.beginPath(); g.ellipse(w / 2, 264, 142, 22, 0, 0, 7); g.fill(); });
  const inner = new T.MeshLambertMaterial({ map: view, emissive: 0xffffff, emissiveMap: view, emissiveIntensity: 0.25 }); wallAt(S.DOOR.x, 2.45, 63.56, 8, 4.9, inner); sky.glow.push(n => { inner.emissiveIntensity = 0.25 + n * 0.5; });
  const sign = (w, h, W, H, size, bg, fg, s) => new T.MeshLambertMaterial({ transparent: !bg, map: labelTexture(W, H, (g, w, h) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${size}px Overpass, Arial, sans-serif`; g.fillText(s, w / 2, h * 0.55); }) }); wallAt(S.DOOR.x, 6.35, 63.2, 5, 0.8, sign(5, 0.8, 400, 64, 50, '#2f5d50', '#ffffff', 'GARAGE'));
  const g = new T.Mesh(new T.PlaneGeometry(5.6, 1.7), sign(5.6, 1.7, 448, 136, 104, null, '#f2c230', 'GARAGE')), q = S.toWorld(S.BASE, S.MARK.x, 57.5); g.material.depthWrite = false; g.rotation.order = 'YXZ'; g.rotation.set(-Math.PI / 2, S.BASE.h + Math.PI, 0); g.position.set(q.x, 0.13, q.z); g.renderOrder = -1; scene.add(g); }
function moveDoor(dt) { const want = S.atGarage(t) && Math.abs(t.v) < 2 ? 1 : 0; doorUp += (want - doorUp) * (1 - Math.exp(-dt * 3)); if (Math.abs(want - doorUp) < 0.003) doorUp = want; const k = 1 - doorUp * 0.93; if (door.scale.y !== k) door.scale.y = k; }

/* ---------- weird stuff: silly unlocks for the whole company (the rules are in unlocks.js, the drawing in weird.js) ---------- */
const owned = () => (G.code ? C?.weird : G.weird) || {}, wearing = () => G.odd ? G.wear.filter(id => owned()[id]) : [], has = id => G.odd && G.wear.includes(id) && !!owned()[id];
const wornBy = q => G.odd ? q.d.weird || [] : []; // a teammate's, unless this phone has weird stuff off
const sendWeird = () => { save(); if (G.code) link.send({ t: 'weird', on: wearing() }); };
const oddHere = () => t.gear > 0 && !S.nearLot(t.x, t.z); // odd physics stays away from docks and pumps
// The rocket: three seconds of push, then a wait.
const BURN = 3, REST = 15; let boost = 0, recharge = 0, lastMoo = 0;
function burnOut() { if (boost > 0) { boost = 0; recharge = REST; } t.boost = false; }
const canBoost = () => has('rocket') && !t.limp && oddHere();
function fire() { if (!playing || boost > 0 || recharge > 0 || !canBoost()) return; boost = BURN; Snd.shot('rocket', 0.6); shake = 0.25; drawBoost(); }
function drawBoost() { const b = $('boost'); b.hidden = !canBoost(); if (b.hidden) return; b.classList.toggle('on', boost > 0); b.classList.toggle('wait', boost <= 0 && recharge > 0); const say = boost > 0 ? 'Whoosh!' : recharge > 0 ? `Boost ${Math.ceil(recharge)}` : 'Boost'; if (b.textContent !== say) b.textContent = say; }
const moo = (loud, away) => { if (!playing || !G.silly || clock - lastMoo < 1.2) return; lastMoo = clock; Snd.shot('cow', loud * 0.5, away); };
function sights(dt, at) { weird.world(slot ? [...new Set([...wearing(), ...[...mates.values()].filter(live).flatMap(wornBy)])] : [], at, dt, sky.night, moo); weird.drift(dt); }
function openWeird() { wakeSound(); drawWeird(); show('weird'); $('weird').scrollTop = 0; }
function drawWeird() {
  const got = owned(), n = Object.keys(got).length, me = G.code ? C?.drivers.find(d => d.id === G.me) : G, odds = Math.round(1 / chance(me || {}));
  $('wdSub').textContent = `${n} of ${UNLOCKS.length} unlocked${G.code ? ' by the company' : ''}`; $('wdAll').textContent = G.odd ? 'Weird stuff is on' : 'Weird stuff is off'; $('wdAll').setAttribute('aria-pressed', G.odd);
  $('wdSay').textContent = !G.odd ? 'Everything here is off, and you do not see your teammate\u2019s either. What you unlock is kept.' : n === UNLOCKS.length ? 'You have them all. Tap one to turn it on or off.' : `${n ? 'Tap one to turn it on or off. ' : ''}Every delivery has about a 1 in ${odds} chance to unlock one, and winning daily races helps. The weekly goal always gives one.`;
  $('wdList').replaceChildren(...Object.entries(KINDS).map(([kind, title]) => { const row = el('div', 'goal'); row.append(el('h3', '', title)); if (kind === 'odd') row.append(el('p', 'hint', 'Turns itself off near depots and truck stops.')); for (const q of UNLOCKS.filter(u => u.kind === kind)) { const b = el('button', 'weird'), text = el('span', ''), mine = !!got[q.id], on = mine && G.wear.includes(q.id); b.dataset.id = q.id; b.disabled = !mine || !G.odd; b.setAttribute('aria-pressed', on); text.append(el('b', '', mine ? q.name : 'Locked'), el('i', '', mine ? q.say : 'Keep delivering')); b.append(text, el('em', '', mine ? on ? 'On' : 'Off' : '?')); b.onclick = () => { G.wear = on ? G.wear.filter(id => id !== q.id) : [...G.wear, q.id]; blip(on ? 320 : 520, 0.05, 0.04); if (q.id === 'yodel' && !on) Snd.shot('yodel', 0.5); sendWeird(); drawWeird(); }; row.append(b); } return row; }), ...(window.TAMARACK_PREVIEW && !G.code && n < UNLOCKS.length ? [(() => { const b = el('button', 'plain', 'Try: unlock everything'); b.id = 'wdTry'; b.onclick = () => { G.weird = Object.fromEntries(UNLOCKS.map(q => [q.id, Date.now()])); save(); drawWeird(); }; return b; })()] : []));
}
$('weirdOpen').onclick = openWeird; $('wdBack').onclick = backToSettings; $('wdAll').onclick = () => { G.odd = !G.odd; sendWeird(); drawWeird(); };

/* ---------- the Living world: switches for each driver, then traffic and stoplights ---------- */
// The list of switches is in living.js. A driver is asked about each new one once, the next time they drive.
const worldOn = id => G.world?.[id] === true, unasked = () => WORLD.find(q => typeof G.world?.[q.id] !== 'boolean') || (typeof G.spoken !== 'boolean' && Talk.can() ? Talk.ASK : undefined), worldList = () => WORLD.map(q => q.id).filter(worldOn);
function setWorld(id, on) { G.world = { ...G.world, [id]: on }; save(); if (G.code) link.send({ t: 'world', on: worldList() }); }
function askWorld() { const q = unasked(); $('askName').textContent = q.ask; $('askOn').textContent = q.on; $('askOff').textContent = q.off; $('askNo').firstElementChild.textContent = q.no || 'No, keep it relaxed'; for (const [id, on] of [['askYes', true], ['askNo', false]]) $(id).onclick = () => { wakeSound(); if (q === Talk.ASK) { setSpoken(on); if (on) voice.say(Talk.HELLO); } else setWorld(q.id, on); show(null); if (later && $('ask').hidden) { const m = later; later = null; toast(...m); } }; show('ask'); }
function tryWeather() { // only in the private preview: picks the weather until the page is reloaded
  const row = el('div', 'chips'); row.append(...['rain', 'snow', 'fog', 'clear'].map(id => { const b = el('button', '', `Try: ${id}`); b.dataset.wx = id; b.onclick = () => { tryWx = { ...Wx.CLEAR, kind: id, ...(id === 'clear' ? {} : { [id]: 1 }) }; airAt = -1; setWorld('weather', true); show(null); }; return b; })); return row;
}

// In a shared game the server moves the cars and sends them here. In a solo game, or with no signal, this phone moves them.
let own = null, ownFor = 0, nose = null; // own: the cars this phone moves. ownFor: seconds since it last did. nose: where the front of the truck was
const runsHere = () => !G.code || !link.up, ghosts = () => [...mates.values()].filter(q => q.now && !q.d.world?.includes('traffic')).map(q => q.now);
function moveCars(dt) {
  const on = playing && worldOn('traffic'); if (!on || !runsHere()) { if (own) { own = null; ownFor = 0; } }
  else { if (!own) { own = new Traffic(); cars.clear(); } ownFor += dt; if (ownFor >= STEP) { const gone = Math.min(0.4, ownFor); ownFor = 0; own.ease = worldOn('weather') ? Wx.slower(air) : 1; own.step(gone, G.time, [{ ...t, id: 'me', busy: true }], lot().filter(r => !S.inYard(r.x, r.z)).map(S.asParked)); const now = performance.now(); cars.hear(now, own.list(t.x, t.z), now); } }
  moveProps(dt); moveRolls(dt); moveErrands(dt); showBrakes(); cars.move(dt, performance.now(), on, t, ghosts(), away => Snd.shot('beep', 0.6, away)); cars.draw(Math.max(sky.night, sky.murk * 0.35), G.time, t);
}
// Parked cars and the small things along Princeton's streets, see props.js. They need no messages: each phone knocks them over from where the trucks are.
let props = null;
function moveProps(dt, home = false) { const near = home ? [] : [...mates.values()].filter(q => q.now && live(q)), has = q => !!q.d.world?.includes('parked'); props?.move(dt, { on: !home && worldOn('parked'), me: home ? arrival.truck : t, going: playing, mates: near.filter(has).map(q => q.now), ghosts: near.filter(q => !has(q)).map(q => q.now), lot: home ? [] : lot() }, cars); }
function hitParked() { // damage for everyone who has them on, and a fine with traffic on
  if (props && worldOn('parked')) for (const q of props.touching(t)) { const pay = worldOn('traffic'); props.shove(q, t, t); cruise = 0; hurt(Math.max(1, Math.abs(t.v)), pay ? `You hit a parked car! ${money(FINES.car)} fine.` : 'You hit a parked car!'); t.v *= 0.55; if (pay) { G.hits++; fined(FINES.car); } }
}
function fined(cost) { // after hits or reds went up. The server takes the money in a shared game
  G.money = Math.max(0, G.money - cost); if (G.code) sendFines(); save(); [420, 330, 262].forEach((f, i) => setTimeout(() => blip(f, 0.2, 0.06, 'triangle'), i * 130));
}
const sendFines = () => link.send({ t: 'fine', h: G.hits, r: G.reds, o: Math.round(G.odo), k: G.knocks });
function watchRoad() { // every step while driving: cars touched and red lights run
  if (G.job?.weather && !worldOn('weather')) G.job.weather = false; hitParked();
  if (!worldOn('traffic')) { if (G.job?.traffic) G.job.traffic = false; nose = null; return; }
  const s = Math.sin(t.h), c = Math.cos(t.h);
  for (const q of cars.near(t)) if (S.strikes(t, q.at)) {
    const a = q.at, vx = s * t.v, vz = c * t.v, speed = Math.hypot(vx - Math.sin(a.h) * a.v, vz - Math.cos(a.h) * a.v), b = S.trailerAt(t, 0), behind = !t.solo && t.v >= 0 && (a.x - b.x) * Math.sin(t.th) + (a.z - b.z) * Math.cos(t.th) < -11.5;
    q.struck = true; if (own) own.strike(q.id, vx, vz); else link.send({ t: 'hit', id: q.id, x: Math.round(vx * 100) / 100, z: Math.round(vz * 100) / 100 });
    if (Math.abs(t.v) < 0.9 || behind) { toast('A car bumped you. No fine.', 3000); blip(90, 0.2, 0.12, 'sawtooth'); continue; } // its own fault
    cruise = 0; hurt(Math.max(1, speed), `You hit a car! ${money(FINES.car)} fine.`); t.v *= 0.55; G.hits++; fined(FINES.car);
  }
  const now = { x: t.x + s * 6.2, z: t.z + c * 6.2 }; if (nose && t.v > 0 && ranRed(nose, now, G.time)) { toast(`You ran a red light. ${money(FINES.red)} fine.`, 3500); G.reds++; fined(FINES.red); } nose = now;
}

/* ---------- the version, how to play and the features page (the lessons and the list are in help.js) ---------- */
// newest: the newest version on the server, 0 until it answers, false when it cannot be reached.
let newest = 0, askedAt = -1e9;
function heardVersion(v) { newest = v; drawVersion(); }
function checkVersion() { if (performance.now() - askedAt < 30000) return; askedAt = performance.now(); Net.ping().then(heardVersion); }
function drawVersion() {
  const old = newest > VERSION, say = `Version ${VERSION}, ${DATE}`, more = window.TAMARACK_PREVIEW ? 'Private preview' : old ? 'Update ready. Tap here to get it.' : newest ? 'You have the latest.' : newest === false ? 'No signal to check for updates.' : '';
  $('hNew').hidden = !old; for (const id of ['hVer', 'hNew', 'version', 'hpVer']) { const b = $(id); b.classList.toggle('old', old); b.replaceChildren(el('span', '', say), el('b', '', more)); b.disabled = !old; }
}
for (const id of ['hVer', 'hNew', 'version', 'hpVer']) $(id).onclick = () => { if (!(newest > VERSION)) return; if (slot) { save(); try { sessionStorage.setItem('resume', slot); } catch { /* opens on the home screen */ } } location.reload(); };

let drill = null, helpFrom = 'home', featFrom = 'home', after = null; // drill: the lesson under way. helpFrom, featFrom: the screen to go back to. after: what follows the offer to a new driver
const keepSettings = () => Saves.set({ sound: G.sound, silly: G.silly, saver: G.saver, assist: G.assist, manual: drill?.lesson.manual ? drill.kept : G.manual, rumble: G.rumble, learned: G.learned, voice: G.voice, cargo: G.cargo, spoken: G.spoken, light: drill ? drill.light : G.light, dome: G.dome, quiet: G.quiet, moments: G.moments }); // a lesson has no saved game, so these are kept on their own
function welcome(then) { // offers the first lesson, once, to someone who has never driven
  if (drill || G.seen.help || G.odo > 400 || Saves.SLOTS.some(n => Saves.game(n)?.odo > 400)) return then(); G.seen.help = 1; save(); after = then; show('offer');
}
$('ofYes').onclick = () => { after = null; wakeSound(); startLesson('first'); }; $('ofNo').onclick = () => { const go = after || rest; after = null; go(); };
function openHelp(from) {
  helpFrom = from; drawVersion();
  $('hpList').replaceChildren(...LESSONS.map((l, i) => { const b = el('button', 'load lesson'), did = !!G.learned?.[l.id]; b.dataset.lesson = l.id; b.append(el('b', '', `${i + 1}. ${l.name}`), el('em', did ? 'did' : '', did ? 'Done' : 'Start'), el('span', '', l.about)); b.onclick = () => startLesson(l.id); return b; })); show('help'); $('help').scrollTop = 0;
}
function openFeatures(from) {
  featFrom = from; if (!$('ftList').children.length) $('ftList').replaceChildren(...FEATURES.map(g => { const box = el('div', 'feats'); box.append(el('h3', '', g.name), ...g.items.map(q => { const c = el('div', 'feat' + (q.pic ? ' pic' : '')), text = el('div', ''); if (q.pic) { const i = new Image(640, 360); i.loading = 'lazy'; i.alt = ''; i.src = `pics/${q.pic}.jpg`; c.append(i); } text.append(el('b', '', q.name), el('p', '', q.text)); if (q.lesson) { const b = el('button', '', 'Show me how'); b.dataset.lesson = q.lesson; b.onclick = () => startLesson(q.lesson); text.append(b); } c.append(text); return c; })); return box; })); show('features'); $('features').scrollTop = 0;
}
const goBack = from => from === 'home' ? (slot ? openPause() : goHome(true)) : from === 'pause' ? openPause() : openHelp(helpFrom);
$('hHelp').onclick = () => openHelp('home'); $('hFeat').onclick = () => openFeatures('home'); $('helpOpen').onclick = () => openHelp('pause'); $('featOpen').onclick = () => openFeatures('pause'); $('hpFeat').onclick = () => openFeatures('help'); $('hpBack').onclick = () => goBack(helpFrom); $('ftBack').onclick = () => goBack(featFrom);

// A lesson runs with no slot, so nothing in it is saved or sent. The real game is saved and closed first, and opened again from its save after.
function startLesson(id) {
  wakeSound(); const from = drill ? drill.slot : slot, was = from ? Saves.game(from) || G : Saves.game(Saves.last()), lesson = lessonOf(id); if (!drill && slot) { report(true); save(); } slot = 0; link.close();
  load(0, { company: was?.company || 'Tamarack Haul', driver: was?.driver || 'Driver', truckName: was?.truckName || 'Practice', paint: was?.paint || PAINT[0], engine: was?.engine || 'stock', horn: was?.horn || 'air' });
  const light = drill?.light ?? G.light, kept = G.manual; if (lesson.manual) G.manual = true; // the shifting lesson is always manual, and leaves the player's own choice alone
  Object.assign(G, { time: START + 120, odd: false, world: {}, seen: Object.fromEntries(['start', 'night', 'cruise', 'hitch', 'back', 'look', 'pump', 'free', 'shift'].map(k => [k, 1])) }); lowTold = { fuel: 1, truck: 1 };
  const x = { m: {}, get tour() { return tour; }, goTour(mood) { roll(mood); }, get facts() { return !!factsEnd; }, showFacts, mute: !Talk.can(), get cars() { return rolls.get('me'); }, resume() { show(null); }, get look() { return Math.abs(gaze.yaw); }, get seek() { return seek; }, get picked() { return sel?.kind || ''; }, lookFor, talked: false, clipped: false, tape: null, get deckOn() { return !$('cbs').hidden && $('cbs').classList.contains('deckOn'); }, openDeck() { $('cbs').hidden = false; $('cbs').classList.add('deckOn'); drawDeck(); }, get cbOpen() { return !$('cbs').hidden; }, openCb() { $('cbs').hidden = false; }, get mic() { return mic.state; }, hushMic() { mic.cancel(); }, goOut, tossDo, get toss() { return G.toss; }, get thrown() { return patio?.busy ? 0 : thrown; }, throwBag, get hq() { return hqAt; }, get room() { return room; }, get inside() { return indoors; }, van() { G.type = 'parcel'; t.solo = true; dress(); }, startRound, get round() { return myRound(); }, get errand() { return errand; }, get dropped() { return drill?.x.drops || 0; }, houses, goGarage, get bay() { return bay; }, get inBay() { return inBay; }, get bayTab() { return bayTab; }, bayShow(tab, id) { lookAtBay(tab, id); drawBay(); }, bayBuy(type) { bayDo('buy', { type, paint: bayColor() }); }, get trying() { return bayTry?.id || ''; }, tryOn(slot, id) { lookAtBay('parts'); goSlot(slot); tryPart(id); }, buyPart() { bayDo('part', bayTry || { id: 'racing' }); }, desk, openDesign(at) { if (bayTab !== 'design') document.querySelector('[data-tab=design]').click(); if (desk.at !== at) desk.go(at); drawBay(); }, pickThing: hqPick, buyThing: hqDo, sip, goInside, get t() { return t; }, get G() { return G; }, get cam() { return camMode; }, input, press, get side() { return side; }, get hazard() { return hazard; }, get cruise() { return cruise; }, get easy() { return G.assist === 'easy'; }, get screen() { return sheets.find(s => !$(s).hidden) || ''; }, get manual() { return !!G.manual; }, get hint() { return gearHint(); }, act, goTo, setTarget, top() { camMode = 'top'; showGear(); }, docked: null };
  drill = { lesson, slot: from, x, kept, light, at: 0, step: lesson.steps[0], won: 0 }; document.body.classList.add('practice'); lesson.begin(x); weigh(); snap = true; showGear(); show(null); begin();
}
function begin() { drill.x.m = {}; drill.won = 0; drill.step.set?.(drill.x); actKey = '-'; drill.key = ''; drawCoach(); }
function next() { if (drill.at + 1 < drill.lesson.steps.length) { drill.step = drill.lesson.steps[++drill.at]; begin(); } else finish(); }
function finish() {
  const l = drill.lesson, n = LESSONS[LESSONS.indexOf(l) + 1]; G.learned = { ...G.learned, [l.id]: 1 }; keepSettings(); drill.over = true; $('coach').hidden = true;
  $('tgTitle').textContent = l.name; $('tgSay').textContent = l.end?.(drill.x) || 'Nice driving. You have got it.'; $('tgNext').hidden = !n; if (n) { $('tgName').textContent = n.name; $('tgAbout').textContent = n.about; $('tgNext').onclick = () => startLesson(n.id); } $('tgBack').textContent = drill.slot ? 'Back to my game' : 'Done'; $('tgBack').className = n ? 'plain' : 'main'; show('taught'); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.25, 0.05, 'triangle'), i * 110));
}
function leavePractice() { // back to where the player came from
  keepSettings(); const n = drill.slot; drill = null; demo = null; document.body.classList.remove('practice'); $('coach').hidden = true; if (n && Saves.game(n)) { play(n); openPause(); } else goHome();
}
$('tgBack').onclick = leavePractice; $('tgAll').onclick = () => { const n = drill.slot; leavePractice(); openHelp(n ? 'pause' : 'home'); }; $('again').onclick = () => startLesson(drill.lesson.id);
$('coSkip').onclick = () => { if (!drill || drill.won) return; drill.step.skip?.(drill.x); if (drill) next(); }; $('coLeave').onclick = () => { if (drill) leavePractice(); };
let glow = null;
function drawCoach() {
  const d = drill, tip = typeof d.step.tip === 'function' ? d.step.tip(d.x) : d.step.tip, say = typeof d.step.say === 'function' ? d.step.say(d.x) : d.step.say, key = `${d.at} ${say} ${tip} ${!!d.won}`; if (key !== d.key) { d.key = key; $('coach').hidden = false; $('coach').classList.toggle('won', !!d.won); $('coAt').textContent = `${d.lesson.name}, ${d.at + 1} of ${d.lesson.steps.length}`; $('coSay').textContent = say; $('coTip').textContent = d.won ? 'Nice!' : tip; }
  document.body.style.setProperty('--coach', $('coach').getBoundingClientRect().bottom + 'px'); // menus and messages start below it
}
function teach(dt) { // every frame of a lesson: has the player done it?
  const d = drill, on = !d.over && !d.won && (typeof d.step.point === 'function' ? d.step.point(d.x) : d.step.point), el = on ? document.querySelector(on) : null; if (glow !== el) { glow?.classList.remove('glow'); glow = el; el?.classList.add('glow'); if (el?.closest('#pause')) el.scrollIntoView({ block: 'start' }); } if (d.over) return;
  if (d.won) { d.won -= dt; if (d.won <= 0) next(); return; }
  if (d.step.done(d.x)) { d.won = 0.9; blip(784, 0.12, 0.05, 'triangle'); setTimeout(() => blip(1175, 0.2, 0.05, 'triangle'), 90); } drawCoach();
}

/* ---------- the shared company ---------- */
let online = [], missed = '', server = null, setupFor = 'new', joinCode = '', busy = false; // server: null until the first check, then whether it can be reached
const pretty = c => c ? c.slice(0, 4) + ' ' + c.slice(4) : '';
const mates = new Map(), CB = ['10-4', 'On my way', 'Wait for me', 'Need a hand', 'Nice dock!', 'Heading home'];
const link = new Net.Link(hear);

function takeCompany(c) {
  C = c; const me = c.drivers.find(d => d.id === G.me); if (!me) return; G.owe = (G.owe || []).filter(q => c.round?.n === q.n && Parcels.undone(c.round, q.i));
  const redress = G.company !== c.name || G.truckName !== me.truckName || G.paint !== me.paint || typeOf(G.type) !== typeOf(me.type) || lookKey(G.look) !== lookKey(me.look) || housework(c), lent = G.ride && !me.ride && !bayWait ? G.truckName : '';
  if (G.pending && me.job?.id !== G.pending.id) G.pending = null;
  Object.assign(G, { company: c.name, driver: me.name, truckName: me.truckName, paint: me.paint, type: typeOf(me.type), look: me.look || null, ride: me.ride || null, first: me.first || null, money: c.money + (G.pending?.total || 0) + owing(c.round), runs: c.runs + (G.pending ? 1 : 0), perfect: c.perfect + (G.pending?.perfect ? 1 : 0) });
  if (!G.pending) {
    let went = false; // hitched or unhitched just now: stay on the road
    if (!!me.solo !== !!t.solo) {
      const by = waitFor?.r; wait(null); went = true;
      if (me.solo) { cut(); G.aim = me.aim || null; if (by) unhitched(lot().find(r => r.id === me.aim)); }
      else { if (by && by !== 'unhitch') couple(by, me.job); else { couple(null, me.job); if (me.pos) t.th = me.pos[3]; } if (by) hitched(); }
    }
    if (went) G.at = me.at;
    else if (me.solo && asking && me.aim && me.aim !== G.aim) { G.at = me.at; fetchIt(me.aim); }
    else if (me.job && G.job?.id !== me.job.id) { const claimed = asking; if (claimed || playing) startJob(me.job); else { G.job = { ...me.job, health: me.pos?.[8] ?? 100, used: me.used ?? me.job.used ?? 0, rough: me.rough ?? me.job.rough ?? 0 }; weigh(); setTarget(); if (!$('board').hidden) openPause(); } }
    else if (!me.job && G.job) { G.job = null; G.at = me.at; setTarget(); openBoard(); }
    else if (!me.job) G.at = me.at;
    if (me.job?.full && G.job?.id === me.job.id && !G.job.full) { G.job.full = true; G.job.pour = 0; }
    t.grain = !t.solo && !!me.grain; weigh();
  }
  G.odo = Math.max(G.odo, me.odo || 0); G.knocks = Math.max(G.knocks, me.knocks || 0); if (Number.isFinite(me.dry)) { const did = me.dry !== G.dry || me.breaks !== G.breaks || (me.fed || 0) !== (G.fed || 0); G.fed = me.fed || 0; G.dry = me.dry; G.breaks = me.breaks; if (paying && did) paid(paying.what, true); } G.rested = Math.max(G.rested || 0, me.rested || 0); G.hits = Math.max(G.hits, me.hits || 0); G.reds = Math.max(G.reds, me.reds || 0);
  if (G.kit && me.horn === G.horn && me.engine === G.engine) G.kit = false;
  if (!G.kit) { G.horn = me.horn || G.horn; G.engine = me.engine || G.engine; }
  if (redress) dress(); if (inBay && bayTab === 'design') desk.heard(); if (lent) { lowTold = {}; toast(`A teammate took ${lent} while you were away. You are in your own truck.`, 5000); }
  if (booking && held()?.id === booking) reserved();
  Saves.saveCompany(slot, c);
  for (const [id, q] of mates) if (!c.drivers.some(d => d.id === id)) unmate(id, q);
  for (const d of c.drivers) if (d.id !== G.me) mate(d);
  save(); refresh();
}
function refresh() { if (!$('board').hidden) drawBoard(); if (!$('crew').hidden) drawCrew(); if (!$('lot').hidden) drawLot(); if (!$('stop').hidden) drawStop(); if (!$('goals').hidden) drawGoals(); if (!$('weird').hidden) drawWeird(); if (indoors) { drawHq(); drawPatioCard(); } if (inBay) drawBay(); }
function hear(m) {
  if (m.t === 'hello' || m.t === 'state') {
    if (m.now) offBy = m.now - Date.now(); const asked = C?.toss?.open; if (indoors && !asked && m.c.toss?.open && !Toss.people(m.c.toss).includes(G.me)) { toast(`${m.c.drivers.find(d => d.id === Toss.people(m.c.toss)[0])?.name || 'A teammate'} wants to play cornhole`, 4000); blip(659, 0.12, 0.05, 'triangle'); }
    if (m.t === 'hello') { catching = !!m.time && G.time > m.time.m + 1; sendDriving(catching ? G.time : undefined); } if (!catching) hearClock(m.time); // catching: this phone drove with no signal and is waiting for the server to add that time
    if (m.t === 'hello') {
      if (m.v > APP) { let again = false; try { again = sessionStorage.getItem('fresh') === String(m.v); sessionStorage.setItem('fresh', m.v); } catch { again = true; } if (!again) { save(); try { sessionStorage.setItem('resume', slot); } catch { /* opens on the home screen */ } location.reload(); return; } }
      if (m.missed?.length) { const who = [...new Set(m.missed.map(l => l.driver))].join(' and '), n = m.missed.length; missed = `While you were away, ${who} delivered ${n} ${n === 1 ? 'load' : 'loads'} for ${money(m.missed.reduce((a, l) => a + l.amount, 0))}.`; if (playing) toast(missed, 5000); setTimeout(() => { missed = ''; }, 60000); }
      for (const q of G.owe || []) link.send({ t: 'route', do: 'drop', ...q }); if (G.pending) link.send(G.pending); else if (G.job?.full) link.send({ t: 'fill', id: G.job.id }); // filled with no signal
      if (G.kit) sendKit(); if (G.rested > (m.c.drivers.find(d => d.id === G.me)?.rested || 0)) sendNap(); // napped with no signal
      { const me = m.c.drivers.find(d => d.id === G.me); if (me && (G.hits > (me.hits || 0) || G.reds > (me.reds || 0))) sendFines(); if (me && worldList().join() !== (me.world || []).join()) link.send({ t: 'world', on: worldList() }); }
    }
    const before = online, spots = new Map(m.t === 'state' && C ? C.drivers.map(d => [d.id, spotKey(d.spot)]) : []), was = indoors && m.t === 'state' ? inRoom().map(d => d.id) : null; online = m.online; takeCompany(m.c); if (was && indoors) for (const d of inRoom()) if (!was.includes(d.id)) { toast(`${d.name} came in`); blip(150, 0.09, 0.08, 'triangle'); } if (m.t === 'hello') { report(true); if (indoors || inBay) { const at = roomTold; roomTold = null; sendRoom(at || (inBay ? 'garage' : 'door')); } if (wearing().join() !== (C.drivers.find(d => d.id === G.me)?.weird || []).join()) sendWeird(); if (spotKey(C.drivers.find(d => d.id === G.me)?.spot) !== spotKey(G.spot)) sendSpot(); }
    for (const d of C.drivers) if (d.id !== G.me && d.spot && online.includes(d.id) && spots.has(d.id) && spots.get(d.id) !== spotKey(d.spot) && spotKey(d.spot) !== spotKey(G.spot)) toast(`${d.name} is heading to ${S.spotPlace(d.spot).name}. Tap the map to go too.`, 5000);
    for (const id of online) if (id !== G.me && !before.includes(id) && m.t === 'state') { toast(`${mates.get(id)?.d.name} is on the road`); report(true); }
  } else if (m.t === 'pos') { const q = mates.get(m.id); if (q) { q.track.add(m.p, m.s, performance.now()); q.heard = performance.now(); q.horn = !!(m.p[7] & 1); q.odo = Math.max(q.odo || 0, m.p[9] || 0); if (nap && q.horn && q.away < EARSHOT) getUp(`${q.d.name} honked you awake. No bonus from that nap.`); } }
  else if (m.t === 'cars') { if (playing && worldOn('traffic')) cars.hear(m.s, m.l, performance.now()); }
  else if (m.t === 'fx') { const q = mates.get(m.id); if (q && live(q) && G.silly) Snd.shot(m.fx, 0.6, q.away); }
  else if (m.t === 'drop') news(m);
  else if (m.t === 'route') routeNews(m);
  else if (m.t === 'voice') gotVoices(m.l);
  else if (m.t === 'clips') { board = m.l; if (!$('cbs').hidden) drawDeck(); if (!$('clips').hidden) drawClips(); }
  else if (m.t === 'clip') gotClip(m);
  else if (m.t === 'clipwait') toast('One clip at a time. Try again in a moment.');
  else if (m.t === 'rent') rentPaid(m.due, m.cost);
  else if (m.t === 'goals') cheer(m.e);
  else if (m.t === 'clock') { catching = false; hearClock(m); if (!$('pause').hidden) $('pTime').textContent = `${dateText(G.time)}, ${timeText(G.time)}`; }
  else if (m.t === 'cb') { const q = mates.get(m.id); if (q) { fade.wake(); toast(`${q.d.name}: ${CB[m.i]}`, 4000); blip(620, 0.09, 0.05); setTimeout(() => blip(820, 0.12, 0.05), 90); } }
  else if (m.t === 'no') { asking = false; booking = null; wait(null); if (hqWait) { clearTimeout(hqWait.timer); hqWait = null; } refuseBay(m.why); toast(m.why); refresh(); }
  else if (m.t === 'down') { online = []; wait(null); for (const q of mates.values()) q.horn = false; if (m.code === 4001) toast('Your driver was opened on another phone', 6000); else if (m.code === 4004) toast('This company no longer has your driver', 6000); refresh(); }
}

/* teammates' trucks */
function tag(name) { const map = labelTexture(384, 96, (x, w, h) => { x.fillStyle = '#0a6248'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 22); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, name, w - 50, 54); x.fillText(name, w / 2, h / 2 + 5); }); const o = new T.Sprite(new T.SpriteMaterial({ map, depthTest: false, fog: false })); scene.add(o); return o; }
function unmate(id, q) { weird.drop(q.rig); q.sound.set(false); q.rig.remove(); q.tag.material.map.dispose(); scene.remove(q.tag); mates.delete(id); }
function mate(d) {
  let q = mates.get(d.id); const look = [d.paint, C.name, d.truckName, d.name, d.type, lookKey(d.look), house.key].join('|');
  if (!q) { q = { rig: makeRig(), track: new Net.Track(), sound: new Snd.Horn(), heard: -1e9 }; mates.set(d.id, q); }
  if (q.look !== look) { q.look = look; q.rig.dress(d.paint, C.name, d.truckName, d.type, d.look); if (q.tag) { q.tag.material.map.dispose(); scene.remove(q.tag); } q.tag = tag(d.name); }
  q.sound.kind = d.horn || 'air'; q.d = d; return q;
}
const live = q => online.includes(q.d.id) && performance.now() - q.heard < 25000;
function moveMates(dt) {
  const now = performance.now();
  for (const q of mates.values()) {
    const p = q.d.pos, on = live(q);
    q.now = (on && q.track.at(now)) || (p ? { x: p[0], z: p[1], h: p[2], th: p[3], v: 0, steer: p[5], gear: p[6], flags: 0 } : null);
    q.rig.cab.visible = q.rig.trailer.visible = q.tag.visible = !!q.now; if (!q.now) { weird.hide(q.rig); continue; } q.now.solo = !!q.d.solo; q.now.up = (q.now.flags || p?.[7]) & 512 ? 1 : 0; /* on I-74 over Moline, or on a street below it */ q.asleep = on && !!(q.now.flags & 32); q.rig.doze(q.asleep); q.rig.fill(!!q.d.grain, q.d.job?.full ? 1 : 0, q.d.job, rollFor(q.d.id, q.d.job, q.d.solo));
    { const f = on ? q.now.flags : 0, now = clock % BLINK < BLINK / 2; q.rig.blinker(!!(f & 128) && now, !!(f & 256) && now); }
    q.lit = on && q.now.flags & 4 && (lightsOn(looks()) || (q.d.world?.includes('weather') && Wx.gloomy(air))) ? q.now.flags & 16 ? 2 : 1 : 0; q.rig.pose(q.now, dt, !!(q.now.flags & 2), q.lit); { const worn = wornBy(q); weird.truck(q.rig, worn, q.now, dt, clock, { odd: on && q.now.gear > 0 && !S.nearLot(q.now.x, q.now.z), boost: on && !!(q.now.flags & 64), going: on && !!(q.now.flags & 4), night: sky.night > 0.3 }); if (worn.includes('yodel')) q.sound.kind = 'yodel'; else q.sound.kind = q.d.horn || 'air'; } skids.lay(q.rig.trail, q.now, on && !!(q.now.flags & 8), clock);
    q.away = Math.hypot(q.now.x - t.x, q.now.z - t.z);
    const see = camera.position.distanceTo(q.rig.cab.position), size = Math.max(5, see * 0.13);
    q.tag.position.set(q.now.x, S.deck(q.now.x, q.now.z, q.now.h, q.now.up) + 6 + size * 0.14, q.now.z); q.tag.scale.set(size, size / 4, 1); q.tag.material.opacity = on ? 1 : 0.55;
    q.sound.set(on && q.horn && now - q.heard < 3000, q.away);
    if (on && q.now.gear < 0 && Math.abs(q.now.v) > 0.15 && q.away < 150 && now > (q.beep || 0)) { blip(1150, 0.32, 0.03 * hornLevel(q.away)); q.beep = now + 950; }
  }
}
function mateLamp() { // the second lamp goes to the closest teammate with lights on
  const q = [...mates.values()].filter(q => q.now && q.lit && q.away < 400).sort((a, b) => a.away - b.away)[0], p = q?.now; sky.lamp(1, q ? q.lit : 0, p, along => S.deck(p.x + Math.sin(p.h) * along, p.z + Math.cos(p.h) * along, p.h, p.up));
}
const solidMates = () => [...mates.values()].filter(q => q.now && live(q) && q.now.flags & 4).map(q => q.now);

/* tell the others where this truck is: often when close together, seldom when far apart or parked */
let sent = 0, sentKey = '', wasHorn = false;
function report(keep = false) {
  if (!link.up) return;
  const now = performance.now(), horn = press.horn || !!keys.KeyH, on = playing && horn && G.sound, near = [...mates.values()].some(q => live(q) && q.away < 350);
  const p = [t.x, t.z, t.h, t.th, playing ? t.v : 0, t.steer].map(v => Math.round(v * 1000) / 1000).concat(t.gear, (on ? 1 : 0) | (playing && input.brake > 0.1 ? 2 : 0) | (playing ? 4 : 0) | (playing && skidding ? 8 : 0) | (playing && brights ? 16 : 0) | (nap ? 32 : 0) | (playing && t.boost ? 64 : 0) | (hazard || (playing && side > 0) ? 128 : 0) | (hazard || (playing && side < 0) ? 256 : 0) | (t.up ? 512 : 0), G.job?.health ?? 100, Math.round(G.odo), Math.round(G.job?.used || 0), G.knocks, Math.round(G.job?.rough || 0)), key = p.join();
  const alone = online.length < 2, gap = key === sentKey && !on ? 9000 : playing && worldOn('traffic') ? near ? 100 : 160 : alone ? 5000 : near ? 100 : 400; // the server needs to know where the truck is to keep cars out of its way
  if (!keep && on === wasHorn && now - sent < gap) return;
  wasHorn = on; sent = now; sentKey = key; link.send({ t: 'pos', p, s: Math.round(now), ...(keep ? { keep: 1 } : {}) });
}

/* the home screen */
function load(n, fresh) { // put a saved game, or a new one, on screen
  tour = null; letSleep(); rolls.clear(); rounds.clear(); errand = null; offered = false; towardKey = ''; document.body.classList.remove('touring', 'calm');
  for (const [id, q] of mates) unmate(id, q);
  G = { ...structuredClone(BLANK), ...(n ? Saves.game(n) : fresh), ...Saves.settings() }; C = n && G.code ? Saves.company(n) : null; Cost.outfit(G); if (G.rent === null) G.rent = Cost.rentDay(G.time); Snd.setPower(G.rumble); cheers = []; boost = recharge = 0; clearTimeout(newsTimer); goalsIn = 0; since = 'week'; if (paying) clearTimeout(paying.timer); paying = null; needKey = ''; lowTold = {}; // games from before there was fuel start with a full tank
  dropVoices(); swipe = null; catchUp(); indoors = false; closeBay(); doorUp = 0; hqAt = null; clearTimeout(hqWait?.timer); hqWait = null; roomTold = null; potWas = 0;
  if (!G.code) for (const r of G.trailers || []) if (S.trapped(S.asParked(r))) towTrailer(r, G.trailers, []); // the map changed under it. The server does this in a shared game
  t = G.truck || S.newTruck(G.at); if (G.truck && S.trapped(t)) Object.assign(t, S.towSpot(t, G.job && goalOf(G.job), lot())); t.gear ||= 1; t.cog = 0; rolled = false; minding(); wait(null); still = 0; told = false; actKey = '-';
  online = []; missed = ''; asking = false; booking = null; roadside = false; seeing = G.at; sel = null; result = null; demo = null; before = null; settled = 0; rolling = skidding = false; shake = 0; owed = 0; snap = true; camMode = 'chase';
  moments.clear(); moments.last = ''; side = 0; hazard = false; tryWx = null; airAt = -1; wxTold = 'clear'; if (!G.wx) G.wx = Wx.newSeed(); brights = teamDriving = catching = false; toldDriving = null; clockText = timerKey = '-';
  Object.assign(input, { steer: 0, gas: 0, brake: 0 }); Object.assign(gaze, { yaw: 0, tilt: 0 }); mine.trail.length = 0; skids.clear(); cars.clear(); own = null; nose = null; $('news').classList.remove('on');
  caller.reset(); cutVoice(); near0 = null; made = ''; missedAt = -9; dress(); resize(); showGear(); setTarget(); if (C) for (const d of C.drivers) if (d.id !== G.me) mate(d);
}
function play(n) { // open a saved game. Only now does it connect and show as online.
  wakeSound(); load(n); slot = n; save();
  if (G.code) link.open(G.code, G.me); else soloGoals();
  rest();
}
// keep: back from a screen that was opened from the home screen, so the truck rolls on and the list stays open
function goHome(keep) { drill = null; document.body.classList.remove('practice'); $('coach').hidden = true; slot = 0; link.close(); load(Saves.last()); if (keep !== true) { foldHome(); airAt = -1; arrival.start(hourOf(looks()), calm()); veil.style.zIndex = ''; } else stayHome(); drawHome(); show('home'); check(); }
function exit() { if (drill) return leavePractice(); report(true); save(); goHome(); }
const el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
homeScreen({ get slot() { return slot; }, get G() { return G; }, get drill() { return drill; }, get invited() { return invited; }, get server() { return server; }, set server(v) { server = v; }, get busy() { return busy; }, set busy(v) { busy = v; }, money, pretty, heardVersion, drawVersion, show, play: n => glide(() => play(n)), goHome, invite: g => invite(g), arrive: c => arrive(c), plain: e => plain(e), drawCrew: () => drawCrew(), leave() { slot = 0; link.close(); } }); // home.js has what it shows
const blank = () => load(0, { driver: Saves.game(Saves.last())?.driver || '', at: window.TAMARACK_PREVIEW || 'home' }); // a private preview can start in a new town
$('nSolo').onclick = () => { blank(); openSetup('solo'); }; $('nShared').onclick = () => { blank(); openSetup('new'); }; $('nJoin').onclick = () => openJoin('');
$('nBack').onclick = () => goHome(true); $('exit').onclick = exit; $('bExit').onclick = exit;

/* invites: a link with the company code after the # */
let invited = '';
const forget = () => { invited = ''; history.replaceState(null, '', location.pathname + location.search); };
function arrive(code) {
  const have = Saves.holding(code); if (have) { forget(); return play(have); }
  invited = code; if (Saves.free()) openJoin(code); else goHome();
}

/* start, join, crew */
let wasPaint = '';
function openSetup(mode) {
  setupFor = mode; const edit = mode === 'edit', hire = mode === 'hire'; wasPaint = G.paint;
  $('sTitle').textContent = hire ? 'Join ' + hire_name : edit ? 'Names and paint' : mode === 'share' ? 'Play with a teammate' : mode === 'new' ? 'New shared game' : 'New solo game'; $('sSub').textContent = hire ? 'Set up your driver and truck' : edit ? (G.code ? 'Everyone in the company sees these' : 'For this game') : mode === 'share' ? 'Your money and stats come along' : 'Start your trucking company';
  $('fCoBox').hidden = hire; $('fCo').required = !hire; $('fCo').value = hire ? '' : G.company; $('fDr').value = G.driver; $('fTr').value = G.truckName;
  for (const [i, b] of [...$('paint').children].entries()) b.setAttribute('aria-pressed', PAINT[i] === G.paint);
  $('sGo').textContent = edit ? 'Save' : mode === 'share' ? 'Create shared company' : 'Hit the road'; $('sErr').textContent = mode === 'share' && (G.job || G.hold || G.trailers.some(r => r.job)) ? 'Your current load, held load and any parked trailers are dropped. You pick a new load from the shared board.' : ''; $('sGo').disabled = false;
  show('setup');
}
let hire_name = '';
const back = () => roaming() ? openPause() : openBoard();
$('sBack').onclick = () => { if (busy) return; if (setupFor === 'hire') return openJoin(); if (!slot) { load(Saves.last()); return openFresh(); } if (G.paint !== wasPaint) { G.paint = wasPaint; dress(); } back(); };
$('jBack').onclick = () => { if (busy) return; if (invited) forget(); goHome(true); };
$('rename').onclick = () => openSetup('edit');
function enter(out, hired) { // switch to a shared company, in this slot or a free one
  const me = out.company.drivers.find(d => d.id === out.me); slot ||= Saves.free();
  G.code = out.code; G.me = out.me; G.pending = null; G.trailers = []; G.aim = null; G.hold = null; G.fleet = null; G.bought = 0; G.parts = G.trailer = G.art = G.designs = G.round = G.stop = null; G.owe = []; if (hired) G.spot = null; asking = false; G.odo = me.odo || 0; G.knocks = me.knocks || 0; if (hired) { G.time = out.company.clock?.m ?? START; G.kit = false; G.horn = me.horn || 'air'; G.engine = me.engine || 'stock'; G.wear = me.weird || []; } if (hired) { G.job = null; G.at = me.at; t = me.pos ? { x: me.pos[0], z: me.pos[1], h: me.pos[2], th: me.pos[3], v: 0, steer: 0, gear: 1, load: 0.6, solo: !!me.solo } : S.newTruck(me.at, (out.company.drivers.length - 1) % 2 ? -6 : 6); snap = true; showGear(); }
  takeCompany(out.company); forget(); link.open(G.code, G.me);
  if (hired) welcome(back);
}
$('form').onsubmit = async e => {
  e.preventDefault(); if (busy) return; document.activeElement?.blur(); scrollTo(0, 0); wakeSound();
  const n = { company: $('fCo').value.trim() || G.company || 'Two Brothers Freight', driver: $('fDr').value.trim() || 'Driver', truckName: $('fTr').value.trim() || 'Big Red', paint: G.paint, horn: G.horn, engine: G.engine };
  if (setupFor === 'edit' && G.code) { if (!link.send({ t: 'me', ...n })) { $('sErr').textContent = 'No connection right now. Try again in a moment.'; return; } return back(); }
  if (['hire', 'share', 'new'].includes(setupFor)) {
    busy = true; $('sGo').disabled = true; $('sErr').textContent = 'Connecting...';
    try {
      if (setupFor === 'hire') enter(await Net.join(joinCode, { ...n, world: worldList() }), true);
      else { const out = await Net.startCompany({ ...n, world: worldList(), solo: { money: G.money, runs: G.runs, perfect: G.perfect, at: G.at, odo: G.odo, time: G.time, cab: !!t.solo, knocks: G.knocks, dry: G.dry, breaks: G.breaks, fed: G.fed, rested: G.rested, earned: G.earned, tally: G.tally, badges: G.badges, mark: G.mark, goals: G.goals, weird: G.weird, wear: G.wear, hits: G.hits, reds: G.reds, wx: G.wx, hq: G.hq, fleet: G.fleet, ride: G.ride, first: G.first, look: G.look, parts: G.parts, trailer: G.trailer, art: G.art, designs: G.designs, round: G.round, rounds: G.rounds } }); const lost = G.job; G.job = null; enter(out, false); setTarget(); welcome(openBoard); if (lost) toast('Shared company created. Pick a load from the new board.', 4000); }
    } catch (err) { $('sErr').textContent = plain(err); $('sGo').disabled = false; }
    busy = false; return;
  }
  slot ||= Saves.free(); Object.assign(G, n); dress(); save(); if (!G.code) soloGoals(); welcome(rest);
};
const plain = err => /fetch|load failed|network|timed|abort|json|pattern/i.test(String(err.message || err.name)) ? 'Could not reach the company server. Check your signal and try again.' : err.message;
function openJoin(code = joinCode) { blank(); $('jCode').value = pretty(code); $('jErr').textContent = ''; $('jWho').replaceChildren(); $('jWhoBox').hidden = true; show('join'); if (code.length === 8) find(); }
async function find() {
  if (busy) return;
  const code = joinCode = $('jCode').value.toUpperCase().replace(Net.LETTERS, ''); $('jWhoBox').hidden = true;
  if (joinCode.length !== 8) { $('jErr').textContent = 'The code is 8 letters and numbers.'; return; }
  if (Saves.holding(joinCode)) return arrive(joinCode); // already in a slot
  $('jErr').textContent = 'Looking it up...';
  try {
    const c = await Net.lookUp(joinCode); if (slot || $('join').hidden || code !== joinCode) return; $('jErr').textContent = ''; $('jName').textContent = c.name; hire_name = c.name;
    const item = (name, sub, go) => { const b = document.createElement('button'), a = document.createElement('b'), s = document.createElement('span'); b.type = 'button'; b.className = 'load'; a.textContent = name; s.textContent = sub; b.append(a, s); b.onclick = go; return b; };
    $('jWho').replaceChildren(...(c.full ? [] : [item('I am a new driver', 'Set up name and truck', () => openSetup('hire'))]), ...c.drivers.map(d => item(`I am ${d.name}`, `Drives ${d.truckName}`, async () => { if (busy) return; busy = true; $('jErr').textContent = 'Connecting...'; try { enter(await Net.join(joinCode, { id: d.id }), true); } catch (err) { $('jErr').textContent = plain(err); } busy = false; })));
    $('jWhoBox').hidden = false;
  } catch (err) { $('jErr').textContent = plain(err); }
}
$('jForm').onsubmit = e => { e.preventDefault(); document.activeElement?.blur(); find(); };
async function invite(g) {
  const url = `${location.origin}${location.pathname}#${g.code}`, words = `Drive with me for ${g.company} in Tamarack Haul. Company code: ${pretty(g.code)}. Add it to your Home Screen, then enter the code there.`;
  try { if (navigator.share) await navigator.share({ title: 'Tamarack Haul', text: words, url }); else { await navigator.clipboard.writeText(words + ' ' + url); toast('Invite copied'); } } catch (e) { if (e.name !== 'AbortError') toast('Share this code: ' + pretty(g.code), 6000); }
}
$('bSend').onclick = $('cSend').onclick = () => invite(G);
$('team').onclick = () => { if (G.code) { if (!C) return toast('Waiting for signal'); drawCrew(); show('crew'); } else openSetup('share'); };
$('cBack').onclick = back;
$('cLeave').onclick = () => openManage(slot);
const ago = at => { const m = Math.round((Date.now() - at) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : `${Math.round(m / 1440)} d ago`; };
const runs = d => { const v = d.id === G.me ? VERSION : d.v || 0, top = Math.max(VERSION, newest || 0, ...C.drivers.map(q => q.v || 0)); return !v ? 'Version not known yet' : `Version ${v}, ${v < top ? 'needs the update' : 'up to date'}`; }; // so anyone can see whose phone is behind
function drawCrew() {
  $('cName').textContent = C.name; $('cSub').textContent = `${money(G.money)} in the bank, ${G.runs} delivered, ${G.perfect} perfect ${G.perfect === 1 ? 'dock' : 'docks'}, ${driven(companyOdo())} driven`; $('cCode').textContent = pretty(G.code);
  $('cDrivers').replaceChildren(...C.drivers.map(d => line([`${d.name}${d.id === G.me ? ' (you)' : ''}, ${online.includes(d.id) ? 'online' : 'offline'}`, `${d.runs} ${d.runs === 1 ? 'load' : 'loads'}, ${d.perfect} perfect, ${money(d.earned)}, ${driven(odoOf(d))}. Drives a ${truckOf(d.type).name}. ${runs(d)}`])));
  $('cLog').replaceChildren(...C.log.slice(0, 15).map(l => line([`${l.driver} ${l.what}`, (l.amount ? (l.amount > 0 ? '+' : '-') + money(Math.abs(l.amount)) + ', ' : '') + ago(l.at)])));
}
$('cb').onclick = () => { hideFacts(); $('cbs').classList.remove('deckOn'); $('cbs').hidden = !$('cbs').hidden; };
$('cbs').prepend(...CB.map((w, i) => { const b = document.createElement('button'); b.textContent = w; b.onclick = () => { $('cbs').hidden = true; toast(drill ? `You: ${w}` : link.send({ t: 'cb', i }) ? (online.length > 1 ? `You: ${w}` : 'Nobody else is on the road') : 'No signal'); }; return b; }));


/* ---------- voice messages on the CB (the microphone is in voice.js, the radio sound in sounds.js) ---------- */
// inbox: messages for this driver, oldest first. onAir: the one being fetched or played. listened: heard here, in case the server has not been told yet. unsent: a recording the server did not get. micOk: the phone will not ask for the microphone now.
let board = [], recent = [], spins = [], naming = null, sure = ''; // the soundboard, further down
let inbox = [], onAir = null, unsent = null, sending = false, micOk = false, quietTill = 0, micKey = ''; const listened = new Set(), mic = new Voice.Mic(Snd.hold, () => drawMic());
navigator.permissions?.query({ name: 'microphone' }).then(q => { micOk = q.state === 'granted'; q.onchange = () => { micOk = q.state === 'granted'; }; }).catch(() => { /* found out by asking */ });
function gotVoices(l) {
  for (const v of l) if (listened.has(v.id)) link.send({ t: 'heard', id: v.id }); else if (v.id !== onAir?.id && !inbox.some(q => q.id === v.id)) { inbox.push(v); if (G.voice && !G.sound) toast(`${v.name} sent a voice message. It plays when Sound is on.`, 4500); }
}
function heardVoice(v) { listened.add(v.id); link.send({ t: 'heard', id: v.id }); }
async function playVoices() { // every frame: plays the next one when nothing is in the way
  if (onAir) { if (Snd.airing() && (!G.sound || !G.voice)) Snd.hush(); return; }
  if (spins.length) spins = spins.filter(q => performance.now() < q.till);
  if (!(inbox.length || spins.length) || !slot || !G.voice || !Snd.running() || Snd.airing() || mic.busy || nap || !link.up || performance.now() < quietTill) return;
  if (spins.length) return playClip(spins.shift());
  const v = onAir = inbox[0], game = slot, code = G.code, mine = () => onAir === v && slot === game && G.code === code, later = ms => { onAir = null; quietTill = performance.now() + ms; };
  let got, clip; try { got = await Net.getVoice(code, G.me, v.id); } catch { if (mine()) later(5000); return; }
  if (!mine()) return; const blob = got && new Blob([got.bytes], { type: got.kind }); if (got) try { clip = await Snd.decode(got.bytes); } catch { /* a recording this phone cannot read is dropped */ }
  if (!mine()) return; if (mic.busy || nap) return later(500);
  if (!clip) { inbox.shift(); heardVoice(v); return later(0); }
  const old = Date.now() + offBy - v.at > 120000; toast(`${v.name} on the CB${old ? `, ${ago(v.at)}` : ''}`, clip.duration * 1000 + 900);
  Snd.radio(clip, all => { if (!mine()) return; if (all) { inbox.shift(); heardVoice(v); lately({ who: v.name, blob, secs: v.secs }); } later(all ? 900 : 1500); });
}
function dropVoices() { inbox = []; onAir = null; unsent = null; sending = false; listened.clear(); Snd.hush(); mic.cancel(); board = []; recent = []; spins = []; naming = null; sure = ''; } // another game is opened
// One recording from the microphone, or null when there is none and the driver has been told why.
async function takeOne() { try { const got = await mic.record(); micOk = true; return got; } catch (e) { if (e.name === 'Short') micOk = true; const blocked = e.name === 'NotAllowedError'; toast(e.name === 'Short' ? 'Too short. Wait for Talk now, then talk.' : blocked ? 'The microphone is blocked. Open iPhone Settings, Apps, Safari, Microphone and pick Ask. Then come back, tap Talk and Allow.' : 'The microphone did not work. Try again.', blocked ? 10000 : 5000); } return null; }

async function talk() {
  $('cbs').hidden = true; if (mic.busy || unsent || sending) return;
  if (!Voice.can()) return toast('This phone cannot record here'); if (!G.voice && !drill) return toast('Voice messages are off. Turn them on from the pause screen.', 4000);
  if (!drill) { if (!link.up || !C) return toast('No signal'); if (C.drivers.length < 2) return toast('Nobody else is in this company yet'); }
  if (!micOk && Math.abs(t.v) > 0.3) return toast('Stop first. Your phone will ask to use the microphone.', 4500);
  const game = slot, code = G.code, practice = drill, got = await takeOne();
  if (!got || slot !== game || G.code !== code || drill !== practice) return;
  if (practice) { practice.x.tape = got.blob; let clip; try { clip = await Snd.decode(await got.blob.arrayBuffer()); } catch { /* nothing to play */ } const over = () => { if (drill === practice) practice.x.talked = true; }; if (!clip || !G.sound) return over(); setTimeout(() => { if (drill !== practice) return; toast('This is how you sound on the CB', clip.duration * 1000 + 900); Snd.radio(clip, over); }, 300); return; }
  unsent = { ...got, key: Math.random().toString(36).slice(2, 12), code }; sendVoice();
}
async function sendVoice() {
  const m = unsent; if (!m || sending) return; sending = true; drawMic(); let why = '';
  try { await Net.sendVoice(m.code, G.me, m); } catch (e) { why = e.message || 'error'; }
  if (unsent !== m) return; sending = false; if (!why) { unsent = null; lately({ who: 'You', blob: m.blob, secs: m.secs }); const away = C ? C.drivers.filter(d => d.id !== G.me && !online.includes(d.id)).map(d => d.name) : []; toast(away.length ? `Sent. ${away.join(' and ')} will hear it next time.` : 'Sent', 3000); } drawMic();
}
function drawMic() { // the strip while recording and sending
  const s = mic.state || (sending ? 'send' : unsent ? 'stuck' : ''), left = Math.ceil(mic.left), forClip = !$('clips').hidden, key = s + left + forClip; if (key === micKey) return; micKey = key;
  $('mic').hidden = !s; document.body.classList.toggle('talking', !!s); $('mic').className = s; $('micSay').textContent = { wait: 'Get ready...', live: 'Talk now', send: 'Sending...', stuck: 'Not sent' }[s] || ''; $('micLeft').textContent = s === 'live' ? left : '';
  $('micGo').textContent = s === 'stuck' ? 'Try again' : forClip ? 'Done' : 'Send'; $('micGo').hidden = s === 'wait' || s === 'send'; $('micNo').hidden = s === 'send';
}
$('talk').onclick = talk; $('micGo').onclick = () => { if (mic.state) mic.send(); else sendVoice(); }; $('micNo').onclick = () => { if (mic.state) mic.cancel(); else { unsent = null; drawMic(); } };

/* ---------- the soundboard: each driver's own buttons. The server keeps them and passes a tap on to everyone who is on ---------- */
// board: this driver's buttons, { id, name, secs }. recent: messages sent or heard since the game was opened, newest first. spins: clips to play, each for a few seconds only, because nothing waits here. naming: what the name box is for, { id } for a button that exists or { blob, secs, key } for a new one. sure: the button whose Delete was tapped once.
const clipBytes = new Map(); // by company and id, so a clip is asked for once
function lately(q) { recent = [{ ...q, at: Date.now(), key: Math.random().toString(36).slice(2, 12) }, ...recent].slice(0, 5); if (!$('clips').hidden) drawClips(); }
async function clipSound(code, id) { const k = code + id; if (!clipBytes.has(k)) { const b = await Net.getClip(code, G.me, id); clipBytes.set(k, b); if (clipBytes.size > 60) clipBytes.delete(clipBytes.keys().next().value); } return Snd.decode(clipBytes.get(k).slice(0)); } // decoding uses up the bytes it is given
const clipSaid = m => m.from === G.me ? `You: ${m.label}${online.length > 1 ? '' : '. Nobody else is on right now.'}` : `${m.name}: ${m.label}`;
function gotClip(m) { if (!G.voice || nap) return; if (!G.sound) return toast(clipSaid(m), 3000); spins.push({ ...m, till: performance.now() + 15000 }); }
async function playClip(m) {
  onAir = m; const game = slot, code = G.code, mine = () => onAir === m && slot === game && G.code === code, over = () => { if (mine()) { onAir = null; quietTill = performance.now() + 300; } };
  let clip; try { clip = await clipSound(code, m.id); } catch { return over(); }
  if (!mine()) return; if (mic.busy || nap || !G.voice || !Snd.running()) return over();
  toast(clipSaid(m), clip.duration * 1000 + 900); Snd.radio(clip, over);
}
/* on the CB, while driving */
function drawDeck() {
  const l = drill ? [{ id: 'try', name: 'My clip' }] : board;
  $('deckSay').textContent = l.length ? '' : 'No buttons yet. Stop the truck and tap Edit to add one.';
  $('deck').replaceChildren(...l.map(q => { const b = el('button', '', q.name); b.onclick = () => tapClip(q); return b; }));
}
function tapClip(q) {
  $('cbs').hidden = true; if (!drill) { if (!link.send({ t: 'clip', id: q.id })) toast('No signal'); return; }
  const d = drill, over = () => { if (drill === d) d.x.clipped = true; }; if (!d.x.tape || !G.sound) return over();
  d.x.tape.arrayBuffer().then(Snd.decode).then(clip => { if (drill !== d) return; toast('You: My clip', clip.duration * 1000 + 900); Snd.radio(clip, over); }).catch(over);
}
$('deckOpen').onclick = () => { if (!drill && !G.voice) { $('cbs').hidden = true; return toast('Voice messages are off. Turn them on from the pause screen.', 4000); } $('cbs').classList.add('deckOn'); drawDeck(); };
$('deckBack').onclick = () => $('cbs').classList.remove('deckOn');
$('deckEdit').onclick = () => { if (drill) return toast('In your own games, this is where you add buttons'); if (Math.abs(t.v) > 0.3) return toast('Stop the truck to edit your soundboard'); if (!link.up) return toast('No signal'); openClips(); };
/* the edit screen, only when stopped */
function openClips() { naming = null; sure = ''; show('clips'); drawClips(); $('clips').scrollTop = 0; }
const length = secs => `${Math.max(1, Math.round(secs))} sec`;
function drawClips() {
  const full = board.length >= Voice.CLIPS, row = (name, note, ...bs) => { const r = el('div', 'clip'), p = el('p'), d = el('div'); p.append(el('b', '', name), el('span', '', note)); d.append(...bs); r.append(p, d); return r; }, btn = (text, cls, f, off) => { const b = el('button', cls, text); b.onclick = f; b.disabled = !!off; return b; };
  $('clSub').textContent = `${board.length} of ${Voice.CLIPS} buttons used`; $('clName').hidden = !naming; $('clMain').hidden = !!naming; $('clHear').hidden = !naming?.blob;
  $('clList').replaceChildren(...board.map(q => row(q.name, length(q.secs), btn('Listen', '', () => listen(() => clipSound(G.code, q.id))), btn('Rename', '', () => nameIt({ id: q.id }, q.name)), btn(sure === q.id ? 'Sure?' : 'Delete', sure === q.id ? 'sure' : '', () => {
    if (sure !== q.id) { sure = q.id; return drawClips(); } sure = ''; if (!link.send({ t: 'board', do: 'drop', id: q.id })) toast('No signal'); drawClips();
  }))));
  $('clRec').disabled = full; $('clNew').replaceChildren(...recent.map(q => row(q.who, `${length(q.secs)}, ${ago(q.at)}`, btn('Listen', '', () => listen(async () => Snd.decode(await q.blob.arrayBuffer()))), btn('Save', 'save', () => nameIt({ blob: q.blob, secs: q.secs, key: q.key }), full))));
  $('clHint').textContent = full ? 'Your soundboard is full. Delete a button to add another.' : recent.length ? 'Those are the last messages you sent or heard.' : 'Voice messages you send or hear while you play show up here too, so you can save them.';
}
async function listen(get) { // only on this phone
  wakeSound(); if (mic.busy) return; if (!G.sound) return toast('Sound is off'); let clip; try { clip = await get(); } catch { return toast('That did not play. Try again.'); }
  if (!$('clips').hidden && !mic.busy) Snd.radio(clip, () => {});
}
function nameIt(what, name = '') { sure = ''; naming = what; $('clText').value = name; $('clErr').textContent = ''; $('clKeep').disabled = false; drawClips(); $('clips').scrollTop = 0; $('clText').focus(); }
async function recordClip() {
  if (mic.busy || unsent || sending) return; if (!Voice.can()) return toast('This phone cannot record here');
  Snd.hush(); const code = G.code, got = await takeOne(); if (!got || G.code !== code || $('clips').hidden) return; nameIt({ ...got, key: Math.random().toString(36).slice(2, 12) });
}
async function keepClip() {
  const n = naming, name = $('clText').value.trim(), say = s => { if (naming === n) { $('clErr').textContent = s; $('clKeep').disabled = false; } }; if (!n) return; if (!name) return say('Give it a name first.');
  $('clKeep').disabled = true; $('clErr').textContent = '';
  if (n.id) { if (!link.send({ t: 'board', do: 'name', id: n.id, name })) return say('No signal. Try again.'); } else try { await Net.saveClip(G.code, G.me, n, name); } catch (e) { return say(e.said ? e.message : 'No signal. Try again.'); }
  recent = recent.filter(q => q.key !== n.key); if (naming !== n) return; naming = null; $('clText').blur(); drawClips(); toast(n.id ? 'Renamed' : 'Saved to your soundboard');
}
$('clRec').onclick = recordClip; $('clKeep').onclick = keepClip; $('clText').oninput = () => { $('clErr').textContent = ''; }; $('clText').onkeydown = e => { if (e.key === 'Enter') keepClip(); };
$('clHear').onclick = () => { const n = naming; if (n?.blob) listen(async () => Snd.decode(await n.blob.arrayBuffer())); };
$('clNo').onclick = () => { naming = null; Snd.hush(); drawClips(); }; $('clBack').onclick = () => { mic.cancel(); Snd.hush(); wakeSound(); show(null); };

document.addEventListener('visibilitychange', () => { if (document.hidden) { mic.cancel(); cutVoice(); if (playing && !tour) openPause(); Snd.sleep(); if (slot) save(); if (slot && G.code) { report(true); link.hang(); } } else if (tour) { wakeSound(); stayAwake(); } else if (!slot) check(); else if (G.code && !link.stopped) link.dial(); });
addEventListener('online', () => { if (slot) link.dial(); else check(); });
addEventListener('pagehide', save);
addEventListener('hashchange', () => location.reload()); // an invite opened in a tab that already has the game

/* ---------- on-screen info ---------- */
const mapX = $('map').getContext('2d'), atlasX = $('atlasMap').getContext('2d'), SPOT = '#1f6fd6', ROUTE = '#2f8cff';
const heading = () => C ? C.drivers.filter(d => d.id !== G.me && d.spot && online.includes(d.id)) : []; // teammates on the road with a spot picked
const roadPath = S.EDGES.map(e => { const p = new Path2D(); e.pts.forEach((q, i) => { if (i % 3 === 0 || i === e.pts.length - 1) p.lineTo(q.x, q.z); }); return { e, p, x0: Math.min(...e.pts.map(q => q.x)), x1: Math.max(...e.pts.map(q => q.x)), z0: Math.min(...e.pts.map(q => q.z)), z1: Math.max(...e.pts.map(q => q.z)) }; });
const WATER = new Path2D(); for (const l of [SHORE, ISLE]) { l.forEach(([x, z], i) => i ? WATER.lineTo(x, z) : WATER.moveTo(x, z)); WATER.closePath(); } // the Mississippi, with Arsenal Island left out
function paintMap(c, W, H, cx, cz, k, dot, only = '', turn = 0, low = 0.5) { // center, pixels per meter, marker size, and the one kind of place to show (SEEKS). You, teammates and where you are headed always show. turn: how far the map is turned, low: how far down the center sits
  const cos = Math.cos(turn), sin = Math.sin(turn), mx = W / 2, my = H * low, at = (x, z) => [mx + ((x - cx) * cos - (z - cz) * sin) * k, my + ((x - cx) * sin + (z - cz) * cos) * k], reach = turn ? Math.hypot(W, H) / k : 0, hx = reach || W / 2 / k, hz = reach || H / 2 / k;
  const roads = () => c.setTransform(cos * k, sin * k, -sin * k, cos * k, mx - (cx * cos - cz * sin) * k, my - (cx * sin + cz * cos) * k);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); roads(); if (cx - hx < -22800 && cz - hz < -4700) { c.fillStyle = 'rgba(74, 148, 172, 0.42)'; c.fill(WATER, 'evenodd'); } c.lineCap = c.lineJoin = 'round';
  for (const pass of [0, 1]) for (const r of roadPath) { if (r.x1 < cx - hx || r.x0 > cx + hx || r.z1 < cz - hz || r.z0 > cz + hz) continue; const big = r.e.kind === 'interstate', small = ['street', 'lane', 'local'].includes(r.e.kind); if (pass !== (small ? 0 : 1)) continue; c.strokeStyle = big ? '#c8322b' : small ? '#c3cbc7' : '#7f8b86'; c.lineWidth = Math.max(big ? 24 : small ? 11 : 16, (big ? 6 : small ? 2.5 : 4.5) * dot / 10 / k); c.stroke(r.p); }
  if (way) { // the way there, white underneath so it stands out from the roads
    for (const [wide, least, color] of [[19, 7.5, '#fff'], [13, 4.8, ROUTE]]) { c.lineWidth = Math.max(wide, least * dot / 10 / k); c.strokeStyle = color; way.legs.forEach((l, i) => { if (i && i < way.legs.length - 1) return c.stroke(roadPath[l.e.i].p); const lo = Math.min(l.from, l.to), hi = Math.max(l.from, l.to); c.beginPath(); if (!i) c.moveTo(t.x, t.z); const p = l.e.pts.filter(q => q.s > lo && q.s < hi); if (l.d < 0) p.reverse(); for (const q of p) c.lineTo(q.x, q.z); c.stroke(); }); }
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  const next = held(), goal = G.job ? goalOf(G.job) : next && siteOf(next.from);
  for (const r of lot()) { const aim = t.solo && r.id === G.aim; if (only && only !== 'trailer' && !aim) continue; const m = S.trailerAt(S.asParked(r), -5.5); let [x, y] = at(m.x, m.z); if (x < 0 || y < 0 || x > W || y > H) { if (!aim) continue; x = S.clamp(x, dot * 1.2, W - dot * 1.2); y = S.clamp(y, dot * 1.2, H - dot * 1.2); } c.save(); c.translate(x, y); c.rotate(Math.PI - r.h + turn); c.fillStyle = aim ? '#f0651f' : r.job ? '#e8a317' : '#9aa6a1'; c.strokeStyle = '#fff'; c.lineWidth = dot * 0.4; c.beginPath(); c.rect(-dot * 0.5, -dot * 1.05, dot, dot * 2.1); c.stroke(); c.fill(); c.restore(); }
  for (const s of S.ALL) { const on = goal === s; if (only && only !== kindOf(s) && !on) continue; const p = S.toWorld(s, 0, 25); let [x, y] = at(p.x, p.z); const off = x < 0 || y < 0 || x > W || y > H; if (off && !on) continue; if (on) { x = S.clamp(x, dot * 1.2, W - dot * 1.2); y = S.clamp(y, dot * 1.2, H - dot * 1.2); } c.fillStyle = on ? '#f0651f' : '#0a6248'; c.strokeStyle = '#fff'; c.lineWidth = dot * 0.25; c.beginPath(); c.arc(x, y, on ? dot * 1.15 : dot * 0.75, 0, 7); c.stroke(); c.fill(); }
  if (!only || only === 'pump') for (const s of S.PUMPS) { const p = S.toWorld(s, 0, 25), [x, y] = at(p.x, p.z), r = dot * 0.95; if (x < -r || y < -r || x > W + r || y > H + r) continue; c.fillStyle = '#17231f'; c.strokeStyle = '#fff'; c.lineWidth = dot * 0.25; c.beginPath(); c.roundRect(x - r, y - r, r * 2, r * 2, r * 0.4); c.stroke(); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - r * 0.5, y - r * 0.6, r * 0.7, r * 1.2); c.fillStyle = '#17231f'; c.fillRect(x - r * 0.35, y - r * 0.42, r * 0.4, r * 0.36); c.strokeStyle = '#fff'; c.lineWidth = r * 0.17; c.beginPath(); c.moveTo(x + r * 0.2, y); c.lineTo(x + r * 0.55, y); c.lineTo(x + r * 0.55, y - r * 0.45); c.stroke(); } // truck stops
  if (!only || only === 'rest') for (const s of S.RESTS) { const p = S.toWorld(s, 0, 25), [x, y] = at(p.x, p.z), r = dot * 0.85; if (x < -r || y < -r || x > W + r || y > H + r) continue; c.fillStyle = '#2c5a8a'; c.strokeStyle = '#fff'; c.lineWidth = dot * 0.25; c.beginPath(); c.roundRect(x - r, y - r, r * 2, r * 2, r * 0.4); c.stroke(); c.fill(); c.lineWidth = r * 0.24; c.beginPath(); c.moveTo(x - r * 0.62, y - r * 0.3); c.lineTo(x + r * 0.62, y - r * 0.3); c.moveTo(x - r * 0.24, y - r * 0.3); c.lineTo(x - r * 0.5, y + r * 0.55); c.moveTo(x + r * 0.24, y - r * 0.3); c.lineTo(x + r * 0.5, y + r * 0.55); c.stroke(); } // rest areas: a picnic table
  if (!only || only === 'hq') { const p = S.toWorld(S.BASE, 0, 25), [x, y] = at(p.x, p.z), r = dot * 1.05; if (x > -r && y > -r && x < W + r && y < H + r) { c.fillStyle = '#c8322b'; c.strokeStyle = '#fff'; c.lineWidth = dot * 0.28; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y - r * 1.15); c.lineTo(x + r * 1.15, y - r * 0.1); c.lineTo(x + r * 0.8, y - r * 0.1); c.lineTo(x + r * 0.8, y + r * 0.9); c.lineTo(x - r * 0.8, y + r * 0.9); c.lineTo(x - r * 0.8, y - r * 0.1); c.lineTo(x - r * 1.15, y - r * 0.1); c.closePath(); c.stroke(); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - r * 0.22, y + r * 0.2, r * 0.44, r * 0.7); } } // the headquarters
  const flagAt = (p, color, edge) => { let [x, y] = at(p.x, p.z); if (x < 0 || y < 0 || x > W || y > H) { if (!edge) return; x = S.clamp(x, dot * 1.7, W - dot * 1.7); y = S.clamp(y, dot * 3.5, H - dot * 0.6); } c.fillStyle = color; c.strokeStyle = '#fff'; c.lineWidth = dot * 0.4; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - dot * 0.4, y - dot, x - dot, y - dot * 1.2, x - dot, y - dot * 1.9); c.arc(x, y - dot * 1.9, dot, Math.PI, 0); c.bezierCurveTo(x + dot, y - dot * 1.2, x + dot * 0.4, y - dot, x, y); c.stroke(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - dot * 1.9, dot * 0.38, 0, 7); c.fill(); };
  if (myRound()) houses().forEach((s, i) => { const [x, y] = at(s.step.x, s.step.z), r = dot * (i === stopAt()?.i ? 1.5 : 1.25), done = !toDo(i); if (x < -r || y < -r || x > W + r || y > H + r) return; c.fillStyle = done ? '#8fa39b' : ROUTE; c.strokeStyle = '#fff'; c.lineWidth = dot * 0.35; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.fill(); c.strokeStyle = c.fillStyle = '#fff'; if (done) { c.lineWidth = r * 0.28; c.beginPath(); c.moveTo(x - r * 0.45, y + r * 0.02); c.lineTo(x - r * 0.1, y + r * 0.38); c.lineTo(x + r * 0.5, y - r * 0.34); c.stroke(); } else { c.font = `900 ${r * 1.35}px Overpass, Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i + 1, x, y + r * 0.1); c.textBaseline = 'alphabetic'; } }); // the houses of a parcel route
  for (const q of heading()) flagAt(q.spot, q.paint, false); if (G.spot) flagAt(G.spot, SPOT, true);
  for (const q of mates.values()) if (q.now) { const [ax, ay] = at(q.now.x, q.now.z), x = S.clamp(ax, dot, W - dot), y = S.clamp(ay, dot, H - dot); c.fillStyle = q.d.paint; c.globalAlpha = live(q) ? 1 : 0.5; c.strokeStyle = '#fff'; c.lineWidth = dot * 0.4; c.beginPath(); c.arc(x, y, dot * 0.85, 0, 7); c.stroke(); c.fill(); c.globalAlpha = 1; }
  c.save(); c.translate(...at(t.x, t.z)); c.rotate(Math.PI - t.h + turn); c.fillStyle = '#17231f'; c.strokeStyle = '#fff'; c.lineWidth = dot * 0.3; c.beginPath(); c.moveTo(0, -dot * 1.4); c.lineTo(dot, dot * 1.1); c.lineTo(-dot, dot * 1.1); c.closePath(); c.stroke(); c.fill(); c.restore();
  return { X: x => at(x, 0)[0], Y: z => at(0, z)[1] }; // for a map that is not turned
}
// The small map: ahead is up, the truck sits low, and it shows more road the faster you go.
let reachOf = 1; const drawMap = () => { reachOf += (1 - 0.45 * S.clamp((Math.abs(t.v) - 6) / 20, 0, 1) - reachOf) * 0.04; paintMap(mapX, 312, 288, t.x, t.z, 1.08 * reachOf, 15, '', t.h - Math.PI, 0.7); };
function drawAtlas() {
  const el = $('atlasMap'), d = Math.min(devicePixelRatio, 2), W = el.width = el.clientWidth * d, H = el.height = el.clientHeight * d;
  if (!W || !H) return; findWay(); if (!chart) chart = near(); const k = chart.k * d, wide = chart.k < whole().k * 2.2;
  const { X, Y } = paintMap(atlasX, W, H, chart.x, chart.z, k, 8 * d, seek);
  if (sel?.at) { const x = X(sel.at.x), y = Y(sel.at.z); atlasX.strokeStyle = SPOT; atlasX.lineWidth = 3 * d; atlasX.beginPath(); atlasX.arc(x, y, 15 * d, 0, 7); atlasX.stroke(); }
  const halo = getComputedStyle(document.documentElement).getPropertyValue('--m-land') || '#e3eee0', used = [], put = (text, x, y, size, color) => { if (x < -16 * d || x > W + 16 * d) return; /* a name belongs to its place, never to the edge of the map */ atlasX.font = `900 ${size * d}px Overpass, Arial`; const w = atlasX.measureText(text).width, a = S.clamp(x, w / 2 + 6 * d, W - w / 2 - 6 * d), q = [a - w / 2, y - size * d, a + w / 2, y + 4 * d]; if (used.some(u => q[0] < u[2] && q[2] > u[0] && q[1] < u[3] && q[3] > u[1]) || y < size * d || y > H) return; used.push(q); atlasX.textAlign = 'center'; atlasX.lineWidth = 4 * d; atlasX.strokeStyle = halo; atlasX.strokeText(text, a, y); atlasX.fillStyle = color; atlasX.fillText(text, a, y); };
  if (myRound()) for (const s of houses()) { const x = X(s.step.x), y = Y(s.step.z); used.push([x - 13 * d, y - 13 * d, x + 13 * d, y + 13 * d]); } // no street name over a house number
  for (const q of mates.values()) if (q.now) put(q.d.name, X(q.now.x), Y(q.now.z) - 13 * d, 14, '#17231f');
  for (const r of lot()) if ((r.job || !S.inYard(r.x, r.z)) && (!seek || seek === 'trailer' || (t.solo && r.id === G.aim))) put(cargoOf(r), X(r.x), Y(r.z) - 13 * d, 12, r.id === G.aim ? '#b8440b' : '#7a5608');
  const goal = (G.job && goalOf(G.job).id) || held()?.from; for (const s of [...S.ALL].sort((a, b) => (b.id === goal) - (a.id === goal))) { if (((seek && seek !== kindOf(s)) || (wide && !seek)) && s.id !== goal) continue; /* from far away only the towns have names */ const p = S.toWorld(s, 0, 25); put(s.name, X(p.x), Y(p.z) + 24 * d, 13, s.id === goal ? '#b8440b' : '#0a6248'); }
  if ((!seek && !wide) || seek === 'pump') for (const s of S.PUMPS) { const p = S.toWorld(s, 0, 25); put(s.name, X(p.x), Y(p.z) + 24 * d, 12, '#17231f'); }
  if (!seek || seek === 'rest') { const s = S.RESTS[0], p = S.toWorld(s, 0, 25); put('Rest area', X(p.x), Y(p.z) + 24 * d, 12, '#2c5a8a'); const o = S.RESTS.find(q => q.view), q = S.toWorld(o, 0, 25); if (!wide || seek) put(o.name, X(q.x), Y(q.z) + 24 * d, 12, '#2c5a8a'); }
  if (!seek || seek === 'hq') { const p = S.toWorld(S.BASE, 0, 25); put('Headquarters', X(p.x), Y(p.z) + 24 * d, 13, '#a3261f'); }
  if (wide) put('PRINCETON', X(S.TOWN.x + 150), Y(S.TOWN.z - 340), 18, '#17231f'), put('TIMBER RIDGE', X(S.TOWN.x + 1600), Y(S.TOWN.z + 2560), 14, '#17231f'), put('HENNEPIN', X(S.TOWN.x + 2900), Y(S.TOWN.z + 2900), 14, '#17231f'), put('WYANET', X(-5050), Y(-700), 14, '#17231f'), put('SHEFFIELD', X(-8372), Y(480), 14, '#17231f'), put('ANNAWAN', X(-11864), Y(-560), 14, '#17231f'), put('ATKINSON', X(-14171), Y(-1380), 14, '#17231f'), put('GENESEO', X(-17140), Y(-4300), 14, '#17231f'), all('labels').forEach(([name, x, z]) => put(name, X(x), Y(z), 14, '#17231f')); else { const named = new Set(); for (const e of [...S.EDGES].sort((a, b) => b.len - a.len)) { if (named.has(e.label)) continue; const m = e.pts[e.pts.length >> 1], x = X(m.x), y = Y(m.z); if (x < 0 || y < 0 || x > W || y > H) continue; named.add(e.label); put(e.label, x, y + 4 * d, 12, '#4a5752'); } }
  $('aZoom').textContent = wide ? 'Zoom in' : 'Whole region'; drawPick();
}
/* the full map: drag, pinch, and tap a place for directions */
let chart = null, sel = null, redraw = 0; // chart: the middle of the map and its zoom, in screen pixels per meter. sel: what was tapped
const LAND = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity }; for (const e of S.EDGES) for (const p of e.pts) { LAND.x0 = Math.min(LAND.x0, p.x); LAND.x1 = Math.max(LAND.x1, p.x); LAND.z0 = Math.min(LAND.z0, p.z); LAND.z1 = Math.max(LAND.z1, p.z); } // how far the roads reach, so the full map grows with them
const fit = (w, h) => { const el = $('atlasMap'); return Math.min(el.clientWidth / w, el.clientHeight / h) * 0.94; };
const near = () => ({ x: t.x, z: t.z, k: fit(840, 660) }), whole = () => ({ x: (LAND.x0 + LAND.x1) / 2, z: (LAND.z0 + LAND.z1) / 2 - 120, k: fit(LAND.x1 - LAND.x0 + 1100, LAND.z1 - LAND.z0 + 1325) }); // all the roads, with room for the names above the towns
const soon = () => { cancelAnimationFrame(redraw); redraw = requestAnimationFrame(drawAtlas); };
function openAtlas() { sel = null; chart = null; seek = ''; endSure = false; drawKinds(); show('atlas'); if (myRound()) { const l = houses().map(s => s.step), far = Math.min(...l.map(p => Math.hypot(p.x - t.x, p.z - t.z))); showOnMap(far < 500 ? [t, ...l] : l, 2.4); } else drawAtlas(); }
const roadTo = p => { const s = S.spotPlace(p); return S.inLot(t.x, t.z) === s ? 0 : S.route(t, s).left; }; // meters by road
const awayFrom = p => { const m = roadTo(p); return m < 60 ? 'Right here' : `${(m / 1609 * 4).toFixed(1)} mi away`; };
function tapMap(px, py) {
  const el = $('atlasMap'), sx = p => (p.x - chart.x) * chart.k + el.clientWidth / 2, sy = p => (p.z - chart.z) * chart.k + el.clientHeight / 2; let best = null, gap = 28;
  const near = (at, kind, more, lift = 0) => { const d = Math.hypot(sx(at) - px, sy(at) - lift - py); if (d < gap) { gap = d; best = { at: { x: at.x, z: at.z }, kind, ...more }; } };
  const goal = G.job ? goalOf(G.job).id : held()?.from, on = (kind, headed) => !seek || seek === kind || headed; // only what the map shows can be tapped
  for (const s of S.ALL) if (on(kindOf(s), s.id === goal)) near(S.toWorld(s, 0, 25), 'depot', { id: s.id }); if (on('pump')) for (const s of S.PUMPS) near(S.toWorld(s, 0, 25), 'pump', { id: s.id }); if (on('rest')) for (const s of S.RESTS) near(S.toWorld(s, 0, 25), 'rest', { id: s.id }); if (on('hq')) near(S.toWorld(S.BASE, 0, 25), 'hq'); for (const r of lot()) if (r.id !== 'left' && on('trailer', t.solo && r.id === G.aim) && (r.job || !S.inYard(r.x, r.z))) near(S.trailerAt(S.asParked(r), -5.5), 'trailer', { id: r.id });
  for (const q of mates.values()) if (q.now && live(q)) near(q.now, 'mate', { id: q.d.id }); for (const d of heading()) near(d.spot, 'flag', { id: d.id }, 15);
  if (myRound()) houses().forEach((s, i) => near(s.step, 'house', { i })); if (!best) { const p = S.spotAt(chart.x + (px - el.clientWidth / 2) / chart.k, chart.z + (py - el.clientHeight / 2) / chart.k); best = p ? { at: p, kind: 'road' } : { kind: 'low' }; }
  sel = best; drawAtlas();
}
/* nearest places: one kind at a time, in a list with the nearest first */
const SEEKS = [['', 'All'], ['pump', 'Gas stations'], ['rest', 'Rest areas'], ['depot', 'Depots'], ['corn', 'Corn places'], ['hq', 'Headquarters'], ['trailer', 'Parked trailers'], ['mate', 'Teammates']];
const NONE = { trailer: 'No parked trailers right now', mate: 'No teammates are on right now' };
const kindOf = s => s.thru ? 'corn' : 'depot';
let seek = ''; // the kind being looked for, '' for all
function found(kind) { // every place of a kind: what a tap on it would pick, a name, a line about it and the way there by road
  const job = G.job && goalOf(G.job).id, next = held()?.from, out = [], add = (at, pick, name, sub, p) => out.push({ key: `${pick.kind} ${pick.id || ''}`, pick: { at: { x: at.x, z: at.z }, ...pick }, name, sub, left: p ? roadTo(p) : Infinity });
  const yard = (s, pick, sub) => add(S.toWorld(s, 0, 25), pick, s.name, sub, S.spotAt(s.ix, s.iz));
  if (kind === 'pump') for (const s of S.PUMPS) yard(s, { kind: 'pump', id: s.id }, s.place);
  if (kind === 'rest') for (const s of S.RESTS) yard(s, { kind: 'rest', id: s.id }, s.view ? `${s.place}, by the river` : `For trucks on ${s.place}`);
  if (kind === 'depot' || kind === 'corn') for (const s of S.ALL) if (kindOf(s) === kind) yard(s, { kind: 'depot', id: s.id }, s.id === job ? 'Your delivery' : s.id === next ? 'Your next pickup' : s.id === 'farm' ? 'Fills corn trailers' : s.thru ? 'Buys the corn' : s.place || 'Tamarack Loop');
  if (kind === 'hq') yard(S.BASE, { kind: 'hq' }, S.BASE.place);
  if (kind === 'trailer') for (const r of lot()) if (r.id !== 'left' && (r.job || !S.inYard(r.x, r.z))) { const s = S.inLot(r.x, r.z); add(S.trailerAt(S.asParked(r), -5.5), { kind: 'trailer', id: r.id }, cargoOf(r), `${s ? 'At ' + s.name : 'On ' + S.nearestRoad(r.x, r.z, null, 0, r.up).e.label}`, S.spotAt(r.x, r.z)); }
  if (kind === 'mate') for (const q of mates.values()) if (q.now && live(q)) { const p = S.spotAt(q.now.x, q.now.z); add(q.now, { kind: 'mate', id: q.d.id }, q.d.name, p ? `On ${S.spotPlace(p).name}`.replace(/^On (?=Headquarters)/, 'At ') : '', p); }
  return out.sort((a, b) => a.left - b.left);
}
// Moves the map so these points sit in the part that no card or button covers.
function showOnMap(points, most = near().k) { // most: how close it may get
  drawPick(); const el = $('atlasMap'), W = el.clientWidth, H = el.clientHeight, card = $('aPick').getBoundingClientRect(), wide = innerWidth > innerHeight, x0 = wide ? card.right : 0, y0 = $('aKinds').getBoundingClientRect().bottom, y1 = wide ? $('atlasBar').getBoundingClientRect().top : card.top;
  const xs = points.map(p => p.x), zs = points.map(p => p.z), lo = [Math.min(...xs), Math.min(...zs)], hi = [Math.max(...xs), Math.max(...zs)];
  const k = S.clamp(Math.min(Math.max(60, W - x0 - 110) / (hi[0] - lo[0] || 1), Math.max(40, y1 - y0 - 80) / (hi[1] - lo[1] || 1)), whole().k * 0.6, most);
  chart = { k, x: (lo[0] + hi[0]) / 2 - ((x0 + W) / 2 - W / 2) / k, z: (lo[1] + hi[1]) / 2 - ((y0 + y1) / 2 - H / 2) / k }; drawAtlas();
}
function lookFor(kind) { if ($('atlas').hidden) openAtlas(); seek = kind; sel = null; drawKinds(); $('aRows').scrollTop = 0; if (kind) showOnMap([t, ...found(kind).slice(0, 3).map(q => q.pick.at)]); else drawAtlas(); }
function drawKinds() {
  if (!$('aKinds').children.length) $('aKinds').replaceChildren(...SEEKS.map(([id, name]) => { const b = el('button', '', name); b.type = 'button'; b.dataset.kind = id; b.onclick = () => { wakeSound(); lookFor(id); }; return b; }));
  for (const b of $('aKinds').children) { const on = b.dataset.kind === seek; b.setAttribute('aria-pressed', on); if (on) { const box = $('aKinds'); if (!seek) box.scrollLeft = 0; else if (b.offsetLeft < box.scrollLeft + 20 || b.offsetLeft + b.offsetWidth > box.scrollLeft + box.clientWidth - 20) box.scrollLeft = b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2; } }
}
const rowsOf = new Map(); // rows are kept and changed in place, so one never disappears under a finger
function drawRows() {
  const box = $('aRows'), list = seek && !sel ? found(seek) : []; box.hidden = !list.length; if (box.hidden) { box.replaceChildren(); return list; }
  const rows = list.map(q => { let b = rowsOf.get(q.key); if (!b) { b = el('button', ''); b.type = 'button'; b.append(el('b', ''), el('em', ''), el('span', '')); rowsOf.set(q.key, b); } const far = q.left === Infinity ? '' : q.left < 60 ? 'Right here' : `${(q.left / 1609 * 4).toFixed(1)} mi`; [q.name, far, q.sub].forEach((v, i) => { if (b.children[i].textContent !== v) b.children[i].textContent = v; }); b.onclick = () => { wakeSound(); sel = q.pick; showOnMap([q.pick.at]); }; return b; });
  if (rows.length !== box.children.length || rows.some((b, i) => box.children[i] !== b)) box.replaceChildren(...rows); return list;
}
let pickKey = '';
function drawPick() { // the card at the bottom of the full map
  const acts = [], list = drawRows(), run = myRound(); let name, sub = ''; const go = (p, text = 'Go here') => { if (p) acts.push([text, () => { goTo(p); show(null); toast(`Directions to ${spotOf().name}`, 3000); }, true]); };
  const r = sel?.kind === 'trailer' && lot().find(q => q.id === sel.id), m = sel?.kind === 'mate' && mates.get(sel.id), f = sel?.kind === 'flag' && heading().find(d => d.id === sel.id);
  if (sel?.kind === 'house' && run) { const s = houses()[sel.i], open = toDo(sel.i); name = `Stop ${sel.i + 1}, ${s.street}`; sub = open ? awayFrom(S.spotAt(s.curb.x, s.curb.z) || s.curb) : 'Delivered'; if (open && stopAt()?.i !== sel.i) acts.push(['Go here next', () => { G.stop = { n: run.n, i: sel.i }; goTo(null); save(); show(null); toast(`Next up, stop ${sel.i + 1}`, 2500); }, true]); }
  else if (sel?.kind === 'depot') { const s = siteOf(sel.id), p = S.spotAt(s.ix, s.iz); name = s.name; sub = awayFrom(p); if (S.inYard(t.x, t.z) !== s) go(p); acts.push(['See loads', () => openLoads(s.id)]); }
  else if (sel?.kind === 'pump') { const s = S.PUMPS.find(q => q.id === sel.id), p = S.spotAt(s.ix, s.iz); name = s.name; sub = `Fuel, repairs and food, ${awayFrom(p).toLowerCase()}`; if (S.inStop(t.x, t.z) !== s) go(p); }
  else if (sel?.kind === 'rest') { const s = S.RESTS.find(q => q.id === sel.id), p = S.spotAt(s.ix, s.iz); name = s.name; sub = `${s.place}, snacks and a quiet place to nap, ${awayFrom(p).toLowerCase()}`; if (S.inRest(t.x, t.z) !== s) go(p); }
  else if (sel?.kind === 'hq') { const p = S.spotAt(S.BASE.ix, S.BASE.iz); name = 'Headquarters'; sub = `Couch, coffee and chili, ${awayFrom(p).toLowerCase()}${chiliNote()}`; if (!S.inBase(t.x, t.z)) go(p); }
  else if (r) { const p = S.spotAt(r.x, r.z); name = cargoOf(r); sub = `${r.job ? `Going to ${siteOf(r.job.to).name}` : 'Parked'}${p ? ', ' + awayFrom(p).toLowerCase() : ''}`; if (t.solo) acts.push(['Go and hitch it', () => { G.aim = r.id; goTo(null); save(); show(null); }, true]); else go(p); }
  else if (m?.now) { const p = S.spotAt(m.now.x, m.now.z); name = m.d.name; sub = p ? `On ${S.spotPlace(p).name}, ${awayFrom(p).toLowerCase()}` : ''; go(p, 'Go to this spot'); }
  else if (f) { name = `${f.name} is heading here`; sub = `${S.spotPlace(f.spot).name}, ${awayFrom(f.spot).toLowerCase()}`; if (spotKey(f.spot) !== spotKey(G.spot)) go({ ...f.spot }, 'Go there too'); }
  else if (sel?.kind === 'road') { name = S.spotPlace(sel.at).name; sub = awayFrom(sel.at); go(sel.at); }
  else if (sel?.kind === 'low') { name = 'Covered bridge'; sub = 'Too low for trucks. Pick another spot.'; }
  else if (seek) { name = SEEKS.find(q => q[0] === seek)[1]; sub = list.length ? 'Nearest first, by road' : NONE[seek]; }
  else {
    const to = spotOf(), aim = !to && !G.job && goalTrailer(), d = heading().find(q => spotKey(q.spot) !== spotKey(G.spot)), them = d && `${d.name} is heading to ${S.spotPlace(d.spot).name}`;
    name = to ? `Directions to ${to.name}` : aim ? `Directions to ${cargoOf(aim)}` : them || (run ? `${Parcels.AREAS[run.area].name} parcels: ${Parcels.STOPS - leftNow()} of ${Parcels.STOPS} done` : 'Tap a place for directions'); sub = to || aim ? them || (G.job ? 'Then back to your delivery' : awayFrom(to ? G.spot : aim)) : them ? awayFrom(d.spot) : run ? 'Any order. Tap a number to go there next.' : 'Drag to move, pinch to zoom';
    if (d) go({ ...d.spot }, 'Go there too'); if (to || aim) acts.push(['Stop directions', () => { if (to) goTo(null); else { G.aim = null; save(); } drawAtlas(); }]);
    if (run && !drill) acts.push([endSure ? 'Yes, end the route' : 'End route', () => { if (!endSure) { endSure = true; return drawPick(); } endSure = false; endRound(); }]);
  }
  if (seek && sel) acts.push(['Back to list', () => lookFor(seek)]);
  const key = JSON.stringify([seek, name, sub, acts.map(a => a[0]), sel?.at, heading().map(d => d.spot)]); if (key === pickKey) return; pickKey = key;
  $('aName').textContent = name; $('aSub').textContent = sub; $('aActs').replaceChildren(...acts.map(([text, f, main]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; if (main) b.className = 'go'; b.onclick = () => { wakeSound(); f(); }; return b; }));
}
{
  const el = $('atlasMap'), on = new Map(); let moved = 0, many = false; // on: where each finger is and where it landed. moved: the furthest a finger got from there, so a thumb that only rocks is still a tap
  const land = e => on.set(e.pointerId, [e.clientX, e.clientY, e.clientX, e.clientY]);
  mind(el, () => [...on].map(([id, q]) => [id, q[0], q[1]]), id => { if (on.delete(id) && on.size < 2) many = false; });
  el.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); // no iOS magnifier
  const zoom = (f, px, py) => { const k = S.clamp(chart.k * f, whole().k * 0.9, 2.4), dx = px - el.clientWidth / 2, dy = py - el.clientHeight / 2; chart.x += dx / chart.k - dx / k; chart.z += dy / chart.k - dy / k; chart.k = k; };
  const keep = () => { const more = 200 / chart.k; chart.x = S.clamp(chart.x, LAND.x0 - more, LAND.x1 + more); chart.z = S.clamp(chart.z, LAND.z0 - more, LAND.z1 + more); soon(); }; // a little past the edge, because a card can cover part of the map
  el.addEventListener('pointerdown', e => { if (!on.size) { moved = 0; many = false; } land(e); if (on.size > 1) many = true; try { el.setPointerCapture(e.pointerId); } catch { /* already lifted */ } });
  el.addEventListener('pointermove', e => {
    const a = on.get(e.pointerId); if (!chart) return; if (!a) { if (e.pointerType === 'touch' && !$('atlas').hidden) { many = true; land(e); } return; } /* a finger let go by mistake is picked up again, but is no tap */ const b = [e.clientX, e.clientY, a[2], a[3]], other = [...on].find(([id]) => id !== e.pointerId)?.[1]; on.set(e.pointerId, b); moved = Math.max(moved, Math.hypot(b[0] - a[2], b[1] - a[3])); if (moved < 9 && !many) return;
    const n = other ? 2 : 1; chart.x -= (b[0] - a[0]) / n / chart.k; chart.z -= (b[1] - a[1]) / n / chart.k;
    if (other) zoom(Math.hypot(b[0] - other[0], b[1] - other[1]) / Math.max(20, Math.hypot(a[0] - other[0], a[1] - other[1])), (b[0] + other[0]) / 2, (b[1] + other[1]) / 2); keep();
  });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { if (!on.delete(e.pointerId) || on.size || !chart) return; if (n === 'pointerup' && moved < 9 && !many) tapMap(e.clientX, e.clientY); });
  el.addEventListener('wheel', e => { e.preventDefault(); if (chart) { zoom(Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY); keep(); } }, { passive: false });
  setInterval(() => { if (!$('atlas').hidden && !on.size) drawAtlas(); }, 1000); // teammates keep moving
}
$('map').onclick = openAtlas; $('aLoads').onclick = () => openLoads();
$('aZoom').onclick = () => { chart = chart.k < whole().k * 2.2 ? near() : whole(); drawAtlas(); }; $('aBack').onclick = () => show(null);
function drawHud() {
  showClock(); drawCruise(); drawBoost(); drawShifter();
  $('mph').textContent = Math.round(Math.abs(t.v) * 2.237);
  $('knob').style.transform = `translateX(${input.steer * ($('track').offsetWidth / 2 - 36)}px)`;
  const to = findWay(); drawMap(); strayed(to); callOut(to);
  const q = [...mates.values()].filter(live).sort((a, b) => a.away - b.away)[0];
  $('mate').hidden = !G.code; $('cb').hidden = !G.code && drill?.lesson.id !== 'cb'; $('mate').classList.toggle('on', !!q && link.up);
  $('mate').textContent = !G.code ? '' : !link.up ? 'No signal' : q ? q.d.room ? `${q.d.name} is ${q.d.room === 'garage' ? 'in the garage' : 'at headquarters'}` : `${q.d.name}${q.asleep ? ' is napping' : ''}, ${q.away < 200 ? Math.round(q.away * 3.28) + ' ft' : (q.away / 1609 * 4).toFixed(1) + ' mi'}` : 'Driving alone';
  drawActs(); drawTimer(); drawFacts(); drawRefuel(to); drawNeeds(); $('guide').hidden = false; const stop = S.inStop(t.x, t.z); if (stop && !G.seen.pump) { G.seen.pump = 1; toast('Pull up beside the pumps and stop.', 4000); } if (resting() && !G.seen.rest) { G.seen.rest = 1; toast('Park anywhere and stop for a snack or a nap.', 4500); }
  if (S.inBase(t.x, t.z) && !(G.seen.hq && G.seen.garage)) { toast(G.seen.hq ? 'The garage is open. Stop in the yellow box to change trucks.' : 'Home base. Stop to go inside, or stop in the yellow box to change trucks.', 5000); G.seen.hq = G.seen.garage = 1; } { const p = Hq.pot(base(), G.time), now = !p ? 0 : p.left ? 1 : 2; if (now === 2 && potWas === 1) toast('The chili is ready at headquarters.', 4500); potWas = now; }
  if (!G.job) return guideFree(to);
  if (G.job.kind === 'corn') return guideCorn(to); if (G.job.kind === 'cars') return guideCars(to);
  if (way) lead(to); const s = siteOf(G.job.to), yard = S.inYard(t.x, t.z) === s, { x, back } = S.PLACES[G.job.bay], setup = G.job.hard === 'blind' && !G.job.set, park = G.job.hard === 'spot';
  if (yard) point(setup ? S.boxAt(G.job) : S.toWorld(s, x, back - 22), s.name, told ? `In the ${park ? 'spot' : 'bay'}. Tap Unhitch` : setup ? 'Stop in the yellow box first' : park ? 'Back into the green spot' : leaves(G.job) ? 'Back in, then unhitch' : 'Back into the green bay');
  const d = S.dockState(t, s, G.job.bay), near = yard && t.gear < 0 && !setup;
  $('dock').hidden = !near;
  if (near) { $('dWhat').textContent = park ? 'To the stop' : 'To dock'; const set = (id, v, ok) => { $(id).textContent = v; $(id).className = ok ? 'ok' : ''; }; set('dSide', (Math.abs(d.side) * 3.28).toFixed(1) + ' ft', Math.abs(d.side) < (park ? 0.9 : 1.1)); set('dAng', Math.abs(d.angle).toFixed(0) + '°', Math.abs(d.angle) < 7); set('dGap', Math.max(0, d.gap * 3.28).toFixed(0) + ' ft', d.gap < 1.1); }
}

// The quiet screen, see fade.js: the extra buttons fade on the open road. Low fuel, a worn truck and a late rush load bring them back once, and what is wrong stays on the screen after.
function showBrakes() { document.body.classList.toggle('unload', !!errand || unloading()); } // the controls do nothing while the cars roll off, so they fade
const fade = new Fade(); let onOpen = false, openAt = -1, trouble = 0;
function showFade() { document.body.classList.toggle('quiet', fade.on); document.body.classList.toggle('far', !fade.sign); }
function wakeHud() { if (tour) { tourShow = SHOW; if (drill) drill.x.m.woke = true; } if (fade.on && drill?.step.quiet) drill.x.m.woke = true; fade.wake(); showFade(); } // a tap on the road, or on a button
function quietly(dt) {
  if (Math.abs(clock - openAt) > 0.25) { openAt = clock; onOpen = country(t.x, t.z); }
  const late = $('left').hidden ? 0 : $('left').className === 'late' ? 2 : $('left').className === 'rush soon' ? 1 : 0, bad = (lowTold.fuel || 0) * 9 + (lowTold.truck || 0) * 3 + late; if (bad > trouble) fade.wake(); trouble = bad;
  const busy = waitFor || asking || errand || side || hazard || press.horn || factsEnd || stopCard || !$('cbs').hidden || mic.busy || onAir || t.limp || boost > 0 || $('acts').childElementCount;
  fade.step(dt, { use: G.quiet, country: onOpen, v: t.v, gear: t.gear, brake: input.brake > 0.5, busy: !!busy, next: $('guide').hidden ? Infinity : ahead(way), news: clock < newUntil, lesson: drill ? !!drill.step.quiet && !drill.won && !drill.x.m.woke : undefined });
  if (fade.on && !drill && !G.seen.quiet) { G.seen.quiet = 1; toast('Open road. Tap the road to bring the buttons back.', 5000); } showFade();
}

// Directions for a car haul: into the painted spot, then watch.
function guideCars(to) {
  const s = siteOf(G.job.to); $('dock').hidden = true; if (S.inYard(t.x, t.z) !== s) return lead(to);
  const r = unloading() && rolls.get('me'), q = S.carSpot(t, s), near = q.lined && Math.abs(q.go) < 24, ft = Math.round(Math.abs(q.go) * 3.28), c = S.trailerAt(t, -5.5), p = S.toLocal(s, c.x, c.z);
  point(near || r ? null : S.toWorld(s, S.carAt(s, q.d).x + q.d * ((p.x - S.carAt(s, q.d).x) * q.d < -22 ? -14 : 5), S.carAt(s, q.d).z), s.name, r ? r.left ? `Cars to go: ${r.left}` : 'All cars off' : q.ok ? Math.abs(t.v) < 0.3 ? 'Hold it there' : 'Stop here' : near ? q.go < 0 ? `Too far. Back up ${ft} ft` : `Roll ahead ${ft} ft` : Math.abs(q.go) < 12 ? 'Straighten out in the green lane' : 'Pull into the green lane', near && q.go < -2.4 ? 180 : 0);
}
// Directions for a corn haul: to the elevator, through its lane, then the same at the plant.
function guideCorn(to) {
  const s = goalOf(G.job), full = !!G.job.full; $('dock').hidden = true; if (S.inYard(t.x, t.z) !== s) return lead(to);
  const q = S.chute(t, s), p = S.toLocal(s, t.x, t.z), pour = G.job.pour || 0, near = q.lined && Math.abs(q.go) < 32, ft = Math.round(Math.abs(q.go) * 3.28), end = Math.sign(p.x) || 1, aim = p.z > S.LANE - 13 ? S.toWorld(s, 0, S.LANE) : S.toWorld(s, end * 36, S.LANE - 6);
  point(near ? null : aim, q.ok && pour ? `${full ? 'Dumping' : 'Filling'} ${Math.min(100, Math.round(pour * 100))}%` : s.name,
    q.ok ? Math.abs(t.v) < 0.3 ? full ? 'Hold it over the grate' : 'Hold it under the spout' : 'Stop here' : near ? q.go < 0 ? `Too far. Back up ${ft} ft` : `Roll ahead ${ft} ft` : full ? 'Follow the green lane over the grate' : 'Follow the green lane under the spout', near && q.go < -2.6 ? 180 : 0);
}
// The load card behind the "i" button. It never stops the truck, and goes away by itself.
let factsEnd = 0, factsNext = 0; const FACTS_FOR = 8; // seconds it stays up
const hauling = () => !!G.job && !t.solo;
function hideFacts() { factsEnd = 0; $('facts').hidden = true; $('info').setAttribute('aria-expanded', false); }
function showFacts() { if (factsEnd || !hauling()) return hideFacts(); $('cbs').hidden = true; factsEnd = clock + FACTS_FOR; factsNext = 0; drawFacts(); }
function drawFacts() {
  const on = hauling(); $('info').hidden = !on; if (!factsEnd) return; if (!on || clock > factsEnd) return hideFacts(); if (clock < factsNext) return; factsNext = clock + 0.25;
  const legs = C?.drivers.find(d => d.id === G.me)?.legs || {}, q = Facts.card(G.job, Facts.toGo(G.job, t), Object.entries(legs).some(([id, m]) => id !== G.me && m >= 50));
  for (const [id, v] of [['fcName', q.name], ['fcPay', q.pay], ['fcWay', q.way], ['fcSum', q.sum], ['fcEnd', q.end], ['fcTag', q.tag + ':'], ['fcSay', q.fact]]) put(id, v);
  const stats = q.stats.flat().join('|'); if ($('fcStats').dataset.key !== stats) { $('fcStats').dataset.key = stats; $('fcStats').replaceChildren(...q.stats.map(([a, b]) => { const d = el('div', ''); d.append(el('dt', '', a), el('dd', '', b)); return d; })); }
  $('facts').hidden = false; $('info').setAttribute('aria-expanded', true);
}
// The card that offers a truck stop when the tank will not last to the delivery, see refuel.js. Off the road, with a spot picked or in the van there is none.
const offer = new Offer(); let stopCard = null;
function drawRefuel(to) {
  const j = G.job, may = to && !G.spot && !drill && !tour && !isVan() && !t.limp && !S.inLot(t.x, t.z) && t.gear > 0, q = offer.see(clock, may ? { key: j?.id || to.name, t, d: G, goal: to.p, more: j?.kind === 'corn' && !j.full ? S.roadBetween(siteOf('farm'), siteOf(j.to)) : 0 } : null);
  if (q === stopCard) return; stopCard = q; $('refuel').hidden = !q; if (!q) return; const mi = m => (m / 1609 * 4).toFixed(0); wakeHud(); blip(660, 0.2, 0.05, 'triangle');
  put('rfSay', 'Not enough fuel to get there'); put('rfTank', `About ${mi(q.room)} miles in the tank, ${mi(q.left)} to go. `); put('rfHow', `${q.p.name} is on the way, in ${mi(q.to)} miles.`);
}
$('rfGo').onclick = () => { const p = stopCard?.p; offer.close(); if (!p) return; goTo(S.spotAt(p.ix, p.iz)); wakeSound(); toast(`Directions to ${p.name}, then your ${G.job ? 'delivery' : 'next stop'}`, 3500); };
$('rfNo').onclick = () => { offer.close(); wakeSound(); };
// Under the clock: the time left on a rush job or for early pay, and how frozen the load is.
let timerKey = '';
function drawTimer() {
  const j = G.job, left = j?.par ? j.par - j.used : 0, cold = j?.type === 'frozen' ? frozen(j, j.used) : 0, text = !j?.par ? '' : j.rush ? left > 0 ? `Rush ${span(left)}` : 'Rush missed' : left > 0 ? `Early ${span(left)}` : '', key = `${text}|${cold}`;
  if (key === timerKey) return; timerKey = key; const e = $('left'); e.hidden = !text; e.textContent = text; e.className = j?.rush ? left <= 0 ? 'late' : left < 30 ? 'rush soon' : 'rush' : ''; $('cold').hidden = !cold; $('cold').textContent = `Frozen ${cold}%`;
  if (j?.rush && left <= 0 && !j.told) { j.told = true; toast('Too late for the rush bonus. You still get the normal pay.', 4000); }
}
// Where the directions go now, and the way there. Null in the yard you are headed for, close to a trailer you want, or with nothing picked.
let way = null;
function bound() {
  const yard = S.inYard(t.x, t.z), p = G.spot && spotOf(), goal = G.job && goalOf(G.job); if (goal && yard === goal) return null;
  if (p) return { p, name: p.name, note: G.job ? `To ${p.name}, then your delivery` : `To ${p.name}, your spot` };
  const v = stopAt(); if (v) return errand || Math.hypot(v.s.curb.x - t.x, v.s.curb.z - t.z) < (v.s.farm ? 85 : 30) ? null : { p: v.place, name: `Stop ${v.i + 1}`, note: `To stop ${v.i + 1} on ${v.s.street}` }; if (isVan()) return null;
  if (goal) return { p: goal, name: goal.name, note: `To ${goal.name}${G.job.kind === 'corn' && !G.job.full ? ', to fill up' : ''}` };
  const r = goalTrailer(); if (r) { if (Math.hypot(r.x - t.x, r.z - t.z) < 70) return null; const id = `${r.id} ${r.x} ${r.z}`; if (spot?.for !== id) spot = { ...S.placeOf(r), for: id }; return { p: spot, name: cargoOf(r), note: `To ${cargoOf(r)}` }; }
  const s = held() && siteOf(held().from); return s && yard !== s ? { p: s, name: s.name, note: `To ${s.name}, next pickup` } : null;
}
function findWay() { const to = bound(); way = to && S.path(t, to.p); return to; }
// A missed turn: a chime, and New route on the sign for four seconds.
const track = new Guide.Follow(); let newUntil = 0;
function strayed(to) { if (track.see(to?.p.id, S.inLot(t.x, t.z) ? null : way, t)) { newUntil = clock + 4; missedAt = clock; blip(988, 0.16, 0.09, 'sine'); setTimeout(() => blip(740, 0.3, 0.09, 'sine'), 170); } else if (!way) newUntil = 0; }
// Spoken directions, see speech.js. A CB message, a clip or the microphone comes first and cuts it off, and what was cut is said again if it still matters.
const caller = new Talk.Caller(), voice = new Talk.Speaker(Snd.lower); let missedAt = -9, made = '', near0 = null; // made: the spot just reached. near0: where the directions led a moment ago
function setSpoken(on) { G.spoken = on; caller.reset(); if (!on) cutVoice(); if (drill) keepSettings(); else save(); }
function cutVoice() { if (voice.busy) { voice.hush(); caller.undo(); } }
function callOut(to) {
  const yard = S.inYard(t.x, t.z); if (!to && near0 && !near0.spot && near0.left < 250 && (yard?.id === near0.id || goalTrailer() || (stopAt() && near0.id === stopAt().place.id))) made = near0.name; near0 = to && way ? { id: to.p.id, name: to.name, left: way.left, spot: !!G.spot } : null;
  if (!G.spoken) { made = ''; return; } if (!G.sound || onAir || Snd.airing() || mic.busy || nap) { cutVoice(); return; }
  if (made && !voice.busy) { const l = caller.arrive(made); made = ''; return voice.say(l.text); }
  const l = caller.next({ id: to?.p.id, name: to?.name, w: S.inLot(t.x, t.z) ? null : way, v: t.v, missed: clock - missedAt < 6, only: voice.busy ? 'near' : '' }); if (!l) return; if (l.kind === 'new') missedAt = -9; voice.say(l.text);
}
for (const e of ['touchend', 'click']) document.addEventListener(e, () => { if (G.spoken) voice.prime(); }, true); // the first tap after opening the game lets an iPhone talk later without one
// Puts words on the sign. Only what changed is touched, because this runs every frame.
const put = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; }, draw = (id, d) => { const e = $(id); if (e.getAttribute('d') !== d) e.setAttribute('d', d); };
let signKey = '';
function shape(...on) { const e = $('guide'), key = [on, e.hidden, $('gName').textContent, $('gDist').textContent, innerWidth, innerHeight, G.code].join('|'); if (key === signKey) return; signKey = key; for (const c of ['way', 'then', 'new', 'words']) e.classList.toggle(c, on.includes(c)); document.body.style.setProperty('--sign-h', e.hidden ? '0px' : `${e.offsetHeight + 8}px`); }
// The sign on the road: the next turn, the one right after it, and how far there is to go.
function lead(to) {
  const q = Guide.sign(way, to.name), [line, head] = Guide.arrow(q.bend), bar = `${Math.round(q.fill * 100)}%`; draw('gLine', line); draw('gHead', head); put('gBig', q.big); put('gName', q.sub); put('gDist', to.note); if ($('gBar').style.getPropertyValue('--p') !== bar) $('gBar').style.setProperty('--p', bar);
  if (q.then) { const [l, h] = Guide.arrow(q.then.bend); draw('tLine', l); draw('tHead', h); put('tName', q.then.on); }
  $('togo').hidden = false; put('togo', `${(way.left / 1609 * 4).toFixed(1)} mi to go`); shape('way', !/\d/.test(q.big) && q.big !== 'Now' && 'words', q.then && 'then', clock < newUntil && 'new');
}
// The sign in a yard: an arrow that points at a spot, a name and what to do there.
function point(aim, name, text, turn = 0) { const deg = aim ? S.wrap(t.h - Math.atan2(aim.x - t.x, aim.z - t.z)) * 180 / Math.PI : turn; $('arrow').setAttribute('transform', `rotate(${deg.toFixed(0)} 17 17)`); put('gName', name); put('gDist', text); $('togo').hidden = true; shape(); }
// Directions with no load: to the spot on the map, the trailer you picked or the load held for you. With none of those it is free driving and the sign is hidden.
let spot = null;
function guideStop(v) { // close to a house: where to stop
  const w = errand, far = Math.hypot(v.s.pad.x - t.x - Math.sin(t.h) * 2.5, v.s.pad.z - t.z - Math.cos(t.h) * 2.5), n = leftNow();
  point(w ? null : v.s.pad, w ? `Stop ${w.i + 1}` : `Stop ${v.i + 1}`, w ? w.dropped ? n ? `Delivered. ${n} to go` : 'That was the last one' : 'Off to the porch' : Parcels.beside(t, v.s) ? 'Stop here' : v.s.farm && far > 14 ? 'Drive up the gravel lane' : 'Stop by the green patch');
}
function guideFree(to) {
  const r = goalTrailer(), v = stopAt(), s = !r && !isVan() && held() && siteOf(held().from), hook = t.solo && t.gear < 0 ? S.nearHitch(t, lot(), 20) : null, q = hook && S.hitchState(t, hook), free = !G.spot && !r && !s && !v; $('guide').hidden = free;
  if (free) { $('togo').hidden = true; shape(); if (!G.seen.free) { G.seen.free = 1; toast('Free driving. Tap the map to pick a spot or find a load.', 5000); } }
  else if (way) lead(to);
  else if (v) guideStop(v);
  else if (r) { const f = { x: r.x + Math.sin(r.h) * 15, z: r.z + Math.cos(r.h) * 15 }, there = t.gear < 0 || Math.hypot(f.x - t.x, f.z - t.z) < 7; point(there ? S.trailerAt(S.asParked(r), -5.5) : f, cargoOf(r), there ? t.gear < 0 ? 'Back up to it' : 'Shift to R and back up' : 'Pull in front of it'); }
  else point(S.toWorld(s, 0, 30), s.name, 'Stop to pick up your load');
  $('dock').hidden = !q; if (q) { $('dWhat').textContent = 'To hitch'; const set = (id, v, ok) => { $(id).textContent = v; $(id).className = ok ? 'ok' : ''; }; set('dSide', (Math.abs(q.side) * 3.28).toFixed(1) + ' ft', Math.abs(q.side) < 0.7); set('dAng', Math.abs(q.angle).toFixed(0) + '°', Math.abs(q.angle) < 35); set('dGap', Math.max(0, q.gap * 3.28).toFixed(0) + ' ft', q.ok); }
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
    const E = inside.eye; camera.position.copy(mine.cab.localToWorld(seat.set(...E))); if (shake > 0) { camera.position.y += Math.sin(shake * 60) * shake * 0.08; shake = Math.max(0, shake - dt * 2); }
    const y = gaze.yaw, x = gaze.tilt - 0.16, d = Math.cos(x) * 10; look.set(E[0] - Math.sin(y) * d, E[1] + Math.sin(x) * 10, E[2] + Math.cos(y) * d); mine.cab.localToWorld(look); eye.copy(camera.position); camera.lookAt(look); wasEye.set(0, 0, 0); return;
  }
  const yard = S.inYard(t.x, t.z), tall = camera.aspect < 0.9, low = shade(t.x, t.z, t.h, t.up); // low: under the bridge of I-80
  if (camMode === 'top' && blindSide()) { // from the driver's side. The trailer hides part of the bay, which is the hard part.
    const d = [Math.sin(t.h), Math.cos(t.h)], r = S.trailerAt(t, -S.TRAILER_REAR), out = tall ? 15 : 11; wantEye.set(t.x + d[1] * out + d[0] * 5, tall ? 13 : 9, t.z - d[0] * out + d[1] * 5); wantLook.set(r.x, 1, r.z);
  } else if (camMode === 'top' && t.solo) { // close up on the hitch
    const r = S.nearHitch(t, lot(), 35), gap = r ? Math.hypot(t.x - r.x, t.z - r.z) : 14, y = S.clamp(13 + gap * 1.15, 14, 44) * (tall ? 1.35 : 1), k = r ? 0.42 : 0, d = [Math.sin(t.h), Math.cos(t.h)], c = { x: t.x + (r ? (r.x - t.x) * k : -d[0] * 4), z: t.z + (r ? (r.z - t.z) * k : -d[1] * 4) };
    wantLook.set(c.x, 0, c.z); wantEye.set(c.x - d[0] * y * 0.12, y, c.z - d[1] * y * 0.12);
  } else if (camMode === 'top' && low < 0.3) { const c = S.trailerAt(t, t.gear < 0 ? (tall ? -9 : -13) : -3), d = [Math.sin(t.th), Math.cos(t.th)], y = tall ? 54 : 50; wantLook.set(c.x, 0, c.z); wantEye.set(c.x - d[0] * 7, y, c.z - d[1] * 7); }
  else { const mid = t.th + S.wrap(t.h - t.th) * 0.6, b = [Math.sin(mid), Math.cos(mid)], back = yard ? 21 : tall ? 25 : 21, up = yard ? 21 : 8.6; wantEye.set(t.x - b[0] * back, up, t.z - b[1] * back); wantLook.set(t.x + b[0] * (yard ? 6 : 13), 1, t.z + b[1] * (yard ? 6 : 13)); if (low) { wantEye.y += (3.7 - wantEye.y) * low; wantLook.y += 0.9 * low; } }
  if (unloading()) { // watching the cars roll off: from the road side, or down the lane when the phone is upright
    const s = siteOf(G.job.to), d = rolls.get('me').way, c = S.carAt(s, d), x = c.x - d * S.CARS.x, z = c.z - S.CARS.z, e = S.toWorld(s, x + d * (tall ? -50 : -8.5), z + (tall ? 26 : -8)), l = S.toWorld(s, x + d * -8.5, z + (tall ? 16 : 20)); wantEye.set(e.x, tall ? 22 : 11.5, e.z); wantLook.set(l.x, tall ? -1 : 3, l.z);
  }
  if (errand) { const q = errand.view(tall); wantEye.set(...q.eye); wantLook.set(...q.at); } // watching the walk to the porch
  const lift = S.deck(t.x, t.z, t.h, t.up); wantEye.y += lift; wantLook.y += lift;
  if (tour) { const q = tour.view(dt, t, { tall, watch: !!moments.on || !tour.auto || tour.idle < 3, still: calm() }); wantEye.set(...q.eye); wantLook.set(...q.at); } // the scenic drive has a camera of its own
  const rate = 4.5;
  if (snap || tour) { eye.copy(wantEye); look.copy(wantLook); snap = false; } else if (dt > 0 && wasEye.lengthSq()) { follow(eye, wasEye, wantEye, rate, dt); follow(look, wasLook, wantLook, rate, dt); }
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
let tidyIn = 0;
function tick(dt, now) {
  if (tour) return tourTick(dt);
  const kb = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  input.steer = thumb.on ? thumb.value : kb ? S.clamp(input.steer + kb * dt * 3, -1, 1) : input.steer * Math.exp(-dt * 12);
  const ease = (v, on, up) => S.clamp(v + (on ? up : -8) * dt, 0, 1);
  const foot = press.gas || keys.ArrowUp || keys.KeyW, stop = press.brake || keys.ArrowDown || keys.KeyS || keys.Space; if (cruise && (stop || t.gear < 0 || t.limp || waitFor)) cruise = 0;
  const odd = oddHere(); t.moon = odd && has('moon'); if (boost > 0) { boost -= dt; if (boost <= 0 || stop || !canBoost()) { boost = 0.001; burnOut(); } } else recharge = Math.max(0, recharge - dt); t.boost = boost > 0;
  const auto = cruise && !foot, was = t.v; // gas goes over the set speed, then it coasts back
  input.gas = auto ? S.clamp(S.cruiseGas(t, cruise), input.gas - 8 * dt, input.gas + 3.5 * dt) : ease(input.gas, foot, 3.5); input.brake = ease(input.brake, stop, 6);
  if (errand || unloading()) { cruise = 0; input.gas = 0; input.brake = 1; t.v = 0; } // the brakes stay set until the cars are off
  t.limp = Cost.limping(G); t.perk = Cost.perk(G); t.zip = trait(G, 'zip'); t.fast = truckOf(G.type).fast || 0; t.hold = Wx.brakes(wx); t.bite = Wx.bite(wx); watchTurn(dt); if (G.job && Wx.isBad(wx)) G.job.rough = (G.job.rough || 0) + dt;
  minding(); if (G.manual && !G.seen.shift && t.v > 3) { G.seen.shift = 1; toast('Shift up when the arrow turns green', 4000); }
  const r = waitFor ? null : S.step(t, input, dt, G.assist === 'easy', solidMates(), [...lot(), ...stands()]); still = Math.abs(t.v) < 0.15 ? still + dt : 0;
  if (!C && G.trailers.length && (tidyIn -= dt) < 0) { tidyIn = 1; const l = tidy(G.trailers, [t]); if (l.length !== G.trailers.length) G.trailers = l; }
  if (r) cruise = 0; else if (auto && !t.boost && (was <= cruise ? t.v > cruise : t.v < cruise)) t.v = cruise; // settles on the exact speed
  if (r?.hit && r.speed > 1.2 && odd && has('bouncy')) { t.v = -Math.sign(was) * Math.min(5, r.speed * 0.4); if (mine.odd) mine.odd.swing += 7; }
  if (r) bump(r, now); else G.odo += Math.abs(t.v) * dt; watchRoad();
  if (!G.code && slot) { if (G.tally) G.tally.secs = (G.tally.secs || 0) + dt; if ((goalsIn -= dt) < 0) { goalsIn = 1; soloGoals(); } }
  if (G.spot && S.reached(t, G.spot)) arrived();
  skidding = input.brake > 0.85 && Math.abs(t.v) > (skidding ? 0.4 : 6.7);
  if (r) rolling = false; else if (Math.abs(t.v) > 2.2) rolling = true; else if (rolling && Math.abs(t.v) < 0.05) { rolling = false; Snd.shot('hiss', 0.4); } // air brakes, once per stop
  if (G.job?.kind === 'corn') { G.job.used += dt; pourCorn(dt); } else if (G.job?.kind === 'cars') { if (!unloading()) G.job.used += dt; unloadCars(); } else if (G.job) { G.job.used += dt; setUp(); const d = docking(); settled = d.ok && Math.abs(t.v) < 0.2 ? settled + dt : 0; if (settled > 0.5) { if (!leaves(G.job)) { settled = 0; delivered(d); } else if (!told) { told = true; toast(`In the ${G.job.hard === 'spot' ? 'spot' : 'bay'}. Unhitch to finish the delivery.`, 3500); } } if (!d.ok) told = false; }
  if (isVan()) runRound(dt);
}
function pose(dt, t, inside = false) {
  mine.trailer.visible = true; mine.fill(!!t.grain, cornLevel(), G.job, rollFor('me', G.job, t.solo)); const lit = beams(); mine.pose(t, dt, input.brake > 0.1, lit); weird.truck(mine, wearing(), t, dt, clock, { odd: oddHere(), boost: t.boost, inside, going: playing, night: sky.night > 0.3 }); mine.doze(!!nap); sky.lamp(0, lit, t, along => S.deck(t.x + Math.sin(t.h) * along, t.z + Math.cos(t.h) * along, t.h, t.up));
  ground.position.set(t.x, t.x < EDGE ? Math.min(0, S.hill(t.x, t.z)) - Math.min(8, (EDGE - t.x) / 20) : t.z < NORTH_Z ? Math.min(0, S.hill(t.x, t.z)) - Math.min(8, (NORTH_Z - t.z) / 20) : 0, t.z); /* in the hills it lies below the land, only for what is past the last square */ brink.visible = (t.x > EDGE - 150 && t.x < EDGE + 900 && t.z > NORTH_Z - 150) || (Math.abs(t.z - NORTH_Z + 0) < 900 && t.z > NORTH_Z - 150 && t.x > EDGE - 150 && t.x < EAST_X + 900); brink.material.uniforms.wet.value = rainy(); showNear(t.x, t.z, scene.fog.far);
}
// The truck moves in fixed 60 Hz steps that rarely line up with the screen. Draw it part way between the last two.
let before = null;
function between(k) {
  const a = before; if (!a || Math.hypot(a.x - t.x, a.z - t.z) > 3) return t; // just placed or towed
  const mix = n => a[n] + (t[n] - a[n]) * k, turn = n => a[n] + S.wrap(t[n] - a[n]) * k;
  return { ...t, x: mix('x'), z: mix('z'), h: turn('h'), th: turn('th'), v: mix('v'), steer: mix('steer') };
}
export function render(dt = 0, seen = t) {
  readSky(); const blink = drawBlinks();
  pose(dt, seen, camMode === 'cab'); sights(dt, seen); skids.lay(mine.trail, seen, playing && skidding, clock); moveMates(dt); moveCars(dt); mateLamp(); drawParked(); moveDoor(dt); drawPin(seen); drawBox(); drawFlag(); skids.fade(clock); drawGuide(seen);
  const cabin = camMode === 'cab'; inside.group.visible = cabin; mine.shell.visible = !cabin; document.body.classList.toggle('cabin', cabin); if (cabin) inside.mirror.color.copy(sky.u.low.value).multiplyScalar(0.85); if (cabin) inside.move(seen, Snd.tach() ?? revs(Math.abs(seen.v)), driven(G.odo), dt, Cost.fuel(G), Cost.shape(G), { rain: Math.max(shown.rain, shown.snow * 0.5), glow: G.dome ? sky.night : 0, beads: rainy(), ...blink });
  moveCamera(dt, seen); drawSky(); smallMoments(dt, seen); drawWet(seen); storm.draw(dt, shown, camera, sky.night, sky.u.low.value, cabin ? mine.cab.localToWorld(dryAt.set(0, 2.5 + mine.spots.seat[0], 3.6 + mine.spots.seat[1])) : null); sky.place(seen, camera); if (playing) { if (tour) drawTour(dt); else { drawHud(); quietly(dt); } } renderer.render(scene, camera);
}
const dryAt = new T.Vector3();
function drawSky() { sky.time(looks(), shown); mills.draw(clock, camera, camera.position.x, camera.position.z, { night: sky.night, clear: sky.u.clear.value, low: sky.u.low.value, sun: sky.sun.color }); river.draw(G.time, camera, { night: sky.night, clear: sky.u.clear.value, low: sky.u.low.value, sun: sky.sun.color }); }
// Small moments on the open road, see moments.js. In a lesson only the geese, in the step about the quiet road.
function smallMoments(dt, p) {
  if (tour) moments.step(playing ? dt : 0, { use: G.moments && !drill, open: playing && tour.auto && !gliding, next: tour.turning ? 0 : tour.left, steer: input.steer, gear: 1, time: tour.time * QUICK, hour: hourOf(looks()), w: shown, rained: false, seed: tourSeed, sun: sky.sunAt, me: { id: '', x: p.x, z: p.z, h: p.h, v: Math.max(0, p.v) }, others: [] }); else {
  const show = drill && drill.step.quiet && !drill.won; if (show && G.moments && !moments.on && moments.last !== 'geese') moments.begin('geese', p, 7);
  moments.step(playing ? dt : 0, { use: G.moments && (!drill || show), open: playing && !drill && onOpen, next: $('guide').hidden ? Infinity : ahead(way), steer: input.steer, gear: t.gear, time: G.time, hour: hourOf(looks()), w: shown, rained: worldOn('weather') && Wx.dayOf(seed(), Math.floor(G.time / 1440) - 1).kind === 'rain' && G.time > 1440, seed: seed(), sun: sky.sunAt,
    me: { id: G.me || '', x: p.x, z: p.z, h: p.h, v: Math.max(0, p.v) }, others: [...mates.values()].filter(q => q.now && live(q) && q.now.flags & 4).map(q => ({ id: q.d.id, x: q.now.x, z: q.now.z, h: q.now.h, v: Math.max(0, q.now.v) })) });
  }
  nature.draw(moments.on, moments.age, p, S.deck(p.x, p.z, p.h, p.up), camera, sky, (id, loud, away) => Snd.shot(id, loud * Snd.hushed(), away));
}
/* the scenic drive, see tour.js: a made-up game with no slot, like a lesson, so nothing is saved, sent or counted */
let tour = null, tourShow = 0, tourSeed = 0, awake = null; // tourShow: seconds the wheel, the pedals and End stay on the screen. awake: what keeps the phone from going dark
function stayAwake() { if (awake || !navigator.wakeLock || document.hidden) return; const me = awake = { lock: null }; navigator.wakeLock.request('screen').then(q => { if (awake !== me) return q.release(); me.lock = q; q.addEventListener('release', () => { if (awake === me) awake = null; }); }).catch(() => { if (awake === me) awake = null; }); }
function letSleep() { const q = awake; awake = null; q?.lock?.release().catch(() => {}); }
function startTour(mood) { // from the home screen, with the truck of the last game
  if (gliding) return; wakeSound(); stayAwake(); glide(() => {
    const n = Saves.last(), g = n ? Saves.game(n) : null, c = g?.code ? Saves.company(n) : g; link.close();
    const own = g && Fleet.isVan(g.type) ? g.first || {} : g; load(0, g ? { company: g.company, driver: g.driver, truckName: own.truckName || own.name || g.truckName, paint: own.paint || g.paint, type: own.type, look: own.look || null, // a van pulls no trailer, so the driver's own truck goes
      engine: g.engine, horn: g.horn, trailer: c?.trailer || null, art: c?.art || {} } : { company: 'Tamarack Haul', driver: 'Driver', truckName: 'Tamarack' });
    roll(mood); show(null); const seen = Saves.settings().seen || {}; if (!seen.tour) { Saves.set({ seen: { ...seen, tour: 1 } }); toast('Sit back, the truck drives itself. Tap the screen to steer or to end the drive.', 6000); }
  });
}
function roll(mood) { // the truck is on a quiet road, already rolling
  tour = new Tour(); tourSeed = Math.random() * 1e9 | 0; Object.assign(G, { light: mood, world: {}, odd: false, job: null }); setTarget(); Snd.setPower(Math.max(2, G.rumble ?? 2)); /* never under Normal */ moments.clear(); moments.last = ''; tourShow = SHOW; document.body.classList.add('touring'); stayAwake(); onRoad();
}
function onRoad() { t = tour.begin(Math.random(), hourOf(looks())); before = null; snap = true; camMode = 'chase'; mine.trail.length = 0; skids.clear(); moments.stop(); Object.assign(input, { steer: 0, gas: 0, brake: 0 }); }
function endTour() { if (!tour) return; if (drill) { drill.x.m.ended = true; return; } glide(goHome); }
const hand = { wheel: false, steer: 0, gas: false, brake: false };
function tourTick(dt) {
  const kb = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0); hand.steer = thumb.on ? thumb.value : kb ? S.clamp((hand.wheel ? hand.steer : 0) + kb * dt * 3, -1, 1) : 0; hand.wheel = thumb.on || !!kb; hand.gas = !!(press.gas || keys.ArrowUp || keys.KeyW); hand.brake = !!(press.brake || keys.ArrowDown || keys.KeyS || keys.Space);
  tour.step(dt, t, hand, input); if (hand.wheel || hand.gas || hand.brake) tourShow = SHOW; else tourShow -= dt;
  t.cog = 0; t.limp = t.boost = t.moon = false; t.perk = t.hold = t.bite = 1; t.zip = trait(G, 'zip'); t.fast = 0; skidding = false;
  if (S.step(t, input, dt, false)) tour.lost = true; if (tour.lost && !gliding) glide(() => { if (tour) onRoad(); }); // the road ends, or the truck is stuck: the picture melts into the haze and goes on somewhere else
}
function drawTour() { document.body.classList.toggle('calm', tourShow <= 0 && !drill?.step.hands); $('knob').style.transform = `translateX(${input.steer * ($('track').offsetWidth / 2 - 36)}px)`; }
$('moods').replaceChildren(...MOODS.map(q => { const b = el('button', 'mood'); b.type = 'button'; b.dataset.mood = q.id; b.append(el('b', '', q.name), el('span', '', q.say)); b.onclick = () => startTour(q.id); return b; }));
$('hTour').onclick = () => show('tour'); $('tBack').onclick = () => goHome(true); $('tEnd').onclick = endTour;

/* a rainy night, see wet.js: which lights are near, and where they are on the wet road */
const rainy = () => shown.rain * sky.night, LAMPS = { warm: [1, 0.76, 0.44], yard: [0.8, 0.6, 0.36], head: [0.85, 0.8, 0.66], tail: [0.55, 0.08, 0.05], stop: [1, 0.16, 0.1] };
function truckLights(rig, p, lit, braking) { // tail lights are on the trailer, or on the cab when it is alone
  if (!lit || !p || Math.abs(S.deck(p.x, p.z, p.h, p.up)) > 0.5) return; const e = camera.position, at = (h, x, z) => [p.x + Math.cos(h) * x + Math.sin(h) * z, p.z - Math.sin(h) * x + Math.cos(h) * z], h = p.solo ? p.h : p.th, back = p.solo ? -1.4 : -12.1, [x, y, z] = rig.spots.lamp;
  for (const d of [1, -1]) { const [a, b] = at(h, 0.95 * d, back), [m, n] = at(p.h, x * d, z); wet.lamp(a, 1, b, 0.4, 1.8, braking ? LAMPS.stop : LAMPS.tail, e, [-Math.sin(h), -Math.cos(h)]); wet.lamp(m, y, n, 0.6, 2.6, LAMPS.head, e, [Math.sin(p.h), Math.cos(p.h)]); }
}
function drawWet(p, home = false) {
  if (wet.start(rainy())) { const e = wet.eye = camera.position; for (const q of props?.lamps || []) { wet.lamp(q.x, 4.72, q.z, 0.5, 4.4, LAMPS.warm, e); wet.halo(q.x, 4.72, q.z, 2.6); } for (const q of yardLamps) if (Math.abs(q.x - e.x) < 180 && Math.abs(q.z - e.z) < 180) { wet.lamp(q.x, q.y, q.z, 0.7, 4.2, LAMPS.yard, e); wet.halo(q.x, q.y, q.z, 2.4); }
    cars.reflect(wet); truckLights(mine, p, beams(), input.brake > 0.1); if (!home) for (const q of mates.values()) if (q.away < 230) truckLights(q.rig, q.now, q.lit, !!(q.now?.flags & 2)); }
  wet.end();
}
/* the home screen: your truck on a farm road, see arrival.js */
const arrival = new Arrival(), veil = $('veil'), calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, atHome = () => !slot && !drill && !playing;
const tone = () => '#' + sky.u.low.value.getHexString(); // the haze near the ground, so a fade never flashes, by day or at night
let gliding = false, clearing = 0; // clearing: until when the haze is still going away
function glide(go) { // into a game: the picture melts into the haze, the game opens behind it, and it clears again
  if (gliding) return; wakeSound(); if (calm()) return go(); gliding = true; veil.style.pointerEvents = 'auto'; /* nothing else can be tapped meanwhile */ veil.style.background = tone(); veil.style.zIndex = 9; veil.style.transition = 'opacity .35s ease-in'; veil.style.opacity = 1;
  setTimeout(() => { try { go(); } finally { setTimeout(() => { clearing = clock + 0.75; veil.style.transition = 'opacity .7s ease-out'; veil.style.opacity = 0; veil.style.pointerEvents = ''; gliding = false; }, 60); } }, 370);
}
for (const e of ['touchend', 'click']) document.addEventListener(e, () => { if (atHome()) wakeSound(); }, true); // the first tap lets an iPhone play the birds
// The truck behind the home and setup screens. In a game it is where it stands, with the camera swaying in front of the cab, away from the building behind a docked trailer.
function scenic(dt) {
  moments.stop(); nature.draw(null);
  const road = !slot; if (road) arrival.step(dt, hourOf(looks())); else dt = 0;
  const p = road ? { ...arrival.truck, solo: t.solo || isVan(), grain: t.grain } : t, w = innerWidth, h = innerHeight, tall = w < h, y = S.deck(p.x, p.z, p.h, p.up);
  if (road) { const q = arrival.view(tall, clock); camera.position.set(...q.eye); camera.lookAt(...q.at); if (!gliding && clock > clearing) { veil.style.transition = 'none'; veil.style.zIndex = ''; veil.style.background = tone(); veil.style.opacity = arrival.dip; } }
  else { const a = p.h + 0.75 + Math.sin(clock * 0.12) * 0.45, d = tall ? 21 : 17; camera.position.set(p.x + Math.sin(a) * d, y + 5, p.z + Math.cos(a) * d); camera.lookAt(p.x, y + 2, p.z); }
  if (!$('home').hidden) camera.setViewOffset(w, h, tall ? 0 : w * 0.22, tall ? h * 0.05 : 0, w, h); else if (camera.view?.enabled) camera.clearViewOffset();
  lens(0.5); pose(dt, p); sights(dt, p); moveMates(0); moveProps(dt, road); if (road) sky.lamp(1, 0); else mateLamp(); drawParked(!road); if (road) for (const q of mates.values()) q.rig.cab.visible = q.rig.trailer.visible = q.tag.visible = (weird.hide(q.rig), false); /* only your own truck in the picture */
  target.visible = box0.visible = carSpot.visible = chuteMark.visible = kernelsFall.visible = marks.visible = pin.visible = flag.visible = inside.group.visible = false; mine.shell.visible = true; document.body.classList.remove('cabin'); readSky(); drawSky(); drawWet(p, road); storm.draw(dt, shown, camera, sky.night, sky.u.low.value, null); mine.blinker(false, false); sky.place(p, camera); if (road) paintHome(sky.u); renderer.render(scene, camera); target.visible = !!G.job && G.job.kind !== 'corn'; snap = true;
}
function loop(now) {
  if (!window.rigHold) requestAnimationFrame(loop);
  const gone = last ? (now - last) / 1000 : 0, dt = Math.min(0.1, gone); last = now; frame++; runClock(gone); if (nap) sleepOn(Math.min(1, gone));
  if (playing) { owed += dt; while (owed >= 1 / 60 && playing) { before = { ...t }; tick(1 / 60, now); owed -= 1 / 60; } sinceSave += dt; if (sinceSave > 5) { sinceSave = 0; save(); } }
  drawTint(dt); clock += dt; undrawn += dt; if (G.saver && frame % 2) return;
  if (!slot && !drill && !tour && frame % 2) return; // half speed behind the home screen, to save battery
  if (indoors && outside()) { if (!patio.busy && !swipe && !myToss() && frame % 2) return; readSky(); moveMates(undrawn); drawPatio(undrawn); snap = true; }
  else if (inBay) { if (!bay.busy && frame % 4) return; moveMates(undrawn); drawGarage(undrawn); snap = true; }
  else if (indoors) { if (!room.busy && frame % 2) return; moveMates(undrawn); drawRoom(undrawn); snap = true; }
  else if (!playing && ((!slot && !drill) || !$('setup').hidden)) scenic(undrawn); else { if (drill && !drill.over && t.solo && camMode === 'top') camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * -0.13, innerWidth, innerHeight); else if (camera.view?.enabled) camera.clearViewOffset(); // hitching in a lesson: keep the cab out from under the card
    render(undrawn, playing ? between(owed * 60) : t); }
  if (drill) teach(undrawn);
  report(); sounds(undrawn); playVoices(); drawMic(); undrawn = 0;
}
await Promise.race([Promise.all(['600 20px Overpass', '900 20px Overpass'].map(f => document.fonts.load(f))).catch(() => 0), new Promise(r => setTimeout(r, 2500))]);
resize(); showNear = buildWorld(scene, S, words); props = new Props(scene, S, { picture: labelTexture, spark, posts: showNear.posts, glow: sky.glow, clang: away => Snd.shot('clang', 0.4, away), beep: away => Snd.shot('beep', 0.35, away) }); buildDepots(); buildDoor(); showNear.land.glass = o => wet.window(o); sky.glow.push(n => { showNear.windows.emissiveIntensity = n * 0.95; showNear.white.emissiveIntensity = n * 0.5; });
{
  const code = location.hash.slice(1).toUpperCase().replace(Net.LETTERS, ''); let again = 0; // again: this page reloaded itself for a new version in the middle of a game
  try { again = Number(sessionStorage.getItem('resume')); sessionStorage.removeItem('resume'); } catch { /* storage is off */ }
  if (code.length === 8) arrive(code); else if (Saves.game(again)) { play(again); if (G.job) openPause(); } else goHome();
}
if (window.TAMARACK_PREVIEW) { $('clock').style.pointerEvents = 'auto'; $('clock').onclick = () => { G.time += 60; }; $('clock').addEventListener('touchstart', () => { G.time += 60; }); } // only in the private preview: tap the clock to skip an hour
if (window.TAMARACK_PREVIEW) { // only in the private preview: goes through every load
  const b = el('button', '', 'Next load'), all = Object.keys(LOADS); let i = -1; b.type = 'button'; b.id = 'tryLoad'; b.style.cssText = 'left:50%;transform:translateX(-50%);top:calc(var(--t) + 130px);background:#fffffff0;padding:3px 16px 0'; $('hud').append(b);
  const next = e => { e.preventDefault(); if (drill || t.solo) return; const cargo = all[i = (i + 1) % all.length]; t.grain = false; G.job = { id: 'try', from: 'timber', to: 'home', kind: 'reload', cargo, bay: 1, pay: 1000, weight: 20, health: 100, used: 0 }; weigh(); setTarget(); b.textContent = `Next load (${i + 1} of ${all.length})`; toast(cargo, 2500); }; b.addEventListener('touchstart', next); b.addEventListener('mousedown', next);
}
if (window.TAMARACK_PREVIEW) { // only in the private preview: plays every small moment in turn, on US 6, in the light it needs
  const b = el('button', '', 'Next moment'); let i = -1; b.type = 'button'; b.id = 'tryMoment'; b.style.cssText = 'left:var(--l);top:var(--t);background:#fffffff0;padding:3px 16px 0'; $('hud').append(b); $('tryLoad').remove();
  const next = e => { e.preventDefault(); if (drill) return; i = (i + 1) % MOMENTS.length; b.textContent = `Next moment (${i + 1} of ${MOMENTS.length})`; toast(MOMENTS[i].name, 2500); tryMoment(MOMENTS[i].id); }; b.addEventListener('touchstart', next); b.addEventListener('mousedown', next);
}
// Puts the truck where a moment can be seen and starts it. For the preview, the pictures and the tests.
function tryMoment(id, v = 20) {
  const q = momentOf(id), T0 = S.TOWN, west = !['tractor', 'balloon', 'fireflies'].includes(id), [a, b] = q.at.at(-1), hour = { rainbow: 7.6, aurora: 22, geese: 17.5, mist: 19.2, stars: 22, train: 21.5, owl: 21, bats: 19.6, fireflies: 20.2, balloon: 18.2, deer: 18.3 }[id] ?? (a + b) / 2;
  G.time = Math.floor(G.time / 1440) * 1440 + hour * 60; G.light = 'game'; tryWx = Wx.CLEAR; airAt = -1; readSky(); G.job = null; setTarget();
  const far = S.EDGES.filter(e => ['loop', 'main', 'highway'].includes(e.kind)).flatMap(e => [e.pts, [...e.pts].reverse()].flatMap(l => l.map(p => [p, l.find(n => Math.abs(n.s - p.s) > 50 && l.indexOf(n) > l.indexOf(p)), l.find(n => Math.abs(n.s - p.s) > 140 && l.indexOf(n) > l.indexOf(p))]))).filter(([p, n, m]) => m && (id !== 'aurora' || p.z - m.z > Math.abs(p.x - m.x) * 2) && Math.cos(Math.atan2(n.x - p.x, n.z - p.z) - Math.atan2(m.x - n.x, m.z - n.z)) > 0.995 && country(p.x, p.z) && country(m.x, m.z)); // straight pieces of other country roads
  for (let k = 0; k < 40; k++) {
    if (id === 'aurora' || id === 'leaves') { const [p, n] = far[k * 7 % far.length], h = Math.atan2(n.x - p.x, n.z - p.z); Object.assign(t, { x: p.x + Math.cos(h) * -3.5, z: p.z - Math.sin(h) * -3.5, h }); }
    else { const h = west ? -Math.PI / 2 : Math.PI / 2; Object.assign(t, { x: T0.x + (west ? 2050 - k * 20 : 1230 + k * 20), z: T0.z + (west ? -3.5 : 3.5), h }); }
    Object.assign(t, { th: t.h, steer: 0, v, gear: 1 }); before = null; snap = true; sky.time(looks(), shown); moments.stop(); nature.draw(null); if (moments.begin(id, { x: t.x, z: t.z, h: t.h, v }, 1000 + k, sky.sunAt)) return true; } return false;
}
window.rig = { get land() { return showNear.land; }, Parcels, rounds, get errand() { return errand; }, myRound, stopAt, startRound, endRound, openRoute, houses, toDo, showOnMap, rolls, cars, see: p => new T.Vector3(...p).project(camera).toArray(),  get carSpot() { return carSpot; }, get tour() { return tour; }, startTour, endTour, get gliding() { return gliding; }, tryMoment, moments, nature, arrival, tint, fade, wakeHud, wet, thunder, rainy, get shown() { return shown; }, Facts, showFacts, Talk, voice, caller, setSpoken, get way() { return way; }, track, get newUntil() { return newUntil; }, lookFor, found, roadTo, get seek() { return seek; }, get sel() { return sel; }, mic, talk, get board() { return board; }, get recent() { return recent; }, get spins() { return spins; }, openClips, get inbox() { return inbox; }, get onAir() { return onAir; }, get unsent() { return unsent; }, get micOk() { return micOk; }, set micOk(v) { micOk = v; }, get props() { return props; }, Gears, lever, settle() { settledAt = -9; }, Parts: { PARTS, SLOTS, partsIn, COLORS }, makeRig, Fleet, goGarage, dress, bayDo, ours, desk, goSlot, get house() { return house; }, tryPart, get trying() { return bayTry; }, get bay() { return bay; }, get inBay() { return inBay; }, get bayTruck() { return bayTruck(); }, get door() { return doorUp; }, truckOf, Hq, Toss, get patio() { return patio; }, goOut, drawPatio, tossDo, throwBag, tossGame, myToss, get seenToss() { return seenToss; }, get swipe() { return swipe; }, set offBy(v) { offBy = v; }, get offBy() { return offBy; }, base, goInside, hqPick, hqDo, get room() { return room; }, get indoors() { return indoors; }, inRoom,  get drill() { return drill; }, startLesson, openHelp, openFeatures, get newest() { return newest; }, set newest(v) { heardVersion(v); }, mine, cars, storm, Wx, seed, get air() { return air; }, get wx() { return wx; }, set tryWx(v) { tryWx = v; airAt = -1; }, blinkBy, get side() { return side; }, get hazard() { return hazard; }, get own() { return own; }, worldOn, setWorld, weird, wearing, openWeird, fire, get boost() { return boost; }, Cost, Goal, book, openGoals, soloGoals, cheer, get cheers() { return cheers; }, openStop, nearPump, get paying() { return paying; }, get nap() { return nap; }, openPause, goal: () => G.job && goalOf(G.job).id, stands, setTarget, sky, flip, beams, get cruise() { return cruise; }, setCruise, held, goTo, openLoads, flag, get chart() { return chart; }, set chart(v) { chart = v; drawAtlas(); }, lot, act, parkedRigs, cut, get snap() { return snap; }, set snap(v) { snap = v; }, get waitFor() { return waitFor; }, shot(a, b) { pose(0, t); showNear(...[a[0], a[2]]); marks.visible = target.visible = box0.visible = false; camera.position.set(...a); camera.lookAt(...b); renderer.render(scene, camera); }, info: () => ({ ...renderer.info.render }), S, get G() { return G; }, get slot() { return slot; }, Saves, status, check, play, exit, link, mates, live, report, get C() { return C; }, get online() { return online; }, get t() { return t; }, input, press, thumb, tick, render, get cam() { return camMode; }, set cam(v) { camMode = v; snap = true; }, myHorn, hornLevel, gaze, skids, get inside() { return inside; }, camera, get skidding() { return skidding; }, Snd, sample, get odo() { return G.odo; }, hurry() { surpriseIn = 0; }, get surprise() { return lastSurprise; }, get playing() { return playing; }, onScreen() { const p = mine.cab.position.clone().project(camera); return [p.x * innerWidth / 2, p.y * innerHeight / 2]; } };
{ const p = slot ? t : arrival.truck; showNear(p.x, p.z, scene.fog.far); } // the map around it is built now, so it is made ready with the rest
warm(renderer, scene, camera); wet.ready(renderer, scene, camera); nature.ready(renderer, camera); requestAnimationFrame(loop);
