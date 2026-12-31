// The truck types: what each one is called, costs and does differently. Shared by phone and server. How they look is in rigs.js, buying and switching in fleet.js.
// zip: how hard it pulls away. fast: extra top speed in m/s for the cab alone. burn: fuel used. tank: size of the tank. wear: how fast it wears. rest: how long food and naps last. Missing means the same as the Original, which drives as the truck always has.
// van: a parcel van. It pulls no trailer and drives parcel routes, see parcels.js.
// All of them turn the same and are solid in the same places, so every one can hitch, dock and fuel up anywhere. Never rename an id.
export const FIRST = 'tamarack', TYPES = {
  tamarack: { name: 'Tamarack Original', short: 'Original', kind: 'Your first truck', cost: 0, say: 'The one that started it all. It does everything well.', facts: ['Drives as always'] },
  stubby: { name: 'Mutt Stubby', short: 'Stubby', kind: 'Day cab', cost: 30000, zip: 1.08, tank: 0.85, say: 'No bed, no frills, all bark. Quick off the line, with a small tank.', facts: ['8% more pickup', '51 mile tank'] },
  flat: { name: 'Flatliner 86', short: 'Flatliner', kind: 'Flat front', cost: 36000, wear: 0.9, say: 'You sit right over the front bumper. Simple, square and hard to kill.', facts: ['10% less wear'] },
  slope: { name: 'Cornworth Anteater', short: 'Anteater', kind: 'Sloped nose', cost: 42000, burn: 0.9, say: 'That nose slips through the wind and sips fuel.', facts: ['10% less fuel'] },
  sleeper: { name: 'Snorvo Big Nap', short: 'Big Nap', kind: 'Big sleeper', cost: 50000, rest: 1.1, say: 'A bedroom with an engine. Food and naps go further.', facts: ['Food and naps last 10% longer'] },
  parcel: { name: 'Parcel Van', short: 'Parcel Van', kind: 'Delivery van', cost: 20000, van: true, fast: -9, burn: 0.7, say: 'Six packages, six porches, no hurry. It pulls no trailer.', facts: ['Parcel routes', '75 mph at most', '30% less fuel'] },
  long: { name: 'Pinebilt Longhorn', short: 'Longhorn', kind: 'Long nose', cost: 60000, zip: 1.05, fast: 2.235, burn: 1.08, say: 'A mile of hood, tall stacks and chrome all over. Fast, proud and thirsty.', facts: ['5% more pickup', '5 mph faster as just the cab', '8% more fuel'] },
};
export const typeOf = id => Object.hasOwn(TYPES, id || '') ? id : FIRST, about = id => TYPES[typeOf(id)];
export const trait = (d, k) => TYPES[typeOf(d?.type)][k] ?? 1; // d: a driver, with the type of the truck being driven
export const SALE = Object.keys(TYPES).filter(id => id !== FIRST);
export const PAINT = ['#c8322b', '#1f5fa8', '#e8a317', '#2c7a4b', '#26292e', '#7a3f8f'], PAINTS = ['Red', 'Blue', 'Gold', 'Green', 'Black', 'Purple'];
