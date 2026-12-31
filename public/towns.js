// The small towns west of Princeton as plain facts: streets, landmarks and the level ground they stand on. No graphics: roads.js, land.js and scenery.js work with it, hamlet.js draws the landmarks.
// Sheffield, Annawan and Atkinson are half size, like Princeton (the owner, December 31, 2026), laid out from one fixed point each. The land, I-80 and US 6 between them are at one quarter.
// The streets were read off openstreetmap.org (© OpenStreetMap contributors). About a third of the back streets are left out. x is east, z is south, in game meters.
import { ANNAWAN as A, ATKINSON as K, EXIT27, EXIT33, EXIT45, SHEFFIELD as M } from './west.js';
const s = (x, z) => [M.x + x, M.z + z], a = (x, z) => [A.x + x, A.z + z], k = (x, z) => [K.x + x, K.z + z];
// US 6 from IL 40 through Sheffield and Annawan, under I-80, to the west end of Atkinson. In Sheffield it is Mason St and then Railroad St, in Annawan Front St, in Atkinson Henry St
export const US6 = [[EXIT45.x, -538.6], s(320, -347.8), s(262, -338), s(218, -303), s(190, -257), s(179, -211), s(178, -44), s(167, -21), s(144, -3), s(112, 6), s(42, 7), s(0, 0), s(-68, -9), s(-152, -24), s(-216, -44), s(-255, -57), a(449, 119), a(63, 5), a(0, 0), a(-62, -17), a(-185, -54), a(-349, -97), a(-470, -136.6), [-12464, -1376.1], [-12900, -1649.3], k(636, 44.6), k(530, 5.8), k(0, 0), k(-419, -5)];
const z6 = x => { for (let i = 1; i < US6.length; i++) { const [p, q] = [US6[i - 1], US6[i]]; if (x <= p[0] && x >= q[0]) return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0] || 1); } return null; };
export const WEST6 = a(-470, -136.6); // where US 6 ended until version 47. The homes at that end of Annawan still count from here, so none of them moved
// The railroad: from where Princeton's tracks end, through Sheffield, then right beside US 6 through Annawan and under I-80, and past the north side of Atkinson. TAIL: the last points, beyond the end of US 6
export const TRACK = [[-3890, -1155], [-4500, -960], [-5400, -745], [-6500, -455], s(700, -10), s(186, -23), s(60, -27), s(-78, -47), s(-184, -70), s(-255, -84), a(449, 92), a(63, -14), a(0, -28), a(-124, -66), a(-349, -128), [-12452.6, -1400.3], [-12887.2, -1667.1], [-13186, -1912.6], k(481, -138), k(201, -223), k(89, -255), k(-63, -302), k(-338, -385), k(-390, -400.6), k(-900, -553)], TAIL = 3;
// The Hennepin Canal. In life it goes under I-80 just west of Exit 45, but the exit is as big as in life and the land is not, so here that is a little further west
export const CANAL = [[-5400, -150], [-5900, -420], [-6500, -660], [-6950, -805], [EXIT45.x, -862], [-7650, -880], [-7930, -960], [-8110, -1118], [-8200, -1290], [-8330, -1440], [-8573, -1690], [-8900, -1760], [-9276, -1740], [-9609, -1555], [-9943, -1375], [-10250, -1390], [-10700, -1500], [-11250, -1745], [EXIT33.x, -1868], [-12300, -2010], [-13200, -2350], [-13519, -2560], [-14280, -2900], [-15000, -3060], [-15600, -3130]];
export const COAL = [[-9060, -700], [-8990, -520], [-8960, -330], [-8935, -120], [-8925, 60], [-8860, 280], [-8790, 480], [-8800, 760]]; // Coal Creek, west of Sheffield
export const LATHROP = [a(0, -167), a(74, -167), a(264, -133), a(444, -65), a(824, -65)]; // Lathrop St, out to the ethanol plant
// [name, kind, points]
const down = (x, to) => [s(x, z6(M.x + x) - M.z), s(x, to)], drop = (x, to) => [a(x, z6(A.x + x) - A.z), a(x, to)], up = (x, to) => [k(x, z6(K.x + x) - K.z), k(x, to)];
export const STREETS = [
  ...[['S Main St', 'main', down(0, 375)], ['S Reed St', 'street', down(-182, 375)], ['S Church St', 'street', down(-61, 375)], ['S Washington St', 'street', down(64, 375)], ['S Mason St', 'street', [s(186, 71), s(186, 375)]],
    ['Atkinson St', 'street', [s(-182, 71), s(186, 71)]], ['Cook St', 'street', [s(-182, 131), s(186, 131)]], ['Walnut St', 'street', [s(-182, 191), s(186, 191)]], ['Chestnut St', 'street', [s(-182, 252), s(186, 252)]], ['South St', 'street', [s(-182, 375), s(186, 375)]]].map(q => [...q, 'Sheffield']),
  ...[['S Main St', 'street', drop(-124, 261)], ['S State St', 'street', drop(-185, 261)], ['S West St', 'street', drop(-304, 142)],
    ['3rd St', 'street', [a(-185, 80), a(0, 80)]], ['South St', 'street', [a(-304, 142), a(0, 142)]], ['Pritchard St', 'street', [a(-185, 261), a(0, 261)]]].map(q => [...q, 'Annawan']),
  // Main St runs beside the railroad, on the slant. Spring St and School St cross the tracks and meet north of them on Ellis St
  ...[['N State St', 'main', [k(0, 0), k(0, -187), k(7, -212)]], ['W Main St', 'street', [k(-199, -275), k(-63, -232), k(7, -212)]], ['E Main St', 'street', [k(7, -212), k(80, -187), k(144, -171), k(201, -154)]],
    ['N Washington St', 'street', up(-199, -275)], ['Anna St', 'street', up(-122, -250.6)], ['N Church St', 'street', up(-63, -232)], ['N School St', 'street', [k(61, z6(K.x + 61) - K.z), k(61, -193.5), k(89, -255), k(130, -385)]], ['N Pearl St', 'street', up(122, -176.5)], ['N Spring St', 'street', up(201, -396)], ['N Lincoln St', 'street', up(260, -121)],
    ['Williams St', 'street', [k(-199, -64), k(260, -59)]], ['2nd St', 'street', [k(-199, -126), k(260, -121)]], ['Center St', 'street', [k(-199, -198), k(-63, -187), k(0, -187)]], ['Ellis St', 'street', [k(130, -385), k(139, -396), k(201, -396)]],
    ['S School St', 'street', [k(61, z6(K.x + 61) - K.z), k(61, 107)]], ['E Riley St', 'street', [k(0, 109), k(61, 107)]]].map(q => [...q, 'Atkinson']),
];
// Level ground: the middle, half the size east to west and north to south, and over how many meters it runs out into the hills. with: as high as I-80 at this x, or as high as the land in the middle is on average
export const PADS = [
  { x: M.x - 160, z: M.z + 75, w: 390, d: 350, fade: 110 }, // Sheffield, with the farm supply
  { x: EXIT45.x, z: -538.6, w: 62, d: 62, fade: 90 }, // US 6 at IL 40
  { x: A.x - 130, z: A.z + 60, w: 420, d: 460, fade: 120, with: EXIT33.x }, // Annawan, as high as its exit
  { x: A.x + 640, z: A.z - 20, w: 120, d: 100, fade: 90 }, // the ethanol plant
  { x: K.x + 105, z: K.z - 125, w: 535, d: 295, fade: 120, with: EXIT27.x }, // Atkinson, with the seed company east of it, as high as its exit
];
// Is this in one of the small towns? By name, or null
const AREAS = [['Sheffield', M.x - 215, M.x + 220, M.z - 70, M.z + 400], ['Annawan', A.x - 420, A.x + 70, A.z - 330, A.z + 300], ['Atkinson', K.x - 225, K.x + 285, K.z - 410, K.z + 130]];
export const townAt = (x, z) => AREAS.find(q => x > q[1] && x < q[2] && z > q[3] && z < q[4])?.[0] || null;
// Landmarks. h: the way the front faces (0 south, PI north, PI/2 east, -PI/2 west). w and d: how much of it is solid, clear: meters kept free of houses and trees around the middle, across and along
const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI, mark = (kind, [x, z], h, w, d, cx, cz, more = {}) => ({ kind, x, z, h, w, d, cx, cz, ...more });
export const MARKS = [
  mark('hall', s(-25, 161), E, 14, 20, 16, 14, { name: 'VILLAGE HALL' }), mark('church', s(86, 101), W, 10, 20, 15, 12), mark('church', s(-154, 50), 0, 10, 20, 12, 15),
  mark('park', s(143, 101), 0, 0, 0, 27, 20, { name: 'VETERANS PARK' }), mark('oldmill', s(-34, -80), 0, 12, 30, 14, 22), mark('tower', s(118, -84), 0, 5, 5, 12, 12, { name: 'SHEFFIELD' }),
  mark('church', a(-97, 30), W, 10, 20, 15, 13), mark('school', a(-240, 184), N, 60, 26, 40, 34, { name: 'ANNAWAN SCHOOL' }), mark('field', a(-250, 108), 0, 0, 0, 44, 22),
  mark('tower', a(-60, -100), 0, 5, 5, 12, 12, { name: 'ANNAWAN' }), mark('bins', a(-190, -132), 0, 44, 12, 28, 12), mark('motel', a(44, -214), W, 46, 11, 14, 30, { name: 'CANAL INN' }),
  mark('silos', k(153, -300), -0.29, 60, 18, 36, 22, { name: 'ATKINSON' }), mark('park', k(-92, -159), 0, 0, 0, 27, 21, { name: 'VETERANS PARK' }), mark('church', k(-92, -219), W, 10, 20, 15, 13), mark('church', k(-88, -94), E, 10, 20, 15, 13), mark('tower', k(231, -91), 0, 5, 5, 12, 12, { name: 'ATKINSON' }), mark('firehouse', k(31, 31), N, 22, 14, 15, 15, { name: 'FIRE DEPT' }),
  mark('school', k(-42, 98), E, 60, 26, 40, 34, { name: 'ATKINSON SCHOOL' }), mark('oval', k(-140, 62), 0, 0, 0, 48, 24), mark('field', k(-140, 118), 0, 0, 0, 44, 22),
  // the long ponds south of US 6, where coal was once dug
  ...[[60, 205, 24, 54, 0.1], [110, 178, 22, 74, 0.5], [172, 92, 24, 66, 0.35], [214, 66, 22, 72, 0.45], [262, 78, 20, 80, 0.4], [318, 96, 26, 70, 0.3]].map(([x, z, w, d, h]) => mark('pond', k(x, z), h, 0, 0, w * 0.5 + 18, d * 0.5 + 6, { long: d, wide: w })),
];
// Shops: the middle, the way they face, how many side by side
export const ROWS = [[s(23, 39), W, 3], [s(-23, 39), E, 3], [s(23, 101), W, 3], [a(30, 40), W, 3], [k(-23, -156), E, 3], [k(23, -156), W, 3], [k(-20, -243), -0.29, 3], [k(35, -224), -0.31, 3]];
// Where a road crosses the tracks: x, z and the way the road runs. Where one crosses the canal: x, z
export const CROSSINGS = [[...s(176, -24), 0], [...a(0, -28), 0], [...k(201, -223), 0], [...k(89, -255), -0.39]], WATERS = [[EXIT45.x, -862], [EXIT33.x, -1868]];
