// Parcel routes: which homes can get a package, where the porch is, and the six houses of a route. No graphics. Shared by phone and server.
// A route is only { area, n }: every phone works out the same six houses from it.
import { TOWN, nearestRoad, scenery } from './sim.js';
import { HOMES } from './ridge.js';
export const STOPS = 6, AREAS = {
  ridge: { name: 'Timber Ridge', say: 'Quiet streets and big yards' },
  town: { name: 'Downtown', say: 'The old streets around Main and Peru' },
  farms: { name: 'US 6 farms', say: 'Four farmhouses and the edge of town' },
};
const near = (h, x, z, u, v) => ({ x: x + u * Math.cos(h) + v * Math.sin(h), z: z - u * Math.sin(h) + v * Math.cos(h) });
// One home as a stop. door and front: across and toward the road from the middle of the house, to the front wall. high: the porch floor. drop: where the package goes, step: where the driver stands. curb: the edge of the road or lane closest to the door.
function stop(id, x, z, h, door, front, high, farm = false) {
  const step = near(h, x, z, door, front + 2.3), drop = near(h, x, z, door + 0.85, front + 0.7), n = nearestRoad(step.x, step.z);
  if (farm) { const curb = near(h, x, z, door, front + 9); return { id, x, z, h, high, drop, step, curb, street: n.e.label, farm }; }
  const dx = step.x - n.x, dz = step.z - n.z, l = Math.hypot(dx, dz) || 1; return { id, x, z, h, high, drop, step, curb: { x: n.x + dx / l * n.e.half, z: n.z + dz / l * n.e.half }, walk: l - n.e.half, street: n.e.label };
}
// Where the front door of a Timber Ridge home is, across its first box. The same sum as in world.js. null: a wing or the garage is in the way.
export function ridgeDoor([, , , , , , garage, boxes]) {
  const [, , w, d] = boxes[0], gw = Math.min(w - 0.7, 4.4), car = garage % 100 === 0, go = car && w > 7.5 ? ((w - gw) / 2 - 0.6) * (garage > 99 ? -1 : 1) : 0, o = car && go ? -Math.sign(go) * w * 0.12 : 0;
  const u = boxes[0][0] + o, v = boxes[0][1] + d / 2 + 0.4, covered = boxes.some((b, j) => j && Math.abs(u - b[0]) < b[2] / 2 + 0.2 && Math.abs(v - b[1]) < b[3] / 2 + 0.2);
  return covered || (car && Math.abs(o - go) < gw / 2 + 0.8) ? null : u;
}
let lists = null;
export function homes(area) {
  if (!lists) {
    const S = scenery(), T = TOWN, town = q => Math.hypot(q.x - T.x, q.z - T.z - 90), house = (q, i) => stop('h' + i, q.x, q.z, q.h, 0, q.d / 2, 0.4);
    lists = {
      ridge: HOMES.map((q, i) => { const u = q[4] ? null : ridgeDoor(q); return u === null ? null : stop('r' + i, T.x + q[0], T.z + q[1], q[2], u, q[7][0][1] + q[7][0][3] / 2, 0.3); }).filter(s => s && s.walk < 18 && s.street !== 'IL 26'),
      town: S.HOUSES.map((q, i) => town(q) < 330 && house(q, i)).filter(s => s && s.street !== 'US 6'),
      farms: [...S.FARMS.map((q, i) => { const p = near(q.h, q.x, q.z, -17, 6), s = stop('f' + i, p.x, p.z, q.h, 0, 4, 0.4, true); return s; }), ...S.HOUSES.map((q, i) => q.x > T.x + 430 && Math.abs(q.z - T.z) < 40 && house(q, i))].filter(s => s && s.street === 'US 6'),
    };
  }
  return lists[area];
}
// The six houses of route n: spread out, so each one is a short drive from the next.
export function routeOf(area, n) {
  let seed = (n * 2654435761 + area.length * 40503) >>> 0; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296), all = homes(area), out = [];
  const add = list => { const l = [...list]; while (l.length && out.length < STOPS) { const s = l.splice(Math.floor(rnd() * l.length), 1)[0]; if (out.every(o => o !== s && Math.hypot(o.x - s.x, o.z - s.z) > gap)) out.push(s); } };
  let gap = 60; if (area === 'farms') add(all.filter(s => s.farm)); for (; out.length < STOPS && gap > 5; gap *= 0.7) add(all); return out;
}
