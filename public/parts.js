// The parts shop: paint jobs, chrome, stacks and the rest. Names, prices and what a truck wears. Shared by phone and server, no graphics. Its decals are in decals.js. How they look: rigs.js (outside), livery.js (paint) and cab.js (inside). Buying is in fleet.js.
// A part belongs to the company (c.parts, a list of ids) and works on every truck. What a truck wears is its look: { slot: part id, second: color, tint: color, decals: [...], bare }. A slot that is missing is the way that truck comes. Never rename an id.
import { cleanDecals } from './decals.js';
export const SLOTS = {
  style: { name: 'Paint job', plain: 'One color', color: 'second' },
  trim: { name: 'Chrome', plain: 'Standard' },
  stacks: { name: 'Stacks', plain: 'Standard' },
  grille: { name: 'Grille', plain: 'Standard' },
  bumper: { name: 'Bumper', plain: 'Standard' },
  visor: { name: 'Visor', plain: 'Standard' },
  wheels: { name: 'Wheels', plain: 'Standard' },
  lights: { name: 'Lights', plain: 'Standard', color: 'tint' },
  glow: { name: 'Underglow', plain: 'None', color: 'tint' },
  cabin: { name: 'Interior', plain: 'Standard', inside: true },
  toy: { name: 'Dash toy', plain: 'The moose', inside: true },
};
export const PARTS = {
  racing: { slot: 'style', name: 'Racing stripes', cost: 1000, say: 'Two fat stripes over the hood and roof.' },
  stripes: { slot: 'style', name: 'Side stripes', cost: 1500, say: 'Three stripes that sweep up toward the back.' },
  twotone: { slot: 'style', name: 'Two-tone', cost: 2000, say: 'A second color down low, with a thin line between.' },
  flames: { slot: 'style', name: 'Flames', cost: 4000, say: 'Hot at the nose, licking back past the doors.' },
  black: { slot: 'trim', name: 'Blackout', cost: 2000, say: 'Everything shiny goes dark.' },
  extra: { slot: 'trim', name: 'Extra chrome', cost: 3000, say: 'Chrome mirrors, steps and side strips. Bring sunglasses.' },
  gold: { slot: 'trim', name: 'Gold', cost: 5000, say: 'Not subtle. Not even a little.' },
  tall: { slot: 'stacks', name: 'Tall stacks', cost: 1500, say: 'Taller than your trailer.' },
  bent: { slot: 'stacks', name: 'Bent stacks', cost: 2000, say: 'Curved out at the top, like in the old days.' },
  fat: { slot: 'stacks', name: 'Fat stacks', cost: 3000, say: 'Eight inches wide and proud of it.' },
  bars: { slot: 'grille', name: 'Polished bars', cost: 1000, say: 'Wide bars from side to side.' },
  comb: { slot: 'grille', name: 'Honeycomb', cost: 1500, say: 'A dark mesh in a bright frame.' },
  grin: { slot: 'grille', name: 'Big grin', cost: 2500, say: 'Your truck is happy to see you.' },
  slab: { slot: 'bumper', name: 'Big slab', cost: 1500, say: 'A deep, straight bumper, nearly to the ground.' },
  fog: { slot: 'bumper', name: 'Fog light bumper', cost: 2000, say: 'Four round lamps down low.' },
  guard: { slot: 'bumper', name: 'Moose guard', cost: 3500, say: 'Heavy pipes. The moose knows why.' },
  drop: { slot: 'visor', name: 'Drop visor', cost: 1000, say: 'Low over the windshield, in the truck\u2019s color.' },
  brim: { slot: 'visor', name: 'Cap brim', cost: 1500, say: 'Your truck wears a trucker cap.' },
  lashes: { slot: 'visor', name: 'Eyelashes', cost: 2000, say: 'For the headlights. Very fancy.' },
  discs: { slot: 'wheels', name: 'Moon discs', cost: 1500, say: 'Smooth, shiny covers.' },
  white: { slot: 'wheels', name: 'Whitewalls', cost: 1500, say: 'A white ring around every tire.' },
  holes: { slot: 'wheels', name: 'Ten-hole wheels', cost: 2000, say: 'Polished, with ten round holes.' },
  spikes: { slot: 'wheels', name: 'Spikes', cost: 3000, say: 'Long pointed nuts. Only for show.' },
  marker: { slot: 'lights', name: 'Chicken lights', cost: 2500, say: 'Rows of little lights along the cab. Pick a color.' },
  under: { slot: 'glow', name: 'Underglow', cost: 4000, say: 'Light on the road under the cab. Best at night.' },
  diner: { slot: 'cabin', name: 'Diner', cost: 2000, say: 'Red seats, cream walls and a checkered strip.' },
  lodge: { slot: 'cabin', name: 'Log cabin', cost: 2500, say: 'Wood all around and green seats.' },
  lounge: { slot: 'cabin', name: 'Midnight lounge', cost: 3000, say: 'Dark blue and purple, with stars on the ceiling.' },
  duck: { slot: 'toy', name: 'Rubber duck', cost: 1000, say: 'It nods when you brake.' },
  cactus: { slot: 'toy', name: 'Cactus', cost: 1000, say: 'Needs no water. Do not hug.' },
  gnome: { slot: 'toy', name: 'Garden gnome', cost: 1500, say: 'He has seen some roads.' },
};
export const SECOND = ['#f6f3ea', '#26292e', '#b4bec3', '#e8a317', '#e8651a', '#c8322b', '#e0609a', '#7a3f8f', '#1f5fa8', '#1f9c9a', '#2c7a4b'], SECONDS = ['White', 'Black', 'Silver', 'Gold', 'Orange', 'Red', 'Pink', 'Purple', 'Blue', 'Teal', 'Green'];
export const TINT = ['#ffa630', '#ff3b2e', '#ff5fb0', '#a86bff', '#4db8ff', '#5dff8a', '#fff3d0'], TINTS = ['Amber', 'Red', 'Pink', 'Purple', 'Blue', 'Green', 'White'];
export const COLORS = { second: [SECOND, SECONDS], tint: [TINT, TINTS] };
const has = id => typeof id === 'string' && Object.hasOwn(PARTS, id);
export const partsIn = slot => Object.keys(PARTS).filter(id => PARTS[id].slot === slot);
export const cleanParts = v => Array.isArray(v) ? [...new Set(v.filter(has))] : [];
// Only what is known and, with a list of parts, only what the company has. null when nothing is left.
export function cleanLook(v, parts) {
  if (!v || typeof v !== 'object') return null; const o = {}; for (const s in SLOTS) if (has(v[s]) && PARTS[v[s]].slot === s && (!parts || parts.includes(v[s]))) o[s] = v[s];
  const d = cleanDecals(v.decals, 'truck'); if (d.length) o.decals = d; if (v.bare) o.bare = 1; // bare: no name on the door
  if (SECOND.includes(v.second)) o.second = v.second; if (TINT.includes(v.tint)) o.tint = v.tint; return Object.keys(o).length ? o : null;
}
export const lookKey = v => v ? Object.keys(v).sort().map(k => k + (typeof v[k] === 'object' ? JSON.stringify(v[k]) : v[k])).join() : ''; // the same for two looks that are the same
// The second color when none was picked: one that shows on this paint
export const secondOf = (v, paint) => v?.second || (paint === '#26292e' ? '#c8322b' : '#f6f3ea'), tintOf = v => v?.tint || TINT[0];
