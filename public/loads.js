// Loads on the dispatch board. Used by the phone (solo) and by the company server (two drivers).
import * as S from './sim.js';
const CARGO = {
  home: ['Tractor parts', 'Bottled water', 'Mail and parcels', 'Furniture'],
  mill: ['Pine lumber', 'Plywood', 'Fence posts', 'Paper rolls'],
  port: ['Frozen fish', 'Oranges', 'Ice cream', 'Fresh produce'],
  grain: ['Sweet corn', 'Soybeans', 'Seed corn', 'Livestock feed'],
  dist: ['Appliances', 'Bicycles', 'Canned goods', 'Truck tires'],
  market: ['Antiques', 'Baked goods', 'Garden supplies', 'Hardware'],
  timber: ['Firewood', 'Roof trusses', 'Landscape stone', 'Log siding'],
};
export const named = cargo => cargo === 'Empty trailer' ? 'an empty trailer' : cargo.toLowerCase();
export const siteOf = id => S.SITES.find(s => s.id === id);
// How a load ends. reload: dock, unload and keep the trailer. drop: back in and leave the trailer. empty: the same, with nothing in it.
// Loads from before this have no kind and work like reload.
export const KINDS = ['reload', 'reload', 'drop', 'empty'];
export const leaves = j => j.kind === 'drop' || j.kind === 'empty';
export function makeLoad(from, to, n, kind = 'reload') {
  const dist = S.roadBetween(siteOf(from), siteOf(to)), list = CARGO[from], empty = kind === 'empty', rate = empty ? 0.55 : kind === 'drop' ? 1.15 : 1;
  return { id: `${from}-${n}`, from, to, kind, cargo: empty ? 'Empty trailer' : list[n % list.length], bay: 1 + n % 2, pay: Math.round((350 + dist * 0.55 + (n * 37 % 90)) * rate / 10) * 10, weight: empty ? 7 : 18 + n * 11 % 24, dist: Math.round(dist) };
}
export const others = from => S.SITES.map(s => s.id).filter(id => id !== from);
export function payFor(job, health, dock) {
  const grade = S.gradeDock(dock), lost = Math.round(job.pay * (100 - health) / 100);
  return { grade, lost, total: job.pay - lost + grade.bonus };
}
export const label = s => s.place ? `${s.name}, ${s.place}` : s.name;
// Four loads for a depot's board, each to a different place.
export const freshBoard = (from, n) => { const to = others(from); return [0, 1, 2, 3].map(i => makeLoad(from, to[(n + i) % to.length], n + i, KINDS[i])); };
// Fills the gap on a board with the kind of load that is missing.
export const nextLoad = (from, board, n) => { const free = others(from).filter(id => !board.some(o => o.to === id)), kind = ['drop', 'empty'].find(k => !board.some(o => o.kind === k)) || 'reload'; return makeLoad(from, free[n % free.length], n, kind); };
// Splits the pay for a load by how far each driver hauled it. legs: { driver: meters }. The one who delivers gets any rounding, and all of it if nobody went far.
export function shares(legs, me, total) {
  const far = Object.entries(legs).filter(([id, m]) => id === me || m >= 50), sum = far.reduce((a, [, m]) => a + m, 0), out = {}; let left = total;
  for (const [id, m] of far) if (id !== me && sum) left -= out[id] = Math.round(total * m / sum);
  return { ...out, [me]: left };
}
/* ---------- parked trailers, the same on the phone and the server ---------- */
export const MOST = 8; // loaded trailers waiting at once, and empty ones left on the road
// Empty trailers in a depot's yard are taken in once no truck is near. Returns the list to keep.
export function tidy(list, trucks) {
  const kept = list.filter(r => r.job || !S.inYard(r.x, r.z) || trucks.some(t => Math.hypot(t.x - r.x, t.z - r.z) < 60)); let extra = kept.filter(r => !r.job).length - MOST;
  return extra > 0 ? kept.filter(r => r.job || extra-- <= 0) : kept;
}
// Moves a trailer to the closest depot with room.
export function towTrailer(r, list, trucks) {
  const rest = list.filter(q => q !== r);
  for (const s of [...S.SITES].sort((a, b) => Math.hypot(a.ix - r.x, a.iz - r.z) - Math.hypot(b.ix - r.x, b.iz - r.z))) { const p = S.parkSpot(s, rest, trucks); if (p) { Object.assign(r, p); return s; } }
  return null;
}
