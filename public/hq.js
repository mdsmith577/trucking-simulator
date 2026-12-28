// The headquarters: what can be bought for it, the chili and the TV. No graphics. Shared by the phone (solo) and the company server.
// hq is { got: { id: when it was bought }, pot: { at, left } or missing, tv: the channel }. The company owns it: c.hq on the server, G.hq in a solo game. Missing means nothing was bought yet.
// Prices are in dollars, times in game minutes like the clock.
import { FOOD, hungry, lasts } from './costs.js';
import { trait } from './trucks.js';
const MILE = 1609 / 4;
export const UPGRADES = [ // never rename an id
  { id: 'coffee', name: 'Coffee maker', cost: 2000, say: 'Free coffee for everyone. A cup keeps you rested for 9 miles.', log: 'bought a coffee maker for the headquarters' },
  { id: 'trophies', name: 'Trophy wall', cost: 3000, say: 'Every badge the company has won, up on the wall.', log: 'put up a trophy wall at the headquarters' },
  { id: 'tv', name: 'TV', cost: 4000, say: 'Six channels, and one of them is nearly good.', log: 'bought a TV for the headquarters' },
  { id: 'kitchen', name: 'Kitchen', cost: 5000, say: 'A stove and a big pot for slow-cooked chili.', log: 'put a kitchen in the headquarters' },
  { id: 'cornhole', name: 'Cornhole', cost: 6000, say: 'Two boards, eight bags and a patio out back. Play a teammate or the moose.', log: 'bought cornhole for the patio' },
];
export const POT = { cost: 100, cooks: 360, bowls: 4 }, CHANNELS = 6, CUP = 9; // a pot of chili: price, minutes on the clock, bowls. A cup of coffee: miles
export const ROOMS = ['door', 'couch', 'nap', 'coffee', 'trophies', 'tv', 'kitchen', 'cornhole', 'patio', 'garage']; // where at the headquarters a driver can be. cornhole: at the patio door. patio: outside, where the game in toss.js is. garage: beside it, where the trucks are
export const NONE = Object.freeze({ got: Object.freeze({}), tv: 0 }), fresh = () => ({ got: {}, tv: 0 });
export const owns = (hq, id) => !!hq?.got?.[id];
// The pot: null when it is empty, else { left: minutes until it is done, bowls }.
export const pot = (hq, m) => hq?.pot ? { left: Math.max(0, POT.cooks - Math.max(0, m - hq.pot.at)), bowls: hq.pot.left } : null;
export const rested = d => Math.min(lasts(d), Math.max(0, (d.rested || 0) - (d.odo || 0))) / MILE;
export const wantsCup = d => rested(d) <= CUP / 2; // so nobody drinks one for nothing
export const cup = d => Math.round((d.odo || 0) + CUP * MILE); // what rested becomes after a cup
// One thing done at the headquarters. d: the driver. q: { do, id or ch }. m: the clock. bank: what the company has. Changes hq and d.
// Returns { cost, log } or null when it cannot be done, for example because a teammate was faster.
export function act(hq, d, q, m, bank) {
  if (q.do === 'buy') { const u = UPGRADES.find(u => u.id === q.id); if (!u || owns(hq, u.id) || bank < u.cost) return null; hq.got[u.id] = Date.now(); return { cost: u.cost, log: u.log }; }
  if (q.do === 'cook') { if (!owns(hq, 'kitchen') || hq.pot || bank < POT.cost) return null; hq.pot = { at: Math.round(m), left: POT.bowls }; return { cost: POT.cost, log: 'put on a pot of chili' }; }
  if (q.do === 'bowl') { const p = pot(hq, m); if (!owns(hq, 'kitchen') || !p || p.left > 0 || !hungry(d, 'meal')) return null; d.fed = Math.round((d.odo || 0) + FOOD.meal.miles * trait(d, 'rest') * MILE); if (--hq.pot.left < 1) delete hq.pot; return { cost: 0, log: '' }; }
  if (q.do === 'tv') { if (!owns(hq, 'tv') || !Number.isInteger(q.ch) || q.ch < 0 || q.ch >= CHANNELS) return null; hq.tv = q.ch; return { cost: 0, log: '' }; }
  return null;
}
// A solo game's headquarters, checked before the server takes it over.
export function clean(hq, m) {
  const out = fresh(); if (!hq || typeof hq !== 'object') return out;
  for (const u of UPGRADES) if (hq.got?.[u.id]) out.got[u.id] = Math.min(1e14, Math.max(1, Number(hq.got[u.id]) || 1));
  if (Number.isInteger(hq.tv) && hq.tv >= 0 && hq.tv < CHANNELS) out.tv = hq.tv;
  if (out.got.kitchen && Number.isFinite(hq.pot?.at)) out.pot = { at: Math.round(Math.min(m, Math.max(0, hq.pot.at))), left: Math.round(Math.min(POT.bowls, Math.max(1, Number(hq.pot.left) || 1))) };
  return out;
}
