// The cozy arrival: the truck rolls along a farm road behind the home screen, coming toward you with the low sun behind it. Only looks: the real truck stays parked and nothing is counted.
// No page code: main.js draws it, home.js shows the words, sounds.js plays it, tests/arrival.mjs checks it.
import { TOWN } from './roads.js';
// The straight part of US 6 east of town: farms, no crossings, no towns. LANE: from the middle of the road to the middle of a lane.
export const ROAD = { from: TOWN.x + 1190, to: TOWN.x + 2090, z: TOWN.z }, LANE = 3.5, PACE = 7, SETTLE = 3.2, DIP = 1.2; // PACE: m/s, about 16 mph. SETTLE: seconds from the sky down to the truck. DIP: seconds the picture fades at the end of the road
export const hello = (hour, name) => `Good ${hour >= 4 && hour < 12 ? 'morning' : hour >= 12 && hour < 17 ? 'afternoon' : 'evening'}${name ? `, ${name}` : ''}`;
// West in the morning, so the sunrise is behind it. East for the rest of the day, for the sunset and the moon.
export const west = hour => hour >= 3 && hour < 12;
const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - (1 - k) ** 3 * (1 + 3 * k + 6 * k * k); // slow at both ends
export class Arrival {
  along = 0; since = 0; toWest = false;
  // hour: what the sky shows. still: Reduce Motion, so the view starts where it would end
  start(hour, still = false) { this.toWest = west(hour); this.along = 60; this.since = still ? SETTLE : 0; }
  step(dt, hour) {
    this.since += dt; this.along += PACE * dt; if (this.along < ROAD.to - ROAD.from) return;
    this.along = 0; this.toWest = west(hour); // back to the start of the road, while the picture is faded
  }
  get truck() { const d = this.toWest ? -1 : 1, h = d * Math.PI / 2; return { x: this.toWest ? ROAD.to - this.along : ROAD.from + this.along, z: ROAD.z + d * LANE, h, th: h, v: PACE, steer: 0, gear: 1 }; }
  // 0 to 1: how far the picture is faded at either end of the road
  get dip() { const long = (ROAD.to - ROAD.from) / PACE, at = this.along / PACE; return Math.max(0, 1 - at / DIP, 1 - (long - at) / DIP); }
  // Where the camera is and what it looks at, in the world. tall: the phone is upright. It starts on the sky, and sways a little so nothing ever stands still.
  view(tall, clock) {
    const t = this.truck, up = 1 - ease(this.since / SETTLE), sway = Math.sin(clock * 0.11), c = Math.cos(t.h), s = Math.sin(t.h), at = ([x, y, z]) => [t.x + x * c + z * s, y, t.z - x * s + z * c];
    const side = this.toWest ? -1 : 1, off = side * ((this.toWest ? 9.5 : 13) + sway * 1.2); // always from the north side of the road, because the sun rises and sets a little to the south
    return { eye: at([off, 2.5 + up * 1.5, (tall ? 23 : 19) + sway]), at: at([-side * 1.5, (tall ? 6.4 : 4.2) + up * 42, tall ? -4 : -10]) };
  }
}
// What is heard out there, each 0 to 1. Birds by day, crickets at night, a light wind always.
export function outdoors(hour, w = {}) {
  const day = Math.min(1, Math.max(0, Math.min(hour - 5, 20 - hour))), dry = 1 - Math.min(1, (w.rain || 0) + (w.snow || 0)), warm = 1 - Math.min(1, (w.snow || 0) + (w.fog || 0) * 0.5);
  return { birds: day * dry, crickets: (1 - day) * dry * warm, wind: 0.6 + 0.4 * Math.min(1, (w.snow || 0) + (w.rain || 0)), rain: w.rain || 0 };
}
