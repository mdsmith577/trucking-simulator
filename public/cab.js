// The inside of your own cab. Only drawn in the cab view. +x is the driver's left, +z is forward.
import * as T from './three.module.min.js';
import { typeOf } from './trucks.js';
import { spotsOf } from './rigs.js';
import { SWING, WIPERS, lamplit, windshield } from './wet.js';
export const EYE = [0.5, 2.98, 3.3];
const DIALS = { mph: { x: 128, max: 100, step: 20 }, rpm: { x: 492, max: 25, step: 5 } }, SMALL = { fuel: { y: 44, name: 'fuel', ends: ['E', 'F'] }, truck: { y: 126, name: 'truck', ends: ['0', '100'] } }, W = 620, H = 236, SWEEP = 2.2, BW = 0.62 * 620 / 512, BH = BW * H / W; // needles swing this far each side of straight up
// Each truck type sits somewhere else and has its own colors and its own things on the dash. post: a bar down the middle of the windshield. window: one behind the seats. Everything else is the same, so the gauges are always in the same place.
const STYLES = {
  tamarack: { dash: 0x4a4440, trim: 0x8a6a48, cloth: 0xb9ad98, seat: 0x6e4a3a },
  stubby: { dash: 0x55595c, trim: 0x2f3335, cloth: 0xa3a8a6, seat: 0x3b3f42, window: true },
  flat: { dash: 0x5a4632, trim: 0xb98b3c, cloth: 0xc9b487, seat: 0x7a5a2c, post: true },
  slope: { dash: 0x3c4650, trim: 0x8fa3b3, cloth: 0xc3ccd2, seat: 0x3f5468 },
  sleeper: { dash: 0x6b665f, trim: 0xb99a72, cloth: 0xe0dacd, seat: 0x9a7f5f },
  parcel: { dash: 0x5b5f58, trim: 0xb08a5a, cloth: 0xe6dfcd, seat: 0x6b5a46, post: true },
  long: { dash: 0x3a1f1c, trim: 0x9a5a2c, cloth: 0x8e3a32, seat: 0x5a1f1c, post: true },
};
const CABINS = { diner: { dash: 0xb3262a, trim: 0xe4e0d6, cloth: 0xf1ead8, seat: 0xc8322b }, lodge: { dash: 0x6b4226, trim: 0xc89a5c, cloth: 0xa8763f, seat: 0x2f5d50 }, lounge: { dash: 0x1c1e30, trim: 0x8a63e8, cloth: 0x2a2c48, seat: 0x55389a } }; // interiors from the shop
export function makeCab(parent, paint, { mat, box, labelTexture }, type, look) {
  const id = typeOf(type), K = { ...STYLES[id], ...CABINS[look?.cabin] }, [up, on] = spotsOf(id).seat, g = new T.Group(); g.visible = false; g.position.set(0, up, on); parent.add(g);
  const M = { dash: mat(K.dash), dark: mat(0x2b2a2b), trim: mat(K.trim), cloth: mat(K.cloth), seat: mat(K.seat), chrome: mat(0xcfd6da), white: mat(0xf4f1e6), sky: new T.MeshBasicMaterial({ color: 0xb4ccd4 }), red: new T.MeshBasicMaterial({ color: 0xff5a36 }) };
  const b = (w, h, d, m, x, y, z, p = g) => { const o = box(w, h, d, m, x, y, z, p, false); o.receiveShadow = false; return o; };
  const tube = (r1, r2, h, n, m, x, y, z, p = g) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), m); o.position.set(x, y, z); p.add(o); return o; };

  /* shell: floor, back wall, roof, doors with windows, windshield posts */
  b(2.3, 0.1, 2.3, M.dark, 0, 1.35, 3.6); if (K.window) { b(2.3, 1.2, 0.08, M.cloth, 0, 1.95, 2.55); b(2.3, 0.3, 0.08, M.cloth, 0, 3.3, 2.55); for (const s of [-1, 1]) b(0.3, 0.6, 0.08, M.cloth, s, 2.85, 2.55); } else b(2.3, 2.1, 0.08, M.cloth, 0, 2.4, 2.55); b(2.3, 0.08, 2.15, M.cloth, 0, 3.52, 3.6);
  for (const s of [-1, 1]) {
    b(0.07, 1.15, 2.1, paint, 1.14 * s, 1.95, 3.6); b(0.1, 0.09, 2.1, M.dark, 1.12 * s, 2.54, 3.6); b(0.12, 0.1, 0.7, M.trim, 1.06 * s, 2.3, 3.5); // door, sill, arm rest
    b(0.08, 1.05, 0.6, M.cloth, 1.13 * s, 3.05, 2.85); b(0.07, 0.12, 1.6, M.cloth, 1.12 * s, 3.44, 3.9);
    const post = b(0.07, 1.02, 0.09, M.cloth, 1.1 * s, 3.03, 4.62); post.rotation.x = -0.12;
    b(0.22, 0.47, 0.01, M.sky, 1.427 * s, 2.7, 4.605); // mirror glass, for looks only
    b(0.55, 0.16, 0.6, M.seat, 0.5 * s, 2.05, 3.05); b(0.55, 0.75, 0.14, M.seat, 0.5 * s, 2.42, 2.75);
  }
  b(2.3, 0.1, 0.16, M.cloth, 0, 3.47, 4.5);

  /* dashboard */
  b(2.22, 0.5, 0.5, M.dash, 0, 2.2, 4.52); b(2.22, 0.05, 0.62, M.dark, 0, 2.47, 4.48); b(2.2, 0.07, 0.03, M.trim, 0, 2.38, 4.25); b(0.5, 0.42, 0.3, M.dash, -0.12, 2.15, 4.2);
  for (const x of [-0.24, 0]) b(0.17, 0.09, 0.02, M.dark, x, 2.26, 4.04); for (let i = 0; i < 4; i++) tube(0.02, 0.02, 0.03, 8, M.chrome, -0.27 + i * 0.1, 2.14, 4.04).rotation.x = Math.PI / 2;

  /* what only this type has */
  if (K.post) { const p = b(0.05, 1.02, 0.05, M.dark, 0, 3.0, 4.68); p.rotation.x = -0.12; }
  if (id === 'long') { b(2.2, 0.13, 0.02, M.trim, 0, 2.3, 4.255); for (let i = 0; i < 4; i++) { tube(0.055, 0.055, 0.02, 14, M.chrome, -0.5 - i * 0.14, 2.3, 4.235).rotation.x = Math.PI / 2; tube(0.043, 0.043, 0.024, 14, M.white, -0.5 - i * 0.14, 2.3, 4.233).rotation.x = Math.PI / 2; b(0.006, 0.034, 0.006, M.red, -0.5 - i * 0.14, 2.312, 4.218); } for (const s of [-1, 1]) b(0.02, 0.1, 0.02, M.chrome, 0.9 * s, 3.34, 4.4); }
  if (id === 'flat') { b(0.62, 0.62, 1.7, M.trim, 0, 1.7, 3.5); b(0.64, 0.04, 1.72, M.dark, 0, 2.02, 3.5); b(0.3, 0.05, 0.22, M.white, -0.02, 2.06, 3.7); tube(0.016, 0.016, 0.5, 8, M.chrome, 0.14, 2.25, 3.62); tube(0.04, 0.04, 0.06, 10, M.dark, 0.14, 2.52, 3.62); } // the engine is under this box
  if (id === 'stubby') { b(0.26, 0.02, 0.34, M.trim, -0.72, 2.51, 4.44).rotation.x = -0.12; b(0.22, 0.012, 0.3, M.white, -0.72, 2.525, 4.44).rotation.x = -0.12; for (let i = 0; i < 4; i++) b(0.16, 0.006, 0.012, M.dash, -0.72, 2.536 - i * 0.004, 4.53 - i * 0.05); } // a clipboard
  if (id === 'slope' || id === 'sleeper') { const s = b(0.5, 0.26, 0.05, M.dark, -0.68, 2.66, 4.42); s.rotation.y = 0.35; const q = new T.Mesh(new T.PlaneGeometry(0.44, 0.21), new T.MeshBasicMaterial({ map: labelTexture(220, 104, x => { x.fillStyle = '#1d3a4a'; x.fillRect(0, 0, 220, 104); x.strokeStyle = '#8fd0b0'; x.lineWidth = 9; x.beginPath(); x.moveTo(20, 96); x.lineTo(70, 60); x.lineTo(118, 66); x.lineTo(196, 14); x.stroke(); x.fillStyle = '#ffb52e'; x.beginPath(); x.arc(118, 66, 10, 0, 7); x.fill(); }) })); q.position.set(-0.671, 2.66, 4.394); q.rotation.y = Math.PI + 0.35; g.add(q); } // a screen
  if (id === 'sleeper') { for (const s of [-1, 1]) b(0.5, 0.34, 0.02, M.trim, 0.62 * s, 3.2, 2.6); b(0.62, 1.3, 0.02, M.dark, 0, 2.2, 2.595); b(0.03, 1.3, 0.03, M.trim, 0.3, 2.2, 2.6); } // cupboards and the way to the bed

  /* what the interior from the shop adds */
  if (look?.cabin === 'diner') { const m = new T.MeshLambertMaterial({ map: labelTexture(704, 32, x => { for (let i = 0; i < 44; i++) for (const j of [0, 1]) { x.fillStyle = (i + j) % 2 ? '#17191b' : '#fbf7ee'; x.fillRect(i * 16, j * 16, 16, 16); } }) }), q = new T.Mesh(new T.PlaneGeometry(2.2, 0.1), m); q.position.set(0, 2.385, 4.225); q.rotation.y = Math.PI; g.add(q); for (const s of [-1, 1]) { const o = new T.Mesh(new T.PlaneGeometry(1.9, 0.1), m); o.position.set(1.095 * s, 2.44, 3.6); o.rotation.y = -s * Math.PI / 2; g.add(o); } }
  if (look?.cabin === 'lodge') { for (let i = 0; i < 9; i++) tube(0.075, 0.075, 2.05, 8, i % 2 ? M.trim : M.cloth, -1 + i * 0.25, 3.47, 3.6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) tube(0.07, 0.07, 1.9, 8, i % 2 ? M.cloth : M.trim, 1.09 * s, 1.72 + i * 0.14, 3.6).rotation.x = Math.PI / 2; }
  if (look?.cabin === 'lounge') { const star = new T.MeshBasicMaterial({ color: 0xfff3b0 }), line = new T.MeshBasicMaterial({ color: 0xb08bff }); for (let i = 0; i < 26; i++) { const k = 0.012 + (i * 7 % 5) * 0.004; b(k, 0.006, k, star, -1 + (i * 0.618 % 1) * 2, 3.476, 2.75 + (i * 0.381 % 1) * 1.6); } b(2.2, 0.012, 0.02, line, 0, 2.345, 4.24); for (const s of [-1, 1]) b(0.012, 0.014, 1.95, line, 1.09 * s, 2.47, 3.6); }

  /* gauges: a painted face, with needles that move and a small screen for the miles */
  const face = labelTexture(W, H, x => {
    x.fillStyle = '#17191b'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const [k, d] of Object.entries(DIALS)) {
      x.fillStyle = '#f6f3e8'; x.beginPath(); x.arc(d.x, 112, 104, 0, 7); x.fill(); x.fillStyle = '#17191b'; x.strokeStyle = '#17191b';
      for (let v = 0; v <= d.max; v += d.step / 2) { const a = -SWEEP + v / d.max * SWEEP * 2, big = v % d.step === 0, s = Math.sin(a), c = -Math.cos(a); x.lineWidth = big ? 6 : 3; x.beginPath(); x.moveTo(d.x + s * 98, 112 + c * 98); x.lineTo(d.x + s * (big ? 82 : 88), 112 + c * (big ? 82 : 88)); x.stroke(); if (big) { x.font = '900 26px Overpass, Arial'; x.fillText(v, d.x + s * 62, 114 + c * 62); } }
      x.font = '600 17px Overpass, Arial'; if (k === 'mph') x.fillText('mph', d.x, 82); else { x.fillText('rpm', d.x, 146); x.fillText('x100', d.x, 164); }
    }
    for (const d of Object.values(SMALL)) { // fuel and the shape the truck is in: the needle swings from left to right
      x.fillStyle = '#f6f3e8'; x.beginPath(); x.arc(W / 2, d.y, 38, 0, 7); x.fill(); x.lineWidth = 6; for (let i = 0; i < 20; i++) { const a = (-1.2 + i / 20 * 2.4) - Math.PI / 2; x.strokeStyle = i < 4 ? '#d8432b' : '#17191b'; x.beginPath(); x.arc(W / 2, d.y + 9, 35, a, a + 0.1); x.stroke(); }
      x.fillStyle = '#17191b'; x.font = '900 13px Overpass, Arial'; x.fillText(d.ends[0], W / 2 - 23, d.y + 13); x.fillText(d.ends[1], W / 2 + 21, d.y + 13); x.font = '900 14px Overpass, Arial'; x.fillText(d.name, W / 2, d.y + 27);
    }
  });
  const panel = new T.Group(); panel.position.set(EYE[0], 2.585, 4.2); panel.rotation.set(0.24, Math.PI, 0, 'YXZ'); panel.rotation.x = -0.24; g.add(panel); // faces the driver
  b(BW + 0.05, BH + 0.05, 0.06, M.dark, 0, 0, -0.04, panel); b(BW + 0.09, 0.03, 0.13, M.dark, 0, BH / 2 + 0.03, 0.01, panel);
  const glass = (map, w, h, x, y, z) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map })); o.position.set(x, y, z); panel.add(o); return o; };
  glass(face, BW, BH, 0, 0, 0);
  const px = BW / W, needles = {};
  for (const [k, d] of Object.entries(DIALS)) { const n = new T.Group(); n.position.set((d.x - W / 2) * px, (H / 2 - 112) * px, 0.006); b(0.009, 0.1, 0.002, M.red, 0, 0.04, 0, n); tube(0.012, 0.012, 0.006, 12, M.dark, 0, 0, 0.001, n).rotation.x = Math.PI / 2; panel.add(n); needles[k] = n; }
  for (const [k, d] of Object.entries(SMALL)) { const n = new T.Group(); n.position.set(0, (H / 2 - d.y - 9) * px, 0.006); b(0.006, 0.038, 0.002, M.red, 0, 0.015, 0, n); tube(0.008, 0.008, 0.006, 10, M.dark, 0, 0, 0.001, n).rotation.x = Math.PI / 2; panel.add(n); needles[k] = n; }
  const small = document.createElement('canvas'); small.width = 176; small.height = 44; const smallMap = new T.CanvasTexture(small); smallMap.colorSpace = T.SRGBColorSpace;
  glass(smallMap, 74 * px, 19 * px, (DIALS.mph.x - W / 2) * px, (H / 2 - 154) * px, 0.004); let shown = '';
  const odometer = text => { if (text === shown) return; shown = text; const x = small.getContext('2d'); x.fillStyle = '#17191b'; x.fillRect(0, 0, 176, 44); x.fillStyle = '#ffd98a'; x.font = text.length > 7 ? '900 34px Overpass, Arial' : '900 38px Overpass, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 88, 25); smallMap.needsUpdate = true; };

  /* steering wheel */
  const column = new T.Group(); column.position.set(EYE[0], 2.37, 4.0); column.rotation.set(-0.5, Math.PI, 0, 'YXZ'); g.add(column); const wheel = new T.Group(); column.add(wheel);
  { const p = [], idx = [], R = 0.235, r = 0.015, A = 40, B = 8; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const u = i / A * Math.PI * 2, v = j / B * Math.PI * 2, q = R + r * Math.cos(v); p.push(Math.cos(u) * q, Math.sin(u) * q, r * Math.sin(v)); if (i < A && j < B) { const a = i * (B + 1) + j, c = a + B + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); } }
    const ring = new T.BufferGeometry(); ring.setAttribute('position', new T.Float32BufferAttribute(p, 3)); ring.setIndex(idx); ring.computeVertexNormals(); wheel.add(new T.Mesh(ring, M.dark)); }
  for (const a of [0, Math.PI * 2 / 3, Math.PI * 4 / 3]) { const s = b(0.028, 0.235, 0.012, M.chrome, Math.sin(a) * 0.118, -Math.cos(a) * 0.118, 0, wheel); s.rotation.z = a; }
  tube(0.055, 0.06, 0.04, 14, paint, 0, 0, 0.01, wheel).rotation.x = Math.PI / 2; b(0.05, 0.03, 0.05, M.trim, 0, 0.235, 0, wheel); // a stripe of tape at the top shows how far it is turned
  tube(0.035, 0.035, 0.4, 8, M.dark, 0, 0, -0.2, column).rotation.x = Math.PI / 2;

  /* toys: a bobblehead moose, fuzzy dice and a coffee */
  const moose = new T.Group(); moose.position.set(0.0, 2.5, 4.5); moose.rotation.y = Math.PI - 0.3; moose.scale.setScalar(1.15); g.add(moose);
  const fur = mat(0x7a5236), tan = mat(0xb98a5c), horn = mat(0xe2cda0), ink = mat(0x1b1d1f);
  tube(0.06, 0.065, 0.02, 14, M.dark, 0, 0.01, 0, moose); const toy = look?.toy; if (!toy) { b(0.075, 0.075, 0.055, paint, 0, 0.065, 0, moose); for (const s of [-1, 1]) { b(0.025, 0.03, 0.03, fur, 0.022 * s, 0.03, 0.004, moose); b(0.02, 0.06, 0.028, fur, 0.048 * s, 0.065, 0.008, moose); }
  } const head = new T.Group(); head.position.set(0, 0.108, 0); moose.add(head); if (!toy) { tube(0.008, 0.008, 0.03, 6, M.chrome, 0, 0, 0, head);
  b(0.082, 0.08, 0.07, fur, 0, 0.05, 0, head); b(0.07, 0.05, 0.05, tan, 0, 0.032, 0.052, head); for (const s of [-1, 1]) { b(0.012, 0.016, 0.006, ink, 0.022 * s, 0.063, 0.037, head); b(0.008, 0.01, 0.004, ink, 0.016 * s, 0.038, 0.078, head); b(0.03, 0.015, 0.02, fur, 0.052 * s, 0.062, 0, head); const a = b(0.075, 0.016, 0.02, horn, 0.078 * s, 0.1, 0, head); a.rotation.z = 0.3 * s; for (const k of [0.055, 0.082, 0.108]) b(0.013, 0.04, 0.016, horn, k * s, 0.118 + k * 0.2, 0, head); }
  b(0.09, 0.028, 0.08, M.red, 0, 0.1, 0, head); b(0.07, 0.008, 0.04, M.red, 0, 0.09, 0.055, head); // trucker cap
  }
  if (toy) { // the ones from the shop nod on a spring too
    const ball = (r, m, x, y, z, p, sy = 1, sz = 1) => { const o = new T.Mesh(new T.SphereGeometry(r, 12, 9), m); o.position.set(x, y, z); o.scale.set(1, sy, sz); p.add(o); return o; };
    if (toy === 'duck') { const y = mat(0xffd23a, { flatShading: false }), o = mat(0xf0802a); ball(0.075, y, 0, 0.075, -0.01, moose, 0.75, 1.15); b(0.05, 0.03, 0.05, y, 0, 0.1, -0.095, moose).rotation.x = 0.6; ball(0.052, y, 0, 0.055, 0.035, head); b(0.045, 0.014, 0.04, o, 0, 0.045, 0.09, head); for (const s of [-1, 1]) { ball(0.009, ink, 0.022 * s, 0.07, 0.08, head); ball(0.035, y, 0.066 * s, 0.085, -0.02, moose, 0.7, 1.3); } }
    if (toy === 'cactus') { const c = mat(0x3f8a4a), pot = mat(0xb5613a), pink = mat(0xe85d9a); tube(0.06, 0.045, 0.07, 12, pot, 0, 0.05, 0, moose); tube(0.066, 0.066, 0.02, 12, pot, 0, 0.09, 0, moose); tube(0.035, 0.038, 0.17, 9, c, 0, 0.07, 0, head); ball(0.035, c, 0, 0.155, 0, head); for (const [s, y] of [[1, 0.06], [-1, 0.09]]) { tube(0.017, 0.017, 0.05, 7, c, 0.05 * s, y, 0, head).rotation.z = Math.PI / 2; tube(0.017, 0.017, 0.06, 7, c, 0.072 * s, y + 0.025, 0, head); ball(0.017, c, 0.072 * s, y + 0.055, 0, head); } ball(0.018, pink, 0.01, 0.193, 0, head); for (const s of [-1, 1]) ball(0.006, ink, 0.013 * s, 0.12, 0.036, head); b(0.02, 0.004, 0.004, ink, 0, 0.1, 0.038, head); }
    if (toy === 'gnome') { const blue = mat(0x2f62a8), skin = mat(0xf0b893), red = mat(0xc8322b); tube(0.035, 0.06, 0.09, 10, blue, 0, 0.065, 0, moose); b(0.1, 0.016, 0.085, ink, 0, 0.06, 0, moose); ball(0.042, skin, 0, 0.035, 0, head); ball(0.012, skin, 0, 0.035, 0.044, head); const beard = new T.Mesh(new T.ConeGeometry(0.04, 0.08, 10), M.white); beard.rotation.x = Math.PI; beard.position.set(0, -0.01, 0.022); head.add(beard); const hat = new T.Mesh(new T.ConeGeometry(0.05, 0.13, 12), red); hat.position.set(0, 0.11, 0); head.add(hat); for (const s of [-1, 1]) ball(0.006, ink, 0.016 * s, 0.048, 0.038, head); }
  }

  const spots = labelTexture(64, 64, x => { x.fillStyle = '#fbf7ee'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#1b1d1f'; for (const [i, j] of [[16, 16], [48, 16], [32, 32], [16, 48], [48, 48]]) { x.beginPath(); x.arc(i, j, 7, 0, 7); x.fill(); } }), fuzz = new T.MeshLambertMaterial({ map: spots });
  const dice = [[0.04, 0.27], [-0.05, 0.35]].map(([x, drop], i) => { const o = new T.Group(); o.position.set(0.22 + x, 3.44, 4.36); b(0.006, drop, 0.006, M.white, 0, -drop / 2, 0, o); b(0.085, 0.085, 0.085, fuzz, 0, -drop - 0.04, 0, o).rotation.y = i ? 0.5 : -0.3; g.add(o); return o; });

  tube(0.05, 0.05, 0.035, 14, M.dark, -0.34, 2.5, 4.36); tube(0.045, 0.034, 0.13, 14, M.white, -0.34, 2.56, 4.36); tube(0.0455, 0.041, 0.05, 14, M.trim, -0.34, 2.565, 4.36); tube(0.048, 0.048, 0.014, 14, M.dark, -0.34, 2.63, 4.36);

  /* wipers outside the windshield, and the two arrows that blink on the dashboard */
  const wipers = WIPERS.map(x => { const o = new T.Group(); o.position.set(x, 2.46, 4.8); o.rotation.x = -0.18; b(0.022, 0.8, 0.02, M.dark, 0, 0.4, 0, o); b(0.035, 0.6, 0.012, M.dark, 0, 0.5, -0.015, o); g.add(o); return o; }); let wipe = 0, sweeps = 0;
  const arrow = labelTexture(64, 64, x => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(4, 32); x.lineTo(34, 6); x.lineTo(34, 22); x.lineTo(60, 22); x.lineTo(60, 42); x.lineTo(34, 42); x.lineTo(34, 58); x.closePath(); x.fill(); });
  const arrows = [252, 368].map((x, i) => { const o = glass(arrow, 30 * px, 30 * px, (x - W / 2) * px, (H / 2 - 22) * px, 0.004); if (i) o.rotation.z = Math.PI; o.material.transparent = true; o.material.color.set(0x1d3326); return o.material.color; });

  /* the light in the ceiling, and drops on the windshield. See wet.js */
  const U = paint.cabin ||= { dome: { value: new T.Vector3() }, warm: { value: 0 } }, drops = { value: 0 }, wiped = { value: 0 }, wet = windshield(drops, wiped); g.add(wet); // the paint outlives this cab, so what it follows is kept with it
  const bulb = new T.MeshBasicMaterial({ color: 0x8f8b80 }); b(0.3, 0.03, 0.14, bulb, 0, 3.46, 4.12); const off = new T.Color(0x8f8b80), lit = new T.Color(0xffe0a8), faces = panel.children.filter(o => o.material?.map).slice(0, 2).map(o => o.material.color);
  { const done = new Set(); g.traverse(o => { const m = o.material; if (m?.isMeshLambertMaterial && !done.has(m)) { done.add(m); if (m !== paint || !paint.lamplit) lamplit(m, U); } }); if (!paint.lamplit) { paint.lamplit = true; paint.needsUpdate = true; } }

  /* motion: the toys hang on springs and feel the truck speed up, brake and turn */
  const spring = () => ({ a: 0, v: 0 }), sway = { nod: spring(), tilt: spring(), dx: spring(), dz: spring() }; let was = null;
  const pull = (s, force, stiff, damp, dt) => { s.v += (force - stiff * s.a - damp * s.v) * dt; s.a = Math.max(-0.9, Math.min(0.9, s.a + s.v * dt)); };
  return { group: g, eye: [EYE[0], EYE[1] + up, EYE[2] + on], remove() { parent.remove(g); g.traverse(o => { o.geometry?.dispose(); if (o.material && o.material !== paint) { o.material.map?.dispose(); o.material.dispose(); } }); }, mirror: M.sky, wheel, needles, head, dice, wipers, arrows, wet, get glow() { return U.warm.value; }, get sweeps() { return sweeps; }, get miles() { return shown; },
    move(p, rpm, miles, dt, fuel = 100, shape = 100, { rain = 0, left = false, right = false, glow = 0, beads = 0 } = {}) { // p is where the truck is drawn. fuel and shape: percent. rain: how fast the wipers go, 0 to stop them. left, right: a blinker is lit. glow: the cab light, 0 to 1. beads: drops on the windshield on a rainy night, 0 to 1
      if (rain > 0 || wipe > 0) { const half = Math.floor(wipe * 2); wipe += dt * (0.45 + rain * (0.45 - beads * 0.2)); if (Math.floor(wipe * 2) !== half) sweeps++; if (wipe >= 1) wipe = rain > 0 ? wipe % 1 : 0; } for (const o of wipers) o.rotation.z = SWING[0] + (1 - Math.cos(wipe * Math.PI * 2)) * SWING[1] / 2; // a sweep is always finished
      wet.visible = beads > 0.02; drops.value = beads; wiped.value = wipe; if (U.warm.value || glow) { U.warm.value = glow; g.localToWorld(U.dome.value.set(-0.05, 3.3, 3.75)); bulb.color.copy(off).lerp(lit, glow); for (const c of faces) c.setRGB(1 - 0.25 * glow, (1 - 0.32 * glow) * (1 - 0.25 * glow), (1 - 0.66 * glow) * (1 - 0.25 * glow)); }
      arrows[0].set(left ? 0x3dff7c : 0x1d3326); arrows[1].set(right ? 0x3dff7c : 0x1d3326);
      wheel.rotation.z = p.steer * 4; odometer(miles);
      const turn = (n, v) => { const to = SWEEP - Math.max(0, Math.min(1, v)) * SWEEP * 2; n.rotation.z = n.on ? n.rotation.z + (to - n.rotation.z) * (1 - Math.exp(-dt * 12)) : to; n.on = true; };
      for (const [n, v] of [[needles.fuel, fuel], [needles.truck, shape]]) n.rotation.z = 1.2 - v / 100 * 2.4;
      turn(needles.mph, Math.abs(p.v) * 2.237 / DIALS.mph.max); turn(needles.rpm, (6 + rpm * 12) / DIALS.rpm.max);
      if (was && dt > 0) {
        const lim = (v, m) => Math.max(-m, Math.min(m, v)), fwd = lim((p.v - was.v) / dt, 8), side = lim(p.v * Math.atan2(Math.sin(p.h - was.h), Math.cos(p.h - was.h)) / dt, 6), hum = Math.abs(p.v) > 1 ? Math.sin(p.x * 1.7 + p.z * 1.3) * 3 : 0, n = Math.ceil(dt / 0.008);
        for (let i = 0; i < n; i++) { const d = dt / n; pull(sway.nod, -fwd * 9 + hum * 3, 190, 3, d); pull(sway.tilt, side * 9 + hum * 2, 160, 3, d); pull(sway.dz, fwd * 3 + hum * 0.4, 30, 1.2, d); pull(sway.dx, side * 3, 30, 1.2, d); }
      }
      was = { v: p.v, h: p.h };
      head.rotation.set(sway.nod.a, 0, sway.tilt.a); dice.forEach((o, i) => o.rotation.set(sway.dz.a * (1 - i * 0.12), 0, sway.dx.a * (1 - i * 0.12)));
    } };
}
