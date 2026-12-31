// The big signs beside the roads: what they say and where they stand. No graphics: world.js draws them, the scenic drive keeps its camera clear of them,
// and tests/signs.mjs fails when any part of one is over the pavement. The street name signs downtown are in world.js, because trucks can knock those over.
import { OVER27, OVER33, OVERPASS, TOWN, on80 } from './roads.js';
import { END, beside } from './land.js';
import { ANNAWAN, ATKINSON, EXIT19, EXIT27, EXIT33, EXIT45, GENESEO, REST, SHEFFIELD } from './west.js';
import { LATHROP } from './towns.js';
import * as S from './sim.js';
const PI = Math.PI, W = (x, z) => ({ x: TOWN.x + x, z: TOWN.z + z }), R = (x, y) => W(1964 + (x - 652) * 0.964, 2461 + (y - 487) * 0.964), WELCOME = ['Welcome to', 'PRINCETON', 'City of Elms'], [farm, plant, mud] = S.THRU, SF = (x, z) => ({ x: SHEFFIELD.x + x, z: SHEFFIELD.z + z }), AN = (x, z) => ({ x: ANNAWAN.x + x, z: ANNAWAN.z + z }), AT = (x, z) => ({ x: ATKINSON.x + x, z: ATKINSON.z + z }), GE = (e, n) => ({ x: GENESEO.x + e, z: GENESEO.z - n });
// rows, the middle of the sign, h: the way it faces, w: how wide, tall, up: from the ground to its lower edge, color
const at = (rows, p, h, w, tall, up, color = '#0a6248') => ({ rows, x: p.x, z: p.z, h, w, tall, up, color });
// Beside I-80 west of town. way: 1 for trucks going east (they see it on the south side), -1 for trucks going west. on: meters along I-80
const by = (rows, x, way, w, tall, up, out = 31, color) => { const p = beside(x, out * way); return at(rows, p, p.h + (way > 0 ? PI : 0), w, tall, up, color); };
export const SIGNS = [
  at(WELCOME, W(920, -14), PI / 2, 9, 5, 1.4), at(WELCOME, W(-95, -1130), PI + 0.23, 9, 5, 1.4), at(WELCOME, W(-25.5, 563), 0.3, 9, 5, 1.4), at(WELCOME, W(1034, 830), 0.1, 9, 5, 1.4),
  at(['PRINCETON', '1 mile'], W(1320, -15), PI / 2, 8, 3, 1.6), at(['EXIT 56', 'PRINCETON'], { x: OVERPASS.x + 430, z: OVERPASS.z - 68 }, PI / 2 + 0.1, 10, 4, 4),
  at(['I-80', 'EAST     WEST'], W(-108, -1330), 0.23, 8, 3.4, 2.4), at(['US 6', 'to Tamarack'], W(230, 12), -PI / 2, 6, 2.6, 1.8), at(['US 6   Princeton', 'I-80   Exit 56'], { x: -455, z: 18 }, PI / 2, 9, 3.6, 1.8), at(['IL 26 SOUTH', 'Timber Ridge  3 miles'], W(594, 40), PI, 8, 3, 1.8),
  ...[[R(836, 472), -2.2], [R(660, 306), -2.2], [W(2184, 2476), 0.95]].map(([p, h]) => at(['TIMBER RIDGE'], p, h, 8, 1.8, 1, '#6b4a2f')),
  at(['HOMESTEAD', 'FARM ELEVATOR'], S.toWorld(farm, 0, 11.5), farm.h + PI, 10, 3.4, 1.4, '#7a4a1f'), at(['BARON ETHANOL', 'Hennepin'], S.toWorld(plant, 0, 11.5), plant.h + PI, 11, 3.6, 1.4, '#1f5f8a'), at(['Welcome to', 'HENNEPIN'], W(2700, 2885), 0.95 + PI, 8, 4, 1.4),
  at(['EXIT 56   IL 26', 'Princeton   Dixon'], { x: OVERPASS.x - 445, z: OVERPASS.z + 78 }, -PI / 2, 10, 4, 3), by(['EXIT 56   IL 26', 'PRINCETON   1 mile'], -3790, 1, 10, 4, 2.4),
  by(['REST AREA', '1 mile'], REST + 730, -1, 8, 3.4, 2.4, 31, '#1f5a96'), by(['REST AREA', 'Next right'], REST + 345, -1, 8, 3.4, 2.4, 31, '#1f5a96'), by(['REST AREA', '1 mile'], REST - 730, 1, 8, 3.4, 2.4, 31, '#1f5a96'), by(['REST AREA', 'Next right'], REST - 345, 1, 8, 3.4, 2.4, 31, '#1f5a96'),
  by(['EXIT 45   IL 40', 'Sheffield   Sterling', '1 mile'], EXIT45.x + 480, -1, 10, 4.8, 2.4), by(['EXIT 45   IL 40', 'Sheffield   Sterling'], EXIT45.x + 45, -1, 10, 4, 3, 35), by(['EXIT 45   IL 40', 'Sheffield   Sterling', '1 mile'], EXIT45.x - 1190, 1, 10, 4.8, 2.4), by(['EXIT 45   IL 40', 'Sheffield   Sterling'], EXIT45.x - 790, 1, 10, 4, 3, 35),
  at(['I-80 EAST', 'Princeton'], { x: EXIT45.x + 15, z: EXIT45.z + 170 }, 0, 8, 3.4, 2.4), at(['I-80 WEST', 'Quad Cities'], { x: EXIT45.x - 15, z: EXIT45.z - 236 }, PI, 8, 3.4, 2.4), at(['I-80 WEST', 'Quad Cities'], { x: EXIT45.x + 15, z: EXIT45.z - 165 }, 0, 8, 3.4, 2.4),
  by(['EXIT 33   IL 78', 'Annawan   Kewanee', '1 mile'], EXIT33.x + 850, -1, 10, 4.8, 2.4), by(['EXIT 33   IL 78', 'Annawan   Kewanee'], EXIT33.x + 458, -1, 10, 4, 3, 35), by(['EXIT 33   IL 78', 'Annawan   Kewanee', '1 mile'], EXIT33.x - 850, 1, 10, 4.8, 2.4), by(['EXIT 33   IL 78', 'Annawan   Kewanee'], EXIT33.x - 458, 1, 10, 4, 3, 35),
  by(['EXIT 27', 'Atkinson', '1 mile'], EXIT27.x + 850, -1, 10, 4.8, 2.4), by(['EXIT 27', 'Atkinson'], EXIT27.x + 458, -1, 10, 4, 3, 35), by(['EXIT 27', 'Atkinson', '1 mile'], EXIT27.x - 850, 1, 10, 4.8, 2.4), by(['EXIT 27', 'Atkinson'], EXIT27.x - 458, 1, 10, 4, 3, 35),
  by(['EXIT 19   IL 82', 'Geneseo   Cambridge', '1 mile'], EXIT19.x + 850, -1, 10, 4.8, 2.4), by(['EXIT 19   IL 82', 'Geneseo   Cambridge'], EXIT19.x + 458, -1, 10, 4, 3, 35), by(['EXIT 19   IL 82', 'Geneseo   Cambridge'], EXIT19.x - 458, 1, 10, 4, 3, 35), by(['ROAD ENDS', 'Quad Cities', 'coming soon'], END + 50, -1, 10, 4.8, 2.4, 31, '#8a5a1f'),
  at(['I-80', 'EAST     WEST'], { x: EXIT33.x + 15, z: OVER33.z + 225 }, 0, 8, 3.4, 2.4), at(['I-80', 'WEST     EAST'], { x: EXIT33.x - 15, z: OVER33.z - 225 }, PI, 8, 3.4, 2.4),
  // the small towns, see towns.js
  at(['US 6 WEST', 'Sheffield'], { x: EXIT45.x + 13, z: -500 }, 0, 7, 3, 1.8), at(['Welcome to', 'SHEFFIELD'], SF(164, -150), PI, 8, 4, 1.4, '#3f5f8a'), at(['Welcome to', 'SHEFFIELD'], SF(-214, -26), -PI / 2 + 0.2, 8, 4, 1.4, '#3f5f8a'), at(['IL 40 to I-80', 'Exit 45'], SF(193, -120), 0, 7, 3, 1.8), at(['S MAIN ST'], SF(12.5, 13), PI / 2, 4.6, 1, 2.6),
  at(['Welcome to', 'ANNAWAN'], AN(-14, -222), PI, 8, 4, 1.4, '#7a2f28'), at(['Welcome to', 'ANNAWAN'], AN(330, 100), PI / 2 + 0.28, 8, 4, 1.4, '#7a2f28'), at(['I-80   Exit 33'], AN(14, -66), 0, 7, 1.7, 2.2), at(['LATHROP ST', 'Mud Creek Ethanol'], AN(14, -190), PI / 2, 7, 2.6, 1.8), at(['US 6 WEST', 'Atkinson'], AN(-440, -148), PI / 2 + 0.3, 8, 3, 1.8),
  at(['Welcome to', 'ATKINSON'], AT(300, 17), PI / 2, 8, 4, 1.4, '#2f5d50'), at(['Welcome to', 'ATKINSON'], AT(-14, 158), 0, 8, 4, 1.4, '#2f5d50'), at(['US 6'], AT(14, 24), 0, 4.4, 1.7, 2.2), at(['I-80   Exit 27'], AT(-14, 30), PI, 7, 1.7, 2.2), at(['N STATE ST'], AT(-13.5, -14), -PI / 2, 4.8, 1, 2.6), at(['US 6 WEST', 'Geneseo'], AT(-385, -19), PI / 2, 8, 3, 1.8),
  at(['Welcome to', 'GENESEO', 'The Maple City'], GE(655, 374), PI / 2 - 0.3, 9, 5, 1.4, '#9b3a22'), at(['Welcome to', 'GENESEO', 'The Maple City'], GE(118, 398), 0.45 + PI + PI, 9, 5, 1.4, '#9b3a22'), at(['US 6 WEST', 'IL 82 NORTH'], GE(174, 640), 0, 7, 3, 1.8), at(['I-80   Exit 19'], GE(146, 640), PI, 7, 1.7, 2.2),
  at(['I-80', 'EAST     WEST'], GE(15, -228), 0, 8, 3.4, 2.4), at(['I-80', 'WEST     EAST'], GE(-15, 214), PI, 8, 3.4, 2.4), at(['STATE ST'], GE(98.5, 981), PI / 2, 4.8, 1, 2.6), at(['ROAD ENDS', 'Quad Cities coming soon'], GE(-515, 964), PI / 2, 8, 3, 1.8, '#8a5a1f'), at(['ROAD ENDS'], GE(14, -462), 0, 6, 1.7, 2.2, '#8a5a1f'),
  at(['I-80', 'EAST     WEST'], { x: EXIT27.x + 15, z: OVER27.z + 225 }, 0, 8, 3.4, 2.4), at(['I-80', 'WEST     EAST'], { x: EXIT27.x - 15, z: OVER27.z - 228 }, PI, 8, 3.4, 2.4),
  at(['MUD CREEK ETHANOL', 'Annawan'], S.toWorld(mud, 0, 11.5), mud.h + PI, 11, 3.6, 1.4, '#3f7a4a'),
];
