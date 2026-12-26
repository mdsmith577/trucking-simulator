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
- The owner has approved pushes that change only this file, without asking each time. Every other push still needs a yes.

## Private preview
A one-player copy at https://claude.ai/artifact/9r8QqkoXSSTy4E4vVw8jUY for trying changes before they go live. To refresh it, republish that artifact with the files in `public`, except `sw.js`, the manifest and the icons, with two changes: remove the manifest, icon, app and service worker lines from the head of `index.html`, and set `window.TAMARACK_PREVIEW = 'market';` in `config.js` (the depot to start at). Never commit those two changes.

## Decisions so far
- 3D, light daytime look, sim-lite driving. The truck's speed feels right; leave it alone.
- Backing up shows guide lines by default (Easy, Guide lines and Pro levels).
- Everything in a company is shared and visible to its drivers: money, loads, stats, log. Either driver can spend any amount.
- Nothing is lost by being away. Playing alone always works.
- The region is made up, with some towns modeled on real ones. Princeton, IL is first. All towns are open from the start.

## Built
- Phase 1: driving, docking, pay, three depots on the Tamarack Loop.
- Phase 2: shared company with an 8-character code, live trucks, shared board, horn that fades to silence at 900 m, CB messages, away summary, offline finish.
- Map: Princeton at half scale (Main St, both downtowns, courthouse square, 7th to 10th St, I-80 Exit 56 with overpass, US 6, IL 26, Timber Ridge), four Princeton depots, turn-by-turn directions, full-screen map.

## Tested on real phones
- Two people driving together in real time works (December 26, 2026).

## Not confirmed yet
- How smoothly it runs on an iPhone in the busiest spots: downtown Princeton and Timber Ridge.

## Ideas agreed for later
- More towns, with different scenery between them: mountains, pine forest, coast, desert, snow, big bridges, one larger city.
- Relay loads (one drops a trailer, the other finishes), split orders, weekly contracts, convoys, oversize loads with an escort, rescues.
- Fuel, truck purchases and upgrades, driver licenses, company tiers, notifications, traffic, weather, night.

## How it fits together
- `public/sim.js` truck physics, depots, docking, collisions. No graphics.
- `public/roads.js` road network, nearest road, routes, the overpass. `public/scenery.js` buildings, trees, what is solid. `public/world.js` draws both.
- `public/loads.js` cargo, boards and pay, shared by phone and server. `public/net.js` live link and smoothing. `public/main.js` everything else on the phone.
- `server/index.js` one Cloudflare Durable Object per company. It owns money and loads; each phone owns its own truck position.
- Distances are game meters. Miles on screen are 4x the real distance. x is east, z is south. Princeton's zero point is Main and Peru.

## Easy to break
- Changing depots or roads: raise `MAP` in both `public/main.js` and `server/index.js` so boards refresh and both phones reload.
- Adding a file to `public`: also add it to the list in `public/sw.js`.
- Keep the saved-game keys that start with `tamarack-haul-1`, or players lose progress.
- The name in `wrangler.jsonc` must stay `trucking-simulator`.
- Company data must survive every update. Test an upgrade from the live version when the server changes.
- Leave room for trailers on tight corners. Cul-de-sacs need a paved circle.
- Princeton's streets come from OpenStreetMap; keep the credit on the map screen.

## Before every push
1. `node tests/routes.mjs` and `node tests/streets.mjs`: no FAIL lines.
2. `npx wrangler dev --port 8787`, then `node tests/two-phones.mjs`: ALL PASSED. Install playwright outside the repository or with `npm i --no-save playwright`.
3. `npx wrangler deploy --dry-run`.
4. After pushing, confirm the Cloudflare check succeeds and the live address serves the change.
