// Kasbeer, IL: the facts of the town (version 61). No graphics. How it was measured: "Kasbeer and Ohio, IL" in notes/roadmap.md. Half size
import { sign } from './citykit.js';
const PI = Math.PI;
export const KAS = { x: -2713, z: -4387 }; // IL 26 at 2460 North Ave
const k = (e, n) => [KAS.x + e, KAS.z - n], ks = l => l.map(p => k(...p));
const xz = ([x, z]) => ({ x, z }), mark = (kind, [x, z], h, w, d, cx, cz, more = {}) => ({ kind, x, z, h, w, d, cx, cz, ...more });

export const KASBEER = {
  name: 'Kasbeer', labels: [['KASBEER', KAS.x - 190, KAS.z - 40]],
  places: { 'downtown Kasbeer': k(121, -1) }, area: [KAS.x - 40, KAS.x + 430, KAS.z - 120, KAS.z + 120],
  streets: [
    ['2460 North Ave', ks([[0, 0], [181, 0], [313, -3], [470, -4]]), 'street', { r: 20 }],
    ['2470 North Ave', ks([[0, 77], [121, 76]]), 'street', { r: 20 }],
    ['2040 East St', ks([[121, 76], [165, 75], [181, 58], [181, 0]]), 'street', { r: 20 }],
    ['2030 East St', ks([[62, 76.5], [62, 0]]), 'street', { r: 20 }], ['2035 East St', ks([[121, 76], [121, 0]]), 'street', { r: 20 }],
  ],
  pads: [{ x: KAS.x + 215, z: KAS.z - 15, w: 275, d: 115, fade: 90 }],
  depots: [{ id: 'tall', name: 'Tallgrass Grain Exchange', ...xz(k(372, -3)), h: PI, color: 0x8a6d2f, nearer: true, loads: ['Seed corn', 'Soybeans', 'Livestock feed', 'Sweet corn'] }],
  bare: [[-2544, -4446, 9]], // no street trees inside the bend of 2040 East St: a trailer cuts it
  rows: [], marks: [
    mark('church', k(92, 25), PI, 10, 20, 12, 15), mark('hall', k(134, 101), 0, 14, 20, 14, 15, { name: 'POST OFFICE' }),
    mark('binrow', k(223, 70), 0.75, 44, 8, 24, 20), mark('binpair', k(232, 30), 0, 34, 15, 22, 12), // six big bins in a slanted row, two larger ones south of them
  ],
  signs: [sign(['KASBEER', 'Illinois'], xz([KAS.x + 15, KAS.z + 175]), 0, 6, 2.6, 1.8)],
};
