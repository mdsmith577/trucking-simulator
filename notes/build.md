# Building a new piece of map with little usage

Written January 1, 2027 after River Dr (version 55). Read this first for any new road, town or depot, then search the other notes only for what it names.

## What used the most in that chat
Reading, not testing. The tests on GitHub cost almost nothing while they run. What costs is text and pictures that stay in the chat: whole files with very long lines (the height table in `west.js` alone is most of its 61,000 characters), 12 to 16 pictures at a time, and a second look at things that were already known.
- Never print `west.js` or `moline.js` whole, they have very long lines: (the height tables `GRID` and `CITY_GRID` are in `heights.js`: never print that one). Use `grep -n NAME file | cut -c1-300`.
- Cut every line (`cut -c1-300`) and every list (`head`). `main.js` is 285,000 characters: search it only.
- One sheet of pictures per round, and only the views that changed.
- Wait for the tests with `tools/results.sh` and nothing else.

## Where a new road or depot has to go
1. Facts in a file of its own without imports, like `davenport.js`: the line of the road, level ground, tracks, shore, yard.
2. `roads.js`: a `street(...)` at the end of the list, before US 6 east. A railroad goes into `lie`.
3. Level ground: `CITY_PADS` in `moline.js` (near the cities) or `PADS` in `towns.js`.
4. In Iowa: where trucks may go, `ashore67` in `davenport.js`. Forgotten, it is an invisible wall.
5. Depot: `SITES` in `sim.js` with `wide(out(...))`, its loads in `CARGO` and its place in `FURTHEST` in `loads.js`. Truck stop: `PUMPS` in `sim.js`, and its snack in `costs.js`.
6. Scenery: a drawing file called from `world.js`. `at` adds the height of the ground. For a height of its own (on the water, on a bridge) use `land.at`, or it sinks into the ground.
7. Shops: `ROWS` in `towns.js`. Signs: `signs.js`. Town name on the map: `drawAtlas` in `main.js`. New files: `sw.js`.
8. Words: `help.js` (features page, tutorial, number of depots), a picture in `tools/pics.mjs`.
9. `VERSION`, `DATE`, `APP` in `version.js`, `MAP` in `server/index.js`.
10. Tests that name depots or places: `towns`, `fuel`, `nearest` (number of depots), `free` (`PLACES`), and a rules test for the new piece like `river.mjs`, listed in `run.mjs`.

## The quickest order
1. Facts, road and ground. Check with a small script: level, dry, distances.
2. The rules tests that are quick and find the most: `river`, `bridge`, `signs`, `hitch`, `fuel`, `help`, then `routes` once (it found the only real bug of version 55).
3. Drawing, then one sheet of pictures.
4. Push to the test branch. Pictures and preview while it runs.
