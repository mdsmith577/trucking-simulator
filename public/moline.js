// Moline as plain facts: downtown, the Mississippi and the ground they lie on. No graphics: towns.js, land.js and roads.js work with it, river.js draws the river and what stands beyond it.
// Everything north of BROW (west.js) is half size, laid out from that one point, x east and z south in game meters. Streets and shores were read off openstreetmap.org (© OpenStreetMap contributors), good to about 3 m.
export const CITY_Y = -21, WATER_Y = -25; // how high downtown and the river lie. The brow of the bluff is at about 12, so it is a real climb
const m = (px, py) => [-24645.4 + (px - 760) * 0.5594, -4734.2 + (py - 418) * 0.5594]; // a point of the map picture the streets were read from (zoom 17, 41.507199, -90.512002 in the middle) in game meters
export const CROSS7 = m(1045, 440); // where I-74 goes over 7th Ave in life. The highway ends just before it for now, and later goes on over downtown to the bridge
export const TILT = 25.8 * Math.PI / 180; // downtown follows the river, so its avenues run this far north of east
// u: meters along the avenues, to the east. v: across them, toward the bluff. Counted from 5th Ave at 17th St
const O5 = m(640, 416), C = Math.cos(TILT), S = Math.sin(TILT);
export const uv = (x, z) => ({ u: (x - O5[0]) * C - (z - O5[1]) * S, v: (x - O5[0]) * S + (z - O5[1]) * C }), at5 = (u, v) => [O5[0] + u * C + v * S, O5[1] - u * S + v * C];

// The avenues, from west to east, by the streets that cross them
const X = { // where every street crosses the avenues: [River Dr, 4th, 5th, 6th, 7th]
  12: [m(45, 475), m(95, 565), m(140, 656), m(190, 755), m(228, 830)], 14: [null, m(308, 468), m(345, 556), m(385, 657), m(425, 735)], 15: [m(350, 332), m(395, 425), m(445, 513), m(480, 612), m(490, 701)], 16: [null, m(490, 378), m(545, 464), m(580, 560), m(612, 642)],
  17: [m(540, 228), m(590, 330), m(640, 416), m(680, 512), m(725, 590)], 18: [null, m(690, 282), m(740, 367), m(775, 465), m(815, 549)], 19: [m(735, 127), m(790, 235), m(835, 322), m(875, 415), m(920, 503)], 23: [m(1135, -15), m(1172, 52), null, m(1265, 226), m(1290, 332)] };
const row = i => [12, 14, 15, 16, 17, 18, 19, 23].map(k => X[k][i]).filter(Boolean), street = k => X[k].filter(Boolean);
export const RIVER_DR = [[-25275, -4706], [-25110, -4706], ...row(0), m(1450, -122), m(1690, -205)]; // on east past 23rd St, along the river. Both ends are closed for now
const list = [['River Dr', 'highway', RIVER_DR], ['4th Ave', 'highway', row(1)], ['5th Ave', 'main', row(2)], ['6th Ave', 'highway', row(3)], ['7th Ave', 'highway', [...row(4).slice(0, -1), CROSS7, X[23][4]]],
  ...[12, 19, 23].map(k => [`${k}${k === 23 ? 'rd' : 'th'} St`, 'highway', street(k)]), ...[14, 15, 16, 17, 18].map(k => [`${k}th St`, 'street', street(k)])];
export const MOLINE = list.map(q => [...q, 'Moline']);
export const WEST_FOOT = X[19][4], EAST_FOOT = m(1160, 389); // where the two ramps of I-74 meet 7th Ave: the way onto it at 19th St, as in life, and the way off it on the other side
// The railroad between River Dr and 4th Ave. In life it touches 4th Ave here and there, and a truck needs more room than that
const beside4 = (k, o) => { const [x, z] = X[k][1]; return [x - S * o, z - C * o]; };
export const TRACK_M = [[-26050, -4690], [-25500, -4683], [-25250, -4681], [-25090, -4680], beside4(12, 28), ...[15, 17, 19, 23].map(k => beside4(k, 20)), [-24180, -4985], [-23900, -5060], [-23600, -5090]];
export const CROSS_M = [12, 15, 17, 19, 23]; // the streets that cross it, see towns.js
export const streetOf = k => street(k), corner = (k, i) => X[k][i]; // i: 0 River Dr, 1 to 4 the avenues 4th to 7th

// Level ground. turn: lies on the slant. at: this high
const pad = (u0, u1, v0, v1, fade) => { const [x, z] = at5((u0 + u1) / 2, (v0 + v1) / 2); return { x, z, w: (u1 - u0) / 2, d: (v1 - v0) / 2, fade, turn: TILT, at: CITY_Y, city: true }; };
export const CITY_PADS = [pad(-350, 440, -215, 172, 75), { x: -25165, z: -4740, w: 135, d: 112, fade: 75, at: CITY_Y, city: true }, pad(330, 690, -215, -20, 80), { x: -24600, z: -5685, w: 155, d: 92, fade: 55, at: CITY_Y, city: true }]; // downtown, the tractor works in the west, the river freight in the east, and the landing in Bettendorf

// The Mississippi and its side channel, Sylvan Slough. SHORE: all around the water. ISLE: Arsenal Island in it. Each shore stands a little further out than in life where a yard needs the room
export const SHORE = [[-26900, -4775], [-25800, -4820], [-25400, -4846], [-25060, -4846], [-24985, -4838], [-24930, -4850], [-24885, -4900], [-24840, -4962], [-24780, -5010], [-24700, -5048], [-24620, -5075], [-24500, -5092], [-24400, -5112], [-24330, -5150], [-24170, -5195], [-24000, -5222], [-23700, -5250], [-22800, -5290],
  [-22800, -5540], [-23816, -5533], [-24286, -5550], [-24644, -5569], [-24711, -5565], [-24800, -5612], [-24957, -5679], [-25091, -5721], [-25203, -5740], [-25600, -5750], [-26200, -5690], [-26900, -5560]];
export const ISLE = [[-24775, -5185], [-24790, -5225], [-24825, -5262], [-24965, -5343], [-25177, -5500], [-25357, -5575], [-25700, -5600], [-26200, -5530], [-26700, -5350], [-26700, -4930], [-25700, -4962], [-25250, -4975], [-25010, -4985], [-24930, -5010], [-24860, -5065], [-24800, -5130]];
const gap = (P, x, z) => { let d = Infinity, hit = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, az] = P[j], [bx, bz] = P[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); d = Math.min(d, (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2); if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) hit = !hit; } return (hit ? 1 : -1) * Math.sqrt(d); };
// How far out on the water a point is, in meters. Below 0 on land. -Infinity far from the river
let lastX = NaN, lastZ = NaN, last = 0;
export function afloat(x, z) { if (z > -4700 || z < -5850 || x > -22700) return -Infinity; if (x === lastX && z === lastZ) return last; lastX = x; lastZ = z; return last = Math.min(gap(SHORE, x, z), -gap(ISLE, x, z)); }

// The landing in Bettendorf (version 54). I-74 ends at a barrier just before US 67, and a short road leads to an overlook by the river. Nothing else there can be driven to yet: ashore is where trucks may go, next to the highway itself
export const JOIN = [-24680, -5744], OVERLOOK_DR = [JOIN, [-24640, -5742], [-24480, -5733]], OVERLOOK = { x: -24562, z: -5737.6, w: 58, d: 98 };
export const ashore = (x, z) => x > -24672 && x < -24474 && z > -5752 && z < -5641;

// Homes stand only up along the bluff and east of downtown. The rest is shops, offices and parks
export const homely = (x, z) => { const q = uv(x, z); return q.v > 108 || (q.u > 330 && q.v > -45); };

// Landmarks: kind, place, the way it faces, how much of it is solid, and what is kept clear around it. See MARKS in towns.js
const mid = (...k) => { const l = k.map(([s, i]) => X[s][i]); return [l.reduce((a, p) => a + p[0], 0) / l.length, l.reduce((a, p) => a + p[1], 0) / l.length]; }, block = (a, b, i) => mid([a, i], [a, i + 1], [b, i], [b, i + 1]), N = TILT + Math.PI, NO = TILT; // N: faces the river, NO: faces the bluff
const q = (kind, [x, z], h, w, d, cx, cz, more = {}) => ({ kind, x, z, h, w, d, cx, cz, ...more });
export const CITY_MARKS = [
  q('arena', [-24968, -4774], 0.2, 58, 38, 36, 27, { name: 'CATFISH ARENA' }), q('park', at5(-120, -164), NO, 0, 0, 27, 21, { name: 'RIVERFRONT PARK' }), q('office', at5(2, -186), NO, 30, 16, 20, 14, { name: 'RIVERSIDE HOTEL', tall: 7, c: 0xc9a27e }), q('office', at5(88, -190), NO, 26, 16, 18, 14, { name: 'MILL LOFTS', tall: 5, c: 0xa8654a }),
  q('hall', block(15, 16, 3), N, 14, 20, 15, 13, { name: 'CITY HALL' }), q('church', block(16, 17, 3), N, 10, 20, 12, 14), q('firehouse', block(17, 18, 3), N, 22, 14, 15, 14, { name: 'FIRE DEPT' }), q('square', block(18, 19, 3), NO, 0, 0, 20, 15, { name: 'STEPHENS SQUARE' }), q('office', block(14, 15, 3), N, 22, 16, 15, 13, { name: 'PLOW CITY BANK', tall: 6, c: 0xd6c3a1 }),
  q('office', at5(-262, 84), N, 26, 15, 17, 13, { name: 'RIVER BEND CLINIC', tall: 3, c: 0xcfd9dc }), q('square', at5(-210, 84), NO, 0, 0, 20, 15, { name: 'PLOWMAN SQUARE' }), q('motel', at5(296, 6), N, 46, 11, 26, 14, { name: 'RIVER INN' }), q('tower', at5(412, -62), TILT, 5, 5, 12, 12, { name: 'MOLINE' }),
  q('church', at5(292, 74), N, 10, 20, 12, 15), q('office', at5(-92, -23.5), NO, 24, 15, 16, 12, { name: 'FIFTH AVENUE BUILDING', tall: 8, c: 0xb9a58a }),
];
// Shops: in the middle of every block of 5th Ave on both sides, and a few on River Dr. n: how many side by side
const face = (a, b, i, side, n) => { const p = X[a][i], r = X[b][i], x = (p[0] + r[0]) / 2, z = (p[1] + r[1]) / 2, h = Math.atan2(r[0] - p[0], r[1] - p[1]) - Math.PI / 2, o = 23 * side; return [[x + Math.sin(h) * o, z + Math.cos(h) * o], side > 0 ? h + Math.PI : h, n]; };
export const CITY_ROWS = [...[[14, 15, 3], [15, 16, 3], [16, 17, 3], [17, 18, 3], [18, 19, 3]].flatMap(([a, b, n]) => [face(a, b, 2, 1, n), face(a, b, 2, -1, a === 18 ? 2 : n)]), face(12, 14, 2, -1, 7), face(12, 14, 2, 1, 7), face(15, 17, 0, 1, 4), face(17, 19, 0, 1, 4)].filter((r, i) => i !== 3);
// The real height of the ground around the cities, like GRID in west.js but at half size: every 100 m is 200 m in life. Tenths of a meter above or below 204 m, from the USGS elevation service (public domain, read January 1, 2027)
export const CITY_GRID = { x: -26200, z: -6830, step: 100, rows: [
  [5,4,61,32,11,19,-60,-19,-115,-204,-159,-138,-147,-172,-119,-91,-229,-119,-71,-65,-135,-86,-116,-178,-68,-83,-53,-61,-67,-14,-12],
  [-12,29,73,83,72,58,36,52,46,-98,-23,-76,-115,-37,-88,-166,-201,-148,-122,-107,-140,-108,-201,-110,-105,-118,-104,-124,-97,-65,-60],
  [-67,67,91,38,110,75,84,2,23,5,55,-49,-19,25,-101,-9,-180,-178,-162,-195,-228,-213,-250,-197,-177,-131,-193,-88,-66,-33,-67],
  [-69,21,94,98,31,106,101,54,64,58,-10,14,7,-1,-21,-10,-86,-215,-197,-220,-155,-224,-242,-242,-232,-240,-251,-106,-64,-40,-49],
  [-42,-5,-2,-7,29,93,106,102,76,76,18,44,46,38,26,-23,-14,-99,-182,-111,-51,-111,-82,-187,-137,-196,-257,-37,-17,-19,-1],
  [-135,-88,7,-167,62,51,63,88,93,88,76,2,50,52,42,37,-6,-9,-12,-45,-42,-159,-55,-50,-85,-146,-260,-89,-27,-23,-67],
  [-50,-173,-186,-205,-35,-30,52,37,12,40,65,68,-63,43,-33,5,27,36,24,-65,-35,-107,-7,14,12,-13,-272,-201,-158,-157,-308],
  [-101,-196,-207,-158,9,-138,22,-37,4,13,-76,29,33,-147,-113,18,26,-11,8,-12,3,-63,-11,10,15,20,21,-98,-194,-170,-241],
  [-233,-311,-303,-232,-153,-96,-27,1,-12,-165,-165,-161,-224,-213,-206,-85,-63,-78,-19,10,6,-54,-43,-5,-26,5,14,-89,-188,-247,-290],
  [-310,-321,-336,-336,-336,-210,-129,-27,-216,-233,-251,-263,-262,-251,-259,-250,-234,-142,-45,-22,-87,-172,-12,-53,-143,-16,-36,-218,-253,-263,-279],
  [-336,-336,-336,-336,-336,-336,-307,-302,-288,-287,-292,-293,-289,-266,-279,-285,-277,-275,-275,-265,-247,-259,-259,-260,-255,-250,-273,-292,-296,-297,-291],
  [-336,-336,-336,-336,-336,-336,-336,-336,-336,-336,-336,-322,-298,-292,-297,-292,-295,-288,-292,-303,-304,-296,-310,-310,-314,-321,-322,-310,-307,-321,-312],
  [-336,-330,-340,-336,-336,-336,-336,-336,-336,-336,-332,-331,-330,-330,-309,-317,-319,-318,-315,-314,-319,-321,-316,-290,-312,-319,-308,-307,-314,-312,-312],
  [-307,-300,-300,-297,-301,-323,-339,-333,-331,-323,-331,-330,-330,-330,-330,-330,-328,-328,-328,-328,-325,-325,-325,-325,-325,-291,-279,-323,-323,-322,-322],
  [-254,-263,-260,-285,-259,-281,-300,-289,-331,-331,-321,-330,-330,-330,-330,-329,-328,-328,-328,-328,-326,-325,-325,-325,-325,-324,-324,-324,-323,-323,-322],
  [-232,-241,-253,-257,-262,-258,-262,-261,-274,-291,-307,-324,-330,-330,-330,-329,-328,-328,-328,-328,-327,-325,-325,-325,-325,-324,-324,-324,-323,-323,-322],
  [-290,-283,-287,-299,-305,-328,-328,-300,-304,-285,-292,-309,-316,-319,-329,-328,-328,-328,-328,-328,-326,-325,-325,-325,-325,-324,-324,-324,-323,-323,-322],
  [-343,-308,-334,-323,-344,-331,-328,-328,-321,-300,-302,-299,-303,-311,-328,-320,-328,-328,-328,-328,-327,-319,-317,-309,-324,-310,-304,-308,-295,-290,-294],
  [-321,-317,-324,-319,-344,-325,-315,-328,-312,-300,-298,-292,-267,-328,-328,-291,-311,-301,-297,-302,-296,-290,-286,-281,-279,-276,-270,-274,-274,-294,-287],
  [-344,-344,-344,-344,-325,-324,-342,-341,-328,-328,-311,-318,-309,-328,-299,-303,-301,-308,-293,-285,-269,-275,-289,-244,-238,-237,-199,-241,-229,-263,-218],
  [-298,-283,-283,-282,-283,-296,-295,-303,-298,-305,-304,-328,-328,-299,-305,-291,-282,-241,-285,-277,-227,-238,-224,-204,-205,-180,-79,79,-158,79,-1],
  [-266,-294,-310,-282,-280,-280,-277,-275,-282,-291,-292,-298,-314,-298,-284,-268,-260,-262,-239,-7,-67,-96,74,-32,-43,-106,16,88,60,7,46],
  [-196,-272,-290,-270,-256,-267,-270,-235,-251,-255,-264,-271,-288,-290,-283,-270,-246,-183,-45,68,64,-69,62,30,54,-185,77,80,69,75,73],
  [-11,-78,-176,-245,-230,-234,-223,59,60,68,-39,-95,-194,-206,-185,-163,21,-208,59,65,37,-59,69,69,-55,-152,60,76,79,93,37],
  [-76,44,-13,-90,-150,-172,46,31,39,62,84,44,-9,42,-81,40,44,1,-1,68,75,55,62,11,46,-130,-5,-21,70,75,59],
  [88,87,82,1,57,31,35,69,56,44,67,66,88,99,53,59,25,-6,-124,-24,41,51,72,59,-59,-72,66,64,64,56,-14],
  [86,91,82,77,82,69,25,39,69,60,46,77,77,94,90,67,65,72,-107,69,87,70,79,43,65,-37,26,81,83,83,-6],
  [89,91,93,90,56,70,57,50,62,71,55,60,68,80,83,55,57,70,-85,74,85,58,61,-13,52,44,-20,7,83,95,103]
] };
