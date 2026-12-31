// Paint jobs. Each truck's paint is one picture, drawn here and wrapped around the cab: both sides, the top and the front. Drawn again only when the look changes. Distances are meters, as in rigs.js.
import * as T from './three.module.min.js';
import { PAINT, typeOf } from './trucks.js';
import { secondOf } from './parts.js';
import { stickAll } from './stickers.js';
// The picture is 10.24 m square. at: the corner of each part in it. Ahead is always to the right, so both sides read x from Z0. On the left side of the truck, and on top, that is a mirror image, so decals are turned around there.
const Z0 = 1.5, Y1 = 5, W = 10.24, LONG = 5.1, TALL = 4.8, WIDE = 3.4, AT = { left: [0.01, 0.01], right: [5.13, 0.01], top: [0.01, 4.83], front: [5.13, 4.83] };
// Where a point of the shape is in the picture. n: the way its face looks
export function spotOf(x, y, z, nx, ny, nz, mid = z) { // mid: how far ahead the middle of the face is. Only the nose uses the front, or door edges would show it
  const a = Math.abs(nx) > 0.55 ? nx > 0 ? AT.left : AT.right : Math.abs(ny) > 0.32 || nz < -0.5 && Math.abs(nz) < 0.9 ? AT.top : mid > 5.3 ? AT.front : AT.left;
  z = Math.max(z, Z0 + 0.03); // a van is longer than the picture. Its back wears the edge of it, so stripes run on
  const [u, v] = a === AT.top ? [z - Z0, x + WIDE / 2] : a === AT.front ? [x + WIDE / 2, Y1 - y] : [z - Z0, Y1 - y]; return [(a[0] + u) / W, 1 - (a[1] + v) / W];
}
// low: where the color splits, at the back and at the nose. nose: how far ahead the paint goes. mid: the height of the lines on the side. hot: how high the flames start and end. far: how far back they reach
const FITS = {
  tamarack: { low: [2, 1.45], nose: 6.1, mid: 2.05, hot: [0.95, 2.25], far: 2.35 }, long: { low: [1.95, 1.5], nose: 6.1, mid: 2.05, hot: [1.05, 2.5], far: 2.35 }, slope: { low: [1.95, 1.2], nose: 6.25, mid: 2.0, hot: [0.6, 2.2], far: 2.5 },
  flat: { low: [2.05, 1.8], nose: 6.24, mid: 2.05, hot: [1.05, 2.35], far: 3.5 }, stubby: { low: [1.95, 1.55], nose: 6.05, mid: 2.05, hot: [1.05, 2.45], far: 3.1 }, parcel: { low: [1.95, 1.4], nose: 6.05, mid: 2.05, hot: [0.95, 1.7], far: 2.4 }, sleeper: { low: [1.95, 1.25], nose: 6.2, mid: 2.05, hot: [0.8, 2.3], far: 2.4 },
};
const lighter = (c, k) => { const q = new T.Color(c).lerp(new T.Color(k > 0 ? 0xffffff : 0x000000), Math.abs(k)); return '#' + q.getHexString(); };
const warm = c => '#' + new T.Color(c).lerp(new T.Color(['#c8322b', '#e8651a', '#e8a317'].includes(c) ? 0xffd23a : 0xffffff), 0.45).getHexString(); // the hot end of a flame
// One flame: from the nose at height y, h high there, back to a thin tip that curls up
function lick(g, z0, y, h, z1, up) { const l = z0 - z1; g.moveTo(z0, y - h / 2); g.bezierCurveTo(z0 - l * 0.3, y - h * 0.75, z0 - l * 0.5, y + h * 0.1, z1, y + up); g.bezierCurveTo(z0 - l * 0.62, y + h * 0.42 + up * 0.7, z0 - l * 0.32, y + h * 0.18, z0, y + h / 2); }
const JOBS = {
  twotone: {
    side(g, f, c) { const [b, n] = f.low, line = d => { g.moveTo(Z0, b + d); g.lineTo(3.4, b + d); g.bezierCurveTo(4.6, b + d, 4.7, n + d, f.nose + 0.6, n + d); }; g.fillStyle = c; g.beginPath(); line(0); g.lineTo(7, 0); g.lineTo(Z0, 0); g.fill(); g.strokeStyle = c; g.lineWidth = 0.05; g.beginPath(); line(0.13); g.stroke(); },
    front(g, f, c) { g.fillStyle = c; g.fillRect(-2, 0, 4, f.low[1]); g.fillRect(-2, f.low[1] + 0.105, 4, 0.05); }, top() {},
  },
  stripes: {
    side(g, f, c) { g.strokeStyle = c; g.lineJoin = 'round'; [[0.2, 0.2], [0, 0.11], [-0.13, 0.05]].forEach(([d, w]) => { g.lineWidth = w; g.beginPath(); g.moveTo(7, f.mid + d - 0.28); g.lineTo(4.55, f.mid + d); g.lineTo(3.35 + d, f.mid + d); g.lineTo(2.35 + d, f.mid + d + 1.35); g.lineTo(1.3, f.mid + d + 1.35); g.stroke(); }); },
    front(g, f, c) { g.fillStyle = c; for (const [d, w] of [[0.2, 0.2], [0, 0.11], [-0.13, 0.05]]) g.fillRect(-2, f.mid + d - 0.17 - w / 2, 4, w); }, top() {},
  },
  racing: {
    side(g, f, c) { g.fillStyle = c; g.fillRect(Z0, 1.2, 6, 0.1); },
    front(g, f, c) { g.fillStyle = c; for (const x of [-0.36, 0.36]) g.fillRect(x - 0.22, 0, 0.44, 5); }, top(g, f, c) { g.fillStyle = c; for (const x of [-0.36, 0.36]) g.fillRect(Z0 - 1, x - 0.22, 7, 0.44); },
  },
  flames: {
    side(g, f, c) {
      const [a, b] = f.hot, h = b - a, l = f.nose - f.far, z = f.nose + 0.2, set = () => { g.beginPath(); for (const [y, t, far, up] of [[0.06, 0.26, 0.55, 0.03], [0.3, 0.3, 0.98, 0.12], [0.53, 0.24, 0.62, 0.12], [0.73, 0.28, 0.9, 0.2], [0.95, 0.22, 0.66, 0.16]]) { lick(g, z, a + h * y, h * t, z - (l + 0.2) * far, h * up); g.closePath(); } };
      const q = g.createLinearGradient(f.nose, 0, f.far, 0), hot = warm(c); q.addColorStop(0, hot); q.addColorStop(0.42, c); q.addColorStop(1, lighter(c, -0.15)); g.strokeStyle = lighter(c, -0.5); g.lineWidth = 0.055; g.lineJoin = 'round'; set(); g.stroke(); g.fillStyle = q; g.fill();
    },
    front(g, f, c) { g.fillStyle = warm(c); g.fillRect(-2, f.hot[0], 4, f.hot[1] - f.hot[0]); },
    top(g, f, c) { const q = g.createLinearGradient(f.nose, 0, f.nose - 1.7, 0); q.addColorStop(0, warm(c)); q.addColorStop(1, c); g.strokeStyle = lighter(c, -0.5); g.lineWidth = 0.055; g.beginPath(); [[-1.02, 1.1], [-0.62, 1.7], [-0.2, 1.25], [0.2, 1.75], [0.62, 1.2], [1.02, 1.65]].forEach(([x, far], i) => { lick(g, f.nose + 0.2, x, 0.4, f.nose + 0.2 - far, i % 2 ? 0.08 : -0.08); g.closePath(); }); g.stroke(); g.fillStyle = q; g.fill(); },
  },
};
// Where decals count from: the middle of the door name, [up, ahead], and how far ahead the middle of the hood is. The flat front has no hood, so its roof stands in
const FROM = { tamarack: [1.75, 4.05, 5.35], long: [1.82, 3.73, 5.15], slope: [1.9, 3.85, 5.4], flat: [2, 3.95, 4.7], stubby: [1.85, 3.66, 5.2], parcel: [1.42, 4.3, 5.5], sleeper: [1.95, 3.75, 5.45] };
export const fromOf = type => FROM[typeOf(type)];
// The picture for one truck, drawn on g. fine: points a meter is drawn with. art: the company's drawings
function paintwork(g, type, look, paint, fine, art) {
  const size = Math.round(W * fine); g.fillStyle = paint; g.fillRect(0, 0, size, size); const job = JOBS[look?.style], f = FITS[typeOf(type)], ink = secondOf(look, paint);
  const [up, ahead, mid] = fromOf(type); if (job || look?.decals) for (const [name, w, h] of [['left', LONG, TALL], ['right', LONG, TALL], ['top', LONG, WIDE], ['front', WIDE, TALL]]) {
    const [x, y] = AT[name]; g.save(); g.scale(fine, fine); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); if (name === 'top') g.translate(-Z0, WIDE / 2); else { g.translate(name === 'front' ? WIDE / 2 : -Z0, Y1); g.scale(1, -1); }
    job?.[name === 'left' || name === 'right' ? 'side' : name](g, f, ink);
    if (name === 'top') stickAll(g, look?.decals, 'top', art, (g, d) => { g.translate(mid - d.y, d.x); g.transform(0, 1, 1, 0, 0, 0); }); else if (name !== 'front') { const way = name === 'left' ? -1 : 1; stickAll(g, look?.decals, 'side', art, (g, d) => { g.translate(ahead + d.x, up + d.y); g.scale(way, -1); }); } g.restore();
  }
}
let bare = null; const blank = () => { if (!bare) { const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 4, 4); bare = new T.CanvasTexture(c); } return bare; };
// The material the painted parts of a cab wear. It always has a picture, so changing the paint job never rebuilds a shader.
export class Skin {
  constructor(fine) { this.fine = fine; this.sheets = new Map(); this.key = ''; this.mat = new T.MeshLambertMaterial({ color: PAINT[0], flatShading: true, map: blank() }); }
  // art: the company's drawings. fine: another sharpness for now, while a decal is being dragged
  wear(type, look, paint, art, fine = this.fine) {
    const on = look?.style || look?.decals?.length, key = on ? [typeOf(type), look.style, secondOf(look, paint), paint, JSON.stringify(look.decals || 0), (look.decals || []).filter(d => d.k === 'draw' && art?.[d.v]).length, fine].join() : paint; if (key === this.key) return; this.key = key; if (!on) { this.drop(); this.mat.color.set(paint); this.mat.map = blank(); return; }
    let t = this.sheets.get(fine); if (!t) { const c = document.createElement('canvas'); c.width = c.height = Math.round(W * fine); t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; this.sheets.set(fine, t); }
    paintwork(t.image.getContext('2d'), type, look, paint, fine, art); t.needsUpdate = true; this.mat.color.set('#ffffff'); this.mat.map = t;
  }
  drop() { for (const t of this.sheets.values()) t.dispose(); this.sheets.clear(); }
}
export function vanArt(x, w, h, company, fit) { // the company name and a parcel with a bow, on the side of a parcel van
  x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#f3ecd9'; fit(x, company, w - 250, 176); x.fillText(company, 232, h * 0.41); x.font = '600 58px Overpass, Arial'; x.fillText('Parcels to your porch', 236, h * 0.82);
  x.lineJoin = 'round'; x.fillStyle = '#d9a866'; x.beginPath(); x.roundRect(28, 74, 168, 150, 14); x.fill(); x.fillStyle = '#f3ecd9'; x.fillRect(100, 74, 24, 150); x.fillRect(28, 126, 168, 20); x.strokeStyle = '#f3ecd9'; x.lineWidth = 13; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(112 + s * 30, 52, 27, 15, s * 0.45, 0, 7); x.stroke(); }
}
