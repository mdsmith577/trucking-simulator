// Fuel, repairs, food, naps, rent and rescues. Shared by the phone (solo) and the company server.
// Nothing here is counted down. Each driver has two readings, both in game meters like the odometer:
// dry: the odometer reading at which the tank is empty. breaks: the reading of odometer plus knocks at which the truck breaks down.
// knocks: wear from crashes, as extra meters. Like the odometer, it only ever goes up.
import { all } from './cities.js';
import { START, DAY } from './clock.js';
import { trait } from './trucks.js';
const MILE = 1609 / 4; // game meters in a mile on screen
export const RANGE = Math.round(60 * MILE), LIFE = Math.round(135 * MILE); // a full tank, and a fixed truck driven with no crashes
export const FUEL = 24, FIX = 30, RENT = 1000, RESCUE = 1200; // dollars for 1% of a tank, for 1% of the truck, for a day, for a rescue
export const LOW = 20; // percent, when the gauges turn orange
const pct = (left, all) => Math.min(100, Math.max(0, left / all * 100));
// The truck type changes how far a tank goes, how long the truck lasts and how long food and naps last. d.type is missing for the first truck, which has the numbers above.
export const tank = d => Math.round(RANGE * trait(d, 'tank') / trait(d, 'burn')), life = d => Math.round(LIFE / trait(d, 'wear')), lasts = d => Math.round(LASTS * trait(d, 'rest'));
export const fuel = d => pct(d.dry - (d.odo || 0), tank(d));
export const shape = d => pct(d.breaks - (d.odo || 0) - (d.knocks || 0), life(d));
export function level(d, full, fine) { d.dry = Math.round((d.odo || 0) + full / 100 * tank(d)); d.breaks = Math.round((d.odo || 0) + (d.knocks || 0) + fine / 100 * life(d)); } // another truck, with this much in the tank and in this shape
export const range = d => Math.max(0, d.dry - (d.odo || 0)) / MILE; // miles left in the tank
export const limping = d => fuel(d) <= 0 || shape(d) <= 0;
// A full tank and a fixed truck, for a new driver and for one from before there was fuel. Changes nothing for anyone else.
export function outfit(d) { if (!Number.isFinite(d.dry)) d.dry = Math.round((d.odo || 0) + tank(d)); d.knocks ||= 0; if (!Number.isFinite(d.breaks)) d.breaks = Math.round((d.odo || 0) + d.knocks + life(d)); return d; }
const add = (d, kind, points) => {
  if (kind === 'fuel') d.dry = Math.round(Math.max(d.dry, d.odo || 0) + points / 100 * tank(d));
  else d.breaks = Math.round(Math.max(d.breaks, (d.odo || 0) + (d.knocks || 0)) + points / 100 * life(d));
};
// What some fuel or repair work costs. want: percent. It stops at 100% and at what the bank holds, so money never goes below zero.
export function quote(d, kind, want, bank) {
  const rate = kind === 'fuel' ? FUEL * trait(d, 'tank') : FIX, room = 100 - (kind === 'fuel' ? fuel(d) : shape(d)), points = Math.max(0, Math.min(want, room)), cost = Math.round(points * rate);
  return cost <= bank ? { points, cost, all: true } : { points: Math.max(0, bank) / rate, cost: Math.max(0, bank), all: false };
}
export function buy(d, kind, want, bank) { const q = quote(d, kind, want, bank); if (q.cost > 0) add(d, kind, q.points); return q.cost; }
// A rescue on the spot: at least a quarter tank and a basic fix. Costs more than a truck stop. Returns 0 if it is not needed or not affordable.
export function rescue(d, bank) {
  if (!limping(d) || bank < RESCUE) return 0;
  const f = fuel(d), s = shape(d); if (f < 25) add(d, 'fuel', 25 - f); if (s < 40) add(d, 'fix', 40 - s); return RESCUE;
}
// Food and naps. fed and rested are odometer readings too: the bonus lasts until the odometer gets there. Missing or passed means no bonus, which drives as the truck always has.
export const BONUS = 0.1, LASTS = Math.round(27 * MILE), NAP = 10; // each adds this much pickup and braking. The longest either one lasts. Seconds a nap takes
export const FOOD = { snack: { cost: 60, miles: 9, name: 'Snack' }, meal: { cost: 150, miles: 27, name: 'Hot meal' } };
export const MENU = { // what each truck stop serves
  lug: { snack: 'Loose Lug Nuggets', meal: 'Lug Nut Chili Mac' }, elm: { snack: 'Elm Bark Jerky', meal: 'Courthouse Square Pizza' },
  rat: { snack: 'Rat Tail Fries', meal: 'Muddy Catfish Platter' }, moose: { snack: 'Moose Juice Float', meal: 'Moose Juice Chili' },
  wind: { snack: 'Second Wind Sunflower Seeds', meal: 'Hot Beef Sandwich with Gravy' },
  ...Object.fromEntries(all('stops').map(s => [s.id, { snack: s.snack, meal: s.meal }])), // cities.js
  jet: { snack: 'Tiny Bag of Peanuts', meal: 'First Class Meatloaf' },
  leaf: { snack: 'Maple Kettle Corn', meal: 'Maple Glazed Ham Supper' },
  frank: { snack: 'Full Tank Franks', meal: 'Frank\'s Pork Chop Plate' },
  resteast: { snack: 'Machine Row B Peanuts' }, restwest: { snack: 'Machine Row D Pretzels' }, // vending machines only
  overlook: { snack: 'Two Arches Soft Pretzel' }, // the snack bar by the river in Bettendorf
};
const left = (d, k) => Math.min(lasts(d), Math.max(0, (d[k] || 0) - (d.odo || 0)));
export const fed = d => left(d, 'fed') / MILE, rested = d => left(d, 'rested') / MILE; // miles left
export const perk = d => 1 + (fed(d) > 0 ? BONUS : 0) + (rested(d) > 0 ? BONUS : 0);
export const hungry = (d, what) => lasts(d) / MILE - fed(d) >= FOOD[what].miles / 2; // room for at least half of it, so nobody pays for nothing
// Returns the price, or 0 if there is no room for it or the bank is short.
export function eat(d, what, bank) { const f = Object.hasOwn(FOOD, what) && FOOD[what]; if (!f || bank < f.cost || !hungry(d, what)) return 0; d.fed = Math.round((d.odo || 0) + Math.min(lasts(d), left(d, 'fed') + f.miles * MILE * trait(d, 'rest'))); return f.cost; }
export const slept = d => Math.round((d.odo || 0) + lasts(d)); // what rested becomes after a full nap
// Wear from hitting something, in meters. speed: meters a second.
export const knock = speed => Math.round(Math.min(20, speed * 1.1) / 100 * LIFE);
// Rent is due each morning at 8, when the company's clock passes it. paid: the last day it was paid for. What the bank cannot cover is forgiven.
export const rentDay = m => Math.floor((m - START) / DAY);
export function rentDue(paid, m, bank) { const day = rentDay(m); if (!Number.isFinite(paid)) return { day, due: 0, cost: 0 }; const due = Math.max(0, day - paid) * RENT; return { day: Math.max(day, paid), due, cost: Math.min(due, Math.max(0, bank)) }; }
