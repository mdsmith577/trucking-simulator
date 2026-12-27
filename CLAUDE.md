# Tamarack Haul: project notes

A co-op 3D semi-truck delivery game for two players on iPhones, added to the Home Screen from Safari.
Live at https://trucking-simulator.mike-sandbox-dev.workers.dev. Read this file before changing anything, and update it when a decision or feature changes.

## Working rules
- Work only in this repository.
- Say what will change and get the owner's yes before every push. A push to `main` goes live automatically through Cloudflare.
- Show a preview or screenshots before a big visual change goes live.
- This repository is public. Never commit company codes, keys or personal details.
- The game must not depend on Claude, and players never need an account.
- One chat per feature, inside the "Tamarack Haul" Claude project.
- Keep this file current automatically. The owner should never have to ask. Whenever something is decided, built, tested or learned, update it: in the same push as the feature, or on its own if nothing else is going up. Mention the update in one line.
- Every new feature must also be added to the tutorial (a lesson, or a step in one, when a player has to learn it) and to the features page, in the same push (decided December 27, 2026).
- The owner has approved pushes that change only this file, without asking each time. Every other push still needs a yes.

## Private preview
A one-player copy at https://claude.ai/artifact/9r8QqkoXSSTy4E4vVw8jUY for trying changes before they go live. To refresh it, republish that artifact with the files in `public`, except `sw.js`, the manifest and the icons, with two changes: remove the manifest, icon, app and service worker lines from the head of `index.html`, and set `window.TAMARACK_PREVIEW = 'market';` in `config.js` (the depot to start at). Never commit those two changes.

## Decisions so far
- 3D, sim-lite driving, a light look by day and moonlit nights. The truck's speed feels right; leave it alone.
- Backing up shows guide lines by default (Easy, Guide lines and Pro levels).
- Everything in a company is shared and visible to its drivers: money, loads, stats, log. Either driver can spend any amount.
- Nothing is lost by being away. Playing alone always works.
- The region is made up, with some towns modeled on real ones. Princeton, IL is first. All towns are open from the start.

## Built
- Phase 1: driving, docking, pay, three depots on the Tamarack Loop.
- Phase 2: shared company with an 8-character code, live trucks, shared board, horn that fades to silence at 900 m, CB messages, away summary, offline finish.
- Map: Princeton at half scale (Main St, both downtowns, courthouse square, 7th to 10th St, I-80 Exit 56 with overpass, US 6, IL 26, Timber Ridge), four Princeton depots, turn-by-turn directions, full-screen map.
- Quick wins part 1: sound shop (6 engines, 13 horns), horns shared between phones, surprise sounds over the backup beeps, air brake hiss, delivery pop-up, miles driven per driver and company.
- Quick wins part 2: tire marks that fade after 25 seconds and show on both phones, look around by dragging, cab interior with working gauges, turning wheel, bobblehead moose, fuzzy dice and coffee.
- Home screen: three saved games (solo or shared), Continue button, who is driving now, save and exit, free a slot, quit a company for good, delete a solo game.
- Trailers part 1: hitch and unhitch anywhere, the cab alone (95 mph, stronger brakes), close-up hitch camera with guide lines, Easy backing that lines the cab up by itself, three load types, parked trailers shared between phones and listed on the pause screen (Take me there, Tow to a depot), split credit, and opening the board at any depot you stop at with no load.
- Free driving (trailers part 2): loads at every depot from the pause screen, the map or any board; one load held per driver as the next pickup, even while hauling, with a Pick up button on arrival; no arrow or directions with nothing picked; a full map that drags, pinches and gives directions to any road, depot, trailer or teammate, with a blue marker in the 3D view; a teammate's spot on the map with Go there too.
- Clock (clock and jobs part 1): game time and date while driving and on the pause screen, one clock per company shared by both phones, sunrise, sunset and moonlit nights with stars, lit windows and yard lights, automatic headlights with a brights button, and a teammate's lights on your phone.
- Jobs (clock and jobs part 2, push 1): six loads on every board, one per role (easy, empty, plain, rush, special, hard); early pay; rush jobs with a countdown under the clock; fragile, frozen, extra heavy and weird loads; hard deliveries (between two trailers, a painted spot beside the building, blind side from a yellow box with no overhead view).
- Corn hauls (clock and jobs part 2, push 2): a corn load on every board; a grain trailer with corn you can see; Homestead Farm Elevator on US 6 beside the Lovejoy home, where a spout fills the trailer in 10 seconds; IL 26 extended past Timber Ridge to Hennepin and the river; Baron Ethanol there, where the corn is dumped over a grate in 8 seconds. Both are drive-through from either side.
- Money (step 6, push 1): a fuel gauge and a truck gauge beside the speed and on the dashboard; four drive-through truck stops with two lanes, on the map (Loose Lug Truck Stop by I-80 Exit 56, Elm City Fuel on US 6, River Rat Fuel in Hennepin, Moose Juice Fuel on the Tamarack Loop); full or part tanks and repairs; limping at 20 mph; a rescue on the spot; rent each game morning; a button for the nearest truck stop on the pause screen.
- Food and naps (step 6, push 2): a snack and a hot meal at every truck stop, each with its own goofy menu; a 10 second nap from the pause screen anywhere the truck is stopped, with snoring; 10% better pickup and brakes for each; fork and moon bars under the two gauges while they last; Zzz over a napping teammate's truck, and a horn within 100 m wakes them with no bonus.
- Cruise control (step 7, push 1): a Cruise button above the horn, shown above 15 mph. One tap holds the speed and shows it, a second tap or the brake turns it off.
- Goals (step 7, push 2): a Goals screen from the pause screen and a strip on the board; a daily race, a weekly goal, a leaderboard for this week and all time, and 24 badges, with pop-ups that both phones see.
- Weird unlocks (step 7, push 3): twelve silly extras won by delivering and by the weekly goal. Googly eyes, giant wheels, disco truck; moon gravity, bouncy trailer, rocket boost; bubble exhaust, confetti exhaust, yodel horn; a UFO, giant moose, cow rain. A Weird stuff screen turns each one on or off, and one switch turns them all off.
- Traffic and stoplights (step 9, part 1): cars, SUVs and pickups on the bigger roads, six stoplights in Princeton, fines, a 5% bonus, and a Living world section on the pause screen with a switch for each driver.
- Weather (step 9, part 2): rain, snow and morning fog, the same for everyone in a company; wet roads and white ground, roofs and trees; longer stops and wider turns; headlights that come on by themselves; wipers and rain sound; slower traffic; a round weather badge on the clock and tomorrow's weather on the pause screen; a 5% bonus; a switch for each driver.
- Blinkers (step 9, part 2): left, hazards and right directly above the steering, flashing on the cab, the trailer, the dashboard and teammates' phones, with a tick on the driver's own phone.

- Road diesel (December 27, 2026): the default engine is now a big straight six rebuilt from measurements of a real truck, with its own gears and shifts. The rev needle in the cab follows what is heard.
- Pause, camera, map and CB buttons work with other fingers down, and sit under the clock when the phone is sideways (December 27, 2026).

## Tested on real phones
- Two people driving together in real time works (December 26, 2026).
- The owner tried the bug fixes in the private preview and approved them (December 26, 2026).
- Phones in use: iPhone 16, iPhone 16 Pro Max, and an iPhone 14 Pro Max (the owner's dad, who opened the game from a link).
- On the iPhone 14 Pro Max the Pause button did not work while driving held sideways (reported December 26, 2026). Reproduced in Chrome: the top buttons waited for a `click`, which never comes while another finger is on the screen. iPhones are also known to ignore taps along the top edge when held sideways (WebKit bugs 261053 and 207458). Not known which one he hit. Fix for both shipped December 27, 2026: the top buttons act when the finger lands, and sideways the clock sits above them. He confirmed that Pause works now (reported December 27, 2026).
- The owner tuned the new road diesel by ear on the listening page and said it sounds great (December 27, 2026).
- After the diesel and Pause update went live, the owner played it and said the live game seems great so far (December 27, 2026).
- Seen on the version before the bug fixes: jitter on the driver's own truck, now and then while moving; steering stuck full left or right; the iOS magnifier when holding a control.
- The owner tried the home screen in the private preview and liked it (December 26, 2026). He found that holding a pedal while steering sometimes dropped a finger or set off the iOS swipe up.

## Not confirmed yet
- How the new road diesel sounds and runs while driving on a real iPhone. The idle is quiet and may be hard to hear on a phone speaker.
- That the new touch code and raised controls fix the dropped fingers and the iOS swipe up on a real iPhone. Chrome cannot show the iOS gesture.
- The move of old saves on the two real iPhones. Tested in Chrome only, with saves made by the live version.
- How smoothly the cab view runs on an iPhone, and whether looking around feels right by thumb.
- How the new sounds come across to a person. They were checked by measurement and in Chrome, never by ear or on an iPhone speaker.
- That the three bug fixes hold in longer drives on the live game, on both phones. The magnifier cannot be tested in Chrome.
- How smoothly it runs on an iPhone in the busiest spots: downtown Princeton and Timber Ridge.
- How hitching feels by thumb on an iPhone, and whether 95 mph is fun or too much on Princeton's streets. Two drivers sharing a trailer was tested on two simulated phones only.
- How dragging, pinching and tapping the full map feels on an iPhone. Holding loads and sharing a spot were tested on two simulated phones only.
- How the night looks and how smoothly it runs on an iPhone, and whether the brights button is easy to reach. The two headlight lamps are always part of the scene, so they cost a little even by day.
- How the hard deliveries feel by thumb, and whether the target times and pay are fair. A simple test driver can do every one of them at every depot without pulling forward.
- Whether the costs feel fair over a few game days, how the two gauges read on an iPhone, and whether pulling up to the pumps is easy by thumb.
- Whether the food and nap bonuses can be felt by thumb, how the snoring sounds, and the horn wake-up on two real phones.
- Whether the Cruise button is easy to reach on an iPhone, and whether 15 mph is the right point for it to appear.
- Whether the race and weekly goal are the right size, and how the pop-ups come across while driving on an iPhone.
- How smoothly the weird unlocks run on an iPhone with several on at once, how the yodel and the rocket sound, and whether the Boost button is easy to reach.
- How the corn haul feels by thumb and how smoothly the elevator and the plant run on an iPhone.

- How smoothly traffic runs on an iPhone downtown at rush hour, whether the stoplights are easy to read, whether there is room to turn by thumb, and whether the fines feel fair. In Chrome it adds 4 draw calls to about 340, and placing the cars takes well under a millisecond. Three phones, one with traffic off, were simulated only.

- How smoothly the weather runs on an iPhone, above all snow and rain downtown, how rain and the blinker tick sound on its speaker, and whether snow driving feels right. In Chrome, rain or snow adds one draw call, and fog draws less than a clear day.
- Whether the blinkers are easy to reach without looking, and whether thumbs hit them by accident while steering.

## Roadmap (agreed December 26, 2026)
Work in this order, one or two chats per step. Mark items done here as they ship.
Order change (decided December 27, 2026): step 9, Living world, comes next, before step 8. It is split into four parts, listed under step 9. Parts 1 and 2 are done.
Order change (decided December 27, 2026): next is **Player help and engine volume**, one chat, before anything else. Construction zones and road closures (step 9, part 3) move to a later step, not placed yet. What follows Player help is still the owner's choice.

**Next: Player help and engine volume.** Asked for December 27, 2026. Questions answered the same day, see Player help under Roadmap decisions. The plan was given to him and waits for his yes. Nothing is built yet.
   - A tutorial that players can choose to take, to learn how to play.
   - A page that lists all the features in the game.
   - A place that shows which version of the game the player is running. `APP` is only raised when phones must match, so it may not be enough by itself.
   - An engine volume control in the settings on the pause screen, louder or quieter than today's level. The owner likes to hear the engine, and sometimes wants it quieter to hear the rain. Today's level stays the default. The engine's loudness is `hum.gain` in `engine()` in `sounds.js`, and every sound goes through one limiter (`out`), so check that louder does not just get squashed or drown out the other sounds.

1. **Bug fixes.** Done, shipped December 26, 2026.
   - Magnifier: `touchstart` is blocked on the 3D view and driving controls. The top buttons and CB list were left out then, and joined December 27, 2026.
   - Stuck steering: the newest touch always takes the wheel, every touch checks which fingers are really down, and past full turn the center follows the thumb.
   - Jitter: reproduced. The fixed 60 Hz steps drifted against the screen, so some frames moved zero steps and the next moved two. The truck is now drawn between steps, and the camera easing is exact for any frame length.
2. **Quick wins.** Done, shipped December 26, 2026. Custom and funny engine sounds and horns; air brake hiss when stopped; Jake brake (removed again in step 7); tire marks on hard braking; sporadic backup horn (a steady beep exists); pop-up when the other driver delivers; miles driven; look left and right; better in-cab view (a basic one exists).
   - Part 1, sounds and stats: done, shipped December 26, 2026. See Built. Engine and horn choices cover realistic big rigs, funny vehicles, animals, and rude and silly. Backing up always beeps; a random surprise plays on top every 4 to 12 seconds, and the other driver hears it.
   - Part 2, views: done, shipped December 26, 2026. See Built. Dragging right looks right. It works outside and in the cab, not in the overhead view. The cab's mirrors are for looks only for now. The mph badge hides in the cab because the dashboard shows it.
3. **Home screen.** Done, shipped December 26, 2026. New landing page; better save and exit; three active games per person.
4. **Trailers and free driving.** Done, shipped December 26, 2026. Unhitch and drive the cab alone, faster; special camera for backing up to a hitch; empty trailers to deliver; choose the next pickup instead of starting it on leaving the dock; free drive mode; GPS to any point.
   - Part 1, trailers: done, shipped December 26, 2026. See Built.
   - Part 2, free driving: done, shipped December 26, 2026. See Built.
5. **Clock and jobs.** Done, shipped December 26, 2026. Date and time; day and night; headlights with brights; extra pay for early delivery; challenges with a deadline; easier and harder deliveries (drop a trailer, or back in between parked trailers); more load types.
   - Part 1, clock, day and night, headlights: done, shipped December 26, 2026. See Built.
   - Part 2, push 1, jobs: done, shipped December 26, 2026. See Built.
   - Part 2, push 2, corn hauls: done, shipped December 26, 2026. See Built.
6. **Money and needs.** Done, shipped December 26, 2026. Gas stops; food stops; sleep and eating improve driving; repair shop; rent for the headquarters; realistic income and costs.
   - Push 1, gas, repairs, rent and rescues: done, shipped December 26, 2026. See Built.
   - Push 2, food and naps: done, shipped December 26, 2026. See Built.
7. **Goals.** Done, shipped December 26, 2026. Achievement badges; leaderboards; daily and weekly challenges; random unlocks of weird features. Three pushes (plan approved December 26, 2026).
   - Push 1, quick fixes: done, shipped December 26, 2026. Jake brake removed, cruise control added. See Built.
   - Push 2, goals: done, shipped December 26, 2026. See Built.
   - Push 3, weird unlocks: done, shipped December 26, 2026. See Built.
8. **Style and headquarters.** Custom decals designed in the shop; driver outfits and appearance; hats and apparel for driver and truck; headquarters to park and hang out, with a relax room and TV, a kitchen with slow-cooked chili, and coffee.
9. **Living world.** Under way. Four parts, one chat each. Every feature gets its own on/off switch. Parts 2 to 4 are the suggested order and still need his questions and a plan.
   - Part 1, traffic and stoplights: done, shipped December 27, 2026. See Built. A few cars on the roads, now and then heavier inside towns at rush hour; working stoplights; damage and a fine for hitting a car; a cost for running a red light; a switch for traffic. See Traffic under Roadmap decisions.
   - Part 2, weather and blinkers: done, shipped December 27, 2026. See Built, and Weather and Blinkers under Roadmap decisions.
   - Part 3, construction zones and road closures (moved to a later step December 27, 2026): work zones, detours, and directions that route around them. A switch for construction.
   - Part 4, places and people: city, interstate and hilly areas; realistic buildings in chosen neighborhoods; pedestrians and other characters; holiday themes. Switches for people and for holiday themes. Probably more than one chat, because hills reach into roads, physics and scenery.
10. **Big extras.** Recorded CB voice messages and a soundboard, live voice later; FM radio; manual shifting; driving out to help a stuck teammate; hired helpers who earn income; chaos mode; features inspired by GTA, HCR2 and Rocket League; themes inspired by Trailer Park Boys and other shows and movies.

Earlier ideas not yet placed in a step:
- More towns, with different scenery between them: mountains, pine forest, coast, desert, snow, big bridges, one larger city.
- Split orders, weekly contracts, convoys, oversize loads with an escort.
- Truck purchases and upgrades, driver licenses, company tiers, phone notifications.
- Improved diesel engine sound: done, shipped December 27, 2026. See Road diesel under Easy to break.
- Buy and drive other vehicles besides semi trucks, like cars and motorcycles (asked for December 26, 2026).

Roadmap decisions:
- The three games are separate companies, each solo or shared.
- Home screen (decided December 26, 2026): the app always opens on it, with a big Continue button for the last game. Solo games live only on the phone, and sharing one is how it moves to a new phone. Leaving a shared company offers two choices: free the slot but keep the driver, so the code brings it all back, or quit for good, which removes the driver. The home screen shows who is driving in a shared game without showing you as online.
- An invite to a company already in a slot opens that game. If all slots are full the invite waits until one is freed. Sharing a solo game converts it in its slot and drops the current load.
- Sound, silly sounds, battery saver, backing-up help and seen tips apply to all three games. Engine and horn are per game.
- The pause screen has a Silly sounds switch, on by default. Off means no surprise sounds from your truck, and you do not hear a teammate's. The backup beep, engines and horns stay.
- The clock, rent and hired helpers stop when nobody is playing (for now).
- Real brands and shows become parodies with made-up names.
- The faster speed is for the cab alone. Speed with a trailer stays as it is.
- Trailers (decided December 26, 2026): unhitch anywhere you can stop. The trailer stays there, shows on the map, and can be towed to a depot if it gets stuck. Either driver can hitch a loaded trailer the other one dropped and finish the delivery, and the credit is split. The cab alone tops out at about 95 mph, with quicker pickup and braking.
- Load mix (approved December 26, 2026, replaced by the six loads under Jobs, but the rules for leaving trailers and splitting pay still hold): each board has two loads to unload and keep the trailer, one to leave with its trailer for 15% more pay, and one empty trailer to leave for about half pay. After leaving a trailer you are in just the cab, and the next load waits on a trailer in the yard to hitch. Pay credit is split by the miles each driver hauled, each gets a delivery on their own stats, and the company counts it once.
- Step 4 is in two chats. Part 1: hitching, the cab alone, the hitch camera, the load mix, shared and parked trailers, towing them. Part 2: choose the next pickup at any depot, free drive, GPS to any point.
- Free driving (decided December 26, 2026): a load can be held from anywhere and a teammate cannot take it. Free drive shows no arrow until you pick a load or a spot. A spot picked while hauling comes first, then the directions go back to the delivery. Teammates see your spot and can tap Go there too.
- Clock (decided December 26, 2026): a full game day lasts 24 real minutes, so one real second is one game minute. Each company has its own calendar, starting Monday, March 1 at 8 AM. Nights are moonlit: clearly night, but roads and docks can be made out without lights. Headlights come on by themselves at dusk, and one button switches to brights.
- Jobs (decided December 26, 2026): every load pays up to 20% extra for arriving early, shrinking with time, and a normal load never loses pay for being late. Rush jobs pay about 50% more and have a deadline that starts when you hitch or load up; late means losing only the rush bonus. Hard deliveries are marked on the board and pay more: back in between parked trailers, a tight painted spot in the yard away from the dock, and blind side backing. Easier loads stay on every board. New load types: fragile (bumps cost double, extra pay if undamaged), frozen (thaws, so pay drops with time), extra heavy (slower to speed up and stop, pays more) and weird loads.
- Job numbers: full early pay up to 65% of the target time, none at the target. Damage-free fragile loads pay 15% extra. Frozen loads hold for half the target time, then thaw to 60% at most. The time on a load runs only while the driver hauling it is driving, so parking it, pausing or being away costs nothing. Hard pays 25% more between trailers, 30% for the spot, 40% for blind side.
- Corn hauls (decided December 26, 2026): push 2 of step 5 part 2, after the jobs. Hitch an empty grain trailer, stop under an elevator's spout to fill, haul it and dump it over a grate. Both ends are drive-through, no backing up. The owner wants a big farm elevator on US 6 just east of the Lovejoy home, and the drop-off modeled on the ethanol plant he knows as Marquis Energy, which is in Hennepin (checked), by the Illinois River. Made-up names in the game, like other real brands: Homestead Farm Elevator and Baron Ethanol. Taking a corn load at a dock swaps your trailer for a grain trailer, and a normal load swaps it back. In just the cab, it waits in the yard to be hitched. The plant's own board offers another round trip.
- Money and needs (decided December 26, 2026): fuel, food, repairs and rent together take about a third of what loads pay. For scale, an average load pays about $2,650 for about 9 miles on screen, and about 4 fit in a game day. An empty tank or a broken truck never leaves you stuck: it limps along slowly until it is filled or fixed, and paying for a rescue on the spot is a choice. Being fed and rested only adds a bonus (better pickup and brakes); hungry or tired drives like the truck does today. Sleep is a quick nap of about 10 seconds that does not move the clock.
- Money numbers (plan approved December 26, 2026): a tank is 60 miles on screen and $2,400, and any part of one can be bought. The truck wears out in 135 miles with no crashes and costs $3,000 to fix fully, so about $200 a load; crashes wear it faster. A rescue is $1,200 for at least a quarter tank and 40% truck. Rent is $1,000 a company at 8 AM each game day, only while someone is playing. Pine Hollow Depot is the headquarters until step 8. The bank never goes below zero and unpaid rent is forgiven. Each truck has its own fuel and wear, and both drivers pay from the shared bank. Everyone started with a full tank and a fixed truck. Together this is about 31% of pay before food.
- Food and naps (plan approved December 26, 2026): a snack is $60 and lasts 9 miles, a hot meal is $150 and lasts 27, and food never adds up to more than 27. A nap is free and lasts 27. Fed and rested each add 10% to pickup and brakes, forward only for pickup, with the same top speed. Both wear off by miles driven, so pausing costs nothing. Each driver has their own, paid from the shared bank. The load's timer waits during a nap. Waking up early or being honked awake gives nothing. With food, costs are about 33% of pay.
- Goals (decided December 26, 2026): leaderboards compare only the drivers in the same company, this week and all time. Daily challenges are a race between drivers, and the weekly one is a team effort. Both follow real days and weeks (new weekly each Monday), not the game clock. Weird unlocks cover all four kinds: silly truck looks, odd physics, weird sounds and exhaust, strange world events.
- Goals plan (approved December 26, 2026): about 24 badges, counting miles and deliveries already made. The leaderboard shows money earned, deliveries, perfect docks and miles. The first to finish the daily race wins $1,000 and the other driver gets $500 for finishing; the weekly team goal pays $5,000 and a sure unlock. All of it goes to the shared bank. In a solo game you race the clock. About 12 unlocks to start, three of each kind, with about a 1 in 8 chance per delivery and better odds after daily wins. Unlocks belong to the company, each driver turns each one on or off, and a teammate sees yours. Odd physics turns off near docks. Show screenshots before push 3 goes live.
- Goals numbers: a day starts at 4 AM Central (Princeton time) on every phone, so a late night counts as one day, and a week starts then on Monday. Ten races and seven weekly goals take turns. A solo game has half the weekly goal, and its race has a limit in minutes of driving. Badges for miles, deliveries, perfect docks and money count what was already done; the rest start from this update. A weekly unlock is owed as `goals.gifts` until `win` in `unlocks.js` hands it out, and race wins are kept as `tally.wins` for the better odds.
- Weird unlocks switch (decided December 26, 2026): settings has one switch that turns all weird unlocks off for a driver who wants a more realistic game. Off also hides a teammate's on that phone, and their truck looks normal. It applies to all three games. What is unlocked is kept, and more can still be won without a pop-up.
- Weird numbers: 1 in 8 a delivery, plus 2.5% for each daily race that driver has won, up to 1 in 4. A new unlock starts off, and locked ones keep their names secret. The rocket pushes for 3 seconds and rests 15, up to about 100 mph with a trailer and 120 without. Odd physics is off within 40 m of any depot, corn place or truck stop, and in reverse. Cows and moose are not solid.
- No Jake brake (decided December 26, 2026): the owner found it loud and annoying whenever the gas was not pressed. Do not bring it back, and add no other sound for coasting.
- Road diesel (decided December 27, 2026): the owner picked engine P at https://claude.ai/artifact/NQntwgyvedkAHDwtQAwhic, tuned to Deep 5, Rasp 2, Knock 0, Turbo 5, Echo 5. It replaced the old hum under the same id, `stock`. The target was https://youtu.be/CVrYGh7gcGY, a Peterbilt with a Cat 3406E turned up to 750 hp. The owner's recording of it was used only for measuring. Never put its audio in the game or this repository without written permission from its maker (powerlabsdiesel.com). Real recordings are welcome only if they are CC0 or we have permission in writing.
- Living world switches (decided December 27, 2026): each step 9 feature can be turned on and off by itself, so a driver can have a relaxed game.
- Traffic (decided December 27, 2026): a few cars most of the time, with occasional heavier traffic inside towns at rush hour, by the game clock. Hitting a car damages the truck and brings a fine. Running a red light costs something. Traffic can be switched off for relaxed driving.
- Traffic for each driver (decided December 27, 2026): each driver has their own traffic switch, so one, like the owner's dad, can drive without traffic in the same company, at the same time and place as someone who has it on. With it off he sees no cars and gets no fines, and on the other phones cars fade out near his truck, so nobody sees him drive through one. Stoplights show the same for everyone, but running a red costs him nothing. Drivers with traffic on earn a small bonus per load. Known catch: driving close to him means less traffic for you too.
- Traffic numbers (decided December 27, 2026): hitting a car is a $300 fine on top of the usual crash damage, running a red light is $150, and traffic on pays 5% more per load (about $130). A car that is hit gets shoved, honks, stops at the roadside with flashers on, then drives off after about 10 seconds. Traffic is off until each driver answers a one-time card asking if they want it. Stoplights go at six Princeton crossings: Main St at Peru/US 6, at Elm Pl and at both sets of I-80 ramps, and US 6 at Euclid Ave and at IL 26. Side streets without a light wait for a gap. Plan approved December 27, 2026.
- Work on the server (decided December 27, 2026): the owner wants as much of the computing as possible done on the server, to spare the phones' batteries. For each new feature, ask first whether the server can do it. Drawing always has to happen on the phone, and solo games and games with no signal have no server.
- Traffic amounts: about 8 cars near a driver in town, 5 outside it, 3 late at night, and up to 18 in Princeton on weekdays from 7 to 9 AM and 4 to 6 PM. The 5% needs traffic on for the whole haul. A car that runs into a stopped truck, or into the back of the trailer, costs nothing.
- Weather (decided December 27, 2026): rain, fog and snow at any time of year. Rain, snow and clear spells last 1 to 3 full game days without a break; it must never flip back and forth within a day. Fog is the exception: it comes in the early morning hours of a clear day and slowly burns off by about noon. The effect on driving is noticeable: longer stops and wider turns, but the truck never slides out of control. A load hauled through bad weather with the switch on pays 5% more; clear days pay nothing extra. Plan approved December 27, 2026: about half of all days are clear, changes fade in over about a minute, rain adds about 25% to stops, snow about 60% and wider turns, fog shows about 150 m with normal grip. The 5% needs weather on for the whole haul and bad weather for at least half of it. Headlights come on by themselves, wipers in the cab, traffic slows down, today's weather by the clock and tomorrow's on the pause screen. Off means clear skies and normal grip for that driver.
- Blinkers (decided December 27, 2026): a blinker turns itself off after the turn, and a second tap also turns it off. Hazards stay on until tapped again. Left, hazards and right sit in a row directly above the steering. The lights show on the cab, trailer, dashboard and teammates' phones; the ticking plays only on the driver's own phone.
- Player help (decided December 27, 2026): the tutorial is a practice drive that waits for the player to do each step, and never touches a real game, its money or its load. Short lessons, so a player can stop after any of them: steering, gas, brake and following the arrow; backing into a dock; hitching a trailer; the map and picking loads; fuel, repairs, food and naps. Easy to skip, and found again on the home and pause screens. The features page has real game pictures for about 10 main features and short text for the rest. Locked weird unlocks stay secret there.
- Engine volume (decided December 27, 2026): the top setting is double today's strength, clearly louder but still clean, and the horn, rain and blinkers keep their own level. Today's level is the default.
- Engine volume, measured in Chrome (December 27, 2026), road diesel at full gas through the game's limiter: today -18 dB with peaks at -6; at 1.5 times -15; at double -12 with peaks at 0; at 3 times it goes over and would clip. Idle today is -36 dB. Rain alone is -33 dB, so at full gas the engine covers it, and the engine has to come down to about a quarter (-30 dB) to match it. Not yet heard on an iPhone.
- Cruise control (decided December 26, 2026): it only holds speed, the driver steers. Gas goes faster for a moment, then the truck coasts back to the set speed. Reverse, a bump, limping, pausing or leaving the app also turn it off.

Decide later: which GTA, HCR2 and Rocket League features to build.

Watch out for:
- The truck and trailer are one unit in `sim.js`, so unhitching reaches into physics, the live link and saves.
- Traffic and pedestrians must match on both phones and stay smooth.
- Food stops and the headquarters start as menu screens, not walking around in 3D.
- Radio music must be ours or properly licensed.
- Satellite screenshots are layout reference only. Never commit them.

## How it fits together
- `public/sim.js` truck physics, depots, docking, collisions. No graphics.
- `public/roads.js` road network, nearest road, routes, the overpass. `public/scenery.js` buildings, trees, what is solid. `public/world.js` draws both.
- `public/loads.js` cargo, boards and pay, shared by phone and server. `public/net.js` live link and smoothing. `public/saves.js` the three slots and the move from the one-game version. `public/sounds.js` every sound, drawn in code. `public/diesel.js` the road diesel. `public/cab.js` the inside of your own cab. `public/skids.js` tire marks. `public/clock.js` the calendar, shared by phone and server. `public/costs.js` fuel, wear, food, naps, rent and rescue prices and rules, shared by phone and server. `public/goals.js` badges, races, weekly goals and the leaderboard numbers, shared by phone and server. `public/unlocks.js` the weird unlocks and how they are won, shared by phone and server. `public/weird.js` draws them. `public/living.js` the Living world switches, the fines and the bonus, shared by phone and server. `public/traffic.js` stoplights and how cars drive, no graphics, shared by phone and server. `public/cars.js` draws the cars and the lamps. `public/weather.js` what the weather is and what it does to driving, no graphics, shared by phone and server. `public/storm.js` draws rain, flakes, wet roads and snow on the ground. `public/sky.js` sky, sun, moon, stars and headlights. `public/main.js` everything else on the phone.
- `server/index.js` one Cloudflare Durable Object per company. It owns money and loads; each phone owns its own truck position.
- Distances are game meters. Miles on screen are 4x the real distance. x is east, z is south. Princeton's zero point is Main and Peru.

## Easy to break
- `APP` in `public/main.js` and `server/index.js` must match. Raise both when phones need the new version: a phone left open reloads itself when it reconnects. `MAP` now lives only in `server/index.js` and also makes new boards, so raise it only when depots, roads or load types change, together with `APP`.
- Sound ids in `sounds.js` are saved and sent between phones. Never rename one. Unknown ids fall back or stay silent.
- Road diesel: `public/diesel.js` holds the measured table and draws 18 loops from it in a worker when the page opens, about a second of work. Until they are ready it is silent. Its tuning is the `RASP`, `TURBO`, `ECHO`, `LEVEL` and `COAST` line. It picks gears from the truck's speed (`TOPS`, m/s): shift at 2,090 rpm, land near 1,500. All loops hold the same firings, so blend them only by gain and playback rate. Below 1,500 rpm was worked out, not measured. Off the gas the revs only fall, because the owner wants no coasting sound. After 5 silent seconds the running parts are let go to save battery.
- Miles: `G.odo` is meters driven by this driver in this company. The server keeps the higher number, so it never goes down. Position messages carry it as a 10th number; 9 is still accepted.
- `drop`, `fx` and `kit` are the live messages for the delivery pop-up, surprise sounds and sound choices.
- In the cab view the camera is fixed to the cab, not eased, or the dashboard shakes. The `shell` parts of your own truck are hidden there, and the camera's near distance drops to 0.08.
- `t.solo` means the cab alone. Missing means hitched, so old saves and drivers still work. `d.solo` on the server decides how a teammate's truck is drawn, not the position message.
- A parked trailer is `{ id, x, z, h, job, legs, paint }`: x and z are its hitch pin, `job` is null when empty. Read them with `lot()` in `main.js`. A shared game keeps them on the server (`c.trailers`), a solo game in `G.trailers`. The load belongs to the trailer, so a driver has a job only while hitched to it.
- In a shared game, hitching and unhitching wait for the server's answer (`waitFor`), so one trailer never goes to two drivers. With no signal only a delivery still works: it travels in `G.pending.drop`, and the trailer shows as `left` until the server has it.
- Empty trailers in a yard are removed once no truck is within 60 m (`tidy` in `loads.js`), or bays would fill up. A load with no `kind` works like `reload`.
- A held load stays on its board with `by`, the driver's id. In a solo game it is `G.hold`, and `soloBoard` puts it back on the board, because solo boards change after every delivery. Read it with `held()`. Accepting a load must drop `by`.
- `G.spot` is `{ x, z }` on a road or a depot (`spotAt` in `sim.js`). The phone owns it and sends it again after reconnecting. Names are worked out on each phone. Directions go: spot, delivery, trailer to hitch, held load. In the delivery yard the bay always wins.
- A load has `role` (its place on the board), `kind` (how it ends), and maybe `type` (special cargo), `hard`, `rush` (bonus dollars, not in `pay`; show `worth()`) and `par` (target seconds). Loads from before have none of the new ones and pay as they did.
- `G.job.used` is seconds hauled. The phone counts it, sends it as an 11th number in the position message and with `unhitch` and `deliver`, and the server keeps it as `d.used` or on the parked trailer. Pay on the phone and the server must come from the same rounded number.
- `S.SITES` is the seven depots with docks. `S.THRU` is the elevator and the plant, which have no bays, and `S.ALL` is both. Use `siteOf` or `S.ALL` for anything that may be a corn place. Their yards have their own size and solid boxes.
- A corn load has `kind: 'corn'` and goes to `farm` first, then `plant`. `full` means filled, `pour` is how far the filling or dumping is. Use `goalOf(job)`, not `siteOf(job.to)`, for where to drive, and `isLoaded(job)` to ask whether there is cargo to damage. The phone tells the server with `fill`, and again after reconnecting.
- `grain` marks a grain trailer: on `t`, on a parked trailer and on the driver at the server.
- `job.bay` can be 4 or 5, the painted spots. Use `S.PLACES[bay]`, never `S.BAYS[bay]`, for a job. `otherBay` gives the place to use when a teammate has the first.
- The trailers beside a squeeze bay are not real ones: `stands()` works them out from every driver's job on each phone, with `prop: true`. They are solid but cannot be hitched.
- A blind side job counts in the bay only after `job.set`. Use `docking()`, not `S.dockState`, to ask whether a load is in place.
- The board has two modes. `roadside`, or a depot other than `G.at`, means loads can only be held, not taken.
- Split pay uses miles: `d.since` is the driver's `odo` when the load was hitched, `legs` the meters of earlier drivers.
- Tire marks travel as flag 8 in the position message (1 horn, 2 brake lights, 4 driving). Each phone draws its own.
- `cruise` in `main.js` is the speed cruise control holds in m/s, 0 when off. `letGo` clears it, so every screen change turns it off. `cruiseGas` in `sim.js` works out the gas from the same `pull` and `rolling` that `step` uses. The Cruise button must stay clear of the headlight button and the clock, which grows with a rush or frozen load.
- Buttons cover the lower corners and top right of the screen. In landscape, put cab details people should see between them.
- Draw the truck from the `seen` position passed to `render`, not from `t`, or the jitter comes back. `t` is only for physics, saving and the live link.
- Touch is read from the list of all fingers on every touch event (`read` in `main.js`), never from one control's own pointer events. Pointer events are for the mouse only. A new held control needs a job there.
- iOS holds back or cancels touches that start at the bottom edge, and a web page cannot turn that off. Keep driving controls above `--low` in `index.html`.
- New driving controls go inside `#hud`. Touch never makes a `click` there, and iOS makes none while another finger is down. Buttons in `#tools` and `#cbs` are pressed by `read` in `main.js` when a finger lands. Any other new button needs its own line in `job` there, plus `pointerdown` for the mouse.
- iPhones held sideways can ignore taps along the top edge. Keep buttons at least 50 px down in landscape; the clock sits above them. Its timers (`#timers`) hang below the buttons.
- Adding a file to `public`: also add it to the list in `public/sw.js`.
- Keep the saved-game keys that start with `tamarack-haul-1`, or players lose progress. The slots are `-slot-1` to `-slot-3`, each with a `-company` copy, and `-home` holds the last game and shared settings. The older `tamarack-haul-1`, `-company` and `-solo` are a backup from the one-game version: never write or delete them.
- `slot` in `main.js` is the game being played, 0 on the home screen. At 0 nothing may save or connect. `load()` must reset anything that belongs to one game, or it leaks into the next. `G` is replaced there, so never keep a copy of it.
- An invite link opened in a tab that already has the game reloads the page, so tests must not also reload.
- Driver ids are never reused after someone quits (`hired` on the server). `past` holds the miles of drivers who quit.
- Unsent pay stays in its own game and is sent only when that game is opened with signal.
- The name in `wrangler.jsonc` must stay `trucking-simulator`.
- Company data must survive every update. When the server changes, test an upgrade from the live version with `tests/upgrade.mjs` (steps are at the top of the file). When saved games change, also run `tests/slot-upgrade.mjs` (from the live version) and `tests/save-upgrade.mjs` (from the one-game version).
- Leave room for trailers on tight corners. Cul-de-sacs need a paved circle.
- Princeton's streets come from OpenStreetMap; keep the credit on the map screen.

- Time is `G.time`, in game minutes since midnight on March 1. The company's clock is `c.clock` on the server: it runs while any phone is driving (`drive` messages) and is paused by a gap of 30 seconds without a report. After driving with no signal a phone sends its own time, and the server adds no more than has really passed. Job timers do not use this clock: see `used`.
- A parked phone also sends positions, so `clock.seen` may only move while the clock runs, or time driven with no signal is lost.
- Never add, remove or hide a light while playing: the phone rebuilds every shader and stutters. `sky.js` keeps two lamps and turns their brightness to 0.
- Headlights reach flat road because `sky.js` changes one line of the 3D library's light code when it loads. Check it after updating the library.
- Materials that ignore light (signs, guide lanes, gauges) glow at night. Anything that should not needs dimming with `sky.night`, and things that light up go in `sky.glow`.
- Windows are found by their color (`GLASS` in `world.js`). About half light up.
- Flag 16 in the position message is brights. Low beams are worked out from the time on each phone.
- Fuel and wear are never counted down. `dry` is the odometer reading where the tank is empty, `breaks` the reading of odometer plus `knocks` where the truck breaks, and `knocks` is wear from crashes in meters. `odo` and `knocks` only go up and belong to the phone; `dry` and `breaks` belong to the server in a shared game. Use the functions in `costs.js`, and `outfit` for anyone who has none yet.
- `fed` and `rested` are odometer readings where each bonus ends, and missing means none. `fed` belongs to the server in a shared game. `rested` belongs to the phone, which sends `nap` when a nap is finished and again after reconnecting; both sides keep the higher number. `t.perk` is worked out from them every step.
- `nap` in `main.js` is a nap under way. It is a screen like pause, so the clock, the load timer and driving stop. `show()` with any other screen ends it with no bonus. Flag 32 in the position message is napping. The horn wake-up is checked when a position arrives, because a quick tap can begin and end between two frames.
- `knocks` is the 12th number in the position message; 9 to 11 numbers are still accepted. `buy` is the message for fuel, repairs, food and rescues, and the server works out the price. `c.rent` is the last day rent was paid, `G.rent` in a solo game.
- Log entries can have a negative amount now. Only amounts above zero are deliveries, except those with `prize`, which come from a goal.
- Goals never count events for a day or a week. `tally` and the driver's `runs`, `perfect`, `earned` and `odo` only go up, and `mark` holds a copy from when the day and week began. `advance` in `goals.js` is the only place that starts a new day, pays prizes and gives badges. In a shared game only the server calls it. A solo game uses `G` itself as the driver.
- Never rename a badge id. The race and week lists are picked by day number, so changing their length or order changes today's race for everyone.
- `goals` is the live message for pop-ups. All pop-ups go through `pop` and `cheers` in `main.js`, one at a time.
- The company owns unlocks (`c.weird`, or `G.weird` in a solo game). `G.wear` is what this driver has on, and `d.weird` on the server is what the others see: empty while the switch (`G.odd`, shared by the three games) is off. Read them with `has`, `wearing` and `wornBy`. Never rename an unlock id. `goals.gifts` stays owed when all are won, so new unlocks added later are handed out.
- `weird.truck` runs right after a truck is posed and only changes how it looks. What moves the truck is in `sim.js`: `t.boost` and `t.moon`, worked out every step. Flag 64 in the position message is boosting. Moose, UFOs and cows are placed from the real time, so both phones see the same ones. They need no messages.
- `yodel` is in `HORNS` with group -1, which keeps it out of the shop and the backup surprises.
- A test that checks exact money after several deliveries may finish today's race and get a prize on top.
- `S.PUMPS` is the truck stops. They are not in `S.ALL` and `inYard` ignores them. Use `inStop` for them, and `inLot` for anything about pavement, walls or directions.
- Scenery comes from one chain of random numbers, so a new place must not change what is drawn before it, or houses and trees move under parked trucks. Take trees out at the end of `build`, as the truck stops do.
- Living world switches: add a line to `WORLD` in `living.js` and ask `worldOn(id)` on the phone or `wants(d, id)` on the server. The pause switch, the one-time question and the `world` message come from that list. `G.world` is shared by the three games: true, false, or missing until asked. `d.world` on the server is the list of what is on. `show(null)` opens the question first if one is unanswered.
- In a shared game the server moves the cars (`roll` in `server/index.js`), every 0.15 s and only while a driver with traffic on is driving, and sends `cars` to those phones. They live in memory only. In a solo game, or with no signal, the phone runs the same `Traffic` class. Either way `cars.js` draws only what `hear` was given, smoothed by `Track`.
- A phone with traffic on reports its position every 0.16 s even when alone, because the server has to keep cars out of its way.
- Cars keep clear of crossings with `claims`, wait at a line 24 m back so trailers can turn, move over for a truck coming the other way, and are removed when stuck behind one. After changing any of it, run the rules in `tests/traffic.mjs`: they drive a trailer through every turn at the lights.
- Lights follow the game clock (`signal`). A red counts when the front of the truck passes 13 m from the middle of the crossing, well past the painted line.
- `hits` and `reds` only go up and belong to the phone, which sends `fine`; the server charges only the new ones. `job.traffic` is true from the start of a haul and turns false for good once the load is driven with traffic off.
- Cars near a driver with traffic off are faded on each phone, not removed by the server. Faded and hit cars are not solid.
- Cars fade by leaving out dots (`look.a` in `cars.js`), which needs no sorting. The 3D library here holds only the parts listed in `tools/three-entry.js`.
- Weather needs no messages: it follows from a seed and the game clock (`weatherAt`). The server picks the seed (`c.wx`), a solo game has `G.wx`, and `seed()` reads the right one. Changing the numbers in `weather.js` changes the weather of every game under way.
- `air` in `main.js` is the weather out there, `wx` is what this driver gets: clear with the switch off. `t.hold` (brakes) and `t.bite` (turning) are worked out from it every step. Missing means dry.
- `job.weather` works like `job.traffic`. `job.rough` is the seconds hauled in bad weather, kept like `used`: the 13th number in the position message, `d.rough` on the server.
- Snow and wet roads are one small change to the 3D library's material code, `frost` in `storm.js`. Only numbers change while playing, so nothing is rebuilt. It finds the overpass road by its color. A new ground or building material needs `frost`, or it stays green in snow. A glow that adds light needs `shine` from the same file, or fog paints its whole square white. Stoplights and car lamps use `pierce`, which shows them at about twice the distance of walls in fog, so a red light can be seen in time.
- The far hills ignore the haze, so `drawSky` blends them into the sky. In bad weather, map squares beyond the haze are not drawn.
- Blinkers: `side` is 1 for left and -1 for right, the way the heading turns. Flags 128 (left) and 256 (right) in the position message, both for hazards. Each phone does its own flashing.
- The space above the steering is full: when the phone is upright the clock, speed and gauges sit above the blinkers, and on small phones the clock has no spare width next to Cruise. The weather badge hangs off the clock's corner so it adds none.
- Traffic slows in bad weather for everyone who sees the same cars, as soon as one driver with traffic has weather on.
- In the private preview only, the pause screen has Try buttons that pick the weather. Tapping the clock skips an hour, and the board has Try buttons that start a hard delivery or a corn haul just outside the yard, put you near a truck stop with a low or nearly empty tank, or put you downtown at rush hour. The Goals screen has Try buttons that finish the race or the weekly goal, and the Weird stuff screen has one that unlocks everything.

## Before every push
1. `node tests/routes.mjs`, `node tests/streets.mjs`, `node tests/hitch.mjs`, `node tests/hard.mjs` `RULES=1 node tests/money.mjs`, `RULES=1 node tests/naps.mjs`, `RULES=1 node tests/goals.mjs` and `RULES=1 node tests/weird.mjs` and `RULES=1 node tests/traffic.mjs` and `RULES=1 node tests/weather.mjs`: no FAIL lines.
2. `npx wrangler dev --port 8787`, then `node tests/two-phones.mjs`, `node tests/controls.mjs`, `node tests/cruise.mjs`, `node tests/sounds.mjs`, `node tests/views.mjs`, `node tests/games.mjs`, `node tests/trailers.mjs`, `node tests/free.mjs`, `node tests/clock.mjs`, `node tests/jobs.mjs`, `node tests/corn.mjs`, `node tests/money.mjs`, `node tests/naps.mjs`, `node tests/goals.mjs` and `node tests/weird.mjs`, each with `--import ./tests/quiet.mjs` after `node` so the one-time questions are already answered, and `node tests/traffic.mjs` and `node tests/weather.mjs` without it: ALL PASSED. Two checks fail now and then because of timing: `clock.mjs` "stopped for the other phone" (seen on the version before traffic too) and `weird.mjs` "bubbles and confetti" (seen once). Run them again. Install playwright outside the repository or with `npm i --no-save playwright`.
3. `npx wrangler deploy --dry-run`.
4. After pushing, confirm the Cloudflare check succeeds and the live address serves the change. Claude's cloud browser has 3D turned off, so the live game is a blank blue page there. Open a changed file such as `/sim.js` to check the version, and test that the game opens in local Chrome.
