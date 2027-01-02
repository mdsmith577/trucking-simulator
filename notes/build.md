# Adding a new city, or a new piece of map, with little usage

Rewritten January 1, 2027 for the city kit (version 59). Read this first, then search the other notes only for what it names. A city is one file of facts. The game and most tests read it by themselves. A made-up city was built this way to try it out: 3 files, and the tests caught every mistake made on purpose.

## The files of a new city
| File | What goes in |
|---|---|
| `public/NAME.js` | All facts. Copy the shape of `DAVENPORT` at the end of `davenport.js` |
| `public/cities.js` | One import, and the city at the END of `CITIES` |
| `public/sw.js` | `"NAME.js"` in the list (and every other new file) |
| `public/NAMEart.js` and `cityart.js` | Only for landmarks: a drawing function, put in `ART`. Example: `riverroad.js` |
| `public/help.js` | A card on the features page. The number of depots counts itself |
| `tools/pics.mjs` and `public/pics` | The picture for that card |
| `public/version.js` | `VERSION`, `DATE` and `APP` up |
| `public/north.js` | Only a road, no town: an entry with `road: true` has just `streets`, `places` and `signs`. `tests/city.mjs` skips the rules for towns. A road through hills also needs a bed in `roads.js` (search `north: true`) |
| `server/index.js` | `MAP` up by one: new boards |
| `notes` | `map.md`, `open.md`, `roadmap.md` |

**Checking a map from here** (January 2, 2027): U.S. Census TIGERweb gives street lines as numbers in the cloud browser (`tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer/8/query`, layer 6 for highways, 9 for railroads), USGS 3DEP `exportImage` with a Stretch rule gives a height picture, and USGS NHD the creeks. Overpass and the OpenStreetMap API refuse. Bridges over I-80 near Princeton need `bank: 14`, like `OVERPASS`: with more, a pillar stands in the lanes.

Only when the city needs it: an exit on I-80 (`roads.js`, `west.js`, copy Exit 27: search `EXIT27`), a river, a big bridge. Those are Opus work.

**Never change the order of `CITIES`, or of anything in `SITES`, `PUMPS` or the roads.** The order decides the loads on every board. New things go at the end.

## What can be in a facts file
x grows to the east, z grows to the SOUTH, in meters. Angles: 0 faces south, `Math.PI` north, `Math.PI / 2` east, `-Math.PI / 2` west. Only import from `citykit.js`, never from `roads.js`, `land.js` or `sim.js` (they read the facts, so that would go in a circle).

Needed:
- `name`. Also the `town` of its streets.
- `labels: [['NAME', x, z]]`: on the full map, a little beside the city.
- `places: { 'downtown Name': [x, z] }`: on a road. The free drive test goes there.
- `area: [west, east, north, south]`: the built-up part. Traffic slows down there and no fields are planted. (Davenport has none yet, see `open.md`.)
- `streets: [[name, [[x, z], ...], kind, more]]`. kind: `street`, `main` or `highway`. Use `{ r: 20 }` in a grid, or a trailer cannot make the corners. Streets join where their lines meet or cross. The road that only leads to the city is a line of its own with `{ town: null }`: it may have hills.
- `pads`: level ground under every street and yard, `lot(u0, u1, v0, v1, x, z, turn, fade)` from `citykit.js`. u runs east and v south from x, z when turn is 0. Without a height it takes the one of the ground there. By the river: `level([...], LOW)`.
- `depots: [{ id, name, x, z, h, color, loads }]`. x, z: on the road. h: the way from the road into the yard. At least 3 loads. The id is short, new, and stays for ever. The yard is made by itself: from 43 m on one side to 108 m on the other (the side with the spot for car haulers), and 90 m deep. `nearer: true`: it counts as one of the nearer towns. Without it, it shares the one place a board has for the far cities.

If wanted:
- `stops: [{ id, name, x, z, h, color, snack, meal }]`: truck stops, 62 m to each side and 88 m deep.
- `rows: [[[x, z], h, n, names]]`: n shops side by side. names, if wanted: one for each, over the door. Put the middle about 23 m from the middle of the street, h facing it.
- `towers: [[x, z, width, height, depth, color]]` and `paving: [[x, z, width, depth]]`: plain buildings and the pavement under a block. In a block of 61 m, up to 35 m wide.
- `marks`: churches, schools, parks and the like. The kinds are in `MARKS` in `towns.js`.
- `signs: [sign([rows], { x, z }, h, width, height, up, color)]`: h is the way it faces. `highwaySigns: [[rows, x, way, width, height, up, out]]`: beside I-80, way 1 for trucks going east, -1 for going west.
- `homes` and `trees` of its own. `streetHomes: false`: no homes along its streets by themselves.
- `rails: [line]`: a railroad.
- `inside(x, z)` and `drive(x, z)`: only for a city where trucks may not go everywhere, as by the river. inside: is this in the city at all? drive: may a truck be here? **Every street and yard must be in drive, or there is an invisible wall.** Use `gap` and `inYard` from `citykit.js`. Without these two a truck may go anywhere on level ground, and `towers` are solid by themselves.
- `under(x, z)`, only with `inside`: 0 to 1, under a bridge where the camera must come down.

## The order that works
1. Facts file, `cities.js`, `sw.js`. Nothing else yet.
2. `node --import ./tests/quiet.mjs tests/city.mjs`: one second. It says what is wrong and where. Fix until it passes.
3. `RULES=1 node tests/towns.mjs`, then `fuel`, `signs`, `hitch`, `streets`, `help`. `towns` finds shops on a road and corners that are too tight, `fuel` a depot too far from the pumps.
4. `node tools/same.mjs FOLDER` (how is at the top of that file): what was there before must not have moved. MOVED is right for lists that grew (roads, crossings, depots, truck stops, cargo, boards, distances, directions, signs, shops, level places, food). MOVED is wrong for landmarks, railroad crossings, river, pillars, ground in the cities, and scenery HOUSES unless the city has homes.
5. `node tests/trips.mjs` once (about 7 minutes here), then `routes`, `speech`, `guide`: one second each.
6. Landmarks. Then one sheet of pictures with `tools/look.mjs`: day, night, rain, from the cab.
7. A rules test of its own only for what is special, like `downtown.mjs`, listed in `run.mjs`. Everything ordinary is in `city.mjs`.
8. Help card, its picture, versions, notes. Push to the test branch.

If the picture tests (`towns`, `geneseo`, `cities`, `moline`) get near 15 minutes, the new city needs its own file like `tests/moline.mjs`.

## Finds the new city by itself
`trips`, `routes`, `speech`, `guide`, `city`, `towns`, `fuel`, `nearest` (but raise its two counts of gas stations when a truck stop is added), `free`, `thumb`, `thumb2`, `help`, `cars`, the picture tests and `signs`. Nothing to add there.

## What is not in the kit
Moline's streets, its two levels, Exit 2 and the Mississippi are one of a kind and stay in `moline.js`, `arches.js`, `land.js`, `river.js` and `signs.js`. Of Moline only the depots, shops, landmarks, level ground and names go through `cities.js` (`MOLINE_KIT`). Do not copy Moline. River Dr up to downtown Davenport (`RIVER_67`) keeps its own line in `roads.js`, because its place in the order of roads must not change. The older towns from Wyanet to Geneseo are in `towns.js` and `west.js`.

## Using little
What costs usage is reading, not testing: long lines, whole files and many pictures.
- Never print `heights.js`, `west.js`, `moline.js` or `main.js` whole. Use `grep -n NAME file | cut -c1-300`.
- Cut every line (`cut -c1-300`) and every list (`head`). One sheet of pictures per round, and only the views that changed.
- Wait for the tests with `tools/results.sh` and nothing else.
- On the water or on a bridge use `land.at` in a drawing. `at` adds the height of the ground, and things sink in.
