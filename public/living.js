// The Living world: things on the road that each driver turns on or off for themselves. Shared by the phone and the company server.
// A new one needs a line here and code that asks wants(d, id). Its switch, its one-time question and the message to the server come by themselves.
// Never rename an id. They are saved on phones and on the server.
export const WORLD = [
  { id: 'traffic', name: 'Traffic', ask: 'Want traffic on the road?', on: 'Cars are on the road. Loads pay 5% more. Hitting a car is a $300 fine and running a red light is $150.', off: 'No cars, no fines and no traffic bonus. Stoplights are only for looks.' },
  { id: 'weather', name: 'Weather', ask: 'Want rain, fog and snow?', on: 'Stops take longer in rain and snow, and fog hides the road. Loads hauled through bad weather pay 5% more.', off: 'Always clear and dry. No weather bonus.' },
  { id: 'parked', name: 'Parked cars', ask: 'Want parked cars in Princeton?', on: 'Cars stand along Main Street and some side streets. Hitting one damages your truck, and it is a $300 fine if your traffic is on.', off: 'The parking spaces are empty. Sidewalks, lampposts and the rest always show.' },
];
export const known = on => Array.isArray(on) ? WORLD.map(q => q.id).filter(id => on.includes(id)) : []; // cleans a list sent by a phone
export const wants = (d, id) => !!d?.world?.includes?.(id); // d: a driver on the server. world is the list of what is on. Missing means nothing is.
export const FINES = { car: 300, red: 150 }, BONUS = 0.05; // BONUS: extra pay for a load hauled with traffic on all the way
// hits and reds are counts that only go up, kept by the phone. Returns what the new ones cost, never more than the bank holds.
export function fine(d, hits, reds, bank) {
  const more = (now, was) => Math.min(20, Math.max(0, Math.floor(Number(now) || 0) - (was || 0))), cars = more(hits, d.hits), lights = more(reds, d.reds), cost = [];
  d.hits = (d.hits || 0) + cars; d.reds = (d.reds || 0) + lights;
  for (const [n, what, price] of [[cars, 'hit a car', FINES.car], [lights, 'ran a red light', FINES.red]]) for (let i = 0; i < n; i++) { const c = Math.min(price, Math.max(0, bank)); bank -= c; cost.push({ what, cost: c }); }
  return cost;
}
