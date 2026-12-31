// The company's trucks: buying, selling, switching and painting. No graphics. Shared by the phone (solo) and the company server.
// Every driver has a truck of their own that cannot be sold, and it is always there for them. The trucks the company buys are c.fleet: { id, type, paint, look, name, fuel, shape, by }. look: the parts on it, see parts.js. c.parts: the parts the company has, for all its trucks. c.trailer: how all its trailers look. c.art: its drawings. c.designs: saved designs. See decals.js.
// by: the id of the driver who has it out, or null while it stands in the garage. fuel and shape: percent, as it was parked.
// The truck being driven is on the driver: type, paint, look, truckName, dry and breaks. ride: its id in the fleet, or null for their own. first: their own truck as it was parked, while they drive another.
// In a solo game G is both the company and the driver.
import * as Cost from './costs.js';
import { FIRST, PAINT, SALE, TYPES, typeOf } from './trucks.js';
import { PARTS, SECOND, SLOTS, TINT, cleanLook, cleanParts, lookKey } from './parts.js';
import { MOST as FULL, cleanArt, cleanDesigns, cleanTrailer, isDrawing, nameOf } from './decals.js';
export const MOST = 8; // trucks a company can buy
export const isVan = type => !!TYPES[typeOf(type)].van;
const two = v => Math.round(v * 100) / 100, idOf = d => d.id || 'me', pct = v => Math.min(100, Math.max(0, Number(v) || 0));
export const owned = c => c?.fleet || [], find = (c, id) => owned(c).find(k => k.id === id) || null, worth = k => Math.round(TYPES[typeOf(k.type)].cost / 2);
export const parts = c => c?.parts || [];
const parked = d => ({ paint: d.paint, look: d.look || null, name: d.truckName, fuel: two(Cost.fuel(d)), shape: two(Cost.shape(d)) });
export const own = d => d.ride ? d.first || { paint: PAINT[0], look: null, name: 'Big Red', fuel: 100, shape: 100 } : parked(d); // a driver's own truck, wherever it is
function park(c, d) { const k = find(c, d.ride); if (k) Object.assign(k, parked(d), { by: null }); else if (!d.ride) d.first = parked(d); d.ride = null; }
function climb(d, k, type) { d.type = type; d.paint = k.paint; d.look = k.look || null; d.truckName = k.name; Cost.level(d, k.fuel, k.shape); }
export function home(c, d) { if (!d.ride) return; const k = own(d); park(c, d); climb(d, k, FIRST); d.first = null; } // back into their own truck
function drive(c, d, k) { home(c, d); park(c, d); k.by = idOf(d); d.ride = k.id; climb(d, k, k.type); }
// Can d take this truck? away(id): whether that driver is gone with no load, so their truck can be borrowed.
export const free = (k, d, away) => !k.by || k.by === idOf(d) || away(k.by);
// One thing done at the garage. c: the company. d: the driver. q: { do, type, id, paint, slot, second, tint }. bank: what the company has. people: every driver. Changes c and d.
// Returns { cost, log } or null when it cannot be done, for example because a teammate was faster. cost is below zero for a sale.
export function act(c, d, q, bank, { away = () => false, people = [], hitched = false } = {}) { // hitched: a trailer is on, so no van
  const paint = PAINT.includes(q.paint) ? q.paint : null, let1 = k => { const o = k.by && k.by !== idOf(d) && people.find(p => p.id === k.by); if (o) home(c, o); k.by = null; };
  if (q.do === 'buy') {
    if (!SALE.includes(q.type)) return null; const u = TYPES[q.type]; if (hitched && u.van || bank < u.cost || owned(c).length >= MOST) return null;
    c.bought = (c.bought || 0) + 1; const k = { id: 'k' + c.bought, type: q.type, paint: paint || PAINT[0], look: null, name: u.short, fuel: 100, shape: 100, by: null }; (c.fleet ||= []).push(k); drive(c, d, k); return { cost: u.cost, log: `bought a ${u.name}` };
  }
  if (q.do === 'take') {
    if (!q.id) { if (!d.ride) return null; home(c, d); return { cost: 0, log: '' }; }
    const k = find(c, q.id); if (!k || d.ride === k.id || hitched && isVan(k.type) || !free(k, d, away)) return null; let1(k); drive(c, d, k); return { cost: 0, log: '' };
  }
  if (q.do === 'sell') {
    const k = find(c, q.id); if (!k || !free(k, d, away)) return null; let1(k); if (d.ride === k.id) home(c, d); c.fleet = owned(c).filter(o => o !== k); return { cost: -worth(k), log: `sold a ${TYPES[typeOf(k.type)].name}` };
  }
  if (q.do === 'paint') { if (!paint || paint === d.paint) return null; d.paint = paint; return { cost: 0, log: '' }; } // the truck being driven
  // Parts. Both are about the truck being driven. part: buy one, and it goes on. wear: put on one the company has (id), take it off (no id), or change a color. The colors can come along with either.
  // Designs, all free. decals: the ones on the truck being driven. trailer: the company's. draw, undraw: a drawing. save, use, forget: a design.
  const done = { cost: 0, log: '' }, same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null), put = l => { d.look = cleanLook(l); return done; };
  if (q.do === 'decals') { const n = cleanLook({ ...d.look, decals: q.list, bare: q.bare }); return same(n, d.look) ? null : put(n); }
  if (q.do === 'trailer') { const n = cleanTrailer(q.look); if (same(n, c.trailer)) return null; c.trailer = n; return done; }
  if (q.do === 'draw') { if (!isDrawing(q.art) || Object.keys(c.art || {}).length >= FULL.art) return null; c.drawn = (c.drawn || 0) + 1; c.art = { ...c.art, ['a' + c.drawn]: q.art }; return done; }
  if (q.do === 'undraw') { if (typeof q.id !== 'string' || !Object.hasOwn(c.art || {}, q.id)) return null; const { [q.id]: gone, ...rest } = c.art; c.art = rest; return done; }
  const saved = c.designs || [], one = saved.find(k => k.id === q.id);
  if (q.do === 'save') { if (saved.length >= FULL.designs) return null; c.saved = (c.saved || 0) + 1; c.designs = [...saved, { id: 's' + c.saved, name: nameOf(q.name) || 'Design ' + c.saved, paint: PAINT.includes(d.paint) ? d.paint : PAINT[0], look: d.look || null }]; return done; }
  if (q.do === 'use') { if (!one) return null; const n = cleanLook(one.look, parts(c)); if (same(n, d.look) && one.paint === d.paint) return null; d.paint = one.paint; d.look = n; return done; }
  if (q.do === 'forget') { if (!one) return null; c.designs = saved.filter(k => k !== one); return done; }
  const own = k => typeof k === 'string' && Object.hasOwn(PARTS, k), next = { ...d.look }, ink = () => { if (SECOND.includes(q.second)) next.second = q.second; if (TINT.includes(q.tint)) next.tint = q.tint; };
  if (q.do === 'part') { const u = own(q.id) && PARTS[q.id]; if (!u || parts(c).includes(q.id) || bank < u.cost) return null; c.parts = [...parts(c), q.id]; next[u.slot] = q.id; ink(); d.look = next; return { cost: u.cost, log: `bought ${u.name.toLowerCase()} for the trucks` }; }
  if (q.do === 'wear') {
    if (q.slot !== undefined) { if (typeof q.slot !== 'string' || !Object.hasOwn(SLOTS, q.slot)) return null; if (!q.id) delete next[q.slot]; else if (own(q.id) && PARTS[q.id].slot === q.slot && parts(c).includes(q.id)) next[q.slot] = q.id; else return null; }
    ink(); if (lookKey(next) === lookKey(d.look)) return null; d.look = cleanLook(next); return { cost: 0, log: '' };
  }
  return null;
}
// A solo game's trucks, checked before the server takes them over. d: the driver, already with the odometer, paint and name of the truck being driven.
export function carry(c, d, old, text, color) {
  c.parts = cleanParts(old?.parts); c.trailer = cleanTrailer(old?.trailer); c.art = cleanArt(old?.art); c.drawn = Math.max(0, ...Object.keys(c.art).map(k => Number(k.slice(1)))); c.designs = cleanDesigns(old?.designs, c.parts); c.saved = Math.max(0, ...c.designs.map(k => Number(k.id.slice(1)))); const dressed = v => cleanLook(v, c.parts), seen = new Set(), me = idOf(d), list = Array.isArray(old?.fleet) ? old.fleet.slice(0, MOST) : [];
  c.fleet = list.filter(k => k && SALE.includes(k.type) && /^k\d{1,6}$/.test(k.id) && !seen.has(k.id) && seen.add(k.id)).map(k => ({ id: k.id, type: k.type, paint: color(k.paint), look: dressed(k.look), name: text(k.name, 14, TYPES[k.type].short), fuel: pct(k.fuel), shape: pct(k.shape), by: null }));
  c.bought = Math.max(0, ...c.fleet.map(k => Number(k.id.slice(1)))); const k = find(c, old?.ride); d.type = FIRST; d.ride = null; d.first = null; d.look = dressed(old?.look); if (!k) return;
  k.by = me; d.ride = k.id; d.type = k.type; const f = old.first || {}; d.first = { paint: color(f.paint), look: dressed(f.look), name: text(f.name, 14, 'Big Red'), fuel: pct(f.fuel ?? 100), shape: pct(f.shape ?? 100) };
}
