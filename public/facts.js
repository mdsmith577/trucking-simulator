// The load card behind the "i" button: what it says, and one line about every cargo. No page code and no graphics in here.
import * as S from './sim.js';
import { goalOf, payFor, siteOf } from './loads.js';

// True ones, looked up December 29, 2026. Check a new one before adding it. A joke goes in JOKES, so the card never calls it a fact.
export const FACTS = {
  'Tractor parts': 'Farm tractors rolled on steel wheels until the 1930s. Rubber tires were a hard sell at first.',
  'Bottled water': 'Water is heavy stuff. One full pallet of bottles weighs about a ton.',
  'Mail and parcels': 'When parcel post began in 1913, a few parents really did mail their children.',
  'Pine lumber': 'A dry 2 by 4 is really 1.5 by 3.5 inches.',
  'Plywood': 'The grain of each layer runs across the one below it. That keeps the sheet from splitting.',
  'Canned tuna': 'A big bluefin tuna can weigh more than 1,000 pounds. That is a lot of sandwiches.',
  'Oranges': 'In warm weather a ripe orange can turn green again on the tree. It is still sweet.',
  'Fresh produce': 'To a botanist, cucumbers, peppers and pumpkins are all fruit.',
  'Sweet corn': 'An ear of corn almost always has an even number of rows. Count them at dinner.',
  'Soybeans': 'Illinois usually grows more soybeans than any other state.',
  'Seed corn': 'Most corn seed is a hybrid: two different parent plants, crossed to grow stronger corn.',
  'Livestock feed': 'A good milk cow can eat more than 100 pounds of feed a day.',
  'Bicycles': 'The Wright brothers ran a bicycle shop before they built an airplane.',
  'Canned goods': 'The can opener came more than 40 years after the can. Until then it was hammer and chisel.',
  'Truck tires': 'Your rig rides on 18 tires: 10 under the tractor and 8 under the trailer.',
  'Antiques': 'For US Customs, an antique has to be more than 100 years old.',
  'Garden supplies': 'One teaspoon of healthy soil can hold a billion bacteria.',
  'Hardware': 'The Phillips screw is named after Henry Phillips, who brought it to market in the 1930s.',
  'Firewood': 'Firewood is sold by the cord: a stack 4 feet high, 4 feet deep and 8 feet long.',
  'Roof trusses': 'They are all triangles, because a triangle cannot change shape unless a side bends or breaks.',
  'Wedding cakes': 'Many couples freeze the top layer and eat it on their first anniversary.',
  'Window glass': 'Window glass comes out so flat because it is made floating on melted tin.',
  'Grandfather clocks': 'They got their name from a hit song of 1876, about a clock too tall for the shelf.',
  'Chandeliers': 'The word comes from the French for candle, which is what they used to hold.',
  'Fresh eggs': 'A hen needs about a day to make one egg.',
  'Ice cream': 'Up to half of a tub of ice cream can be air. Without any, it would be hard as a brick.',
  'Frozen fish': 'Clarence Birdseye got the idea for fast frozen food from Inuit fishermen in Labrador.',
  'Ice sculptures': 'Clear ice is frozen slowly from one side, so the bubbles get pushed out.',
  'Popsicles': 'An 11-year-old made the first one in 1905, by leaving his drink out on a cold night.',
  'Steel coils': 'Unrolled, one big coil of thin steel would stretch for more than a mile.',
  'Concrete beams': 'Steel cables inside squeeze the beam from end to end. That helps it resist cracks.',
  'Bulldozer parts': 'The first bulldozers were farm tractors with a blade on the front.',
  'Anvils': 'A good anvil rings like a bell. Some blacksmiths wrap a chain around it to keep it quiet.',
  'Bouncy castles': 'They began as a cover for tennis courts. The workers would not stop jumping on it.',
  'Rubber ducks': 'In 1992 a ship lost about 28,000 bath toys in the Pacific. Ducks washed up for years.',
  'Disco balls': 'Mirror balls were spinning in dance halls in the 1920s, 50 years before disco.',
  'New cars': 'About 3 out of 4 new cars ride a train first. A truck does the last part to the dealer.',
  'Used cars': 'The average car on American roads is more than 12 years old.',
  'Corn': 'One bushel of corn makes almost 3 gallons of ethanol.',
};
export const JOKES = {
  'Furniture': 'There is at least one quarter in every couch back there. Finders keepers.',
  'Fence posts': 'They stand around all day for a living. A ride is a nice change.',
  'Paper rolls': 'If one gets loose, just follow the paper.',
  'Boat parts': 'Some assembly required. Some floating expected.',
  'Appliances': 'One of the dryers already ate a sock. Nobody can explain it.',
  'Baked goods': 'Your cab smells like cinnamon now. You are welcome.',
  'Landscape stone': 'These rocks waited millions of years for this ride. No pressure.',
  'Log siding': 'All the looks of a log cabin with none of the bears. We checked twice.',
  'Frozen pizza': 'Technically it is delivery. You are the delivery.',
  'Bank vaults': 'Nobody wrote down the code. Please do not bring it up at the bank.',
  'Garden gnomes': 'They were facing the other way when you left.',
  'A giant chili pot': 'The recipe says to stir once every ten miles.',
  'Inflatable dinosaurs': 'Not to scale. The real ones had much worse breath.',
  'Used mannequins': 'One of them just waved. Keep your eyes on the road.',
  'Empty trailer': 'Seven tons of nothing. It still wants a good parking spot.',
};

const money = n => '$' + Math.round(n).toLocaleString('en-US');
// What to do where it is going, in one short line: the card has to leave the road in view.
export function ending(j) {
  if (j.kind === 'corn') return j.full ? 'Dump it over the grate. No backing up.' : `Fill up at ${siteOf('farm').name} first.`;
  if (j.kind === 'cars') return 'Pull into the painted spot. No backing up.';
  if (j.hard) return { spot: 'Back into the painted spot, then unhitch.', blind: 'Stop in the yellow box, then back in.', squeeze: 'Back in between the two parked trailers.' }[j.hard];
  return j.kind === 'drop' || j.kind === 'empty' ? 'Back into the bay, then unhitch.' : 'Back into the bay. Keep the trailer.';
}
// Meters still to drive by road, corn by way of the elevator.
export function toGo(j, t) { const s = goalOf(j); return (S.inYard(t.x, t.z) === s ? 0 : S.route(t, s).left) + (j.kind === 'corn' && !j.full ? S.roadBetween(siteOf('farm'), siteOf('plant')) : 0); }
// Everything on the card, as words. left: meters to go. split: a teammate hauled part of the way and shares the pay.
export function card(j, left, split = false) {
  const used = Math.round(j.used || 0), health = j.health ?? 100, p = payFor(j, health, { side: 9, angle: 90 }, used, Math.round(j.rough || 0)), waits = j.kind === 'corn' && !j.full, from = siteOf(j.from), to = siteOf(j.to);
  const parts = [[p.rush, 'rush'], [p.early, 'early'], [p.care, 'no damage'], [p.traffic, 'traffic'], [p.weather, 'bad weather'], [-p.lost, 'damage'], [-p.thaw, 'thawing']].filter(q => q[0]).map(([n, name]) => `${n > 0 ? '+' : '-'}${money(Math.abs(n))}\u00a0${name}`);
  return {
    name: j.cargo, pay: `${money(p.total)} now`, way: `${from ? from.name + ' to ' : 'To '}${to.name}`,
    stats: [['To go', left < 60 ? 'Here' : `${(left / 1609 * 4).toFixed(1)} mi`], ['Weight', waits ? 'Empty' : `${j.weight} tons`], ['Condition', waits ? 'Not loaded' : `${health}%`]],
    sum: [`${money(j.pay)} load`, ...parts, ...(p.late ? ['rush missed'] : []), ...(split ? ['shared by miles'] : [])].join(', '),
    end: ending(j), tag: FACTS[j.cargo] ? 'Fun fact' : 'Trucker talk', fact: FACTS[j.cargo] || JOKES[j.cargo] || '',
  };
}
