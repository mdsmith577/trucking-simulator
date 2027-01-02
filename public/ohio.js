// Ohio, IL: the facts of the town (version 61). No graphics. How it was measured: "Kasbeer and Ohio, IL" in notes/roadmap.md. Half size
import { sign } from './citykit.js';
const PI = Math.PI, E = PI / 2, W = -PI / 2;
export const OHI = { x: -2616, z: -5746 }; // IL 26 at IL 92
const o = (e, n) => [OHI.x + e, OHI.z - n], os = l => l.map(p => o(...p));
const xz = ([x, z]) => ({ x, z }), mark = (kind, [x, z], h, w, d, cx, cz, more = {}) => ({ kind, x, z, h, w, d, cx, cz, ...more });

export const OHIO = {
  name: 'Ohio', labels: [['OHIO', OHI.x + 210, OHI.z - 230]],
  places: { 'downtown Ohio': o(0, 285), 'IL 92 west of Ohio': o(-440, 1) }, area: [OHI.x - 500, OHI.x + 200, OHI.z - 560, OHI.z + 40],
  streets: [
    ['IL 92', os([[-480, 1], [0, 0], [200, 1]]), 'highway', { r: 30 }],
    ['Long St', os([[-403, 397], [0, 401], [57, 403], [150, 404]]), 'street', { r: 20 }],
    ['Railroad St', os([[-402, 269], [-211, 300], [-168, 305], [-56, 323], [0, 334.6], [57, 346]]), 'street', { r: 20 }],
    ['Van Buren St', os([[0, 310], [57, 312], [114, 313]]), 'street', { r: 20 }],
    ['Jackson St', os([[-168, 255], [0, 256.5], [57, 257], [114, 258]]), 'street', { r: 20 }],
    ['Church St', os([[-168, 200], [0, 200], [57, 201], [114, 202]]), 'street', { r: 20 }],
    ['West St', os([[-168, 399], [-168, 200]]), 'street', { r: 20 }],
    ['Grove St', os([[-56, 400], [-56, 0]]), 'street', { r: 20 }],
    ['Memorial St', os([[57, 403], [57, 0]]), 'street', { r: 20 }],
    ['Washington St', os([[114, 313], [114, 202], [125, 180], [125, 80], [131, 45], [123, 0]]), 'street', { r: 20 }],
    ['Lincoln St', os([[57, 78], [125, 78]]), 'street', { r: 20 }],
    ['2000 East St', os([[-403, 397], [-402, 269], [-404, 1]]), 'street', { r: 20 }],
  ],
  pads: [{ x: OHI.x - 150, z: OHI.z - 285, w: 360, d: 295, fade: 110, at: 68.2 }, { x: OHI.x - 255, z: OHI.z + 22, w: 225, d: 14, fade: 110, at: 68.2 }, { x: OHI.x + 103, z: OHI.z + 22, w: 78, d: 14, fade: 110, at: 68.2 } /* the homes on both sides along the south of IL 92, clear of IL 26 */], // as high as the top of IL 26 was before the town, and far enough north that the climb stays gentle
  bare: [[-2969, -6013, 8]], // nor at the bend of Railroad St
  depots: [{ id: 'barn', name: 'Red Barn Freight & Supply', ...xz(o(-402.5, 232)), h: W, color: 0xa33b2c, nearer: true, loads: ['Tractor parts', 'Fence posts', 'Garden supplies', 'Hardware'] }],
  stops: [{ id: 'mile', name: 'Milepost 26 Fuel', ...xz(o(1, 480)), h: W, color: 0x2f6f5a, snack: 'Cornfield Cookie', meal: 'Flatland Hot Beef' }],
  towers: [[...o(86, 284), 20, 7, 34, 0xb06a4a]], // the school, the real one is this big
  rows: [[o(-23, 284), E, 3, ['HEARTHSTONE BAKERY', 'MORNING DEW CAFE', 'CLOVER PATCH STORE']], [o(24, 284), W, 2, ['RUST & WRENCH', 'WINDING LANE HARDWARE']]], // the fourth: names over the doors
  marks: [
    mark('filling', o(-20, 347), E, 10, 12, 10, 10), mark('schoolfront', o(86, 284), W, 0, 0, 0, 0, { name: 'OHIO SCHOOL' }), // the school itself is in towers
    mark('church', o(28, 228), W, 10, 20, 15, 12), mark('graves', o(91, 140), 0, 0, 0, 24, 30),
    mark('field', o(91, 30), 0, 0, 0, 26, 18), mark('silos', o(-448, 318), 0, 60, 18, 36, 22, { name: 'OHIO' }), mark('tower', o(-110, 350), 0, 5, 5, 12, 12, { name: 'OHIO' }), mark('park', o(-110, 228), 0, 0, 0, 27, 20, { name: 'VILLAGE PARK' }),
  ],
  signs: [sign(['OHIO', 'Illinois'], xz([OHI.x + 15, OHI.z + 130]), 0, 6, 2.6, 1.8)],
};
