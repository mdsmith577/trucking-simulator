// The big signs beside the roads: what they say and where they stand. No graphics: world.js draws them, the scenic drive keeps its camera clear of them,
// and tests/signs.mjs fails when any part of one is over the pavement. The street name signs downtown are in world.js, because trucks can knock those over.
import { OVERPASS, TOWN } from './roads.js';
import { beside } from './land.js';
import { EXIT45, REST } from './west.js';
import * as S from './sim.js';
const PI = Math.PI, W = (x, z) => ({ x: TOWN.x + x, z: TOWN.z + z }), R = (x, y) => W(1964 + (x - 652) * 0.964, 2461 + (y - 487) * 0.964), WELCOME = ['Welcome to', 'PRINCETON', 'City of Elms'], [farm, plant] = S.THRU;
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
  by(['EXIT 45   IL 40', 'Sterling   Peoria', '1 mile'], EXIT45.x + 850, -1, 10, 4.8, 2.4), by(['EXIT 45   IL 40', 'Sterling   Peoria'], EXIT45.x + 455, -1, 10, 4, 3, 35), at(['I-80 WEST', 'Quad Cities coming soon'], { x: EXIT45.x - 418, z: EXIT45.z - 35 }, PI / 2, 11, 3.8, 2.4, '#8a5a1f'),
  at(['I-80', 'EAST     WEST'], { x: EXIT45.x + 15, z: EXIT45.z + 225 }, 0, 8, 3.4, 2.4), at(['I-80', 'WEST     EAST'], { x: EXIT45.x - 15, z: EXIT45.z - 225 }, PI, 8, 3.4, 2.4),
];
