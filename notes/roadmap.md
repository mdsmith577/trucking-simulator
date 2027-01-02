# Roadmap and map facts

Work in this order, one or two chats per step. Mark items done here as they ship.

Order: what comes after Faster development is the owner's choice. Steps 1 to 7 are done, and so are Player help, voice messages, the soundboard, nearest places, loads you can see, better directions, the i button, golden hours, the rainy night, the quiet screen, softer menus, the cozy arrival, small moments, the scenic drive, the car hauler and the parcel van (all in `HISTORY.md`). The Alto's Adventure talk goes on under Cozy and beautiful.

**Faster development** (decided December 29, 2026). Parts 1 and 2 were done December 30, 2026: the tests run side by side on GitHub (see Before every push), and finished history moved to `HISTORY.md`. Part 3 is a way of working from now on:
3. **Split `main.js` a piece at a time (approved).** Not in that chat, and never as one big rewrite. When a feature already touches a part, move that part to its own file first, with no change in how the game works, run every test, then build the feature. Write down what moved and where.
4. **Split `tests/help.mjs` in two (approved December 30, 2026, for later, no date).** It is the slowest test, about 6 minutes, so every run waits for it. Keep every check, compare the list of checks before and after, and put both files in the lists in `tests/run.mjs`.

8. **Style and headquarters.** Under way. The headquarters is first, in two pushes: both pushes shipped December 27, 2026 (versions 19 and 20). Style is what is left, in three pushes; the first (truck types and the garage) shipped December 27, 2026 as version 21, and the second (paint and parts) December 27, 2026 as version 22. The third (decals, the company trailer and saved designs) shipped December 27, 2026 as version 23, so truck style is done. Left in this step: driver outfits, hats and apparel, only if the owner asks. What comes next is his choice. Custom decals designed in the shop; driver outfits and appearance; hats and apparel for driver and truck; headquarters to park and hang out, with a relax room and TV, a kitchen with slow-cooked chili, and coffee.
9. **Living world.** Under way. Four parts, one chat each. Every feature gets its own on/off switch. Parts 2 to 4 are the suggested order and still need his questions and a plan.
   - Part 3, construction zones and road closures (moved to a later step December 27, 2026): work zones, detours, and directions that route around them. A switch for construction.
   - Part 4, places and people: city, interstate and hilly areas; realistic buildings in chosen neighborhoods; pedestrians and other characters; holiday themes. Switches for people and for holiday themes. Probably more than one chat, because hills reach into roads, physics and scenery.
10. **Big extras.** Recorded CB voice messages (version 27) and a soundboard (version 28), both done, live voice later; FM radio; manual shifting (done, shipped December 27, 2026, version 24, see Built); driving out to help a stuck teammate; hired helpers who earn income; chaos mode; features inspired by GTA, HCR2 and Rocket League; themes inspired by Trailer Park Boys and other shows and movies.

Earlier ideas not yet placed in a step:
- More towns, with different scenery between them: mountains, pine forest, coast, desert, snow, big bridges, one larger city.
- Split orders, weekly contracts, convoys, oversize loads with an escort.
- Driver licenses, company tiers, phone notifications.
- Buy and drive other vehicles besides semi trucks, like cars and motorcycles (asked for December 26, 2026).
- More detail in Princeton (order decided December 28, 2026). Timber Ridge is done (see Built). Then, in this order, one chat each: 1. street life (sidewalks, lampposts, parked cars, benches, flags), done, version 26; 2. the real Main Street, one update per downtown, with parody shop names (put off until later by the owner, December 28, 2026); 3. more real places, a few at a time; 4. better houses across town; 5. homes in their real spots, only on streets the owner cares about.
- Talk about Alto's Adventure, the iOS game, in a later update (asked for December 28, 2026): how this game could take some design inspiration from it. The owner likes that WIRED described it as "a piece of interactive art". Inspiration only: nothing copied from its art, characters, music or name. Talk under way, see Cozy and beautiful in Roadmap decisions.
- Windows laptop, iPad and an Xbox 360 controller, to discuss with the owner (asked for December 28, 2026; nothing decided or planned). His questions: does the web app work on a Windows laptop, and if not what does it need, with the iPhone working as before; does it work just as well on his iPad; and could a computer player use an Xbox 360 controller with buttons assigned to actions.
  - Seen in Chrome on Linux, version 31 (December 28, 2026): at 1366 by 768 with a mouse the game opens, a load starts, the keyboard drives and Pause works by mouse. At 1180 by 820 with touch (an iPad's size) it opens and the driving screen is laid out right. Neither was tried on a real Windows laptop or iPad.
  - Keys that work already, not listed anywhere for players: arrows or WASD to drive, Space brakes, R reverse, H horn, C camera, L brights, I load facts, X cruise, B boost, Q and E blinkers, Z hazards, comma and period to shift, Escape to pause.
  - Likely work: a keyboard help page and lesson words that fit a computer, bigger use of a big screen, on-screen buttons that can hide, Hitch and Unhitch and the CB without a mouse, and the microphone in a computer's browser.
  - Controller: browsers offer the Gamepad API, and the game has nothing for it yet. To check: a wired 360 controller in Chrome and Edge on Windows, a gas trigger that is pressed part way, menus by controller, and buttons the player can change.
  - A solo game lives only on the device it was made on. Playing the same game on a laptop or iPad means sharing it, joining with the code and picking "I am (name)" on the join screen. To settle: one driver on two devices at once.
- Adventure mode, which he wants now that the scenic drive is done (the owner, December 30, 2026; nothing else decided). Ask first what he wants to do in it. Offered as examples only: exploring, hidden places, things to collect, a story.
- Later, if possible: expand Princeton out a bit beyond the town proper (asked for December 28, 2026).
- More ideas to consider later (logged December 28, 2026; nothing decided or planned):
  - Scratch-off lottery tickets.
  - A casino with games to play inside.
  - For both, to settle first: how much of the shared bank one driver can bet, since either driver can spend any amount today. Game money only.
- Ideas from the owner's brother, to consider later (logged December 28, 2026; nothing decided or planned):
  - A reputation level. No tickets, no damaged loads and being on time make it better.
  - Company contracts. Close to "weekly contracts" above.
  - Fewer jobs at the start of a game, with more unlocked over time and by a high reputation. Close to "company tiers" above. To settle first: what happens to companies already under way, and whether reputation belongs to the driver or the company.
- The owner's list of December 30, 2026 (logged in his words as far as possible; nothing decided or planned. Ask him before building any of it).
  - Signs in the road, exits on the left and the space between Gas and Brake: done, shipped December 31, 2026, version 41, see `HISTORY.md`. Exit 56 got real exit lanes in version 45.
  - Roads and land: shoulders on highways and interstates, ditches along them, highway ramps high in the air, rivers, bridges (big bridges are listed above), windmills, rest stops and truck stops (seven truck stops exist), maybe mini games in a rest stop, maybe getting out at gas stations.
  - A train on the tracks in Princeton that you have to stop for. The tracks (`RAIL` in `scenery.js`) are there, the train is not.
  - Vehicles to drive: a car hauler, and a parcel van like UPS that delivers packages to houses (a made-up name, no real logo).
  - The I-80 pit: a real limestone quarry on both sides of I-80, the Thornton Quarry in Thornton, Illinois, just south of Chicago. A place to deliver to and pick up from, with the load at the bottom: drive down ramps into the pit, stop, and an excavator loads the truck, with all kinds of construction machines at work around you. Needs ground with real depth, which the game does not have yet (only the overpass has height).
  - Loads: large construction equipment, helicopters, boats, tractors, pre-fabricated homes, loads to and from river barges, and specific things for specific places (farm, airport, construction site and so on).
  - Loading and unloading by hand: operate forklifts and cranes, or drive things off the truck.
  - Together: a convoy mode or challenges where you deliver as a convoy, and oversize loads that need two people, one hauling and one in the car ahead warning other drivers. (Convoys and oversize loads with an escort were listed before.)
  - Food by region: restaurants and dishes for the Midwest, New England, Chicago and so on. Made-up names.
  - **A much bigger map. He is really interested in this and wants to discuss it first**: how to expand it substantially without making the game too heavy for the phone. Maybe real distances from Princeton to nearby cities. First Princeton to Rockford, the Quad Cities, Peoria and Chicago, with everything in between. Then Princeton to Granby, CT, and Granby to Merrimack, NH, Hartford, CT, Suffield, CT and others, with everything in between. To bring to that talk: today the whole map is worked out and built when the game opens, so it would have to load in pieces around the truck; real distances against shorter ones (Princeton is at half scale, and miles on screen are 4 times the real distance); where the map data comes from (Princeton's streets are from OpenStreetMap); how much the server can prepare; positions far from the middle lose precision; and what happens to old saves, `MAP` and solo games with no signal.
- **The bigger map: under way** (the owner's answers, December 31, 2026). First route: Princeton to the Quad Cities, west on I-80.
  - His picks: quarter size outside Princeton (Peoria and the Quad Cities about 14 minutes with a trailer, Rockford 18, Chicago 27; at that size miles on screen match real miles); the Quad Cities first; cities small and cozy (real highways and river, a skyline, a few depots, made-up landmarks); and on the way all four of rivers and big bridges, hills and bluffs, small towns to drive through, and rest stops, windmills and real exits. One route ships at a time.
  - The owner, December 31, 2026: roads and the world stay the same as in real life (shape, size, distance, dimensions, direction and so on). Confirmed December 31, 2026: distances outside Princeton stay at one quarter, with true shapes, directions and widths. Hills must be easy to notice, larger than their real grade (his words: "make sure that hills do exist").
  - Small towns on the first route: Sheffield, Annawan, Atkinson (added by the owner) and Geneseo.
  - Princeton stays as it is for now. Later he wants certain parts of it expanded to match reality.
  - Someday: deliver parts to the wind farms (turbine rotors, blades and so on). The wind farms must stand where the real ones are, so place the windmills of push 2 that way.
  - The four pushes below were approved by the owner December 31, 2026 (yes to building push 1; the later ones each still get pictures and his yes).
  - Four pushes, 1. the map loads in pieces around the truck, nothing looks different; 2. I-80 west with ground that has height, Exit 56 rebuilt, shoulders, ditches, windmills and a rest stop; 3. the small towns; 4. the Mississippi, the bridge and the Quad Cities.
  - Push 1 is done, live since December 31, 2026 as version 44 on the owner's yes: the map is built in squares of 260 m around the truck (`pieces.js`). Checked against version 43: all 256,328 triangles are the same, and pictures of nine places differ in at most 1 of 10,000 dots. Opening builds 28 to 42 of the 321 squares, and a made-up road of 60 km keeps no more than 22. Not in pieces yet, still all of Princeton at once: `scenery.js` (what is solid, trees), `street.js`, `props.js`, the depots' yards in `main.js`. Push 2 must give the new land its own scenery by area, with its own chain of random numbers, worked out only when a truck comes near.
  - Measured December 31, 2026 (version 43, in Node): 159 pieces of road, 31.5 km, in an area of 4.2 by 4.8 km. Opening works out all of it: roads 73 ms, scenery 78 ms, shapes 359 ms, 256,000 triangles in 727 meshes. The middle trip between two depots is 3.6 km, the longest 5.7.
  - Map data: OpenStreetMap's servers (overpass-api.de, download.geofabrik.de) are blocked from Claude's shell. Natural Earth on GitHub (raw.githubusercontent.com/nvkelso/natural-earth-vector) opens, and is public domain; whether its highways and rivers are fine enough is not checked.
  - Push 2 is done, live since December 31, 2026 as version 45, fixed in version 46, see `HISTORY.md`. Push 3a is done, live since December 31, 2026 as version 47 on the owner's yes (see `HISTORY.md`): I-80 to Exit 33, the real Exit 45, US 6, Sheffield and Annawan, and the ends of the bridge banks. He has driven 3a. 3b-1 (I-80 to Exit 27, the bridge, US 6 to Atkinson, Atkinson) is live since December 31, 2026 as version 48 on his yes (see `HISTORY.md`). He has driven it and has no changes. 3b-2 (Exit 19 and Geneseo) is live since December 31, 2026 as version 49 on his yes (see `HISTORY.md`), so push 3 is done. He has not said yet how it drives. US 6 from IL 40 east to Princeton, with Wyanet, is live since December 31, 2026 as version 50 (see `HISTORY.md`). He has not said yet how it drives. Push 4 is under way: 4a is live as version 51, next is 4b, the river and the bridge. For every new road take pictures both ways, by day, at night, in rain, from behind the truck and from the cab, before asking for his yes.
    - Real facts used: exits 56, 45, 33 (IL 78, Annawan), 27 (Atkinson), 19 (IL 82, Geneseo); 11.2, 11.4, 5.8 and 7.5 miles apart. The rest area is Great Sauk Trail at mile 51, one on each side. IL 40 goes over I-80. The nearest windmills (Walnut Ridge) are 3.5 to 4 miles north, so they show on the horizon.
  - **Push 3, the owner's answers** (December 31, 2026, before building). All of it is live (versions 47, 48 and 49):
    - Two pushes. 3a: I-80 to Exit 33, the real Exit 45, the banks under the bridges, Sheffield and Annawan. 3b: I-80 to Exit 19, Atkinson and Geneseo. He drives 3a before 3b is built.
    - The towns are half size, like Princeton, not quarter size. The land, I-80 and US 6 between them stay at one quarter. So a town is laid out from one fixed point (its exit or its main crossing), and the roads into it have to meet the quarter-size ones.
    - US 6 can be driven all the way from town to town, built along with the towns. Since version 50 it joins Princeton. For now it ends at the west edge of Geneseo at a barrier (`US6` in `towns.js`), like I-80 (`END` in `land.js`).
    - About 3 of the 8 loads on a Princeton board go west.
    - Quarter-size places, in game meters from Exit 56 (east, south): Exit 45 -4511, 345; US 6 at IL 40 -4501, 943; Sheffield (Main St at US 6) -5595, 1130; Exit 33 -9086, -139; Annawan (IL 78 at US 6) -9084, 73; Exit 27 -11393, -258; Atkinson (State St at US 6) -11393, -495; Exit 19 -14361, -867; Geneseo about -14292, -1358.
    - Read off openstreetmap.org: exits 33, 27 and 19 are plain diamonds on the slant (at 19 I-80 is the road on top, see Geneseo below). Sheffield lies south of the railroad: US 6 comes from the east, curves south as Mason St, crosses the tracks and goes west as Railroad St; Main St goes south from there; Coal Creek is west of town. Annawan: IL 78 is Canal St, US 6 is Front St with the railroad right beside it, the canal is north of I-80, and an ethanol plant stands east of town. Atkinson: State St goes north from the exit to US 6 (Henry St), Main St is further north by the railroad. Geneseo: IL 82 goes north to US 6, State St is the main street, Main St crosses it. Between exits 33 and 27 I-80 goes over US 6 and the railroad: a bridge that I-80 itself is on, built in version 48.
    - A full tank is 24 km and Geneseo is about 16 km from Princeton by road, so a truck stop is needed out there: Full Tank Frank's at Exit 33 is about 11 km from Princeton.
    - openstreetmap.org opens in the cloud browser (`#map=16/LAT/LON`, then a screenshot). Claude's shell cannot reach its map pictures.
    - **3b, his answers and the plan he approved** (December 31, 2026, before building): two pushes, he drives the first before the second is built. **3b-1:** I-80 to Exit 27, with one bridge for each direction over US 6 and the railroad and rails on the sides; US 6 from Annawan to Atkinson; Atkinson with its depot Golden Row Seed Company (on US 6 at the east edge of town); the truck stop Second Wind Travel Stop at Exit 27. **3b-2:** I-80 to Exit 19, US 6 on to Geneseo, Geneseo with Twin Windmill Freight (just south of the exit) and Maple City Cold Storage (by the tracks east of downtown). Every depot has a side yard with the painted spot. Geneseo gets its main streets (US 6, IL 82, State St, Main St, around the city park) and about half of the rest. Long hauls stay at 3 of 8 on a Princeton board, never the easy or the rush one, and at most 1 of the 3 goes to Geneseo. All names are made up.
    - **US 6 all the way to Princeton** (the owner, December 31, 2026, asked for as he said yes to building 3b-1): US 6 should go on from IL 40 east to Princeton, and in the end further east past Princeton too. Decided December 31, 2026: right after 3b-2, its own push, before the Quad Cities. In life it comes from IL 40 (41.3654, -89.6850) by 41.3653, -89.5875 and 41.3716, -89.4857 into Princeton from the west (Travel Mapping, `il.us006.wpt`), where the game's Peru St ends today.
    - **US 6 to Princeton, his answers** (December 31, 2026, before building; he approved the plan the same day): 1. Wyanet, the real village US 6 runs through as Main St, is built at half size like the other towns, with one depot that has a side yard. 2. The road is true to life from IL 40 through Wyanet. Princeton is half size and the land a quarter, so US 6 has to end up about 740 m further south than in life: the curve between Wyanet and Princeton takes all of it and bends southeast instead of northeast. 3. Directions take US 6 to Wyanet and Sheffield when it is shorter, and I-80 to Annawan, Atkinson and Geneseo.
      - The approved plan, one push, version 50: US 6 from IL 40 to the end of Peru St with hills, over the canal, West Bureau Creek and Big Bureau Creek. Wyanet at half size: Main St with shops, some back streets, the school, a park, the cemetery, and the tracks across Main St on the slant. The depot is Towpath Freight, with a side yard and the painted spot clear of the bays. Wyanet counts among the 3 of 8 loads going west. Nothing moves in Princeton, Sheffield or the other towns. Pictures both ways (day, night, rain, cab) and the private preview before his yes.
      - Looked up December 31, 2026 (openstreetmap.org, Travel Mapping), good to a few meters at best: US 6 runs almost straight east from IL 40. Wyanet begins at West St, about x -5253, z -537 at a quarter from IL 40. In half size from West St, going east: the tracks cross Main St at about 270 m, Maple St (the last street) at about 380, West Bureau Creek at about 795. The BNSF tracks cross Main St on the slant, from southwest to northeast, and no bridge is drawn there. The school is on 4th and 5th St in the south of the village, Forest Hill Cemetery north of Main St at the east end, a park on 2nd St. The Hennepin Canal goes under US 6 about 2.1 km west of the village (530 m in the game), with a small park beside it. Big Bureau Creek goes under US 6 at the curve just west of Princeton.
      - In the game today: Peru St ends at -3400, 205, and US 6 begins at IL 40 at -7289, -539. The railroad (`TRACK`) runs north of where Wyanet goes and has to bend south to cross Main St there. Heights (`GRID`) reach over all of this land. Nothing may move in Princeton, and Sheffield's homes must stay too.
      - Worked out, not measured: Main Street Market to Sheffield's depot is 9.9 km by I-80 and about 6.9 by US 6. To Annawan it is 12.1 against about 10.3, so directions need a rule to stay on I-80.
    - 3b, places in the game's own meters (x, z), at one quarter from Exit 33, worked out from the Travel Mapping points: I-80 bends -12789, -1968 and -13305, -1670; its bridge over US 6 and the railroad about -13113, -1795 (read off the map); Exit 27 -14171, -1740; bend -16476, -1933; Exit 19 -17140, -2350; bend -17652, -2637. Towns are half size from their exit: US 6 at State St in Atkinson is about 475 m north of Exit 27. In Geneseo US 6 comes in from the southeast and meets IL 82 (Oakwood Ave) about 535 m north of Exit 19, and Main St at State St is about 965 m north. On openstreetmap.org at zoom 16 one CSS pixel is 1.79 m in life, 0.895 game meters in a town.
    - **Geneseo, looked up December 31, 2026** (openstreetmap.org, Travel Mapping, USGS, us-wind-turbines). Places are game meters at half size from Exit 19 (-17140, -2350): E east, N north, S south. Read off by eye, so good to about 3 m.
      - **Exit 19 is not like 27 and 33: I-80 goes over IL 82**, on two decks, and IL 82 passes under it. The ramps are a plain diamond on the slant. So this is the second bridge that I-80 itself is on (`OVERS`). The ramps leave I-80 330 m from the middle and the bank ends at 190, so they can stay on the level ground. I-80 also crosses Geneseo Creek just west of the exit.
      - IL 82 (Oakwood Ave) from the exit: N 206 E -7, N 308 E 45, N 452 E 127, meets US 6 at N 545 E 160, north with US 6 to Main St (N 967), west on Main St to Henry St (E -66), north to North St (N 1117), east to College Ave (E -27), north out of town. South of the exit: S 103 E 2, S 145 E 9, S 214 E -4.
      - US 6 from Atkinson: E 917 N 270, E 568 N 383 (Chicago St), E 204 N 524, E 160 N 545, then Oakwood Ave and Main St, west past E -191 N 967, E -252 N 950, E -766 N 945.
      - North to south streets (E): Stewart -233, Ward -168, Vail -100, Henry -66, College -27, Center 11 (31 north of North St), State 85, Oakwood 160, Russell 202, Spring 233, Congress 410, Chicago 579. East to west (N): Chestnut 747, South 894, Main 967, Pearl 1042, North 1117, 2nd 1187, 1st 1258, Orange 1336, Park 1392, Palace Row 1474, Wells 1547. Exchange St runs beside the tracks on their north side.
      - Railroad (Iowa Interstate), on the slant: E 579 N 1150, E 160 N 1274, E 85 N 1300, E -27 N 1331, E -233 N 1393. Crossings at Chicago, Oakwood, State, Center, College and Stewart.
      - The city park is two blocks between Center and State, from Main St to North St, with paths in a cross and a bandstand. Shops line State St from 2nd St to the tracks. The theater is on the west side of State St just south of the tracks (opened 1924, one screen, a marquee; in life the Central Theatre, so it needs a made-up name). Churches at State and Main and at Oakwood and North St. The city power plant, a running track and a pool stand on E North St, right by the tracks: the place for Maple City Cold Storage. Oakwood Cemetery is east of IL 82, south of US 6. Geneseo Creek runs down the west side.
      - The two city windmills: E 51 S 243 and E 210 S 245, both east of IL 82. Vensys 77, 1.5 MW each, since October 2009, hub 65 m, rotor 77 m, 103.6 m to the tip. Solar panels stand in the field beside them. In life there are gas stations right north of the exit.
      - Fuel: by road from the Princeton and Loop depots it is 12.6 to 17.4 km to Exit 27 (measured in the game), 15.9 to 20.7 km to Twin Windmill Freight and 16.1 to 20.9 to Maple City Cold Storage (measured). A tank is 24.1 km in the Original, 22.3 in the Longhorn and only 20.5 in the Stubby. So a full tank is not always enough, and trucks rarely start full. The trip is about 11 to 14 minutes with a trailer (an estimate).
    - **3b-2, his answers** (December 31, 2026, before building): 1. US 6 from IL 40 east to Princeton is built right after 3b-2, as its own push, before the Quad Cities. 2. When the tank will not make it, a small card offers the best truck stop on the way; one tap and directions go there first, then on to the delivery. 3. Geneseo gets a truck stop of its own just north of Exit 19, Leaf Peeper Fuel. He approved the plan for 3b-2 (one push) the same day.
    - 3b, real things worth having: Atkinson has a big grain elevator on Spring St by the tracks, Veterans Park, and a school and ball fields on State St south of US 6. Geneseo has two city windmills right beside Exit 19 on its south side, a city park on State St, Victorian houses and a downtown theater, and is called the Maple City.
    - **Push 4, looked up December 31, 2026** (Travel Mapping, USGS, Wikipedia, HNTB, AISC). Game meters at a quarter, worked out from Exit 19 (-17140, -2350), x east and z south.
      - I-80 goes on almost straight west from -17653, -2636 to Exit 10 (-20730, -2623, the junction with I-74 and I-280), 3.7 km from Exit 19. There I-80 itself turns north and crosses the Mississippi far from the cities, at -21452, -6486, on a plain flat bridge. The way into the cities is I-74: on west by -21352, -2663; -21985, -3248; -22346, -3106 to Exit 5 (-24180, -3114, the airport), then north by -24168, -3486 (Exit 4, IL 5); -24369, -4024 (Exit 3, Avenue of the Cities); -24453, -4379 (Exit 2, 7th Ave); -24477, -4591 (Exit 1, River Dr); the state line in the river -24520, -4822; Iowa Exit 4 (US 67) -24549, -5013; Exit 3 -24651, -5420; I-80 again at -24801, -6952.
      - So `line` by x (`land.js`) holds to Exit 5 and not for the last 2 km north to the river, nor for anything in Iowa. That part needs another way to look up a divided highway.
      - From Exit 19 to the river it is 9.1 km, about 5 minutes. From Princeton depots about 25 to 30 km, more than any tank, so trips stop for fuel at Exit 33, 27 or 19.
      - Downtown Moline about -24590, -4460, downtown Rock Island -25820, -4570, downtown Davenport -25830, -4870, so 1.3 km west of the bridge, along River Dr (US 67).
      - Real heights going north on I-74: airport 178 m, the Rock River 171 to 176, then a bluff to 212 m at Avenue of the Cities, down to 175 at River Dr, the river 171, and up again to 209 on the Iowa side. (Exit 56 is 204.)
      - The I-74 bridge: two bridges side by side, each with one white basket-handle arch over the channel, a 795 to 800 foot (about 243 m) main span, about 3,400 feet (1,038 m) long in all, 72 feet (22 m) of roadway each, opened 2020 and 2021. A walking path with a lookout and a glass floor is on one of them.
    - **Push 4, his answers** (December 31, 2026, before building): 1. The big bridge is I-74 with its two white arches, Moline to Bettendorf. 2. The river, the bridge and the cities are half size, the highway to them a quarter. 3. Moline and Davenport get real streets, shops and depots. Bettendorf and Rock Island are skyline and rooftops for now; later maybe the same for them. 4. Three pushes, and he drives each one before the next is built.
      - The plan, approved by him December 31, 2026 (4a is live): **4a**, the highway: I-80 from Exit 19 to Exit 10, where I-80 north and I-280 are closed off for later, I-74 on west to Exit 5 and north over the Rock River and up the bluff, to a barrier at the top with the view over the valley; at Exit 5 a depot with a side yard and a truck stop. **4b**: down to Moline, its downtown and depots, the Mississippi with barges, the bridge, and the landing in Bettendorf. **4c**: River Drive to Davenport, its skyline, streets and depots. Long hauls stay at 3 of 8 on a Princeton board, and at most 1 of the 3 goes to the Quad Cities. US 6 west of Geneseo is left for later.
      - 4a is live since January 1, 2027 as version 51 on his yes (see `HISTORY.md`). He has not said yet how it drives. The full map's touch controls were fixed first, live as version 52 (January 1, 2027). Next is 4b, in a new chat, after he has driven 4a. For 4b: the full map's size and edge now follow the roads, but the town names in `drawAtlas` and `PLACES` in `tests/free.mjs` are by hand. The depot is River Bend Air Freight and the truck stop Jet Lag Fuel, both at the airport. It ends on the brow of the bluff at `TOP`. 4b begins there: from that point north everything is half size. `END`, the last part of `ROAD` and the barrier move then.
      - **4b, looked up January 1, 2027** (Travel Mapping, USGS, openstreetmap.org; facts only, his yes to the plan is still open). `TOP` stands for 41.49814, -90.50640 in life. North of it at half size, game x and z: Exit 2 (7th Ave) -24492, -4530; Exit 1 (River Dr) between -24517, -4820 and -24541, -4953; state line in the river -24626, -5417; US 67 in Bettendorf -24685, -5799; 15th St at 5th Ave, the middle of downtown, -24833, -4701.
        - Real heights along I-74 (m): TOP 199, z -4480 191, -4647 190, -4731 178, -4898 174, the river 171 from about -5100 to -5620, then 176 at -5733, 182 at -5983, 197 at -6067. With `UP` and `MOST` as they are that is only about 13 m down from the brow, because the valley floor is flattened at -24.
        - Exits 1 and 2 are about 290 to 420 game meters apart, too close for two exits with full size ramps. In life I-74 passes over 7th, 6th and 4th Ave, the railroad and River Dr and goes straight on to the bridge, so here it is one long elevated piece.
        - Downtown lies west of I-74 on a slant of about 25 degrees. Avenues from the river: River Dr, the railroad, 4th, 5th, 6th, 7th. Streets from the west: 12th, 13th, 14th, 15th, 16th, 17th, 18th, 19th, then I-74, then 23rd. On openstreetmap.org at zoom 17 one CSS pixel is 0.895 m in life, 0.45 game meters here. 4th and 6th Ave are one-way in life.
      - **4b, the plan, approved by him January 1, 2027.** Two pushes, each to be driven before the next. He said the full map works on his iPhone (version 52) and the bluff looked good (version 51).
        - **4b-1, Moline**: I-74 down the bluff to one Moline exit at 7th Ave, then a barrier. Downtown with River Dr, 4th to 7th Ave and the main streets from 12th to 23rd on their real slant, the railroad, shops and a riverfront. Two depots outside the tight blocks, each with a side yard and a painted car hauler spot: **Plow City Tractor Works** by the tracks on the west side, **Big Muddy River Freight** on the riverfront east of I-74. The Mississippi with barges, the skylines of Bettendorf and Rock Island. The valley is dug deeper, about 25 m below the brow (his yes), so the hill is easy to notice.
          - Live since January 1, 2027 as version 53 on his yes (see `HISTORY.md`). The drop came out at 33 m, because the real brow is higher than first read. Left out of 4b-1: 13th St, and River Dr at 14th St.
        - **4b-2, the bridge**: I-74 raised over the downtown streets and straight onto the bridge with its two white arches, to the landing in Bettendorf and a barrier, with a small river overlook there: a snack, a nap and room to turn around (his yes).
          - Live since January 1, 2027 as version 54 on his yes (see `HISTORY.md`). He drove it the same day and said everything in the live version looks great, so 4c, Davenport, is next, in a new chat. Its detailed plan is still open. Ask him then about a second pair of ramps at Exit 2. He said version 53 works well on his iPhone 16. Claude's choices: the overlook is the White Arch Overlook with a snack bar, and the drive home from there has no exit into Moline. What follows was written before building: today I-74 comes down to the level of the town at 7th Ave (`BLUFF`, `CITY_Y`), and for the bridge it has to stay above 7th, 6th and 4th Ave, the railroad and River Dr. The ramps lie as high as the highway beside them (`slope` in `LEVEL`), so they need ground of their own once it stays up. `OVERS` and `overAt` know one bridge per stretch of road, and `bar` tells the two levels apart by heading. `TOP`, `END`, the barrier and the sign move. The strip for it is free of houses and trees (42 m to each side), and Bettendorf has a gap where it lands. `past` and `afloat` must let trucks over the water on the deck only. The overlook can be a place like `S.RESTS`. The tow of barges must pass under the deck.
      - **4c, looked up January 1, 2027** (openstreetmap.org at zoom 17, Travel Mapping, Wikipedia, AARoads). Game meters at half size: x = -24645.4 + (lon + 90.512002) * 41711, z = -4734.2 - (lat - 41.507199) * 55700. Good to about 3 m.
        - River Dr (US 67) from I-74 to Marquette St is about 3.5 km: I-74 at Grant St -24685, -5799; bends west and north around the river to Mound St (Village of East Davenport) -26083, -6005; then southwest to the Government Bridge and downtown. In downtown it runs straight west at z -5460. In Bettendorf US 67 is two one-way streets (Grant and State St) that join west of 8th St.
        - Downtown is a square grid, not on a slant, blocks of about 61 m like Moline. Z: River Dr -5460, 2nd -5521, 3rd -5582, 4th -5644, 5th -5706. X: Gaines -27606, Western -27544, Ripley -27420, Harrison -27358, Main -27297, Brady -27236, Perry -27175, Pershing -27114, Iowa -27053. Marquette St -27937, -5444. In life Harrison is one-way south, Brady north, 3rd both ways, 4th west.
        - The railroad runs between River Dr and the river all the way, and a second one crosses downtown on a raised line from the Government Bridge to 5th St. The Government Bridge goes over River Dr at Leclaire St.
        - Landmarks: the bank with the clock tower at 3rd and Main (78 m, 1927, the tallest), an office tower at 2nd and Brady (67 m, 1995), the Skybridge over River Dr between Main and Brady (175 m, cable stayed, 2005), the glass art museum at River Dr and Harrison, the ballpark with a Ferris wheel by the river at Gaines St, LeClaire Park with its bandshell, Union Station, City Hall at 4th and Harrison, the Centennial Bridge at Gaines St (arches, to Rock Island), Lock and Dam 15, the marina and Lindsay Park at Mound St. All need made-up names.
        - Real industry, so room for depots: along River Dr just east of 4th St, and around Marquette St at the west end.
        - `SHORE` in `moline.js` is only a guess west of x -25200 and lies over the real River Dr (its Iowa side is at about z -5700 by Mound St, in life at about -5950, and it ends at -26900). Redraw it, and read `CITY_GRID` further west (to about -28200) and north.
        - Measured in the game (version 54): from the overlook to the Moline depots 5.4 and 5.8 km, and back 5.5 and 5.6, all around by Exit 5. To Jet Lag Fuel 3.7 km, so about 7 from Davenport. A full tank is 24.1 km.
      - **4c, the plan, approved by him January 1, 2027.** Three pushes, each to be driven before the next. Two depots, a truck stop, and the second pair of ramps, all as Claude proposed.
        - **4c-1, River Drive**: from the end of I-74 along the river to just short of downtown: the marina and Lindsay Park, the Government Bridge over the road, and **Sawmill Bend Lumber** just east of downtown, with a side yard and a painted car hauler spot. A barrier there with the skyline ahead.
          - Live since January 1, 2027 as version 55 on his yes (see `HISTORY.md`). He drove it on his iPhone 16 and said it looks great (January 1, 2027). 4c-2 is being built now. For 4c-2: add every new street and yard to `ashore67`, take the end barrier, `AHEAD_67` and the painted road away, and keep the towers on their corners.
          - **What is next, in this order** (approved by him January 1, 2027; it replaces the earlier list). One chat each. Prompts and models are in the project doc `claude/build-plan.md`.
            1. DONE, live January 1, 2027 as version 56. Test split and cleanup: `routes`, `speech` and `guide` in halves by the place a trip starts from, the height tables `GRID` and `CITY_GRID` into `heights.js`, and the tools from the branch `test/tools`. Sonnet 5.6, medium.
            2. DONE, live January 1, 2027 as version 57. 4c-2, downtown Davenport. Sonnet 5.6, medium, after he has driven version 55. Start with `notes/build.md`. Sawmill Bend Lumber is 5.8 km from the next pumps, so after its truck stop set `tests/fuel.mjs` back to 0.3.
            3. 4c-3, the Exit 2 ramps. Opus 5.6, medium.
            4. DONE. City kit: a new city is mostly one file of facts. Also drive every test trip once and let `routes`, `speech` and `guide` share the results. Opus 5.6, medium. Plan first.
                - Approved January 1, 2027, in two pushes. **Push 1**, tests only: every trip driven once (`trips.mjs`, see `notes/tests.md`), live January 1, 2027 on his yes (commit 013f473). He also said to build push 2 in the same chat. **Push 2**, version 59: one facts file for each city, read through one short list of cities. Davenport moves fully into it, Moline only where the kit needs it (its two levels and river are one of a kind). Tests find depots, truck stops and streets by themselves. By hand stay landmarks, the features page with its picture, and version numbers. Push 2: his yes to go live on January 1, 2027 (commit 4f0fb77, every test passed). Next is step 5: Mike picks a city, Gemini gathers the facts.
                - Proof for push 2: roads, depots, loads, heights, shops, trees, signs and where trucks may go are written down from version 58 and compared. Any difference stops the push. Also the upgrade tests. Old roads and depots keep their order, new cities go at the end. `APP` and `MAP` stay.
            5. New cities: Gemini gathers facts, Claude checks all map positions, Opus plans, Sonnet builds. First: Kasbeer and Ohio, IL, done January 2, 2027. Second: Dover, La Moille and Sublette, IL, approved January 2, 2027, see the last section of this file. Next is its push 1, the land and US 34 (Opus 5.6, medium).
            - Rule: if the same problem survives two fixes on Sonnet, stop, save to the test branch, and tell him to continue in a new Opus chat.
        - **4c-2, downtown Davenport**: the street grid, shops, skyline, Skybridge, riverfront, ballpark, **Cornet Cold Storage** at the west end by Marquette St, and a small truck stop there.
          - Live since January 1, 2027 as version 57 on his yes (see `HISTORY.md`). Next is 4c-3, the Exit 2 ramps (Opus 5.6, medium), after he has driven downtown.
        - **4c-3, Exit 2**: a way on going north and a way off coming south, so Bettendorf and downtown Moline are joined. They have to climb over downtown streets and onto the raised highway. Built January 1, 2027 as version 58 on branch `test/exit-2-ramps`, both ending at 6th Ave (see `notes/map.md`). He said downtown Davenport (version 57) looks great so far. Live the same day on his yes. Next is the city kit (Opus 5.6, medium).
        - Told to him: River Dr is one two-way road, also where it is two one-way streets in Bettendorf; downtown's one-way streets are two-way; I-74 north of River Dr stays closed; the Government and Centennial Bridges are only to look at; names made up.
    - Where the data comes from, for push 3 and 4: I-80's bends and the exits from github.com/TravelMapping/HighwayData (`hwy_data/IL/usai/il.i080.wpt`, points from OpenStreetMap, credited on the map screen); heights from epqs.nationalmap.gov, one point at a time, about 5 a second with 10 at once (public domain); windmills from github.com/datasets/us-wind-turbines (`data/us-wind-turbines.csv`, public domain). overpass-api.de is allowed by the owner but drops every connection from Claude's shell, and eersc.usgs.gov is an old address that no longer answers.
- New depot yards (the owner, December 31, 2026): plan from the start for a painted spot you pull forward into, clear of the bays and of the way trucks swing to back in. Fitting one into yards that were built without it is the hard part of the car hauler.
- What waits for the bigger map (**Claude's suggestion**, December 31, 2026, saved at the owner's request; not his decision, except Exit 56, which he chose himself):
  - Wait for it, because they need new land or roads or would likely be redone: shoulders, ditches, high ramps, rivers, bridges, windmills, new rest stops, the quarry, river barge loads, food by region, real exit lanes at Exit 56, more towns, hills, and expanding Princeton.
  - Better after it, but not required: adventure mode, construction zones with detours, and the real Main Street (it would need rebuilding if Princeton's scale changes).
  - Fine to build before it: the snowy mood and picking time and weather, the train (its crossing may have to move a little later), convoys and oversize loads, the car hauler and the parcel van, most of the new loads, and forklifts and cranes.
- The parcel van is done (version 43, shipped December 31, 2026, see `HISTORY.md`). What comes next is the owner's choice.
- The car hauler is done (version 42, see `HISTORY.md`). Maybe later, both noted at his request: the special truck with two levels of cars, also above the cab, unlocked at the headquarters; and driving the cars off yourself.

Roadmap decisions still in force for everything (those about one finished feature are in `HISTORY.md`):
- The three games are separate companies, each solo or shared.
- Home screen (decided December 26, 2026): the app always opens on it, with a big Continue button for the last game. Solo games live only on the phone, and sharing one is how it moves to a new phone. Leaving a shared company offers two choices: free the slot but keep the driver, so the code brings it all back, or quit for good, which removes the driver. The home screen shows who is driving in a shared game without showing you as online.
- An invite to a company already in a slot opens that game. If all slots are full the invite waits until one is freed. Sharing a solo game converts it in its slot and drops the current load.
- Sound, silly sounds, battery saver, backing-up help and seen tips apply to all three games. Engine and horn are per game.
- The pause screen has a Silly sounds switch, off by default since version 32 (it was on before, and was switched off once for everyone). Off means no surprise sounds from your truck, and you do not hear a teammate's. The backup beep, engines and horns stay.
- The clock, rent and hired helpers stop when nobody is playing (for now).
- Real brands and shows become parodies with made-up names.
- The faster speed is for the cab alone. Speed with a trailer stays as it is.
- No Jake brake (decided December 26, 2026): the owner found it loud and annoying whenever the gas was not pressed. Do not bring it back, and add no other sound for coasting.
- Road diesel (decided December 27, 2026): the owner picked engine P at https://claude.ai/artifact/NQntwgyvedkAHDwtQAwhic, tuned to Deep 5, Rasp 2, Knock 0, Turbo 5, Echo 5. It replaced the old hum under the same id, `stock`. The target was https://youtu.be/CVrYGh7gcGY, a Peterbilt with a Cat 3406E turned up to 750 hp. The owner's recording of it was used only for measuring. Never put its audio in the game or this repository without written permission from its maker (powerlabsdiesel.com). Real recordings are welcome only if they are CC0 or we have permission in writing.
- Living world switches (decided December 27, 2026): each step 9 feature can be turned on and off by itself, so a driver can have a relaxed game.
- Work on the server (decided December 27, 2026): the owner wants as much of the computing as possible done on the server, to spare the phones' batteries. For each new feature, ask first whether the server can do it. Drawing always has to happen on the phone, and solo games and games with no signal have no server.

- Room for a truck's shape: the solid part of every cab reaches 6.2 m ahead of the hitch and 1.2 m to each side, and the front of the trailer swings 1.62 m around the hitch. A shape drawn between 1.8 and 6.3 m ahead of the hitch fits everywhere today's truck does without touching `sim.js`.
- Cozy and beautiful (the owner's words, December 29, 2026, still being discussed, nothing planned): he wants the game to be beautiful like Alto's Adventure, in the sense that everything feels cozy and very welcoming, a place to turn to for a relaxing and beautiful experience. He wants to explore all four ideas offered: golden hours (richer dawn, sunset and night colors, layered hazy hills), a quiet screen (extra buttons fade on the open road, a touch brings them back), a scenic drive (no pressure, slow camera, calm original music) and small moments (birds, leaves, shooting stars). Order suggested to him, not approved: golden hours, quiet screen and softer menus, small moments and sounds, scenic drive, one chat each, with a cozy arrival on the home screen along the way. Decided December 29, 2026: golden hours is next, in a new chat, starting with the warm sunset drive through farm country, and the rainy night with the cab lights on comes after it. He finds both cozy. He also said the time of day they are playing may change the mood they want in the game. Asked and answered December 29, 2026, see Golden hours in `HISTORY.md`. Golden hours, the rainy night, the quiet screen and softer menus (version 37, see `HISTORY.md`) are done. What comes next is his choice. The cozy arrival on the home screen is done too (version 38, see `HISTORY.md`). Small moments and sounds are done too (version 39, see `HISTORY.md`). The scenic drive is done (version 40, see `HISTORY.md`), so all four ideas are. Kept for later: more moods (next line), riding together on a scenic drive, adventure mode, and construction zones (part 3 of Living world).
- Moods of the scenic drive, later (the owner, December 30, 2026): a snowy mood, and in the end the driver picks the time of day and the weather separately for the mood, instead of one list that mixes both. Not planned yet.

Decide later: which GTA, HCR2 and Rocket League features to build.

Watch out for:
- The truck and trailer are one unit in `sim.js`, so unhitching reaches into physics, the live link and saves.
- Traffic and pedestrians must match on both phones and stay smooth.
- Food stops are menu screens. The headquarters is a room you look around in, without walking.
- Radio music must be ours or properly licensed.
- Satellite screenshots are layout reference only. Never commit them.

## Kasbeer and Ohio, IL (approved by him January 1, 2027)

**Push 1 is done and live** (January 2, 2027, version 60, on his yes). He drove it: looks great so far on his iPhone 16. **Push 2 (version 61) went live** the same day on his yes. Next: he drives both towns, then picks the next city (step 5a in the project doc `claude/build-plan.md`). What it taught is in `notes/map.md`, "The land north of Princeton". The facts live in `public/north.js`. For push 2: `NORTH` is already in `CITIES`, so add only `KASBEER` and `OHIO` after it. IL 26 is painted on level ground by itself where a town's pads are, yards there stand on the hills, and `northOf` makes its bed. IL 92 must stay on the pads of Ohio, or it needs a bed of its own. Put the names of the towns on the signs in `north.js`, and change "The towns come next" on the features page. The scenic drive does not use IL 26 yet: an idea for him.

North from Exit 56 on IL 26. Everything a building chat needs is here: do not look it up again and do not ask what he already answered. Push 1 is Opus work, push 2 is Sonnet work.

**His answers** (January 1, 2027): every street in Kasbeer and about 75% of the streets in Ohio; two depots, one in each town; the truck stop in downtown Ohio; two pushes. He then approved the whole plan, with the truck stop on Main St just north of Long St, because its yard (124 by 88 m) does not fit in the blocks by the real gas station at Main and Railroad.

**Push 1, Opus: the land north of Princeton and IL 26.** No depots yet. IL 26 from the end of Main St over Big Bureau Creek, by Kasbeer and the S-curve at 2600 North Ave, through Ohio to 190 m past Long St. A barrier and a "Road ends" sign there. He drives it before push 2.
**Push 2, Sonnet: both towns**, from the facts below: streets, yards, truck stop, shops, landmarks, IL 92 with a "Road ends" sign at both ends.

### How it was measured
- Roads: Travel Mapping (`il.il026.wpt`, `il.il092.wpt`) and openstreetmap.org at zoom 14 to 17, January 1, 2027. Good to about 3 m in the towns, 5 to 10 m on the road between.
- The land is a quarter size from Exit 56 (41.399347, -89.469094 is x -2772, z -1480.9): x = -2771.97 + (lon + 89.469094) * 20862.5, z = -1480.89 - (lat - 41.399347) * 27767.5. This is the frame `GRID` and `TURBINES` already have (checked: same heights, same windmills).
- The towns are half size from their main crossing: Kasbeer from IL 26 at 2460 North Ave, Ohio from IL 26 at IL 92.
- By road, flat test ground: Loose Lug to the Kasbeer depot 3.6 km, to the Ohio depot 5.3, to the truck stop 5.1. Main Street Market 5.1 and 6.7. Kasbeer to Ohio 2.4. Depot to truck stop in Ohio 0.6.

### What Gemini had wrong or left out
- Ohio has a real street grid of 17 named streets. Kasbeer has five.
- The Kasbeer elevator is at the east end of 2470 North Ave, about 450 m east of IL 26, not on it. 4.4 million bushels, 1912, four dump pits and three dryers are right (its own site).
- Ohio has a grain elevator too, at the west end of Railroad St on 2000 East St.
- Left out: Big Bureau Creek, which IL 26 crosses 650 game meters north of Exit 56, and the wind farms (Walnut Ridge, Big Sky, Green River) on both sides of the road.

### Push 1: what stands in the way today
- `sim.js`, the line with `'edge'`: a truck east of `EDGE` cannot go north of z -1880.
- `land.js`: `hill`, `bare` and the beds are flat 0 for every x >= `EDGE` (-3380). `plains.js` (trees, farms, `past`), `prairie.js` (`note`, `ground`) and `world.js` (flat or deep layers) ask the same `x < EDGE`. Replace it with one question, such as `wilds(x, z)`: west of `EDGE`, or north of about z -1790. Princeton south of that line must not move: prove it with `tools/same.mjs`.
- Going north the flat ground ends where the creek valley begins, so the unseen sheet `brink` (`main.js`) is needed along that edge too, see `notes/map.md`.
- Princeton's painted fields (`world.js`) reach north to about z -2100, so they overlap the new land.
- `GRID` holds only copies of its edge north of about z -2230 at these places, so it cannot be used there. Take `NORTH_GRID` below.
- **Heights.** Ohio is about 70 m above Exit 56, Kasbeer about 22. `UP` 2.4 and `MOST` 24 would press nearly all of that flat. Approved: real heights here (1 times, no limit). At quarter distance that is four times the real grade already. Blend it into the older rule west of `EDGE` and near z -2200.
- Creek valley: the land falls 21 m between z -1900 and -1990. The bed of the road keeps to 7%, so the road comes down from 0 at z -1770 to about -10 at the creek on a bank, and climbs out again. The steepest after that is about 7% near z -4730.
- The bridge: IL 26 crosses the creek at about x -2780, z -2133, close to north and south. A plain low bridge like the ones in `WATERS`. `CREEK` (`scenery.js`) ends at -3160, -1805 today: join it to the west end below. The covered bridge and its road stay as they are.
- IL 26 must come after every older road. A try that worked: a third kind of entry in `CITIES`, `NORTH` with `road: true` and only `streets` and `places`. `tests/city.mjs` has to skip its city rules for an entry with `road: true`.
- Main St ends at -2840, -1770. IL 26 begins exactly there. Take away whatever closes it, and change the signs that say so.
- Traffic, fields and farms beside the road, the full map, and spoken directions ("IL 26") need a look.
- It has to run smoothly on an iPhone: nothing worked out until a truck comes near.

### Measured for push 1
Creek, x and z. West part, from the bridge to where `CREEK` begins (add -3160, -1805 at the end):
`[[-2776,-2134],[-2801,-2131],[-2788,-2096],[-2780,-2044],[-2783,-1972],[-2809,-1926],[-2850,-1918],[-2891,-1942],[-2932,-1974],[-2958,-1967],[-3020,-1942],[-3056,-1906]]`
East part, away from the bridge:
`[[-2727,-2139],[-2676,-2106],[-2604,-2082],[-2547,-2106],[-2537,-2167],[-2542,-2250],[-2501,-2286],[-2559,-2336],[-2628,-2325],[-2610,-2403],[-2477,-2397],[-2372,-2500],[-2456,-2541],[-2538,-2623],[-2573,-2746],[-2477,-2787],[-2405,-2873],[-2292,-2824],[-2132,-2838],[-2107,-2931],[-2015,-2992],[-1922,-2988],[-1707,-3115]]`
Lime Creek, a small one east of IL 26, only to look at (the gap between the two parts was not read off):
`[[-2599,-5345],[-2597,-5274],[-2614,-5166],[-2583,-5135],[-2605,-5048],[-2558,-4997],[-2566,-4925],[-2520,-4884],[-2463,-4864],[-2448,-4802],[-2489,-4731],[-2467,-4618]] [[-2456,-4480],[-2477,-4193],[-2508,-4134]]`
City County Park lies between IL 26 and the creek's east side, about x -2755 to -2660, z -2130 to -1950: trees.

Height along IL 26, z:height, in tenths of a meter above 204 m (Exit 56), USGS:
`-1810:77 -1900:75 -1990:-136 -2080:-132 -2170:-105 -2260:-58 -2350:59 -2440:70 -2530:121 -2620:100 -2710:102 -2800:100 -2890:102 -2980:100 -3070:98 -3160:99 -3250:115 -3340:124 -3430:130 -3520:133 -3610:133 -3700:152 -3790:162 -3880:174 -3970:154 -4060:182 -4150:193 -4240:200 -4330:210 -4420:221 -4510:241 -4600:245 -4690:262 -4780:323 -4870:351 -4960:387 -5050:352 -5140:363 -5230:381 -5320:439 -5410:475 -5500:522 -5590:582 -5680:574 -5770:672 -5860:710 -5950:722 -6040:693 -6130:660`

```js
// Every 200 m, the same unit, USGS. Rows go south, numbers go east, like GRID
export const NORTH_GRID = { x: -3972, z: -6481, step: 200, rows: [
  [199,308,405,476,462,616,732,681,659,771,771,786,674], // z -6481
  [271,344,438,630,762,753,702,673,708,761,751,631,578], // z -6281
  [489,555,639,710,654,703,639,665,747,717,661,609,520], // z -6081
  [555,586,570,532,561,620,686,688,682,607,595,552,493], // z -5881
  [374,435,469,564,631,687,604,571,534,541,481,471,406], // z -5681
  [579,625,620,614,604,550,527,459,506,506,441,334,362], // z -5481
  [490,552,539,551,551,492,498,451,450,393,353,345,278], // z -5281
  [414,439,455,484,431,426,416,357,369,348,304,310,289], // z -5081
  [391,352,404,416,399,363,347,323,335,292,292,278,229], // z -4881
  [364,372,386,355,329,309,302,270,266,241,231,247,230], // z -4681
  [305,277,301,258,249,240,240,231,237,210,218,227,241], // z -4481
  [270,207,243,232,197,191,202,197,201,200,211,212,179], // z -4281
  [215,176,175,176,157,175,175,169,198,194,202,172,138], // z -4081
  [150,133,127,139,142,146,130,169,172,164,174,89,163], // z -3881
  [118,106,125,141,115,137,117,128,140,146,115,142,146], // z -3681
  [77,114,118,151,106,93,124,125,133,135,41,124,109], // z -3481
  [49,117,101,105,78,107,101,110,119,124,13,102,127], // z -3281
  [28,89,85,72,110,93,97,117,117,106,0,-2,134], // z -3081
  [1,69,64,48,84,73,95,98,-49,-35,106,121,143], // z -2881
  [77,63,81,72,82,97,90,-64,-69,95,88,124,129], // z -2681
  [55,73,77,80,78,88,85,-89,37,102,109,119,153], // z -2481
  [45,54,28,63,28,39,-56,-44,52,121,113,130,147], // z -2281
  [30,-115,-33,21,-120,-8,-149,-19,109,129,106,90,119], // z -2081
] };
```

Windmills to add to `TURBINES` (x, z, U.S. Wind Turbine Database, the ones already there left out). Seven near Ohio stand twice as far from the crossing as a quarter size would put them, because the town is half size and they would stand in it. Four more were left out because they came too close to another one:
`-3145,-5097,-4194,-5195,-3354,-5149,-2857,-5095,-3165,-5012,-3616,-5111,-3137,-5186,-3543,-5202,-3321,-5226,-3275,-4985,-3720,-4984,-3959,-5249,-3408,-5085,-4200,-5096,-3706,-6852,-3706,-6733,-2892,-6812,-3536,-6830,-2598,-6989,-3126,-7241,-3619,-6851,-2599,-6878,-3428,-7284,-3212,-7232,-2705,-7080,-3306,-7229,-1059,-6925,-1088,-6675,-1209,-7080,-1285,-6483,-1293,-6888,-1299,-6269,-1374,-6339,-1405,-6841,-1416,-6983,-1460,-6722,-1479,-6217,-1483,-6483,-1487,-7172,-1531,-6841,-1549,-6400,-1583,-6772,-1618,-6958,-1698,-6761,-1708,-7127,-1710,-6314,-1725,-6189,-1750,-6400,-1796,-6739,-1844,-5956,-1912,-6686,-1935,-6247,-1967,-5972,-1973,-6425,-1973,-7202,-1975,-6572,-2044,-7111,-2065,-6042,-2092,-6797,-2109,-7191,-2159,-6064,-2200,-6986,-2227,-5933,-2267,-6758,-2271,-6097,-2278,-6197,-2282,-6375,-2348,-6464,-2374,-6586,-2286,-6826,-2497,-6752,-2542,-6478,-2532,-6992,-2613,-6752,-2668,-5453,-2766,-6664,-2695,-6453,-2802,-6898,-2814,-5508,-2857,-5406,-3270,-6914,-2972,-5683,-3001,-5425,-3037,-5614,-3512,-6470,-3566,-7004,-3173,-5453,-3183,-5914,-3206,-6400,-3310,-6316,-3312,-5675,-3362,-6475,-3375,-6189,-3383,-5611,-3387,-5478,-3465,-5864,-3469,-6350,-3504,-6533,-3600,-6222,-3715,-6039,-3836,-6046`
The one at -2668, -5453 stands only 51 m from IL 26 (208 m in life), so its blades pass over the road. Look at it in pictures, and move it west if it looks wrong.

### The facts, for both pushes
Tried January 1, 2027 in a scratch copy on flat ground, with the truck limit moved north: `city`, `towns`, `fuel`, `signs` and `hitch` pass, and a trailer makes every turn. Hills, the bridge, pictures and every other test are untried. Split it into `north.js` (push 1: `IL26`, `NORTH`), `kasbeer.js` and `ohio.js` (push 2).

```js
// Draft of the facts of Kasbeer and Ohio, IL. e: meters east, n: meters north of the main crossing of each town, half size
import { lot, sign } from './citykit.js';
const PI = Math.PI, E = PI / 2, W = -PI / 2;
export const KAS = { x: -2713, z: -4387 }, OHI = { x: -2616, z: -5746 }; // IL 26 at 2460 North Ave, and IL 26 at IL 92
const k = (e, n) => [KAS.x + e, KAS.z - n], o = (e, n) => [OHI.x + e, OHI.z - n], ks = l => l.map(p => k(...p)), os = l => l.map(p => o(...p));
const xz = ([x, z]) => ({ x, z }), mark = (kind, [x, z], h, w, d, cx, cz, more = {}) => ({ kind, x, z, h, w, d, cx, cz, ...more });
// IL 26 from the end of Main St to the north edge of Ohio. A quarter size outside the towns
export const IL26 = [[-2840, -1770], [-2818, -1830], [-2809, -1870], [-2799, -1900], [-2776, -1947], [-2762, -1983], [-2759, -2024], [-2768, -2080], [-2778, -2147], [-2782, -2198], [-2784, -2233], [-2778, -2520], [-2770, -2592], [-2743, -2664], [-2713, -2726], [-2713, -4387], [-2713, -4823], [-2709, -4864], [-2696, -4895], [-2659, -4944], [-2632, -4982], [-2617, -5023], [-2611, -5059], [-2614, -5130], [-2617, -5274], [-2616, -5746], [-2615, -6147], [-2615, -6340]];
export const NORTH = { name: 'IL 26', road: true, places: { 'IL 26 north': [-2784, -2400] }, streets: [['IL 26', IL26, 'highway', { town: null, r: 110 }]] }; // push 1: only the road
export const KASBEER = {
  name: 'Kasbeer', labels: [['KASBEER', KAS.x - 190, KAS.z - 40]],
  places: { 'downtown Kasbeer': k(121, -1) }, area: [KAS.x - 40, KAS.x + 430, KAS.z - 120, KAS.z + 120],
  streets: [
    ['2460 North Ave', ks([[0, 0], [181, 0], [313, -3], [470, -4]]), 'street', { r: 20 }],
    ['2470 North Ave', ks([[0, 77], [121, 76]]), 'street', { r: 20 }],
    ['2040 East St', ks([[121, 76], [165, 75], [181, 58], [181, 0]]), 'street', { r: 20 }],
    ['2030 East St', ks([[62, 76.5], [62, 0]]), 'street', { r: 20 }], ['2035 East St', ks([[121, 76], [121, 0]]), 'street', { r: 20 }],
  ],
  pads: [{ x: KAS.x + 215, z: KAS.z - 15, w: 275, d: 115, fade: 90 }],
  depots: [{ id: 'tall', name: 'Tallgrass Grain Exchange', ...xz(k(372, -3)), h: PI, color: 0x8a6d2f, nearer: true, loads: ['Seed corn', 'Soybeans', 'Livestock feed', 'Sweet corn'] }],
  rows: [], marks: [
    mark('church', k(92, 25), PI, 10, 20, 12, 15), mark('hall', k(134, 101), 0, 14, 20, 14, 15, { name: 'POST OFFICE' }),
    mark('bins', k(223, 70), 0.75, 44, 12, 24, 20), mark('bins', k(232, 30), 0, 44, 12, 24, 10),
  ],
  signs: [sign(['KASBEER', 'Illinois'], xz([KAS.x + 15, KAS.z + 175]), 0, 6, 2.6, 1.8)],
};
export const OHIO = {
  name: 'Ohio', labels: [['OHIO', OHI.x + 210, OHI.z - 230]],
  places: { 'downtown Ohio': o(0, 285), 'IL 92 west of Ohio': o(-440, 1) }, area: [OHI.x - 500, OHI.x + 200, OHI.z - 560, OHI.z + 40],
  streets: [
    ['IL 92', os([[-480, 1], [0, 0], [200, 1]]), 'highway', { r: 30 }],
    ['Long St', os([[-403, 397], [0, 401], [57, 403], [150, 404]]), 'street', { r: 20 }],
    ['Railroad St', os([[-402, 269], [-211, 300], [-168, 305], [-56, 323], [0, 334.6], [57, 346]]), 'street', { r: 20 }],
    ['Van Buren St', os([[0, 310], [57, 312], [114, 313]]), 'street', { r: 20 }],
    ['Jackson St', os([[-168, 255], [0, 256.5], [57, 257], [114, 258]]), 'street', { r: 20 }],
    ['Church St', os([[-168, 200], [0, 200], [57, 201], [114, 202]]), 'street', { r: 20 }],
    ['West St', os([[-168, 399], [-168, 200]]), 'street', { r: 20 }],
    ['Grove St', os([[-56, 400], [-56, 0]]), 'street', { r: 20 }],
    ['Memorial St', os([[57, 403], [57, 0]]), 'street', { r: 20 }],
    ['Washington St', os([[114, 313], [114, 202], [125, 180], [125, 80], [131, 45], [123, 0]]), 'street', { r: 20 }],
    ['Lincoln St', os([[57, 78], [125, 78]]), 'street', { r: 20 }],
    ['2000 East St', os([[-403, 397], [-402, 269], [-404, 1]]), 'street', { r: 20 }],
  ],
  pads: [{ x: OHI.x - 150, z: OHI.z - 265, w: 360, d: 320, fade: 110 }],
  depots: [{ id: 'barn', name: 'Red Barn Freight & Supply', ...xz(o(-402.5, 232)), h: W, color: 0xa33b2c, nearer: true, loads: ['Tractor parts', 'Fence posts', 'Garden supplies', 'Hardware'] }],
  stops: [{ id: 'mile', name: 'Milepost 26 Fuel', ...xz(o(1, 480)), h: W, color: 0x2f6f5a, snack: 'Cornfield Cookie', meal: 'Flatland Hot Beef' }],
  towers: [[...o(86, 284), 20, 7, 34, 0xb06a4a]], // the school, the real one is this big
  rows: [[o(-23, 284), E, 3], [o(24, 284), W, 2]],
  marks: [
    mark('church', o(28, 228), W, 10, 20, 15, 12), mark('graves', o(91, 140), 0, 0, 0, 24, 30),
    mark('field', o(91, 30), 0, 0, 0, 26, 18), mark('silos', o(-448, 318), 0, 60, 18, 36, 22, { name: 'OHIO' }), mark('tower', o(-110, 350), 0, 5, 5, 12, 12, { name: 'OHIO' }), mark('park', o(-110, 228), 0, 0, 0, 27, 20, { name: 'VILLAGE PARK' }),
  ],
  signs: [sign(['OHIO', 'Illinois'], xz([OHI.x + 15, OHI.z + 130]), 0, 6, 2.6, 1.8)],
};
```

### Push 2: what to know
- `CITIES` gets `KASBEER` and then `OHIO` at the end, after `NORTH`.
- In `tests/towns.mjs` `ADDED` must leave out depots with `nearer: true`, or it wants I-80 on the way to Kasbeer. That is a mistake in the test: nobody takes I-80 there.
- Both depots are `nearer: true`, like the nearer small towns, so Princeton boards stay at 3 long hauls of 8.
- The school is a plain building (`towers`), because the `school` landmark is 60 m wide and stood on Memorial St. Give it a flag and a name in the art file.
- Left out in Ohio: Pleasant, Stevenson, Elm St and Hannon Rd, and the alleys. Railroad St is one line across West St; in life its two halves miss each other by about 20 m there.
- Homes come by themselves: about 15 in Kasbeer and 150 in Ohio. Ohio has 465 people.
- Landmarks for an art file, made-up names only: round grain bins in Kasbeer (six big ones in a slanted row, two larger ones south of them), and a small old filling station on the northwest corner of Main and Railroad in Ohio (20 m west, 342 m north of the crossing). The water tower and the village park are made up, he was told.
- No real brands. The names are from Gemini's list: Tallgrass Grain Exchange, Red Barn Freight & Supply, Milepost 26 Fuel. For shops: Hearthstone Country Bakery, Rust & Wrench Implement Repair, Clover Patch General Store, Morning Dew Cafe, Winding Lane Hardware, Prairie Stitch Workwear.
- The places of the homes and shops come from the town's own streets, so look at them on one sheet before fixing anything by hand.

### Where push 2 stands (January 2, 2027, tested commit fdbe7ec, live on his yes)
Built and finished: both towns, depots, Milepost 26 Fuel, landmarks, shop names, help card and picture, versions (61, APP 42, MAP 21). All 53 jobs passed on GitHub on the first try, the preview (seed `barn`) is up to date, and he has the sheet of pictures. He said yes the same day. Saved companies were tested from 60 to 61.
What was wrong, all three fixed without loosening a check:
1. Church walkway: lawn and walk were two shapes in two map squares. Now one `p.group` in `hamlet.js`.
2. `nearest`: the second count of gas stations still said 9. Now 10, like the first.
3. `free`: no hang, only too long (13 places, twice). The full map by thumb moved to `thumb.mjs` and `thumb2.mjs`, the same 210 checks.
Checked against version 60: ground moved only within x -3220 to -2140, z -6420 to -4140. IL 26 is no steeper (7.0%), but lies up to 7 m higher or lower in Ohio, where the town is level. Ohio has 76,000 triangles in sight and Kasbeer 64,000, Princeton 118,000. A step of a truck takes the same time.
Test changes from before, to tell him: `north.mjs` (the road is now cut into pieces by streets, and level ground in the towns is open), `towns.mjs` (nearer depots left out of the I-80 check), `nearest.mjs` (ten gas stations).

### Ohio after his pictures (version 62, asked for and approved January 2, 2027)
His eight pictures of the real town (Apple and Google street views) and three from the game. One push:
1. The white house on the southwest corner of Main and Church, seen from both streets. No house number.
2. The gray church on the northeast corner of Main and Jackson, where it stands in life (yes to moving buildings to their real spots), with the brick house and the grotto beside it. The two shops that stood there went north of Railroad St.
3. The west side of Main like his downtown picture, with the made-up shop names kept (he agreed).
4. The water tower just west of Main on Jackson, one column with OHIO down the side. 5. The post office across from Van Buren. 6. The school on Memorial with its two doorways.
7. The cemetery and the ball field made smaller, inside their blocks. All roads stay.
8. The gap in IL 26 by Kasbeer closed.
Live January 2, 2027 (commit c7474b9). The next city is planned: "Dover, La Moille and Sublette, IL" below.

## Dover, La Moille and Sublette, IL (approved by him January 2, 2027)

Northeast from Princeton on US 34, then north on La Moille Rd. Everything a building chat needs is here: do not look it up again and do not ask what he already answered.

**His answers** (January 2, 2027): every street in Sublette, about 75% of La Moille and Dover, all at half size; two depots (Sublette, La Moille) and one truck stop (La Moille), Dover is a village to drive through; three pushes; IL 92 from Ohio to La Moille as a later push of its own.

**Push 1, Opus: the land and the roads.** US 34 from the end of Elm Pl over I-80, by Dover and La Moille, La Moille Rd to the west edge of Sublette. The land east of IL 26, two creek bridges. No towns, depots or truck stop. He drives it before push 2.
**Push 2, Sonnet: Dover and La Moille.** Streets, depot, truck stop, landmarks.
**Push 3, Sonnet: Sublette**, with US 52 and "Road ends" signs at both its ends.
**Push 4, Opus: IL 92 from Ohio to La Moille**, two more creek bridges. It closes the loop.

He approved the whole plan the same day, with the three short streets of Sublette left out (see below). Nothing is built yet. Push 1 is next. He may send street views of the real places for pushes 2 and 3: how a landmark looks and where it stands then follows his pictures. Keep names and addresses out, this repository is public.

### How it was measured
- Streets and roads: U.S. Census TIGERweb (about a meter), January 2, 2027, checked against openstreetmap.org and USGS aerial photos. Creeks: USGS NHD. Heights: USGS 3DEP.
- Roads and land are a quarter size in the same frame as IL 26 (see Kasbeer and Ohio): x = -2771.97 + (lon + 89.469094) * 20862.5, z = -1480.89 - (lat - 41.399347) * 27767.5.
- Towns are half size from one crossing: meters east = (lon - lon0) * 41725, north = (lat - lat0) * 55535. Dover from US 34 at East St (41.43686, -89.39357), La Moille from US 34 at IL 92 (41.53875, -89.27628), Sublette from US 52 at Main St (41.64321, -89.22781).
- Where a quarter and a half size meet (both ends of Dover, the south of La Moille) the road was bent by hand to join. So was the start at Elm Pl, and the crossing of I-80, because I-80 runs its own way there in the game.
- Heights were read off a picture. Against NORTH_GRID they differ by 0.3 m in the middle and under 0.8 m for nine of ten points.

### What Gemini had wrong or left out
- US 34 runs right through Dover, which has a grid of about ten streets. La Moille's IL 89 begins at the south end of town and IL 92 at the north end: not one junction.
- La Moille's grain elevator is gone (by 2013). There are no tracks in La Moille, and none were found in Sublette: its bins stand on the old railroad bed. No railroad anywhere on this route.
- Allen School is at 301 Main St, 1887, and still a school. Sublette has a yearly antique tractor and toy show in March.
- From the aerial photos only, not confirmed: the two small buildings taken for the depot and caboose, and what the buildings at the edge of Dover are. His street views decide.

### Push 1: what stands in the way today
- Elm Pl (US 34) stops at -1840, -1015. Take away whatever closes it. US 34 begins exactly there and goes straight on (`straight` in `world.js`).
- I-80 is crossed at x -1717 by a bridge of its own, like the ones in `BRIDGES`. Tried: `OVER34 = { x: -1717, z: on80(-1717)[1], ux: 0.2394, uz: -0.9709, top: 6.4, flat: 22, end: 140, bank: 14 }`, at the END of `BRIDGES`. No exit there, as in life. That ground is Princeton's flat ground, not the hills, so the bridge is like Main St's (`OVERPASS`), not like IL 78's. `bank` must be 14: with 27 a pillar is put in the middle of I-80, which has no grass there, and every truck going west runs into it (tried). Steepest about 8%, as on Main St's bridge.
- `sim.js`, the line with `'edge'`: trucks may not go north of z -1880 except where `past` says so.
- `EAST_X` (-1300) in `land.js` is where the hills end. The new land needs it at about 3380 (an edge of a map square of 260 m). `upland` fades to 0 over the last 300 m, so it must lie well east of Sublette. `prairie.js` draws squares i -16 up to `EAST_X` and j from -29: Sublette needs j from about -36 (z -9360). Moving `EAST_X` also changes what is flat between x -1300 and the old edge: look at the seam along `NORTH_Z` there, and at `brink`.
- `world.js` paints Princeton's fields up to z -2100 and x -620: they overlap the new land.
- `NORTH_GRID` stops at x -1572. Take `EAST_GRID` below for x over -1572; its first column is the last of `NORTH_GRID`. The land by IL 26 must not move: prove it with `tools/same.mjs`.
- Beds: US 34 and La Moille Rd like IL 26 in `roads.js` (`north: true, pin: true`), US 34 through `northOf`. The creeks the same way. See what was tried below.
- Much more land: keep the rule that nothing is worked out until a truck comes near, and time a step with `tools/time.mjs`.
- Creek bridges, plain and low like the ones in `WATERS`: La Moille Rd over Big Bureau Creek at 1241, -5806 (ground 31 m, road about 32), US 34 over Pike Creek at about 912, -4235 (ground 27 m).
- Big Bureau Creek joins `NORTH_CREEK` where that begins, at -1707, -3115. West of US 34 the course of Pike Creek is made up, so that it stays clear of the road.

Big Bureau Creek, from the east, x and z:
`[[1628,-6229],[1543,-6275],[1462,-6203],[1444,-6108],[1446,-5932],[1422,-5879],[1342,-5827],[1226,-5804],[1152,-5716],[1109,-5655],[1039,-5634],[1051,-5586],[1002,-5546],[959,-5495],[911,-5489],[829,-5546],[722,-5571],[678,-5568],[729,-5494],[743,-5432],[820,-5345],[683,-5310],[563,-5347],[521,-5390],[497,-5346],[477,-5279],[507,-5203],[398,-5044],[271,-5054],[215,-4971],[383,-4909],[416,-4866],[327,-4806],[246,-4758],[136,-4779],[100,-4715],[87,-4624],[-36,-4618],[-187,-4618],[-336,-4638],[-412,-4593],[-393,-4545],[-445,-4455],[-495,-4388],[-495,-4317],[-589,-4303],[-643,-4324],[-641,-4199],[-699,-4067],[-603,-3982],[-550,-3911],[-569,-3804],[-667,-3901],[-814,-3873],[-864,-3755],[-841,-3673],[-916,-3645],[-1132,-3762],[-1157,-3666],[-1183,-3538],[-1269,-3560],[-1370,-3538],[-1427,-3443],[-1422,-3400],[-1576,-3297],[-1723,-3261],[-1707,-3115]]`
Pike Creek, moved up to 40 m east beside La Moille to clear the town's level ground:
`[[1879,-5154],[1793,-4907],[1582,-4858],[1463,-4948],[1343,-4797],[1316,-4600],[1250,-4540],[1185,-4382],[1178,-4213],[912,-4235],[675,-4164],[560,-4230],[440,-4330],[300,-4420],[130,-4500],[-36,-4618]]`
Heights along the roads, x,z:height in tenths of a meter above 204 m, every 100 m. In the towns the level ground decides:
`US34 -1640,-1789:204 -1622,-1887:188 -1604,-1986:158 -1580,-2082:115 -1538,-2173:94 -1480,-2254:163 -1451,-2346:191 -1446,-2446:187 -1375,-2512:200 -1276,-2522:239 -1176,-2522:214 -1076,-2523:185 -986,-2560:178 -910,-2624:174 -843,-2698:168 -776,-2772:175 -708,-2846:220 -641,-2920:242 -571,-2991:252 -497,-3058:262 -423,-3125:216 -349,-3193:204 -275,-3260:241 -201,-3327:290 -127,-3394:315 -53,-3461:285 21,-3528:295 96,-3595:285 173,-3658:296 255,-3715:258 337,-3772:271 420,-3829:314 502,-3886:298 584,-3944:292 666,-4001:282 748,-4058:281 825,-4121:298 892,-4194:297 935,-4283:294 948,-4383:274 989,-4473:264 1049,-4552:293 1049,-4651:281 1062,-4750:317 1073,-4849:314 1083,-4949:351 1102,-5047:387 1145,-5137:416 1189,-5227:401 1233,-5316:392`
`LAMOILLE_RD 1251,-5352:403 1249,-5452:377 1246,-5552:384 1244,-5652:335 1241,-5752:321 1242,-5852:347 1242,-5952:386 1241,-6052:421 1240,-6152:403 1239,-6252:423 1238,-6352:462 1236,-6452:486 1235,-6552:527 1242,-6651:548 1278,-6744:554 1303,-6839:562 1269,-6933:575 1254,-7031:575 1252,-7131:602 1251,-7231:598 1250,-7331:570 1249,-7431:613 1249,-7531:650 1248,-7631:678 1247,-7731:702 1246,-7831:711 1245,-7931:703 1244,-8031:705 1243,-8131:686 1242,-8231:683 1326,-8248:708 1426,-8249:728 1526,-8249:731 1626,-8250:738 1726,-8251:751 1826,-8252:769`

```js
// Every 200 m, in tenths of a meter above 204 m, USGS 3DEP, read off a height picture (half a meter at best). Rows go south, numbers go east, like GRID
export const EAST_GRID = { x: -1572, z: -9481, step: 200, rows: [
  [100,101,129,132,190,154,206,214,246,359,411,450,408,333,407,438,604,558,636,555,647,737,736,836], // z -9481
  [116,136,146,158,180,297,219,297,330,346,458,471,545,455,439,642,708,731,772,674,764,824,871,784], // z -9281
  [125,136,158,177,229,238,274,249,285,338,437,454,570,529,513,534,581,622,706,797,815,861,831,910], // z -9081
  [140,161,185,208,216,255,316,341,412,378,446,561,521,639,596,574,665,726,823,810,837,859,859,874], // z -8881
  [146,174,243,226,341,423,478,491,546,628,615,626,611,647,734,750,605,676,722,748,759,810,819,759], // z -8681
  [140,274,362,274,296,361,457,514,594,698,744,716,711,614,664,719,738,724,701,743,770,768,751,706], // z -8481
  [195,243,349,349,479,568,632,689,729,776,802,823,751,681,704,731,738,767,759,772,728,715,705,675], // z -8281
  [222,278,366,513,639,693,699,723,754,796,816,796,747,689,699,701,735,775,739,710,692,688,681,628], // z -8081
  [279,333,439,416,633,633,716,814,862,810,779,739,706,673,704,712,733,719,694,704,684,641,628,566], // z -7881
  [408,424,518,523,538,721,744,756,744,759,663,682,642,655,697,678,694,661,644,662,633,600,602,551], // z -7681
  [535,459,607,677,683,759,721,728,699,665,653,624,653,696,630,620,637,660,559,604,586,559,530,478], // z -7481
  [574,627,738,726,720,699,649,670,674,622,566,637,651,613,566,605,610,576,558,532,505,522,457,517], // z -7281
  [675,764,743,698,663,617,607,585,596,551,576,628,572,524,571,615,572,527,542,523,484,427,475,551], // z -7081
  [818,773,691,628,628,607,535,571,534,526,613,639,542,531,560,562,533,498,489,457,412,464,505,537], // z -6881
  [810,749,640,542,572,548,499,527,458,550,613,522,477,559,555,505,473,488,431,386,402,486,487,446], // z -6681
  [677,615,576,513,494,532,493,417,476,571,530,472,523,523,498,411,454,391,412,436,464,441,468,528], // z -6481
  [579,543,538,457,506,484,388,447,496,519,448,480,521,511,444,367,386,366,429,471,387,396,469,490], // z -6281
  [526,524,436,490,465,452,384,458,508,427,402,503,493,422,406,317,337,388,471,389,397,477,432,507], // z -6081
  [488,449,409,370,418,334,447,467,459,379,463,500,399,362,373,317,433,442,369,376,453,516,541,551], // z -5881
  [407,431,410,407,401,349,408,445,362,456,491,435,374,354,321,405,425,363,375,422,429,536,478,596], // z -5681
  [353,387,386,309,368,326,359,329,398,469,409,382,319,325,382,419,350,388,408,438,499,449,442,551], // z -5481
  [276,343,302,338,316,348,330,429,427,407,308,277,359,376,372,338,317,384,396,489,433,403,446,499], // z -5281
  [288,304,253,291,277,312,371,391,427,234,237,368,358,371,353,347,349,395,399,418,387,389,422,438], // z -5081
  [227,265,214,229,267,296,377,287,387,286,210,334,373,315,288,378,410,478,413,381,404,383,380,358], // z -4881
  [228,269,176,210,254,277,173,180,236,300,288,323,306,280,346,442,460,378,411,388,400,341,307,285], // z -4681
  [239,226,159,222,231,279,209,336,204,255,223,266,260,289,344,382,333,357,392,333,340,307,272,218], // z -4481
  [170,165,217,237,237,186,294,408,313,328,289,246,253,348,390,368,382,366,292,272,278,243,217,191], // z -4281
  [146,198,224,236,210,170,223,409,329,279,261,253,297,365,306,390,378,308,339,234,219,148,159,164], // z -4081
  [157,136,174,171,98,116,227,333,331,318,325,304,330,277,292,357,383,303,246,264,147,116,108,151], // z -3881
  [146,116,138,116,191,187,202,330,356,262,227,318,272,305,234,283,379,277,259,168,167,119,85,94], // z -3681
  [109,35,132,160,165,176,186,300,268,216,224,241,204,213,206,188,300,198,190,153,173,81,149,145], // z -3481
  [119,129,110,142,144,165,223,254,200,179,166,214,162,213,254,331,306,243,127,92,162,89,146,142], // z -3281
  [133,148,149,181,184,215,246,223,194,108,211,149,192,253,284,294,215,200,158,142,59,81,119,131], // z -3081
  [141,164,205,229,226,204,166,206,151,171,231,182,244,226,226,169,139,118,59,56,130,141,139,88], // z -2881
  [125,169,197,193,176,148,109,46,81,165,164,200,238,193,123,109,113,72,52,133,134,129,104,64], // z -2681
  [154,228,194,157,141,135,101,110,163,167,119,137,184,242,87,127,116,27,98,115,101,107,44,73], // z -2481
  [146,200,133,124,142,72,60,130,114,112,108,198,209,114,36,74,16,60,86,81,61,19,53,56], // z -2281
  [115,109,119,87,91,67,122,72,112,117,164,181,154,99,29,-3,9,66,49,54,13,38,40,18], // z -2081
  [201,117,113,92,61,-24,2,55,109,166,152,127,48,40,29,56,23,37,17,-11,-19,19,20,-14], // z -1881
  [159,117,124,55,78,-26,46,66,73,168,94,98,21,-34,27,53,13,-2,-15,17,14,2,-18,1], // z -1681
  [128,108,70,94,58,-51,61,19,66,137,63,12,-45,61,57,32,28,-66,6,23,14,2,-33,-24], // z -1481
] };
```

### The facts
Tried January 2, 2027 in a scratch copy with all four files, `EAST_X` at 3380, `EAST_GRID`, the beds and the bridge, but without the creeks: `city`, `towns`, `fuel`, `signs` and `hitch` pass, and a trailer makes every turn. All 600 trips were driven once with the wrong bridge, and only the ones going west on I-80 from Pine Hollow failed. With the right bridge those were driven again with all trips to and from both new depots (88 trips, those beyond Geneseo left out): every one arrives. Untried: creeks, pictures, frame rate, every other test.

`public/east.js`, push 1. Add signs (US 34 EAST, DOVER, LA MOILLE, creeks) there, and a "Road ends" barrier at the last point of La Moille Rd until push 3:
```js
// US 34 from Princeton and La Moille Rd
import { sign } from './citykit.js';
export const US34 = [[-1840,-1015],[-1818,-1100],[-1772,-1240],[-1717,-1463],[-1662,-1686],[-1632,-1830],[-1590,-2060],[-1530,-2190],[-1459,-2280],[-1452,-2330],[-1449,-2413],[-1445,-2455],[-1411,-2490],[-1374,-2513],[-1340,-2521],[-1264,-2522],[-1196,-2522],[-1135,-2522],[-1050,-2524],[-950,-2580],[-598,-2967],[137,-3633],[780,-4080],[880,-4170],[935,-4280],[950,-4400],[1006,-4503],[1052,-4556],[1049,-4590],[1046,-4624],[1068,-4800],[1085,-4965],[1095,-5020],[1103,-5053],[1251,-5352]];
export const LAMOILLE_RD = [[1251,-5352],[1241,-5771],[1243,-5886],[1235,-6577],[1237,-6639],[1299,-6796],[1305,-6826],[1300,-6855],[1264,-6945],[1253,-7041],[1242,-8247],[1607,-8250],[1827,-8252]];
export const EAST = { name: 'US 34', road: true, places: { 'US 34 by Dover': [-598,-2967], 'La Moille Rd': [1235,-6577] }, streets: [['US 34', US34, 'highway', { town: null, r: 90, over: 'I-80' }], ['La Moille Rd', LAMOILLE_RD, 'highway', { town: null, r: 60 }]], signs: [] };
```
`public/dover.js`, push 2:
```js
// Dover, IL. e: meters east, n: meters north of US 34 at East St, half size
import { lot, sign } from './citykit.js';
const PI = Math.PI, E = PI / 2, W = -PI / 2;
export const DOV = { x: -1196, z: -2522 }; // US 34 at East St (County Road 27)
const o = (e, n) => [DOV.x + e, DOV.z - n], os = l => l.map(p => o(...p));
const xz = ([x, z]) => ({ x, z }), mark = (kind, [x, z], h, w, d, cx, cz, more = {}) => ({ kind, x, z, h, w, d, cx, cz, ...more });
export const DOVER = {
  name: 'Dover', village: true, labels: [['DOVER', DOV.x + 130, DOV.z + 150]],
  places: { 'downtown Dover': o(-66, 1) }, area: [DOV.x - 280, DOV.x + 90, DOV.z - 60, DOV.z + 260],
  streets: [
    ['East St', os([[1, 80], [0, 0], [0, -62], [0, -123], [1, -185], [1, -243], [1, -320]]), 'street', { r: 20 }],
    ['South St', os([[-263, -242], [-177, -243], [-63, -242], [1, -242]]), 'street', { r: 20 }],
    ['Adams St', os([[-253, -195], [-177, -184], [-64, -184], [1, -183]]), 'street', { r: 20 }],
    ['Central St', os([[-252, -124], [-177, -123], [-65, -123], [0, -123], [63, -123]]), 'street', { r: 20 }],
    ['Washington St', os([[-240, -64], [-177, -63], [-67, -63], [0, -62], [61, -61]]), 'street', { r: 20 }],
    ['Marion St', os([[-178, -9], [-177, -63], [-177, -123], [-177, -184], [-177, -243]]), 'street', { r: 20 }],
    ['Main St', os([[-68, 0], [-67, -63], [-65, -123], [-64, -184], [-63, -242]]), 'street', { r: 20 }],
    ['Illinois St', os([[61, 0], [61, -61], [63, -123]]), 'street', { r: 20 }],
  ],
  pads: [{ x: DOV.x - 95, z: DOV.z + 120, w: 205, d: 215, fade: 110 }],
  depots: [], stops: [], rows: [],
  marks: [
    mark('church', o(-34, -145), W, 10, 20, 12, 15), mark('hall', o(-45, -25), W, 14, 20, 14, 15, { name: 'POST OFFICE' }),
    mark('green', o(-198, -37), 0, 0, 0, 9, 9), mark('green', o(-88, -93), 0, 0, 0, 16, 20), mark('graves', o(-28, -213), 0, 0, 0, 22, 18),
  ],
  signs: [sign(['DOVER', 'Illinois'], { x: -1547, z: -2119 }, -0.43, 6, 2.6, 1.8), sign(['DOVER', 'Illinois'], xz(o(110, 15)), E, 6, 2.6, 1.8)],
};
```
`public/lamoille.js`, push 2:
```js
// La Moille, IL. e: meters east, n: meters north of US 34 at IL 92, half size
import { sign } from './citykit.js';
const PI = Math.PI, E = PI / 2, W = -PI / 2;
export const LAM = { x: 1251, z: -5352 }; // US 34 at IL 92 and La Moille Rd
const o = (e, n) => [LAM.x + e, LAM.z - n], os = l => l.map(p => o(...p));
const xz = ([x, z]) => ({ x, z }), mark = (kind, [x, z], h, w, d, cx, cz, more = {}) => ({ kind, x, z, h, w, d, cx, cz, ...more });
export const LA_MOILLE = {
  name: 'La Moille', labels: [['LA MOILLE', LAM.x + 190, LAM.z + 450]],
  places: { 'downtown La Moille': o(-165, -365), 'north La Moille': o(-60, -120) }, area: [LAM.x - 470, LAM.x + 60, LAM.z - 60, LAM.z + 820],
  streets: [
    ['IL 92', os([[-240, 2], [-150, 2], [0, 0]]), 'highway', { r: 30 }],
    ['IL 89', os([[-199, -796], [-172, -843], [-159, -868]]), 'highway', { r: 40 }],
    ['2600 North Ave', os([[-199, -796], [-148, -793], [-68, -793]]), 'street', { r: 20 }],
    ['Park Ave', os([[-68, -793], [-83, -650], [-90, -549]]), 'street', { r: 20 }],
    ['Cottage Ave', os([[-201, -618], [-80, -620]]), 'street', { r: 20 }],
    ['Washington St', os([[-381, -509], [-173, -529.5], [-131, -538], [-90, -549]]), 'street', { r: 20 }],
    ['Franklin St', os([[-283, -429], [-183, -443], [-123, -450], [-73, -458]]), 'street', { r: 20 }],
    ['Martin St', os([[-480, -388], [-376, -388], [-272, -388], [-166, -386.5], [-116, -386], [-64, -385.5]]), 'street', { r: 20 }],
    ['Railroad St', os([[-376, -333], [-160, -332], [-115, -331], [-67, -329]]), 'street', { r: 20 }],
    ['Clark St', os([[-381, -509], [-376, -388], [-376, -333]]), 'street', { r: 20 }],
    ['Broad St', os([[-131, -537], [-123, -450], [-116, -386], [-115, -331]]), 'street', { r: 20 }],
    ['Canal St', os([[-90, -549], [-73, -458], [-64, -385.5], [-67, -329]]), 'street', { r: 20 }],
  ],
  pads: [{ x: LAM.x - 86, z: LAM.z + 87, w: 176, d: 207, fade: 110, at: 34.3 }, { x: LAM.x - 258, z: LAM.z + 575, w: 252, d: 305, fade: 110, at: 34.3 }], // two pieces: Big Bureau Creek runs close to the northwest corner
  depots: [{ id: 'pike', name: 'Three-Way Ag Transfer', ...xz(o(-110, 1)), h: PI, color: 0x3f6b3a, nearer: true, loads: ['Livestock feed', 'Fence posts', 'Tractor parts', 'Seed corn'] }],
  stops: [{ id: 'clover', name: 'Cloverfield Rest & Fuel', ...xz(o(-83, -166)), h: -2.03, color: 0x4a7a3c, snack: 'Clover Honey Bar', meal: 'Green Hill Pot Roast' }],
  rows: [[o(-141, -362), W, 2], [o(-191, -359), E, 3]],
  marks: [
    mark('redbrick', o(-152, -508), W, 18, 20, 14, 12), mark('green', o(-151, -474), 0, 0, 0, 14, 17),
    mark('depot', o(-262, -360), 0, 18, 8, 12, 8), mark('caboose', o(-231, -360), 0, 10, 3, 8, 5),
    mark('graves', o(-41, -497), 0, 0, 0, 20, 20), mark('field', o(-28, -410), 0, 0, 0, 22, 18), mark('church', o(-255, -560), PI, 10, 20, 12, 15),
  ],
  signs: [sign(['LA MOILLE', 'Illinois'], xz(o(18, 110)), PI, 6, 2.6, 1.8), sign(['LA MOILLE', 'Illinois'], xz(o(-225, -880)), 0, 6, 2.6, 1.8)],
};
```
`public/sublette.js`, push 3:
```js
// Sublette, IL. e: meters east, n: meters north of US 52 at Main St, half size
import { sign } from './citykit.js';
const PI = Math.PI, E = PI / 2, W = -PI / 2;
export const SUB = { x: 2261, z: -8252 }; // US 52 at Main St
const o = (e, n) => [SUB.x + e, SUB.z - n], os = l => l.map(p => o(...p));
const xz = ([x, z]) => ({ x, z }), mark = (kind, [x, z], h, w, d, cx, cz, more = {}) => ({ kind, x, z, h, w, d, cx, cz, ...more });
export const SUBLETTE = {
  name: 'Sublette', labels: [['SUBLETTE', SUB.x - 330, SUB.z + 190]],
  places: { 'downtown Sublette': o(-95, 0), 'US 52 in Sublette': o(-117, 102) }, area: [SUB.x - 450, SUB.x + 250, SUB.z - 290, SUB.z + 220],
  streets: [
    ['US 52', os([[-490, 373], [-338, 269], [-117, 102], [0, 0], [48, -42], [173, -173], [290, -298]]), 'highway', { r: 40 }],
    ['Main St', os([[-434, 0], [-323, 0], [-236, 0], [-138, 0], [-92, 0], [-29, 0], [0, 0], [26, 0], [96, 0], [173, 0], [250, 0]]), 'main', { r: 20 }],
    ['Inlet St', os([[-434, 0], [-434, 51], [-434, 101], [-435, 150], [-436, 204], [-440, 262], [-456, 350]]), 'street', { r: 20 }],
    ['Virginia St', os([[-434, 51], [-282, 51], [-237, 51.5], [-191, 52], [-134, 52]]), 'street', { r: 20 }],
    ['Santee St', os([[-434, 101], [-323, 101], [-280, 101], [-191, 102]]), 'street', { r: 20 }],
    ['Gardner St', os([[-435, 150], [-328, 151], [-242, 151]]), 'street', { r: 20 }],
    ['Public St', os([[-436, 204], [-329, 204]]), 'street', { r: 20 }],
    ['Cook St', os([[-323, 101], [-323, 151]]), 'street', { r: 20 }],
    ['Hale St', os([[-280, 0], [-280, 51], [-280, 101]]), 'street', { r: 20 }],
    ['Center St', os([[-236, 0], [-237, 51.5]]), 'street', { r: 20 }],
    ['Snyder St', os([[-191, 0], [-191, 52], [-191, 102]]), 'street', { r: 20 }],
    ['Richmond St', os([[-61, 0], [-134, 52], [-191, 102], [-242, 151]]), 'street', { r: 20 }],
    ['Reeve St', os([[-138, 0], [-134, 52]]), 'street', { r: 20 }],
    ['N Front St', os([[-30, 26], [-31, 52], [-31, 102], [-31, 162], [-31, 250]]), 'street', { r: 20 }],
    ['W Santee St', os([[-117, 102], [-92, 102], [-31, 102]]), 'street', { r: 20 }],
    ['Seymore St', os([[-31, 162], [-61, 163], [-100, 176], [-163, 177]]), 'street', { r: 20 }],
    ['Marvin St', os([[-78, 102], [-82, 139], [-80, 169]]), 'street', { r: 20 }],
    ['E Virginia St', os([[-31, 52], [25, 52], [27, 101]]), 'street', { r: 20 }],
    ['S Front St', os([[-29, 0], [-29, -50], [-29, -116], [-29, -149], [-28, -290]]), 'street', { r: 20 }],
    ['First St', os([[-152, -51], [-92, -51], [-29, -50]]), 'street', { r: 20 }],
    ['Third St', os([[-152, -150], [-92, -150], [-29, -149]]), 'street', { r: 20 }],
    ['West St', os([[-152, 0], [-152, -51], [-152, -150]]), 'street', { r: 20 }],
    ['John St', os([[-92, 0], [-92, -51], [-92, -150]]), 'street', { r: 20 }],
    ['1st St', os([[-29, -116], [21, -68], [48, -42], [96, 0]]), 'street', { r: 20 }],
    ['Poplar St', os([[52, 0], [72, -20], [119, -73]]), 'street', { r: 20 }],
    ['2nd St', os([[95, -91.3], [119, -73], [140, -54], [96, 0]]), 'street', { r: 20 }],
  ],
  pads: [{ x: SUB.x - 110, z: SUB.z - 10, w: 410, d: 385, fade: 110 }],
  depots: [{ id: 'silver', name: 'Silver Silo Grain Co.', ...xz(o(205, -207)), h: -0.79, color: 0x7d8790, nearer: true, loads: ['Seed corn', 'Soybeans', 'Sweet corn', 'Livestock feed'] }],
  stops: [], rows: [[o(-122, -23), PI, 2], [o(-61, -23), PI, 3]],
  marks: [
    mark('binrow', o(-88, 50), -0.72, 40, 8, 22, 6), mark('binpair', o(-2, -34), -0.72, 34, 12, 18, 7),
    mark('church', o(134, -22), PI, 10, 20, 12, 15), mark('graves', o(222, -27), 0, 0, 0, 33, 16, { name: 'CEMETERY', wide: 66, long: 32 }),
    mark('field', o(-180, -120), 0, 0, 0, 22, 19), mark('hall', o(-172, -73), E, 14, 20, 14, 12, { name: 'COMMUNITY CENTER' }), mark('church', o(-259, 24), PI, 10, 20, 12, 15),
  ],
  signs: [sign(['SUBLETTE', 'Illinois'], xz(o(-475, 16)), W, 6, 2.6, 1.8)],
};
```

### Pushes 2 and 3: what to know
- `CITIES` gets `EAST`, then `DOVER`, `LA_MOILLE`, `SUBLETTE`, in that order, at the end.
- Dover has no depot. `village: true` in its facts says so, and `tests/city.mjs` must allow it: `(c.village || c.depots?.length)`. Say so to him, it is a change of a test.
- `nearest.mjs` counts gas stations twice: one more in both (push 2).
- By road: Main Street Market to the La Moille depot 7.5 km, to Sublette 11.6. La Moille to Sublette 4.3. Both depots are `nearer: true`, so Princeton boards keep 3 long hauls of 8.
- In La Moille the marks `redbrick`, `depot` and `caboose`, and in Sublette `binrow`, `binpair`: the bins exist (Kasbeer). `redbrick`, `depot` and `caboose` need a drawing in an art file. Allen School: 1887, two floors, red brick in the plan until his pictures say otherwise. The old depot is small, the caboose wooden and from the 1880s.
- Left out in La Moille: High, Church, Locust, Howard, Gurney, Sheldon, Hubbard, Elm, Dayton, Burnett, 1st, 2nd, 3rd, Cemetery St and Wade Dr. In Dover: Pearl, High St, Park Ave. In Sublette only Chestnut St (a lane beside the bins, a trailer cannot turn into it), Prairieview St and Keith Arthur St.
- Moved a little in Sublette so a trailer makes the turns: N Front St begins at US 52, Richmond St ends on Main St 30 m west of S Front St and runs on to Gardner St.
- The pads of La Moille stay clear of Big Bureau Creek in the northwest and Pike Creek in the east. Do not make them wider.
- Made-up names only. Depots: Three-Way Ag Transfer, Silver Silo Grain Co. Truck stop: Cloverfield Rest & Fuel. Shops: Hearth & Grain Bakery, Old Depot Antiques, Sunnyside Hardware, Maple Leaf General Store, Red Roof Diner, Creekside Tire & Wrench. In Sublette a shop window with toy tractors.

### Push 4: IL 92, measured
It leaves Ohio at the end of its IL 92 (-2416, -5747) and joins the west end of La Moille's (1011, -5354). In life, x and z:
`[[-2615,-5746],[-1827,-5751],[-1230,-5747],[-1135,-5763],[-831,-5768],[493,-5765],[537,-5752],[575,-5726],[865,-5394],[904,-5371],[947,-5362],[1251,-5352]]`
It crosses Masters Fork at about -673, -5768 (32 m, road about 36) and Big Bureau Creek near 777, -5495 (30 m, road about 43: the deep one).
