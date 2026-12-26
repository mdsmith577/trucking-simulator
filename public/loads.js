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
export const siteOf = id => S.SITES.find(s => s.id === id);
export function makeLoad(from, to, n) {
  const dist = S.roadBetween(siteOf(from), siteOf(to)), list = CARGO[from];
  return { id: `${from}-${n}`, from, to, cargo: list[n % list.length], bay: 1 + n % 2, pay: Math.round((350 + dist * 0.55 + (n * 37 % 90)) / 10) * 10, weight: 18 + n * 11 % 24, dist: Math.round(dist) };
}
export const others = from => S.SITES.map(s => s.id).filter(id => id !== from);
export function payFor(job, health, dock) {
  const grade = S.gradeDock(dock), lost = Math.round(job.pay * (100 - health) / 100);
  return { grade, lost, total: job.pay - lost + grade.bonus };
}
export const label = s => s.place ? `${s.name}, ${s.place}` : s.name;
// Four loads for a depot's board, each to a different place.
export const freshBoard = (from, n) => { const to = others(from); return [0, 1, 2, 3].map(i => makeLoad(from, to[(n + i) % to.length], n + i)); };
export const nextLoad = (from, board, n) => { const free = others(from).filter(id => !board.some(o => o.to === id)); return makeLoad(from, free[n % free.length], n); };
