// The car hauler: which cars are on it, and how they roll off in the yard. No graphics in here: cargo.js draws the trailer, cars.js the cars once they move, main.js puts it together.
// Nothing is sent: every phone sees a car hauler standing in its painted spot and plays the same thing by itself.
import * as S from './sim.js';

// The shapes of cars, also used by traffic (cars.js) and on the trailer (cargo.js). Boxes as [width, height, length, x, y, z, color]. White takes the paint of each car.
export const PAINT = [0xc9d0d4, 0x3b4650, 0xa8342c, 0x2f5f8f, 0xe9e6dc, 0x7d8790, 0x4d6b4a, 0xb98a3c, 0x23282d, 0x6f2f3a];
const W = 0xffffff, G = 0x2b3a44, K = 0x1b1d1f; export const WHEELS = [-0.82, 0.82].flatMap(x => [-1.35, 1.35].map(z => [0.24, 0.64, 0.64, x, 0.32, z, K]));
export const SHAPES = [
  [[1.8, 0.62, 4.4, 0, 0.72, 0, W], [1.56, 0.56, 2.1, 0, 1.3, -0.25, G], [1.5, 0.1, 1.8, 0, 1.62, -0.25, W]], // a car
  [[1.86, 0.72, 4.5, 0, 0.8, 0, W], [1.7, 0.66, 2.9, 0, 1.48, -0.55, G], [1.66, 0.12, 2.8, 0, 1.86, -0.55, W]], // an SUV
  [[1.86, 0.62, 4.6, 0, 0.78, 0, W], [1.68, 0.68, 1.5, 0, 1.42, 0.35, G], [1.64, 0.12, 1.4, 0, 1.8, 0.35, W], [1.5, 0.06, 1.7, 0, 1.1, -1.35, K], [0.12, 0.3, 1.8, -0.86, 1.2, -1.35, W], [0.12, 0.3, 1.8, 0.86, 1.2, -1.35, W]], // a pickup
];

// The trailer, in its own space like in cargo.js: 0 is the hitch pin, back is minus z. Six cars, three on each level, a touch smaller than in traffic so they fit.
export const SIZE = 0.94, LOW = 1.4, HIGH = 3.26, DOWN = 1.5, RAMP = 5.4; // LOW and HIGH: the two decks. DOWN: the upper one lowered. RAMP: how long the ramps are
const REAR = -12, OVER = 0.1, FLOOR = -OVER, FOOT = REAR - Math.sqrt(RAMP * RAMP - LOW * LOW); // OVER: how far trailers stand off the road. FOOT: where the ramps touch the ground
// [shape, paint] in the order they leave: from the back, the lower deck first.
export const CARGO = {
  'New cars': [[1, 0], [0, 2], [2, 3], [0, 4], [1, 1], [0, 3]],
  'Used cars': [[2, 9], [0, 7], [1, 6], [0, 5], [2, 2], [0, 8]],
};
export const SPOTS = [-9.8, -5.5, -1.18]; // the middle of each car on a deck, from the back
export const carsOn = cargo => (CARGO[cargo] || CARGO['New cars']).map(([shape, paint], i) => ({ shape, paint, z: SPOTS[i % 3], high: i > 2 }));

// When things happen, in seconds. A car leaves every GAP seconds, and the upper deck comes down when the lower one is empty.
const GAP = 1.1, OUT = 1.1, SINK = [6.2, 7.1], STARTS = [0, 1, 2].map(i => OUT + i * GAP).concat([0, 1, 2].map(i => SINK[1] + 0.1 + i * GAP)), PULL = 3.6, FAST = 7; // PULL: how hard they speed up and brake, FAST: how fast they roll
const ROW = { x: 12, gap: 3.1, z: 15 }; // where they line up in the yard, noses toward the lane, first car farthest
const smooth = k => { k = S.clamp(k, 0, 1); return k * k * (3 - 2 * k); };
function rolled(far, time) { // meters after this many seconds, from a stop to a stop
  if (time <= 0) return 0; const up = Math.min(FAST, Math.sqrt(far * PULL)), a = up / PULL, b = (far - up * a) / up; if (time < a) return PULL * time * time / 2; if (time < a + b) return up * a / 2 + up * (time - a); const left = 2 * a + b - time; return left > 0 ? far - PULL * left * left / 2 : far;
}
const lasts = far => { const up = Math.min(FAST, Math.sqrt(far * PULL)); return 2 * up / PULL + (far - up * up / PULL) / up; };
const height = (z, deck) => z > REAR ? deck : z > FOOT ? FLOOR + (deck - FLOOR) * (z - FOOT) / (REAR - FOOT) : FLOOR + 0.03;

export class Rolloff {
  constructor(s, t, job, age = 0) { // s: the depot, t: the truck standing in the spot
    this.id = job.id; this.age = age; this.at = { x: t.x, z: t.z, th: t.th }; this.gone = 0; this.fold = 0; const d = this.way = S.carSpot(t, s).d, mid = S.carAt(s, d), p = z => S.trailerAt(this.at, z), foot = p(FOOT), back = [-Math.sin(t.th), -Math.cos(t.th)];
    this.cars = carsOn(job.cargo).map((q, i) => { // the way of each car over the ground: a bend from the foot of the ramps, backward into its place
      const x = ROW.x + (5 - i) * ROW.gap, at = mid.x - d * (S.CARS.x + x), end = S.toWorld(s, at, ROW.z), side = S.toWorld(s, at, mid.z), reach = Math.max(2, Math.hypot(side.x - foot.x, side.z - foot.z) - 1), c = { x: foot.x + back[0] * reach, z: foot.z + back[1] * reach }, e = { x: end.x + Math.sin(s.h) * 6, z: end.z + Math.cos(s.h) * 6 };
      const way = [{ x: foot.x, z: foot.z, s: 0 }]; for (let k = 1; k <= 48; k++) { const u = k / 48, v = 1 - u, m = n => v * v * v * foot[n] + 3 * v * v * u * c[n] + 3 * v * u * u * e[n] + u * u * u * end[n], a = way.at(-1), o = { x: m('x'), z: m('z') }; o.s = a.s + Math.hypot(o.x - a.x, o.z - a.z); way.push(o); }
      const far = q.z - FOOT + way.at(-1).s; return { ...q, way, far, from: STARTS[i], until: STARTS[i] + lasts(far) };
    });
    this.secs = Math.max(...this.cars.map(q => q.until)) + 0.2;
  }
  get OUT() { return OUT; }
  get SINKS() { return SINK; }
  get done() { return this.age >= this.secs; }
  get left() { return this.cars.filter(q => this.age < q.until).length; }
  // How far the ramps are out and how far the upper deck is down, 0 to 1. Both go back when the truck drives off.
  get ramp() { return smooth(this.age / OUT) * (1 - smooth(this.fold)); }
  get sunk() { return smooth((this.age - SINK[0]) / (SINK[1] - SINK[0])) * (1 - smooth(this.fold)); }
  // t: where the truck is now, or null when it is gone. The row of cars fades once the truck has left.
  step(dt, t) { this.age += dt; const away = t ? Math.hypot(t.x - this.at.x, t.z - this.at.z) : 1e3; if (away > 1) this.fold = Math.min(1, this.fold + dt / 1.4); if (this.done && away > 38) this.gone = Math.min(1, this.gone + dt / 1.5); }
  // Where every car is: x, z and h in the world, y the height of its wheels, tip how far its nose is up.
  list() {
    const deck = HIGH + (DOWN - HIGH) * this.sunk, fade = 1 - this.gone; if (fade <= 0) return [];
    return this.cars.map(q => {
      const d = rolled(q.far, this.age - q.from), z = q.z - d, on = q.high ? deck : LOW, look = { shape: q.shape, paint: q.paint, fade, lamps: true, size: SIZE, moving: d > 0 && d < q.far };
      const low = height(z - 1.3, on), up = height(z + 1.3, on), y = (low + up) / 2 + OVER, tip = Math.atan((up - low) / 2.6); if (z > FOOT) return { ...look, at: { ...S.trailerAt(this.at, z), h: this.at.th, y, tip } }; // the nose can still be on the ramps when the middle is past them
      const far = FOOT - z; let i = 1; while (i < q.way.length - 1 && q.way[i].s < far) i++; const a = q.way[i - 1], b = q.way[i], k = S.clamp((far - a.s) / (b.s - a.s || 1), 0, 1), w = q.way[Math.min(i + 1, q.way.length - 1)], h1 = Math.atan2(a.x - b.x, a.z - b.z), h2 = w === b ? h1 : Math.atan2(b.x - w.x, b.z - w.z);
      return { ...look, at: { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, h: S.wrap(h1 + S.wrap(h2 - h1) * k), y, tip } };
    });
  }
}
