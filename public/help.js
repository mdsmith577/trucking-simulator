// The tutorial lessons and the features page. No page code in here: main.js draws it, and tests/help.mjs checks that nothing in the game is missing.
// Every new feature needs a line in FEATURES, and a lesson, or a step in one, when a player has to learn it.
import * as S from './sim.js';
import * as Cost from './costs.js';
import { makeLoad } from './loads.js';
import { about } from './trucks.js';
import { SLOTS } from './parts.js';

/* ---------- lessons ---------- */
// A lesson is a practice drive in steps. x is what main.js shows of the game: { t, G, cam, input, press, side, hazard, cruise, manual, hint, screen, easy, act, goTo, setTarget, docked, m }. m is empty at the start of each step.
// say: what to do. tip: a little help. done: true once the player did it. set: runs when the step starts. skip: does it for the player, so the next step makes sense. point: what glows. allow: which buttons at the bottom of the screen may show.
const still = x => Math.abs(x.t.v) < 0.2, home = () => S.SITES[0], stop = () => S.PUMPS.find(s => s.id === 'elm');
const put = (x, q) => Object.assign(x.t, { v: 0, steer: 0, gear: 1, ...q });
export function ahead(t, far) { // a point on this road, this many meters further on
  const n = S.nearestRoad(t.x, t.z), p = n.e.pts, i = p.reduce((a, q, k) => Math.abs(q.s - n.off) < Math.abs(p[a].s - n.off) ? k : a, 0), j = Math.min(i + 1, p.length - 1), k = Math.max(0, j - 1), on = (p[j].x - p[k].x) * Math.sin(t.h) + (p[j].z - p[k].z) * Math.cos(t.h) > 0 ? 1 : -1;
  const at = S.clamp(n.off + on * far, 20, n.e.len - 20), q = p.reduce((a, b) => Math.abs(b.s - at) < Math.abs(a.s - at) ? b : a); return { x: Math.round(q.x), z: Math.round(q.z) };
}
const reverse = { say: x => x.manual ? 'Tap the down arrow until it shows R' : 'Tap R to back up', tip: 'D is drive, R is reverse. The view moves overhead.', point: x => x.manual ? '#shDown' : '#gear', done: x => x.t.gear < 0, skip: x => { x.t.gear = -1; x.top(); } };
export const LESSONS = [
  { id: 'first', name: 'First drive', about: 'Gas, steering, brake, spoken directions, the green sign, cruise, blinkers, the camera, the quiet screen and the light.',
    begin: x => { const s = home(), p = S.toWorld(s, 0, -2); put(x, S.towSpot({ ...x.t, x: p.x, z: p.z, solo: false }, S.SITES[1])); },
    steps: [
      { say: 'Hold Gas to get rolling', tip: 'Use your right thumb.', point: '#gas', done: x => x.t.v > 4 },
      { say: 'Slide your left thumb to steer', tip: 'Small moves are plenty. Try both ways.', point: '#track', done: x => { const s = x.input.steer; if (s > 0.25) x.m.right = 1; if (s < -0.25) x.m.left = 1; return x.m.left && x.m.right; } },
      { say: 'Hold Brake until you stop', tip: 'A loaded truck needs room, so brake early.', point: '#brake', set: x => { x.m.rolled = x.t.v > 2; }, done: x => { if (x.t.v > 2) x.m.rolled = true; return x.m.rolled && still(x) && x.input.brake > 0.1; } },
      { say: x => x.screen !== 'pause' ? 'Tap Pause' : x.m.on ? 'Tap Keep driving' : 'Tap Spoken directions', tip: x => x.m.on ? 'Tap it again any time to turn it off.' : 'A voice can call out your turns, with some trucker talk mixed in. Prefer it quiet? Tap Skip.', point: x => x.screen !== 'pause' ? '#menu' : x.m.on ? '#resume' : '#spoken', set: x => { x.m.was = !!x.G.spoken; x.m.on = x.m.was; }, done: x => { if (x.mute) return true; if (x.screen === 'pause') { x.m.seen = true; if (!!x.G.spoken !== x.m.was) x.m.on = true; } return x.m.seen && x.m.on && !x.screen; }, skip: x => x.resume() },
      { say: 'Follow the sign to the blue marker', tip: 'It shows your next turn and how far. The blue line on the small map is your way. Miss a turn and it finds a new one.', point: '#guide', set: x => x.goTo(ahead(x.t, 330)), done: x => !x.G.spot, skip: x => x.goTo(null) },
      { say: 'Get above 15 mph, then tap Cruise', tip: 'It holds your speed so you can rest your thumb. Brake turns it off.', point: '#cruise', done: x => x.cruise > 0 },
      { say: 'Tap a blinker arrow', tip: 'They sit right above the steering, with hazards in the middle.', point: '#blinks', done: x => x.side || x.hazard },
      { say: 'Tap the camera for another view', tip: 'Outside, in the cab, and overhead. Drag the open part of the screen to look around.', point: '#cam', set: x => { x.m.cam = x.cam; }, done: x => x.cam !== x.m.cam },
      { say: 'Give the horn a pull', tip: 'Teammates close by hear it too.', point: '#horn', done: x => x.press.horn },
      { say: 'Tap the road', tip: 'On country roads and I-80 the extra buttons fade away. A tap on the road brings them back, and a faded button still works where it always is. Look up, too: small moments like these geese come along now and then.', quiet: true, done: x => x.m.woke, skip: x => { x.m.woke = true; } }, // quiet: the screen goes quiet for this step
      { say: x => x.screen !== 'pause' ? 'Tap Pause' : x.m.on ? 'Tap Keep driving' : 'Pick another Light', tip: x => x.m.on ? 'Game clock brings back the usual day and night.' : 'Try Sunset. It changes only what you see, not the clock or your pay.', point: x => x.screen !== 'pause' ? '#menu' : x.m.on ? '#resume' : '#light', set: x => { x.m.was = x.G.light; }, done: x => { if (x.G.light !== x.m.was) x.m.on = true; return x.m.on && !x.screen; }, skip: x => x.resume() },
      { say: x => x.screen !== 'pause' ? 'Tap Pause' : x.m.on ? 'Tap Keep driving' : 'Pick Rainy night', tip: x => x.m.on ? 'Best from the cab. A Cab light switch is in Settings on the pause screen.' : 'Rain on the roof, a warm cab and a shiny road. Your own light comes back after practice.', point: x => x.screen !== 'pause' ? '#menu' : x.m.on ? '#resume' : '#light', done: x => { if (x.G.light === 'rainy') x.m.on = true; return x.m.on && !x.screen; }, skip: x => x.resume() },
    ], end: () => 'In Princeton, watch for parked cars on Main Street. Hitting one is damage, plus a $300 fine with traffic on. Lampposts and mailboxes just fall over, for free. The pause screen turns traffic and weather on or off, and Parked cars is in its Settings.' },
  { id: 'dock', name: 'Backing into a dock', about: 'Back a trailer into the green bay and finish a practice delivery.',
    begin: x => { const s = home(), j = { ...makeLoad('mill', 'home', 2), health: 100, used: 0, rough: 0 }; delete j.par; x.G.job = j; put(x, { ...S.toWorld(s, S.BAYS[j.bay] + 1, 15), h: S.wrap(s.h + Math.PI), th: S.wrap(s.h + Math.PI), solo: false }); x.setTarget(); },
    steps: [
      { ...reverse, tip: 'The view moves overhead. The green bay is where the trailer goes.' },
      { say: 'Hold Gas and back toward the green bay', tip: x => x.easy ? 'Slide your thumb toward where the back of the trailer should go.' : 'The trailer swings the opposite way from how you steer.', point: '#gas', set: x => { x.m.gap = gap(x); }, done: x => gap(x) < Math.min(16, x.m.gap - 5), skip: x => {} },
      { say: 'Ease in until all three numbers are green, then stop', tip: x => x.manual ? 'Crooked? Tap the up arrow, pull ahead to straighten out, and try again. Real drivers do.' : 'Crooked? Tap D, pull ahead to straighten out, and try again. Real drivers do.', point: '#dock', done: x => x.docked, skip: x => { x.G.job = null; x.docked = { name: 'Skipped' }; } },
    ], end: x => x.docked?.name === 'Perfect dock' ? 'A perfect dock! That pays $250 extra.' : x.docked?.name === 'Clean dock' ? 'A clean dock pays $120 extra. Straight and centered pays $250.' : 'Straight and centered earns up to $250 extra on every load.' },
  { id: 'hitch', name: 'Hitching a trailer', about: 'Pick up a parked trailer and drop it again.',
    begin: x => { const s = home(), h = S.wrap(s.h + Math.PI), p = S.toWorld(s, 26.5, 46); x.G.trailers = [{ id: 't1', x: p.x, z: p.z, h, job: { ...makeLoad('home', 'mill', 1, 'plain'), cargo: 'Roof trusses', health: 100, used: 0 }, legs: {}, paint: x.G.paint }]; put(x, { ...S.toWorld(s, 25.7, 31), h, th: h, solo: true, grain: false }); },
    steps: [
      { ...reverse, tip: 'You are in just the cab. A parked trailer is right behind you.' },
      { say: 'Hold Gas and back up to the trailer', tip: x => x.easy ? 'The cab lines itself up. Slide your thumb only if it needs help.' : 'Put the yellow marks on the green lane.', point: '#gas', done: x => { const r = S.nearHitch(x.t, x.G.trailers, 3); return !!r && S.hitchState(x.t, r).ok && still(x); }, skip: x => { const r = x.G.trailers[0]; if (r) put(x, { x: r.x, z: r.z, h: r.h, th: r.h, gear: -1 }); } },
      { say: 'Tap Hitch', tip: 'It shows when the cab is lined up and stopped.', point: '#acts [data-do=hitch]', allow: ['hitch'], done: x => !x.t.solo, skip: x => { x.t.v = 0; x.act('hitch'); } },
      { say: 'Drag the view to look at your load', tip: 'Roof trusses. Most loads ride in the open. Closed trailers carry a big model on the roof.', done: x => x.look > 0.6 },
      { say: 'Tap the i by the camera', tip: 'It shows the pay right now, the condition, what to do at the end, and a fun fact. It closes by itself.', point: '#info', done: x => x.facts, skip: x => {} },
      { say: 'Pull ahead a little, then stop', tip: 'Now the trailer follows you.', point: '#gas', set: x => { x.m.x = x.t.x; x.m.z = x.t.z; }, done: x => Math.hypot(x.t.x - x.m.x, x.t.z - x.m.z) > 5 && still(x) },
      { say: 'Tap Unhitch to leave it here', tip: 'You can do this anywhere you stop. Parked trailers show on your map.', point: '#acts [data-do=unhitch]', allow: ['unhitch'], done: x => x.t.solo, skip: x => { x.t.v = 0; x.act('unhitch'); } },
    ] },
  { id: 'cars', name: 'Hauling cars', about: 'Pull a car hauler into its painted spot and watch the cars roll off.',
    begin: x => { const s = home(), h = S.wrap(s.h + Math.PI / 2); x.G.job = { ...makeLoad('mill', 'home', 1, 'cars'), health: 100, used: 0, rough: 0 }; delete x.G.job.par; put(x, { ...S.toWorld(s, -26, 6), h, th: h, solo: false, grain: false }); x.setTarget(); },
    steps: [
      { say: 'Pull into the green lane and stop in the white box', tip: 'No backing up. The sign says how far to roll. Too far? Back up a little.', point: '#gas', done: x => !!x.cars || !!x.docked, skip: x => { const s = home(), h = S.wrap(s.h + Math.PI / 2); put(x, { ...S.toWorld(s, S.CARS.x + 5.5, S.CARS.z), h, th: h }); } },
      { say: 'Sit back and watch the cars roll off', tip: 'The brakes stay set until the last one is parked. Then you get paid.', done: x => !!x.docked, skip: x => { x.G.job = null; x.docked = { name: 'Skipped' }; } },
    ], end: () => 'Every regular depot has a car haul on its board. It pays 20% more than a plain load, and bumps on the way still cost you.' },
  { id: 'loads', name: 'Map and picking loads', about: 'Find the nearest gas station or depot, then pick a load anywhere on the map.',
    begin: x => put(x, { ...S.newTruck('home'), solo: false }),
    steps: [
      { say: 'Tap the small map', tip: 'Ahead is always up on it, and your way is blue. A tap opens the full map, even while driving.', point: '#map', done: x => x.screen === 'atlas' || x.screen === 'board' },
      { say: x => x.screen !== 'atlas' ? 'Open the map again' : x.seek === 'pump' ? 'Tap the gas station on top' : 'Tap Gas stations', tip: x => x.seek === 'pump' && x.screen === 'atlas' ? 'The nearest is first, by road. Go here would lead you to it.' : 'Every kind of place has a button. It shows only those, nearest first.', point: x => x.screen !== 'atlas' ? '#map' : x.seek === 'pump' ? '#aRows button' : '#aKinds [data-kind=pump]', done: x => x.screen === 'atlas' && x.seek === 'pump' && x.picked === 'pump', skip: x => x.lookFor('pump') },
      { say: x => x.screen !== 'atlas' ? 'Open the map again' : 'Tap Depots, pick one, then See loads', tip: 'Or tap All, then any green circle. Drag to move, pinch to zoom.', point: x => x.screen !== 'atlas' ? '#map' : x.seek === 'depot' ? '' : '#aKinds [data-kind=depot]', done: x => x.screen === 'board' },
      { say: 'Tap any load to take it or hold it', tip: 'Each one shows its pay, how far it goes, and anything special about it. Scroll to see them all.', done: x => x.G.job || x.G.hold },
    ], end: x => x.G.job ? 'The sign at the top now leads to your delivery. On the real job you would follow it and back into the bay.' : 'The sign at the top now leads to your pickup. Stop in that yard and tap Pick up.' },
  { id: 'needs', name: 'Fuel, repairs, food and naps', about: 'Fill up, fix the truck, eat something and take a nap.',
    begin: x => { const s = stop(), p = S.toWorld(s, -30, S.PUMP_LANES[0]), h = S.wrap(s.h + Math.PI / 2); x.G.money = 9000; x.G.dry = Math.round(x.G.odo + Cost.RANGE * 0.35); x.G.breaks = Math.round(x.G.odo + x.G.knocks + Cost.LIFE * 0.55); put(x, { x: p.x, z: p.z, h, th: h, solo: false }); },
    steps: [
      { say: 'Roll up beside the pumps and stop', tip: 'Steer straight. The two bars beside your speed are fuel and truck condition.', point: '#gas', allow: ['pump'], done: x => S.atPump(x.t) && still(x), skip: x => { const s = stop(); put(x, { ...S.toWorld(s, -2.5, S.PUMP_LANES[0]) }); } },
      { say: 'Tap Fuel, repairs and food', tip: 'It shows whenever you stop beside the pumps.', point: '#acts [data-do=pump]', allow: ['pump'], done: x => x.screen === 'stop', skip: x => { x.t.v = 0; x.act('pump'); } },
      { say: 'Tap Fill up', tip: 'A tank lasts about 60 miles. This is practice money.', point: '[data-buy="fuel 100"]', allow: ['pump'], done: x => Cost.fuel(x.G) > 95, skip: x => { x.G.dry = Math.round(x.G.odo + Cost.RANGE); } },
      { say: 'Tap Fix everything', tip: 'Trucks wear out slowly. Crashes wear them out fast.', point: '[data-buy="fix 100"]', allow: ['pump'], done: x => Cost.shape(x.G) > 95, skip: x => { x.G.breaks = Math.round(x.G.odo + x.G.knocks + Cost.LIFE); } },
      { say: 'Scroll down and eat something', tip: 'Food gives you better pickup and brakes until it wears off.', point: '[data-buy=meal]', allow: ['pump'], done: x => Cost.fed(x.G) > 0 },
      { say: 'Go back on the road, tap Pause, then take a nap', tip: x => x.screen === 'nap' ? 'Ten seconds. A teammate honking close by would wake you.' : 'It works anywhere the truck is stopped, and gives the same bonus.', point: x => x.screen === 'stop' ? '#stBack' : x.screen === 'pause' ? '#napGo' : '#menu', allow: ['pump'], done: x => Cost.rested(x.G) > 0 },
    ], end: () => 'Run dry or break down and you can still limp along at 20 mph. The pause screen leads you to the nearest truck stop.' },
  { id: 'hq', name: 'The headquarters', about: 'Park, go inside, and spend some practice money on the place.',
    begin: x => { const s = S.BASE, q = S.PARK[0], p = S.toWorld(s, q.x - 14, q.z), h = S.wrap(s.h + Math.PI / 2); x.G.money = 9000; x.G.hq = null; put(x, { x: p.x, z: p.z, h, th: h, solo: false }); },
    steps: [
      { say: 'Roll into a parking place and stop', tip: 'Anywhere on this lot works. On the map it is the red house.', point: '#gas', set: x => { x.m.x = x.t.x; x.m.z = x.t.z; }, done: x => Math.hypot(x.t.x - x.m.x, x.t.z - x.m.z) > 5 && S.inBase(x.t.x, x.t.z) && still(x), skip: x => { put(x, {}); } },
      { say: 'Tap Go inside', tip: 'It shows whenever you stop on the lot.', point: '#acts [data-do=inside]', allow: ['inside'], done: x => x.inside, skip: x => { x.t.v = 0; x.goInside(); } },
      { say: 'Drag to look around the room', tip: 'It is a bit bare for now. The labels show what is here and what is for sale.', set: x => { if (x.room) x.room.looked = false; }, done: x => x.room?.looked },
      { say: 'Tap Coffee, then buy the coffee maker', tip: 'Real upgrades come out of the company bank, and everyone gets to use them.', point: x => x.hq === 'coffee' ? '#hqActs .go' : '[data-thing=coffee]', done: x => !!x.G.hq?.got.coffee, skip: x => { x.pickThing('coffee'); x.buyThing('buy', { id: 'coffee' }); } },
      { say: 'Drink a cup', tip: 'Coffee is free. It keeps you rested for 9 miles, and the couch is good for a full nap.', point: x => x.hq === 'coffee' ? '#hqActs .go' : '[data-thing=coffee]', done: x => Cost.rested(x.G) > 0, skip: x => x.sip() },
      { say: 'Tap Patio, then buy cornhole', tip: 'Two boards and eight bags, right out the back door.', point: x => x.hq === 'cornhole' ? '#hqActs .go' : '[data-thing=cornhole]', done: x => !!x.G.hq?.got.cornhole, skip: x => { x.pickThing('cornhole'); x.buyThing('buy', { id: 'cornhole' }); } },
      { say: x => x.screen === 'patio' ? 'Tap Play the moose' : 'Go out to the patio', tip: 'In a shared company you can also play a teammate, or 2 against 2.', point: x => x.screen === 'patio' ? '#ptActs .go' : x.hq === 'cornhole' ? '#hqActs .go' : '[data-thing=cornhole]', done: x => x.screen === 'patio' && !!x.toss, skip: x => { if (x.screen !== 'patio') x.goOut(); x.tossDo({ do: 'moose', level: 'easy' }); } },
      { say: 'Swipe up to throw a bag', tip: 'Speed sets how far, direction sets the aim. Straight up with a quick flick is just right. 1 for the board, 3 for the hole.', done: x => x.thrown > 0, skip: x => {} },
    ], end: () => 'First to 21 wins, and points cancel out each round. Later you can add a trophy wall, a TV and a kitchen for chili that feeds four.' },
  { id: 'garage', name: 'The garage', about: 'Pull in, look a truck over from every side, then buy one and a part for it with practice money.',
    begin: x => { const s = S.BASE, p = S.toWorld(s, S.MARK.x - 17, 51.5), h = S.wrap(s.h + Math.PI / 2); x.G.money = 70000; put(x, { x: p.x, z: p.z, h, th: h, solo: false }); },
    steps: [
      { say: 'Roll ahead into the yellow box and stop', tip: 'It is in front of the garage at the headquarters. A trailer can stay on.', point: '#gas', allow: ['garage'], done: x => S.atGarage(x.t) && still(x), skip: x => { put(x, S.toWorld(S.BASE, S.MARK.x - 2.5, 51.5)); } },
      { say: 'Tap Pull into the garage', tip: 'It shows whenever the cab is stopped in the box.', point: '#acts [data-do=garage]', allow: ['garage'], done: x => x.inBay, skip: x => { x.t.v = 0; x.goGarage(); } },
      { say: 'Drag the truck to turn it', tip: 'Look inside puts you in the seat.', done: x => x.bay?.turned },
      { say: 'Tap For sale, then pick a truck', tip: 'Each one looks and drives a little differently. Try a color, too. Looking is free.', point: x => x.bayTab === 'sale' ? null : '[data-tab=sale]', done: x => { if (x.bayTab !== 'sale') return false; x.m.saw ||= x.bay.type; return x.bay.type !== x.m.saw; }, skip: x => x.bayShow('sale', 'flat') },
      { say: 'Tap Buy', tip: 'Real trucks come out of the company bank and belong to everyone in the company.', point: '#gaActs .go', done: x => x.G.fleet?.length > 0, skip: x => x.bayBuy('flat') },
      { say: 'Tap Parts, then try something on', tip: 'The bottom row has the kinds of parts: paint jobs, stacks, wheels and more. Trying is free.', point: x => x.bayTab === 'parts' ? null : '[data-tab=parts]', done: x => x.bayTab === 'parts' && (!!x.trying || x.G.parts?.length > 0), skip: x => x.tryOn('style', 'racing') },
      { say: 'Tap Buy to keep it on', tip: 'A part is bought once and then works on every truck in the company.', point: x => x.trying ? '#gaActs .go' : '[data-tab=parts]', done: x => x.G.parts?.length > 0, skip: x => x.buyPart() },
      { say: 'Tap Drive out', tip: 'Your first truck stays in the garage. You can switch back any time.', point: '#gaOut', done: x => !x.screen },
    ], end: x => `That was a ${about(x.G.type).name}. Each truck keeps its own fuel, repairs and look, and sells for half of what it cost. A truck left out by a teammate who is gone with no load can be taken.` },
  { id: 'design', name: 'Decals and the trailer', about: 'Put a decal on the truck, change the company trailer, and save the look.',
    begin: x => { put(x, S.toWorld(S.BASE, S.MARK.x - 2.5, 51.5)); x.t.h = x.t.th = S.wrap(S.BASE.h + Math.PI / 2); },
    steps: [
      { say: 'Tap Pull into the garage', tip: 'Designs are made in the headquarters garage, and all of this is free.', point: '#acts [data-do=garage]', allow: ['garage'], done: x => x.inBay, skip: x => { x.t.v = 0; x.goGarage(); } },
      { say: 'Tap Design, then add a decal', tip: 'Pick a ready-made one or a shape, write some words, or draw your own.', point: x => x.bayTab === 'design' ? '#gaActs .go' : '[data-tab=design]', done: x => x.desk.decals?.length > 0 && x.desk.sel >= 0, skip: x => { x.openDesign('truck'); x.desk.fresh({ k: 'art', v: 'moose' }); } },
      { say: 'Drag the decal to move it', tip: 'Pinch to make it bigger or smaller, or to turn it. The buttons do the same.', set: x => { x.m.was = JSON.stringify(x.desk.one); }, done: x => !x.desk.moving && x.desk.decals.length > 0 && JSON.stringify(x.desk.decals.at(-1)) !== x.m.was && x.m.was !== undefined, skip: x => {} },
      { say: 'Tap Trailer, then Colors, and pick a pattern', tip: 'There is one trailer design for the whole company, and any driver can change it.', point: x => x.desk.at !== 'trailer' ? '[data-area=trailer]' : x.desk.sel === -2 ? null : '#gaDesk [data-id=colors]', done: x => !!x.G.trailer, skip: x => { x.openDesign('trailer'); x.desk.pick(-2); x.desk.trailer.style = 'checks'; x.desk.change(); } },
      { say: 'Tap Saved designs, then Save this look', tip: 'It keeps the paint, parts and decals, and fits any kind of truck.', point: x => x.desk.at !== 'saved' ? '[data-area=saved]' : '#gaActs .go', done: x => x.G.designs?.length > 0, skip: x => { x.openDesign('saved'); x.desk.game.send({ do: 'save', name: 'My look' }); } },
      { say: 'Tap Drive out', tip: 'Teammates see your decals and the trailer right away.', point: '#gaOut', done: x => !x.screen },
    ], end: () => 'A truck and the trailer hold 12 decals each. The company can keep 12 drawings and 12 saved designs.' },
  { id: 'shift', name: 'Shifting gears', about: 'Drive with a manual transmission: up, down and reverse.', manual: true, // manual: this lesson is driven in manual, whatever the player's own switch says
    begin: x => { const s = home(), p = S.toWorld(s, 0, -2); put(x, S.towSpot({ ...x.t, x: p.x, z: p.z, solo: false }, S.SITES[1])); },
    steps: [
      { say: 'Hold Gas until the up arrow turns green', tip: 'The number is your gear. Green means it is time to shift.', point: '#gas', done: x => x.hint > 0 || x.t.cog > 1, skip: x => { x.t.v = 7.6; } },
      { say: 'Let go of Gas, tap the up arrow, then Gas again', tip: 'There is no clutch to work.', point: '#shUp', done: x => x.t.cog > 1, skip: x => { x.t.v = 8; x.t.cog = 2; } },
      { say: 'Keep going up to 4th gear', tip: 'Shift each time the arrow turns green. Too soon and it pulls weakly, but it never stalls.', point: x => x.hint > 0 ? '#shUp' : '#gas', done: x => x.t.cog > 3 && x.t.v > 9, skip: x => { x.t.v = 15; x.t.cog = 4; } },
      { say: 'Hold Brake, and tap the down arrow as you slow', tip: 'It turns orange when a lower gear fits. Too fast, and the gears grind and stay put. No harm done.', point: x => x.hint < 0 ? '#shDown' : '#brake', set: x => { x.m.top = x.t.cog; }, done: x => { if (still(x)) { x.m.top = 0; return true; } return x.t.cog < x.m.top; }, skip: x => {} },
      { say: 'Hold Brake until you stop', tip: 'At a full stop it goes back to 1st by itself.', point: '#brake', done: x => still(x) && x.t.cog === 1, skip: x => { x.t.v = 0; x.t.cog = 1; } },
      { say: 'Tap the down arrow for reverse', tip: 'It is one below 1st, and only works when you are nearly stopped.', point: '#shDown', done: x => x.t.gear < 0, skip: x => { x.t.gear = -1; x.top(); } },
      { say: 'Tap the up arrow to go forward again', tip: 'That puts you back in 1st.', point: '#shUp', done: x => x.t.gear > 0, skip: x => {} },
    ], end: () => 'To drive like this in your own games, open the pause screen, tap Settings and set Shifting to Manual. You would use five gears with a trailer and all seven in just the cab.' },
  { id: 'cb', name: 'CB radio', about: 'Send a voice message or a soundboard clip while you drive.',
    begin: x => { const s = home(), p = S.toWorld(s, 0, -2); put(x, S.towSpot({ ...x.t, x: p.x, z: p.z, solo: false }, S.SITES[1])); },
    steps: [
      { say: 'Tap CB', tip: 'It opens your radio. The quick messages go out with one tap.', point: '#cb', done: x => x.cbOpen || x.mic, skip: x => x.openCb() },
      { say: 'Tap Talk, and allow the microphone', tip: 'An iPhone asks each time you reopen the game, so you have to be stopped for the first one.', point: x => x.cbOpen ? '#talk' : '#cb', done: x => x.mic === 'live' || x.talked },
      { say: 'Say something, then tap Send', tip: 'Your truck goes quiet while you talk. It sends by itself after 10 seconds.', point: x => x.mic === 'live' ? '#micGo' : x.mic ? null : x.cbOpen ? '#talk' : '#cb', done: x => x.talked, skip: x => x.hushMic() },
      { say: 'Tap CB, then Soundboard', tip: 'It holds up to 12 clips of your own, one tap each.', point: x => x.cbOpen ? '#deckOpen' : '#cb', done: x => x.deckOn, skip: x => x.openDeck() },
      { say: 'Tap your clip', tip: 'In your own games, everyone who is on hears it, and so do you.', point: x => x.deckOn ? '#deck button' : x.cbOpen ? '#deckOpen' : '#cb', done: x => x.clipped },
    ], end: () => 'Messages play by themselves for everyone in the company. A teammate who is away hears yours next time they drive, up to 7 days later. To fill your soundboard, stop the truck and tap CB, Soundboard, then Edit. A switch in Settings on the pause screen turns all of this off.' },
  { id: 'scenic', name: 'The scenic drive', about: 'Sit back while the truck drives itself, take the wheel, and give it back.',
    begin: x => x.goTour('sunset'),
    steps: [ // hands: the wheel, the pedals and End stay on the screen
      { say: 'Sit back and watch', tip: 'The truck finds quiet roads by itself, and the view drifts around it. There is no load, no clock and nothing to pay.', set: x => { x.m.at = x.tour.time; }, done: x => x.tour.time - x.m.at > 7 },
      { say: 'Tap the screen', tip: 'The wheel, Gas, Brake and End drive come up for a few seconds, then fade again.', set: x => { x.m.woke = false; }, done: x => x.m.woke },
      { say: 'Slide your left thumb to steer', tip: 'Now you are driving. Gas and Brake work too.', hands: true, point: '#track', done: x => !x.tour.auto && Math.abs(x.input.steer) > 0.15 },
      { say: 'Let go of the wheel', tip: 'A moment later the truck carries on by itself. If you end up in a field, the picture melts away and you are back on a road.', hands: true, set: x => { x.m.at = x.tour.time; }, done: x => x.tour.auto && !x.input.brake && x.tour.time - x.m.at > 1.5 },
      { say: 'Tap End drive', tip: 'It takes you back to the home screen.', hands: true, point: '#tEnd', done: x => x.m.ended },
    ], end: () => 'Scenic drive is on the home screen, with six moods to pick from. Your games stay exactly as you left them.' },
];
function gap(x) { return x.G.job ? S.dockState(x.t, S.SITES.find(s => s.id === x.G.job.to), x.G.job.bay).gap : 0; }
export const lessonOf = id => LESSONS.find(l => l.id === id);

/* ---------- the features page ---------- */
// pic: a picture in public/pics. lesson: where it is taught, or null when nothing has to be learned. covers: the buttons, screens and lists this line speaks for. tests/help.mjs fails when something in the game is not covered.
export const FEATURES = [
  { name: 'Driving', items: [
    { name: 'A big rig that bends', text: 'Tractor and trailer move like the real thing. Hold Gas, slide to steer, and give yourself room to stop.', pic: 'driving', lesson: 'first', covers: ['#gas', '#brake', '#gear'] },
    { name: 'Automatic or manual', text: 'The truck shifts for you, or you do it with two arrows and seven gears. The up arrow turns green when it is time. Each driver picks in Settings on the pause screen, under Shifting.', lesson: 'shift', covers: ['#box', '#shUp', '#shDown'] },
    { name: 'Three views', text: 'Outside, overhead, or in the cab with working gauges, a turning wheel and a bobblehead moose. Drag to look around.', pic: 'cab', lesson: 'first', covers: ['#cam'] },
    { name: 'Backing help', text: 'Easy steers for you, Guide lines shows where the trailer is heading, and Pro leaves it all to you. Pick one in Settings on the pause screen.', lesson: 'dock', covers: ['#assist'] },
    { name: 'Cruise control', text: 'Above 15 mph, one tap holds your speed.', lesson: 'first', covers: ['#cruise'] },
    { name: 'Blinkers and hazards', text: 'They flash on your cab, trailer and dashboard, and on your teammates\u2019 phones.', lesson: 'first', covers: ['#blinkL', '#hazard', '#blinkR'] },
    { name: 'Tow to the road', text: 'Stuck somewhere? Tow to the road, in Settings on the pause screen, puts you back for free.', lesson: null, covers: ['#tow'] },
  ] },
  { name: 'Loads and trailers', items: [
    { name: 'Dispatch boards', text: 'Seven depots, each with a load for every mood: easy, rush, fragile, frozen, extra heavy and plain weird. Arrive early for extra pay.', pic: 'board', lesson: 'loads', covers: ['screen:board', '#loadsOpen', 'type:fragile', 'type:frozen', 'type:heavy', 'type:weird'] },
    { name: 'Docking', text: 'Back into the green bay. Straight and centered earns up to $250 extra.', pic: 'dock', lesson: 'dock', covers: [] },
    { name: 'Hard deliveries', text: 'Between two parked trailers, into a tight painted spot, or blind side. They pay 25% to 40% more.', lesson: 'dock', covers: ['hard:squeeze', 'hard:spot', 'hard:blind'] },
    { name: 'Loads you can see', text: 'More than fifty kinds of cargo, each with its own look: roof trusses on a flatbed, firewood behind slats, ice sculptures behind glass. A closed trailer has a big model on its roof, so you always know what you are hauling. Teammates see it too. A switch in Settings goes back to the plain trailer.', pic: 'loads', lesson: 'hitch', covers: ['#cargo'] },
    { name: 'Load facts', text: 'While hauling, tap the i by the camera. A small card shows where the load is going, miles left, weight, condition, what it pays right now and why, what to do at the end, and a fun fact or some trucker talk for every cargo. Keep driving: it closes by itself after 8 seconds, or when you tap it.', pic: 'facts', lesson: 'hitch', covers: ['#info'] },
    { name: 'Corn hauls', text: 'Fill a grain trailer under the spout, then dump it over the grate at the ethanol plant. No backing up.', pic: 'corn', lesson: null, covers: [] },
    { name: 'Car hauls', text: 'Six cars on two levels, on the board of every regular depot. Pull forward into the painted spot, stop, and the ramps drop and the cars roll off one by one. No backing up, and 20% more pay. Teammates close by see it all.', pic: 'cars', lesson: 'cars', covers: [] },
    { name: 'Hitch and unhitch anywhere', text: 'Leave a trailer where you like, or drive just the cab at up to 95 mph.', pic: 'hitch', lesson: 'hitch', covers: ['screen:lot', '#lotOpen'] },
  ] },
  { name: 'Getting around', items: [
    { name: 'The map', text: 'Princeton, IL at half scale, Hennepin and the Tamarack Loop. Timber Ridge has its real streets, homes, driveways, pools and woods. Tap any road, depot or trailer for directions.', pic: 'map', lesson: 'loads', covers: ['#map', 'screen:atlas'] },
    { name: 'Turn-by-turn directions', text: 'The green sign shows an arrow shaped like your next turn, how far it is, and the turn right after it. The small map turns with you, with your way in blue. Miss a turn and you hear a chime, see New route, and get a new way there. On I-80 the exit is always on the right.', pic: 'directions', lesson: 'first', covers: [] },
    { name: 'Spoken directions', text: 'A voice tells you about a turn well ahead and again right before it, when you miss one, and when you arrive. Now and then it adds some trucker talk. It goes quiet for CB messages and clips. Off until you turn it on, with your own switch on the pause screen.', lesson: 'first', covers: ['#spoken'] },
    { name: 'Nearest places', text: 'On the full map, tap Gas stations, Depots, Corn places, Headquarters, Parked trailers or Teammates. The map shows only those, with a list that puts the nearest by road first. Tap one to see it, then Go here.', pic: 'nearest', lesson: 'loads', covers: ['find:pump', 'find:depot', 'find:corn', 'find:hq', 'find:trailer', 'find:mate'] },
    { name: 'Free driving', text: 'No load? No arrow either. Just drive.', lesson: null, covers: [] },
  ] },
  { name: 'The world', items: [
    { name: 'Day and night', text: 'A game day takes 24 minutes. Headlights come on by themselves, and one button switches to brights.', pic: 'night', lesson: null, covers: ['#beam'] },
    { name: 'Pick your light', text: 'Love a sunset? Keep it. Under Light on the pause screen, follow the game clock or your own real time, or stay in Sunrise, Day, Sunset, Night or Rainy night. It changes only the look on your phone, so a teammate can be at noon while you drive into the evening. Pay, rent, traffic and weather stay on game time.', pic: 'sunset', lesson: 'first', covers: ['#light'] },
    { name: 'Menus in the color of the sky', text: 'Menus are pale blue by day, peach at sunset and lavender at night, and follow the Light you picked. The pause screen keeps the everyday things in front: loads, truck stop, headquarters, a nap, the light, sound, directions, traffic and weather. Everything else is behind Settings.', lesson: 'first', covers: ['#prefsOpen'] },
    { name: 'Quiet screen', text: 'On country roads and I-80 the extra buttons fade away after a few calm seconds, so there is more road and sky to enjoy. Speed, clock, map and miles to go stay, small and soft. The green sign comes back well before a turn, and the rest before town, a yard or a stop. Tap the road to see it all, or tap a faded button where it always is. Your own switch is in Settings on the pause screen.', pic: 'quiet', lesson: 'first', covers: ['#quiet'] },
    { name: 'Small moments', text: 'About every 2 minutes on the open road there is something to notice. By day: geese, birds lifting off a field, leaves, deer, a hawk, a tractor, a balloon. After dark: shooting stars, fireflies, mist, an owl, bats and a far-off train. A rainbow can show the day after rain, and very rarely the northern lights. Stop or roll slowly to hear birds, crickets and wind. They are only to look at, and a switch in Settings turns them off.', pic: 'moments', lesson: 'first', covers: ['#moments'] },
    { name: 'Scenic drive', text: 'Nothing to do and nowhere to be. Tap Scenic drive on the home screen and pick a mood: Sunrise, Day, Sunset, Night, Rainy night or your own real time. Your truck rolls down quiet country roads by itself while the view drifts around it, with birds, crickets, wind or rain, and small moments along the way. Take the wheel or the pedals any time and let go to hand them back. No load, fuel, damage or fines, and your games stay just as they are.', pic: 'scenic', lesson: 'scenic', covers: ['screen:tour', '#tEnd'] },
    { name: 'Rainy nights', text: 'Lamps, windows and stoplights shine on the wet road, drops gather on the windshield until the wipers pass, and thunder rolls far away. It comes with real rain after dark, or pick Rainy night under Light. That one is only for your eyes and ears: grip and pay follow the real weather. The cab light comes on every night, with a switch in Settings.', pic: 'rain', lesson: 'first', covers: ['#dome'] },
    { name: 'Weather', text: 'Rain, snow and morning fog change how the truck stops and turns. Bad weather pays 5% more. Your own switch turns it off.', pic: 'snow', lesson: null, covers: ['world:weather'] },
    { name: 'Traffic and stoplights', text: 'Cars, rush hour and six stoplights. It pays 5% more, and hitting a car or running a red costs you. Your own switch turns it off.', pic: 'traffic', lesson: null, covers: ['world:traffic', 'screen:ask'] },
    { name: 'Street life', text: 'Princeton has sidewalks, crosswalks, lampposts, flags, flowers and mailboxes. Clip a lamppost and it falls over for free, then stands back up. Parked cars line both downtowns: hitting one is damage, plus $300 with traffic on. Your own switch in Settings turns the parked cars off.', pic: 'street', lesson: 'first', covers: ['world:parked'] },
  ] },
  { name: 'Truck and driver', items: [
    { name: 'Six kinds of truck', text: 'A long nose, a sloped nose, a flat front, a day cab and a big sleeper, next to the one you start with. Each has its own look, its own seat and dash, and small differences in how it drives.', pic: 'trucks', lesson: 'garage', covers: [] },
    { name: 'The garage', text: 'At the headquarters. Stop in the yellow box, turn a truck by dragging, sit inside, pick a color and buy it. Trucks belong to the whole company, and each keeps its own fuel, repairs and look. Sell one for half of what it cost. If a teammate leaves one out and is offline with no load, you can take it.', pic: 'garage', lesson: 'garage', covers: ['screen:garage'] },
    { name: 'Paint and parts', text: 'In the garage, tap Parts. Flames, stripes and two-tone paint, chrome or gold trim, stacks, grilles, bumpers, visors, wheels, colored lights, underglow, interiors and dash toys, from $1,000 to $5,000. Try anything on first. Buy it once and it works on every truck you have.', pic: 'parts', lesson: 'garage', covers: Object.keys(SLOTS).map(id => 'part:' + id) },
    { name: 'Decals', text: 'In the garage, tap Design. Put ready-made pictures, shapes, words in four styles, or your own finger drawings on the sides and the hood. Drag to move, pinch to size and turn. Free, up to 12 a truck.', pic: 'design', lesson: 'design', covers: ['desk:truck'] },
    { name: 'The company trailer', text: 'One design for every trailer your company pulls: six patterns, any colors, the name shown or hidden, and decals on the sides and the back. Any driver can change it.', lesson: 'design', covers: ['desk:trailer'] },
    { name: 'Saved designs', text: 'Keep up to 12 looks with their paint, parts and decals, and put them on any truck, whatever its kind.', lesson: 'design', covers: ['desk:saved'] },
    { name: 'Truck stops', text: 'Four of them, with fuel, repairs, a snack or a hot meal.', pic: 'stop', lesson: 'needs', covers: ['screen:stop', '#pumpGo'] },
    { name: 'Naps', text: 'Ten seconds in the sleeper for better pickup and brakes. A teammate can honk you awake.', lesson: 'needs', covers: ['screen:nap', '#napGo'] },
    { name: 'Headquarters', text: 'Your own lodge on US 34. Go inside, look around, nap on the couch, and buy a coffee maker, a trophy wall, a TV and a kitchen for slow-cooked chili. Teammates inside show up in the room.', pic: 'hq', lesson: 'hq', covers: ['screen:hq', '#hqGo'] },
    { name: 'Cornhole', text: 'Out on the headquarters patio. Swipe to throw, 1 for the board, 3 for the hole, first to 21. Play a teammate live, 2 against 2, or a moose with three levels. Your wins go on a plaque and the leaderboard.', pic: 'cornhole', lesson: 'hq', covers: ['screen:patio'] },
    { name: 'Rent and rescues', text: 'The headquarters costs $1,000 each game morning. Out of fuel? Limp along, or pay for a rescue.', lesson: null, covers: [] },
    { name: 'Sound shop', text: 'Six engines and thirteen horns, from an air horn to a goat. It opens from Settings on the pause screen, and from the garage with the Sounds button.', lesson: null, covers: ['screen:shop', '#shopOpen', '#horn'] },
    { name: 'Sound settings', text: 'Five engine volumes, a switch for all sound, and one for the silly surprises while you back up. The silly ones are off until you turn them on.', lesson: null, covers: ['#volume', '#sound', '#silly'] },
    { name: 'Battery saver', text: 'Half the frames and a softer picture, for long hauls away from a charger.', lesson: null, covers: ['#saver'] },
  ] },
  { name: 'Playing together', items: [
    { name: 'Share a company', text: 'Up to four drivers with one code. The bank, loads and parked trailers belong to everyone, and you see each other on the road.', pic: 'together', lesson: null, covers: ['#team', 'screen:crew', 'screen:join'] },
    { name: 'CB radio', text: 'Tap CB, then Talk, and say up to 10 seconds. It plays by itself in every teammate\u2019s truck with a bit of static. Anyone who is away hears it next time, up to 7 days later. There are six quick messages too, and a switch in Settings turns voice messages off.', lesson: 'cb', covers: ['#cb', '#talk', '#voice'] },
    { name: 'Soundboard', text: 'Your own 12 buttons on the CB. Tap one and everyone who is on hears it, you too. Stop the truck and tap Edit to record a clip, save a message you just sent or heard, or rename and delete buttons. Turning voice messages off turns clips off too.', lesson: 'cb', covers: ['#deckOpen', '#deckEdit', '#deckBack', 'screen:clips'] },
    { name: 'A cozy arrival', text: 'The home screen opens on the sky and settles on your own truck, rolling down a farm road in the light and weather of your game. Birds by day and crickets at night start with your first tap. Continue takes you to your last game, and Games and more has everything else.', pic: 'arrival', lesson: null, covers: [] },
    { name: 'Three saved games', text: 'Solo or shared, side by side behind Games and more on the home screen. Solo games work with no signal.', lesson: null, covers: ['screen:home', 'screen:fresh', 'screen:manage', 'screen:setup', '#rename', '#exit'] },
    { name: 'The new app icon', text: 'An icon already on your Home Screen keeps its old picture. Do not delete it to get the new one: that erases every game saved on this phone, and solo games would be gone for good. To switch safely, share each solo game (that drops its load) and write down the code of every game. Add the game to your Home Screen again from Safari, join with each code in the new one, and pick your name. Delete the old icon only when everything is there.', lesson: null, covers: [] },
  ] },
  { name: 'Goals and extras', items: [
    { name: 'Goals', text: 'A daily race, a weekly goal, a leaderboard and 24 badges.', lesson: null, covers: ['screen:goals', '#goalsOpen'] },
    { name: 'Weird stuff', text: 'Twelve silly secrets to win by delivering. We are not saying what they are.', lesson: null, covers: ['screen:weird', '#weirdOpen', '#odd', '#boost'] },
    { name: 'Practice lessons', text: 'Twelve short drives in a practice truck. Your real game waits right where you left it.', lesson: null, covers: ['screen:offer', 'screen:help', 'screen:taught', 'screen:features', '#helpOpen', '#featOpen'] },
  ] },
];
export const PLAIN = ['screen:pause', '#menu', '#resume', '#version', '#again', '#prefsBack']; // nothing to explain
