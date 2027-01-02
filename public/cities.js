// The cities that come from a file of facts each. To add one: write its file like davenport.js, and put it at the END of this list. Never change the order: it decides the order of depots and roads, and with it the loads on every board.
// roads, sim, loads, costs, towns, signs, scenery, plains, land, cityart and the full map in main read everything from here, and so does tests/city.mjs. What can be in a city is explained in notes/build.md.
import { MOLINE_KIT } from './moline.js';
import { DAVENPORT } from './davenport.js';
import { NORTH } from './north.js';
import { KASBEER } from './kasbeer.js';
import { OHIO } from './ohio.js';
import { EAST } from './east.js';
export const CITIES = [MOLINE_KIT, DAVENPORT, NORTH, KASBEER, OHIO, EAST]; // an entry with road: true is only a road, without a town
export const all = key => CITIES.flatMap(c => c[key] || []); // all('depots'), all('signs') ...
const FENCED = CITIES.filter(c => c.inside), BRIDGED = CITIES.filter(c => c.under);
// Inside a city that says where trucks may go, and not there
export const fenced = (x, z) => { for (const c of FENCED) if (c.inside(x, z)) return !c.drive(x, z); return false; };
// 0 to 1: how much x, z is under a bridge of a city. null: not in a city that has one
export const bridged = (x, z) => { for (const c of BRIDGED) if (c.inside(x, z)) return c.under(x, z); return null; };
