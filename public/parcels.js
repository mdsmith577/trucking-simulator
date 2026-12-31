// Parcel routes: which homes can get a package, where the porch is, and the six houses of a route. No graphics. Shared by phone and server.
// A route is only { area, n, by, got }: every phone works out the same six houses from area and n. by: who started it. got: the houses done, { house number from 0: driver id }. The company has one route at a time (c.round), and c.rounds counts them. In a solo game G is the company, and the driver is 'me'.
import { TOWN, clamp, nearestRoad, scenery } from './sim.js';
import { HOMES } from './ridge.js';
export const STOPS = 6, PAY = 200, BONUS = 400, AREAS = {
  ridge: { name: 'Timber Ridge', say: 'Quiet streets and big yards' },
  town: { name: 'Downtown', say: 'The old streets around Main and Peru' },
  farms: { name: 'US 6 farms', say: 'Four farmhouses and the edge of town' },
};
const near = (h, x, z, u, v) => ({ x: x + u * Math.cos(h) + v * Math.sin(h), z: z - u * Math.sin(h) + v * Math.cos(h) });
// One home as a stop. door and front: across and toward the road from the middle of the house, to the front wall. high: the porch floor. drop: where the package goes, step: where the driver stands. curb: the edge of the road or lane closest to the door.
function stop(id, x, z, h, door, front, high, farm = false) {
  const step = near(h, x, z, door, front + 2.3), drop = near(h, x, z, door + 0.85, front + 0.7), n = nearestRoad(step.x, step.z);
  if (farm) { const curb = near(h, x, z, door, front + 9); return { id, x, z, h, high, drop, step, curb, up: near(h, x, z, door + 0.3, front + 1.35), pad: { ...curb, h: h + Math.PI / 2 }, walk: 6, street: n.e.label, farm }; }
  const dx = step.x - n.x, dz = step.z - n.z, l = Math.hypot(dx, dz) || 1; return { id, x, z, h, high, drop, step, curb: { x: n.x + dx / l * n.e.half, z: n.z + dz / l * n.e.half }, up: near(h, x, z, door + 0.3, front + 1.2), pad: { x: n.x + dx / l * (n.e.half - 1.7), z: n.z + dz / l * (n.e.half - 1.7), h: Math.atan2(n.dx, n.dz) }, walk: l - n.e.half, street: n.e.label };
}
// Where the front door of a Timber Ridge home is, across its first box. The same sum as in world.js. null: a wing or the garage is in the way.
export function ridgeDoor([, , , , , , garage, boxes]) {
  const [, , w, d] = boxes[0], gw = Math.min(w - 0.7, 4.4), car = garage % 100 === 0, go = car && w > 7.5 ? ((w - gw) / 2 - 0.6) * (garage > 99 ? -1 : 1) : 0, o = car && go ? -Math.sign(go) * w * 0.12 : 0;
  const u = boxes[0][0] + o, v = boxes[0][1] + d / 2 + 0.4, covered = boxes.some((b, j) => j && Math.abs(u - b[0]) < b[2] / 2 + 0.2 && Math.abs(v - b[1]) < b[3] / 2 + 0.2);
  return covered || (car && Math.abs(o - go) < gw / 2 + 0.8) ? null : u;
}
// Nothing solid and no tree between the curb and the porch
const clear = s => { const S = scenery(), a = s.curb, b = s.step; for (let i = 0; i <= 20; i++) { const x = a.x + (b.x - a.x) * i / 20, z = a.z + (b.z - a.z) * i / 20; if (S.solidAt(x, z) || S.treeAt(x, z)) return false; } return true; };
let lists = null;
export function homes(area) {
  if (!lists) {
    const S = scenery(), T = TOWN, town = q => Math.hypot(q.x - T.x, q.z - T.z - 90), house = (q, i) => stop('h' + i, q.x, q.z, q.h, 0, q.d / 2, 0.4);
    lists = {
      ridge: HOMES.map((q, i) => { const u = q[4] ? null : ridgeDoor(q); return u === null ? null : stop('r' + i, T.x + q[0], T.z + q[1], q[2], u, q[7][0][1] + q[7][0][3] / 2, 0.3); }).filter(s => s && s.walk < 18 && s.street !== 'IL 26'),
      town: S.HOUSES.map((q, i) => town(q) < 330 && house(q, i)).filter(s => s && s.street !== 'US 6'),
      farms: [...S.FARMS.map((q, i) => { const p = near(q.h, q.x, q.z, -17, 6), s = stop('f' + i, p.x, p.z, q.h, 0, 4, 0.4, true); return s; }), ...S.HOUSES.map((q, i) => q.x > T.x + 430 && Math.abs(q.z - T.z) < 40 && house(q, i))].filter(s => s && s.street === 'US 6'),
    };
    for (const k in lists) lists[k] = lists[k].filter(clear);
  }
  return lists[area];
}
// The six houses of route n: spread out, so each one is a short drive from the next.
let last = {};
export function routeOf(area, n) { // the newest one is kept, because it is asked for every frame
  if (last.area !== area || last.n !== n) last = { area, n, list: pickRoute(area, n) }; return last.list;
}
function pickRoute(area, n) {
  let seed = (n * 2654435761 + area.length * 40503) >>> 0; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296), all = homes(area), out = [];
  const add = list => { const l = [...list]; while (l.length && out.length < STOPS) { const s = l.splice(Math.floor(rnd() * l.length), 1)[0]; if (out.every(o => o !== s && Math.hypot(o.x - s.x, o.z - s.z) > gap)) out.push(s); } };
  let gap = 60; if (area === 'farms') add(all.filter(s => s.farm)); for (; out.length < STOPS && gap > 5; gap *= 0.7) add(all); return out;
}
export const undone = (r, i) => !Object.hasOwn(r.got, i), left = r => STOPS - Object.keys(r.got).length;
// Is a van standing by this house? Either side of the street is close enough.
export function beside(t, s) { const x = t.x + Math.sin(t.h) * 2.5, z = t.z + Math.cos(t.h) * 2.5; return Math.hypot(x - s.curb.x, z - s.curb.z) < (s.farm ? 11 : 10); }
// One thing done with the route. q: { do: 'start', area }, { do: 'drop', n, i } or { do: 'end' }. id: the driver. Changes c, but not the money.
// Returns { what, pay: { driver: dollars }, total, log, amount } or null when it cannot be done, for example because a teammate was faster. A house pays whoever did it, and the bonus is shared by houses done.
export function act(c, id, q) {
  const r = c.round; if (q.do === 'start') { if (r || !Object.hasOwn(AREAS, q.area)) return null; c.rounds = (c.rounds || 0) + 1; c.round = { area: q.area, n: c.rounds, by: id, got: {} }; return { what: 'start', pay: {}, total: 0 }; }
  if (!r) return null; const name = AREAS[r.area].name;
  if (q.do === 'end') { const n = STOPS - left(r); c.round = null; return { what: 'end', pay: {}, total: 0, log: n ? `ended a parcel route in ${name}` : '', amount: n * PAY }; }
  if (q.do !== 'drop' || q.n !== r.n || !Number.isInteger(q.i) || q.i < 0 || q.i >= STOPS || !undone(r, q.i)) return null;
  r.got[q.i] = id; if (left(r)) return { what: 'drop', pay: { [id]: PAY }, total: PAY };
  const pay = {}, did = {}; let rest = BONUS; for (const d of Object.values(r.got)) did[d] = (did[d] || 0) + 1; for (const [d, n] of Object.entries(did)) if (d !== id) { pay[d] = Math.round(BONUS * n / STOPS); rest -= pay[d]; } pay[id] = PAY + rest; c.round = null;
  return { what: 'done', pay, total: PAY + BONUS, log: `finished a parcel route in ${name}`, amount: STOPS * PAY + BONUS };
}
// A route that came from outside, or null. id: every house done so far goes to this driver.
export function clean(r, id) { if (!r || !Object.hasOwn(AREAS, r.area) || !Number.isInteger(r.n) || r.n < 1) return null; const got = {}; for (const k of Object.keys(r.got || {})) if (/^[0-5]$/.test(k)) got[k] = id; return Object.keys(got).length < STOPS ? { area: r.area, n: clamp(r.n, 1, 1e6), by: id, got } : null; }
