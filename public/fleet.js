// The company's trucks: buying, selling, switching and painting. No graphics. Shared by the phone (solo) and the company server.
// Every driver has a truck of their own that cannot be sold, and it is always there for them. The trucks the company buys are c.fleet: { id, type, paint, name, fuel, shape, by }.
// by: the id of the driver who has it out, or null while it stands in the garage. fuel and shape: percent, as it was parked.
// The truck being driven is on the driver: type, paint, truckName, dry and breaks. ride: its id in the fleet, or null for their own. first: their own truck as it was parked, while they drive another.
// In a solo game G is both the company and the driver.
import * as Cost from './costs.js';
import { FIRST, PAINT, SALE, TYPES, typeOf } from './trucks.js';
export const MOST = 8; // trucks a company can buy
const two = v => Math.round(v * 100) / 100, idOf = d => d.id || 'me', pct = v => Math.min(100, Math.max(0, Number(v) || 0));
export const owned = c => c?.fleet || [], find = (c, id) => owned(c).find(k => k.id === id) || null, worth = k => Math.round(TYPES[typeOf(k.type)].cost / 2);
const parked = d => ({ paint: d.paint, name: d.truckName, fuel: two(Cost.fuel(d)), shape: two(Cost.shape(d)) });
export const own = d => d.ride ? d.first || { paint: PAINT[0], name: 'Big Red', fuel: 100, shape: 100 } : parked(d); // a driver's own truck, wherever it is
function park(c, d) { const k = find(c, d.ride); if (k) Object.assign(k, parked(d), { by: null }); else if (!d.ride) d.first = parked(d); d.ride = null; }
function climb(d, k, type) { d.type = type; d.paint = k.paint; d.truckName = k.name; Cost.level(d, k.fuel, k.shape); }
export function home(c, d) { if (!d.ride) return; const k = own(d); park(c, d); climb(d, k, FIRST); d.first = null; } // back into their own truck
function drive(c, d, k) { home(c, d); park(c, d); k.by = idOf(d); d.ride = k.id; climb(d, k, k.type); }
// Can d take this truck? away(id): whether that driver is gone with no load, so their truck can be borrowed.
export const free = (k, d, away) => !k.by || k.by === idOf(d) || away(k.by);
// One thing done at the garage. c: the company. d: the driver. q: { do, type, id, paint }. bank: what the company has. people: every driver. Changes c and d.
// Returns { cost, log } or null when it cannot be done, for example because a teammate was faster. cost is below zero for a sale.
export function act(c, d, q, bank, { away = () => false, people = [] } = {}) {
  const paint = PAINT.includes(q.paint) ? q.paint : null, let1 = k => { const o = k.by && k.by !== idOf(d) && people.find(p => p.id === k.by); if (o) home(c, o); k.by = null; };
  if (q.do === 'buy') {
    if (!SALE.includes(q.type)) return null; const u = TYPES[q.type]; if (bank < u.cost || owned(c).length >= MOST) return null;
    c.bought = (c.bought || 0) + 1; const k = { id: 'k' + c.bought, type: q.type, paint: paint || PAINT[0], name: u.short, fuel: 100, shape: 100, by: null }; (c.fleet ||= []).push(k); drive(c, d, k); return { cost: u.cost, log: `bought a ${u.name}` };
  }
  if (q.do === 'take') {
    if (!q.id) { if (!d.ride) return null; home(c, d); return { cost: 0, log: '' }; }
    const k = find(c, q.id); if (!k || d.ride === k.id || !free(k, d, away)) return null; let1(k); drive(c, d, k); return { cost: 0, log: '' };
  }
  if (q.do === 'sell') {
    const k = find(c, q.id); if (!k || !free(k, d, away)) return null; let1(k); if (d.ride === k.id) home(c, d); c.fleet = owned(c).filter(o => o !== k); return { cost: -worth(k), log: `sold a ${TYPES[typeOf(k.type)].name}` };
  }
  if (q.do === 'paint') { if (!paint || paint === d.paint) return null; d.paint = paint; return { cost: 0, log: '' }; } // the truck being driven
  return null;
}
// A solo game's trucks, checked before the server takes them over. d: the driver, already with the odometer, paint and name of the truck being driven.
export function carry(c, d, old, text, color) {
  const seen = new Set(), me = idOf(d), list = Array.isArray(old?.fleet) ? old.fleet.slice(0, MOST) : [];
  c.fleet = list.filter(k => k && SALE.includes(k.type) && /^k\d{1,6}$/.test(k.id) && !seen.has(k.id) && seen.add(k.id)).map(k => ({ id: k.id, type: k.type, paint: color(k.paint), name: text(k.name, 14, TYPES[k.type].short), fuel: pct(k.fuel), shape: pct(k.shape), by: null }));
  c.bought = Math.max(0, ...c.fleet.map(k => Number(k.id.slice(1)))); const k = find(c, old?.ride); d.type = FIRST; d.ride = null; d.first = null; if (!k) return;
  k.by = me; d.ride = k.id; d.type = k.type; const f = old.first || {}; d.first = { paint: color(f.paint), name: text(f.name, 14, 'Big Red'), fuel: pct(f.fuel ?? 100), shape: pct(f.shape ?? 100) };
}
