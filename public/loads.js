// Loads on the dispatch board. Used by the phone (solo) and by the company server (two drivers).
import { all } from './cities.js';
import * as S from './sim.js';
import { BONUS } from './living.js';
const CARGO = {
  home: ['Tractor parts', 'Bottled water', 'Mail and parcels', 'Furniture'],
  mill: ['Pine lumber', 'Plywood', 'Fence posts', 'Paper rolls'],
  port: ['Canned tuna', 'Oranges', 'Boat parts', 'Fresh produce'],
  grain: ['Sweet corn', 'Soybeans', 'Seed corn', 'Livestock feed'],
  dist: ['Appliances', 'Bicycles', 'Canned goods', 'Truck tires'],
  market: ['Antiques', 'Baked goods', 'Garden supplies', 'Hardware'],
  timber: ['Firewood', 'Roof trusses', 'Landscape stone', 'Log siding'],
  creek: ['Livestock feed', 'Fence posts', 'Tractor parts', 'Seed corn'],
  canal: ['Canned goods', 'Paper rolls', 'Appliances', 'Boat parts'],
  seed: ['Seed corn', 'Soybeans', 'Livestock feed', 'Tractor parts'],
  twin: ['Mail and parcels', 'Appliances', 'Furniture', 'Truck tires'],
  maple: ['Fresh produce', 'Oranges', 'Baked goods', 'Canned goods'],
  air: ['Mail and parcels', 'Bicycles', 'Oranges', 'Antiques'],
  towpath: ['Garden supplies', 'Pine lumber', 'Bottled water', 'Livestock feed'],
  ...Object.fromEntries(all('depots').map(d => [d.id, d.loads])), // cities.js
};
export const named = cargo => cargo === 'Empty trailer' ? 'an empty trailer' : cargo.toLowerCase();
export const siteOf = id => S.ALL.find(s => s.id === id);
// How a load ends. corn: filled at the elevator and dumped at the plant, both drive-through. cars: stop in a painted spot in the yard and the cars roll off, see autos.js. Neither uses a bay. reload: dock, unload and keep the trailer. drop: back in and leave the trailer. empty: the same, with nothing in it.
// Loads from before this have no kind and work like reload.
export const bayless = j => j.kind === 'corn' || j.kind === 'cars';
export const leaves = j => j.kind === 'drop' || j.kind === 'empty';
/* ---------- the mix on a board: one load for each role, easy ones first ---------- */
export const ROLES = ['easy', 'empty', 'corn', 'cars', 'plain', 'rush', 'special', 'hard'], DOCK_ROLES = ROLES.filter(r => r !== 'corn' && r !== 'cars');
export const CARS = ['New cars', 'Used cars'];
// type: what is special about the cargo. rate: pay compared with a plain load.
export const TYPES = {
  fragile: { name: 'Fragile', note: 'Bumps cost double. 15% extra with no damage.', rate: 1.15, cargo: ['Wedding cakes', 'Window glass', 'Grandfather clocks', 'Chandeliers', 'Fresh eggs'] },
  frozen: { name: 'Frozen', note: 'It thaws on the way, and pay drops as it does.', rate: 1.25, cargo: ['Ice cream', 'Frozen pizza', 'Frozen fish', 'Ice sculptures', 'Popsicles'] },
  heavy: { name: 'Extra heavy', note: 'Slow to get going and slow to stop.', rate: 1.3, cargo: ['Steel coils', 'Bank vaults', 'Concrete beams', 'Bulldozer parts', 'Anvils'] },
  weird: { name: 'Weird', note: 'Do not ask. Just drive.', rate: 1.1, cargo: ['Bouncy castles', 'Garden gnomes', 'A giant chili pot', 'Rubber ducks', 'Disco balls', 'Inflatable dinosaurs', 'Used mannequins'] },
};
export const ALL_CARGO = [...new Set([...Object.values(CARGO), ...Object.values(TYPES).map(q => q.cargo), CARS].flat())]; // each one has its look in cargo.js
// hard: a delivery that takes more skill. squeeze: trailers stand close on both sides of the bay. spot: a painted spot beside the building. blind: set up in a yellow box and back in toward the blind side.
export const HARD = {
  squeeze: { name: 'Hard: between two trailers', note: 'Trailers are parked close on both sides of your bay.', rate: 1.25 },
  spot: { name: 'Hard: tight parking spot', note: 'Leave the trailer in the painted spot beside the building.', rate: 1.3 },
  blind: { name: 'Hard: blind side', note: 'Stop in the yellow box, then back in from there. No overhead view.', rate: 1.4 },
};
// A corn haul: from the board to the elevator with an empty grain trailer, then on to the plant. full: it has been filled.
// to: which of the two plants takes it.
function cornLoad(from, n, to = 'plant') {
  const f = siteOf('farm'), p = siteOf(to), dist = (from === 'farm' ? 0 : S.roadBetween(siteOf(from), f)) + S.roadBetween(f, p);
  return { id: `${from}-${n}`, from, to, role: 'corn', kind: 'corn', cargo: 'Corn', bay: 0, pay: Math.round((350 + dist * 0.55 + n * 37 % 90) / 10) * 10, weight: 38 + n % 5, dist: Math.round(dist), par: Math.round((100 + dist / 14) / 5) * 5 };
}
// A car haul: six cars on two levels, for 20% more than a plain load.
function carLoad(from, to, n) {
  const dist = S.roadBetween(siteOf(from), siteOf(to));
  return { id: `${from}-${n}`, from, to, role: 'cars', kind: 'cars', cargo: CARS[n % CARS.length], bay: 0, pay: Math.round((350 + dist * 0.55 + n * 37 % 90) * 1.2 / 10) * 10, weight: 12 + n % 5, dist: Math.round(dist), par: Math.round((80 + dist / 14) / 5) * 5 };
}
export const goalOf = j => siteOf(j.kind === 'corn' && !j.full ? 'farm' : j.to); // where to drive now
export const isLoaded = j => !!j && (j.kind !== 'corn' || !!j.full);
const pickBy = (list, n, salt) => list[((n * 2654435761 + salt * 40503) >>> 9) % list.length];
export function makeLoad(from, to, n, role = 'easy') {
  if (role === 'corn') return cornLoad(from, n, siteOf(to)?.thru && to !== 'farm' ? to : 'plant'); if (role === 'cars') return carLoad(from, to, n);
  const dist = S.roadBetween(siteOf(from), siteOf(to)), at = S.SITES.findIndex(s => s.id === from), empty = role === 'empty';
  const type = role === 'special' ? pickBy(Object.keys(TYPES), n, at) : null, hard = role === 'hard' ? pickBy(Object.keys(HARD), n, at + 9) : null, list = type ? TYPES[type].cargo : CARGO[from];
  const kind = empty ? 'empty' : role === 'plain' || hard === 'spot' ? 'drop' : 'reload', rate = (empty ? 0.55 : kind === 'drop' ? 1.15 : 1) * (TYPES[type]?.rate || 1) * (HARD[hard]?.rate || 1);
  const pay = Math.round((350 + dist * 0.55 + (n * 37 % 90)) * rate / 10) * 10, rush = role === 'rush';
  return {
    id: `${from}-${n}`, from, to, role, kind, cargo: empty ? 'Empty trailer' : list[n % list.length], bay: (hard === 'spot' ? S.SPOT : 1) + n % 2, pay, weight: empty ? 7 : type === 'heavy' ? 58 + n % 5 : 18 + n * 11 % 24, dist: Math.round(dist),
    par: Math.round((rush ? 55 + dist / 17 : 60 + dist / 14 + (hard ? 45 : 0)) / 5) * 5, // seconds of hauling. The deadline of a rush job, the early pay target of any other
    ...(rush ? { rush: Math.round(pay * 0.5 / 10) * 10 } : {}), ...(type ? { type } : {}), ...(hard ? { hard } : {}),
  };
}
export const span = n => { const q = Math.max(0, Math.ceil(n)); return `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; }; // 200 is 3:20
export const otherBay = bay => (bay >= S.SPOT ? S.SPOT * 2 + 1 : 3) - bay; // each job has two places it can end, so two drivers never need the same one
export const worth = j => j.pay + (j.rush || 0); // what the board shows
export const others = from => S.SITES.map(s => s.id).filter(id => id !== from);
// How much of the early pay is left: all of it up to 65% of the target time, none at the target.
export const earlyLeft = (job, used) => job.par ? Math.min(1, Math.max(0, (job.par - used) / (job.par * 0.35))) : 0;
// Percent still frozen, 100 to 60. Fine for the first half of the target time, then it thaws slowly.
export const frozen = (job, used) => job.type === 'frozen' ? Math.round(100 - 40 * Math.min(1, Math.max(0, used / job.par - 0.5) / 1.5)) : 100;
// used: seconds the load has been hauled. It only counts while the driver with the load is driving.
// rough: how many of those seconds were in bad weather.
export function payFor(job, health, dock, used = 0, rough = 0) {
  const grade = job.kind === 'corn' ? { name: 'Dumped and done', bonus: 0 } : job.kind === 'cars' ? { name: 'All cars off', bonus: 0 } : S.gradeDock(dock), part = (n, of = job.pay) => Math.round(of * n), lost = part((100 - health) / 100), thaw = part((100 - frozen(job, used)) / 100);
  const early = part(0.2 * earlyLeft(job, used)), rush = job.rush && used <= job.par ? job.rush : 0, care = job.type === 'fragile' && health === 100 ? part(0.15) : 0;
  const traffic = job.traffic ? part(BONUS) : 0; // hauled with traffic on all the way
  const weather = job.weather && rough > 0 && rough * 2 >= used ? part(BONUS) : 0; // hauled with weather on all the way, at least half of it in rain, snow or fog
  return { grade, lost, thaw, early, rush, care, traffic, weather, late: !!job.rush && !rush, total: Math.max(0, job.pay - lost - thaw) + early + rush + care + traffic + weather + grade.bonus };
}
export const label = s => s.place ? `${s.name}, ${s.place}` : s.name;
// Long hauls. The small towns on I-80 west are 4 to 14 minutes away, so the board always mixes near and far: about 3 of 8 loads at a Princeton depot go there (the owner, December 31, 2026), and one or two of 8 from one town to another.
const OLD = ['twin', 'plow', 'maple', 'saw', 'cornet', 'muddy', 'air']; // in this order since version 57, new ones follow by themselves
const far = id => !!siteOf(id).west, FAR = from => far(from) ? 1 : 3, longs = board => board.filter(o => far(o.to)).length, FURTHEST = [...OLD, ...all('depots').filter(d => !OLD.includes(d.id) && !d.nearer).map(d => d.id)], last = id => FURTHEST.includes(id); // last: Geneseo and the Quad Cities. At most one of the three goes to either (the owner, December 31, 2026)
const NEARBY = ['easy', 'rush']; // from Princeton these stay near, so a quick job is always there. From a small town the easy one goes to the other small town
// Eight loads for a depot's board, one for each role. The ones for a bay each go to a different place, the car haul to one of the same places. The elevator and the plants only have corn.
export function freshBoard(from, n) {
  const all = others(from), near = all.filter(id => !far(id)), away = all.filter(far), odd = n % 2, corn = cornLoad(from, n + 6, !far(from) && odd ? 'mud' : 'plant'); if (siteOf(from).thru) return [corn];
  const short = away.filter(id => !last(id)), end = n % 3 < 2 ? FURTHEST[(n >> 1) % FURTHEST.length] : null, cars = n % 6 === 2 ? FURTHEST[FURTHEST.length - 1 - Math.floor(n / 6) % FURTHEST.length] : short[((n >> 1) + 2) % short.length]; // on two boards of three the second long haul for a bay goes to one of those, on every sixth the car haul does
  const calm = DOCK_ROLES.map((r, i) => i).filter(i => !NEARBY.includes(DOCK_ROLES[i])), at = far(from) ? [0] : [0, 1].map(i => calm[(n + i) % calm.length]), to = i => { const k = at.indexOf(i); return k < 0 ? near[(n + i) % near.length] : far(from) ? away[(n + k) % away.length] : (k && end) || short[(n + k) % short.length]; }; // which of the loads for a bay go far
  return [...DOCK_ROLES.map((role, i) => makeLoad(from, to(i), n + i, role)), corn, carLoad(from, !far(from) && !odd ? cars : near[(n + 3) % near.length], n + 7)];
}
// Fills the gap on a board with the role that is missing. No more than two loads go to the same place, and the number of long hauls stays about the same.
export const nextLoad = (from, board, n) => {
  if (siteOf(from).thru) return cornLoad(from, n, n % 2 ? 'mud' : 'plant'); const role = ROLES.find(r => !board.some(o => o.role === r)) || 'easy', go = longs(board) < FAR(from) && (far(from) || !NEARBY.includes(role)); if (role === 'corn') return cornLoad(from, n, go ? 'mud' : 'plant');
  const full = !far(from) && board.some(o => last(o.to)), free = others(from).filter(id => board.filter(o => o.to === id).length < 2 && !(full && last(id))), good = free.filter(id => far(id) === go); return makeLoad(from, pickBy(good.length ? good : free, n, 3), n, role);
};
// Puts a held load back on a new board, in place of the one going to the same depot.
export const keepHeld = (board, h) => { const i = Math.max(0, h.role === 'cars' ? board.findIndex(o => o.role === 'cars') : board.findIndex(o => o.to === h.to && o.role !== 'cars')); board[i] = { ...h, role: board[i].role }; return board; };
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
  for (const s of [...S.SITES].sort((a, b) => Math.hypot(a.ix - r.x, a.iz - r.z) - Math.hypot(b.ix - r.x, b.iz - r.z))) { const p = S.parkSpot(s, rest, trucks); if (p) { Object.assign(r, p, { up: 0 }); return s; } }
  return null;
}
