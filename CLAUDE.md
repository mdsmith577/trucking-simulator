# Tamarack Haul: project notes

A co-op 3D semi-truck delivery game for two players on iPhones, added to the Home Screen from Safari.
Live at https://trucking-simulator.mike-sandbox-dev.workers.dev. Read this file before changing anything, and update it when a decision or feature changes.

**HISTORY.md** holds what is finished: every shipped feature, the owner's decisions and numbers for each, what was tested on real phones, and the finished parts of the roadmap. Do not read it whole. Before changing a feature, search it for that feature (`grep -n -i cornhole HISTORY.md`). Where this file says "See Built", "Roadmap decisions" or "Tested on real phones" and it is not here, it is there.

## Working rules
- Work only in this repository.
- Say what will change and get the owner's yes before every push. A push to `main` goes live automatically through Cloudflare.
- Show a preview or screenshots before a big visual change goes live.
- This repository is public, and stays public (the owner, December 30, 2026). Never commit company codes, keys or personal details.
- The game must not depend on Claude, and players never need an account.
- One chat per feature, inside the "Tamarack Haul" Claude project.
- Keep this file current automatically. The owner should never have to ask. Whenever something is decided, built, tested or learned, update it: in the same push as the feature, or on its own if nothing else is going up. Mention the update in one line.
- Every new feature must also be added to the tutorial (a lesson, or a step in one, when a player has to learn it) and to the features page, in the same push (decided December 27, 2026). `tests/help.mjs` fails when a button, screen, switch or load type is missing from `help.js`, or when the game changed and `VERSION` in `version.js` did not go up.
- No yes is needed to push to a branch named `test/...`, or to push only `CLAUDE.md`, `HISTORY.md` and `notes` to `main` (the owner's answer, December 30, 2026: yes, "just keep me in the loop"). Tell him each time in a line. Every other push to `main` still needs his yes.
- When a feature ships: its line under Built and his decisions go in `HISTORY.md`. Here go only rules, open questions, what is easy to break and what is next.

- Keep looking for faster and better ways to build, test and organize the game as it grows (asked for December 29, 2026). When you see one, tell the owner, with a proposal or a few options to weigh, and wait for his choice before doing it.
- Changes to how the game is built, tested or organized are tested for breakage like a feature. Write down what changed, why, and what it means for later work.

## Private preview
A one-player copy at https://claude.ai/artifact/9r8QqkoXSSTy4E4vVw8jUY for trying changes before they go live. To refresh it, republish that artifact with the files in `public`, and the pictures in `public/pics`, except `sw.js`, the manifest and the icons, with two changes: remove the manifest, icon, app and service worker lines from the head of `index.html`, and add `window.TAMARACK_PREVIEW = 'seed';` to `config.js` (the depot a new game starts at; pick one near what is new). Never commit those two changes.

## Where the rest is
This file is short on purpose: it is loaded in every chat (split December 31, 2026, on the owner's yes, to use less of his Claude usage). Open a file below only when the work touches it, and search it (`grep -n -i word notes/map.md`) rather than read it whole. Put new notes in the right file, not here.
- `notes/map.md`: roads, land, towns, bridges, signs, directions, streets, traffic.
- `notes/driving.md`: controls, gears, sounds, spoken directions, voice, lessons, quiet screen.
- `notes/jobs.md`: loads, hauls, parcels, money, fuel, goals, companies, saves, headquarters, cornhole, upgrade tests.
- `notes/looks.md`: trucks, paint, garage, cargo shapes, light, weather, menus, home screen, scenic drive.
- `notes/files.md`: what each file in `public` and `server` does.
- `notes/build.md`: read first for a new city, road or depot. Since version 59 a city is one file of facts in `public`, listed in `cities.js`. It has the recipe, the quickest order, and what costs the most usage.
- `notes/tests.md`: how the GitHub tests work, shaky checks, pictures.
- `notes/roadmap.md`: what is next, every idea, the bigger map with its facts and his answers.
- `notes/open.md`: what nobody has confirmed on a real iPhone yet.
- `HISTORY.md`: finished features and his decisions about them.

Old mentions of a section of this file ("Easy to break", "Before every push", "Roadmap decisions") mean these files.

## Using less of his Claude usage (agreed December 31, 2026)
- What costs usage is text and pictures in the chat, not the tests on GitHub. Cut long lines (`cut -c1-300`), never print whole files, see `notes/build.md`.
- Only one chat builds the game at a time (the owner, January 1, 2027).
- A fresh chat for each feature. Save the approved plan in `notes/roadmap.md` before building.
- Put many pictures on one sheet, and open a single one only where something looks wrong. Automatic checks come first.
- Reuse what is there (shops, homes, yards, landmarks). Fix everything from one test run at once.
- Save finished stages on the test branch, so another chat can go on. Never save on tests, his pictures or the private preview.

## Decisions so far
- 3D, sim-lite driving, a light look by day and moonlit nights. The truck's speed feels right; leave it alone.
- Backing up shows guide lines by default (Easy, Guide lines and Pro levels).
- Everything in a company is shared and visible to its drivers: money, loads, stats, log. Either driver can spend any amount.
- Nothing is lost by being away. Playing alone always works.
- The region is made up, with some towns modeled on real ones. Princeton, IL is first. All towns are open from the start.

## Rulings on finished features
Short reminders of what the owner decided, so nobody undoes it by accident. The full words are in `HISTORY.md`.
- Driving: the speed with a trailer stays as it is. Automatic is the default, and manual pays nothing extra. Cruise control only holds speed.
- Nobody gets stuck or loses out: an empty tank or a broken truck limps, the bank never goes below zero, a normal load never loses pay for being late, and hungry or tired only means no bonus.
- Each driver has their own switches (traffic, weather, parked cars, voice messages, spoken directions, light, cab light, quiet screen, loads, weird stuff, small moments). One driver's choice must not spoil another's: the owner's dad drives without traffic beside someone who has it.
- Weather lasts 1 to 3 game days and never flips back and forth. The truck never slides out of control. Thunder never flashes.
- Menus: light cards in the color of the sky, never dark. Light, Sound, Spoken directions, Traffic and Weather stay one tap away on the pause screen, other switches go in Settings.
- Directions: no marker floating over the corner, no arrows on the road, no blinker hint and no "Swing wide" tip, unless he asks.
- Sounds: blinkers and snoring stay quiet (he asked twice for the blinkers), silly sounds are off by default, spoken directions use the phone's default voice at speed 0.8.
- Timber Ridge: no family names and no house numbers.
- Loads lean slightly toward realistic. Trucks and shops get made-up names and no real logos. Outfits and hats only if he asks.
- Leaderboards compare only drivers in the same company. No money on cornhole.

## Always

- `VERSION` and `DATE` in `public/version.js` go up with every push that changes the game. Players see them, `/api/ping` answers with the newest, and each phone gives its own when it connects (`d.v`, 0 for a phone from before version 18). `APP`, in the same file, goes up only when phones need the new version: a phone left open reloads itself when it reconnects. `MAP` now lives only in `server/index.js` and also makes new boards, so raise it only when depots, roads or load types change, together with `APP`.
- Sound ids in `sounds.js` are saved and sent between phones. Never rename one. Unknown ids fall back or stay silent.
- Adding a file to `public`: also add it to the list in `public/sw.js`. The pictures in `pics` are left out on purpose and kept the first time they are seen.
- Keep the saved-game keys that start with `tamarack-haul-1`, or players lose progress. The slots are `-slot-1` to `-slot-3`, each with a `-company` copy, and `-home` holds the last game and shared settings. The older `tamarack-haul-1`, `-company` and `-solo` are a backup from the one-game version: never write or delete them.
- The name in `wrangler.jsonc` must stay `trucking-simulator`.
- Company data must survive every update. When the server changes, test an upgrade from the live version with `tests/upgrade.mjs` (steps are at the top of the file). When saved games change, also run `tests/slot-upgrade.mjs` (from the live version) and `tests/save-upgrade.mjs` (from the one-game version).
- Never add, remove or hide a light while playing: the phone rebuilds every shader and stutters. `sky.js` keeps two lamps and turns their brightness to 0.

## Before every push

1. Work on a branch named `test/` and the feature, never on `main`. While building, run just the tests you need here: `node tests/run.mjs rules` (side by side, about 10 minutes here, so name one: `node tests/run.mjs rules towns`), or `node tests/run.mjs phone help` for one phone test. That starts and stops its own server, and needs playwright (`npm i --no-save playwright`, or `node_modules` in the folder above).
2. Commit, then `git push -u origin test/NAME`. That starts every test and changes nothing in the live game.
3. `tools/results.sh`, once, with a 10 minute time limit. It waits quietly and prints what failed, what needed a second try and what is known. Do not look again and again in between. If it says Not finished, run it once more.
4. Something failed: fix it on the branch and push again. Never take a check out or loosen it to get a pass.
5. Ask the owner for his yes. Tell him what failed, what needed a second try, and why.
6. Put exactly the tested commit live: `git push origin HEAD:main`. To compare with the tested branch use `git ls-remote origin`, because a shallow clone has no `origin/test/...`. If `main` moved in the meantime, bring it in and test again first. Claude is not allowed to delete branches on GitHub (refused December 30, 2026). Old `test/...` branches do no harm; the owner can delete them on github.com under Branches.
7. Confirm the Cloudflare check on `main` succeeds and the live address serves the change. Claude's cloud browser has 3D turned off, so the live game is a blank blue page there. Claude's shell cannot open the live address at all (refused December 31, 2026), so do this in the cloud browser: open a changed file such as `/version.js`, and `/api/ping`, to check the version, and test that the game opens in local Chrome.

Pushes of only `CLAUDE.md`, `HISTORY.md` and `notes` need no tests.
