# Tamarack Haul

A two-driver trucking game for phones, plus the small server that keeps your shared company.

- `public/` is the game.
- `server/` is the company server. It runs on Cloudflare.
- `wrangler.jsonc` tells Cloudflare how to run both.

Cloudflare redeploys whenever these files change on GitHub. The Worker must be named `trucking-simulator`.
`roads.js` holds the road network, `scenery.js` places buildings and trees, and `world.js` draws them.
Princeton's street layout is based on data © OpenStreetMap contributors (openstreetmap.org/copyright).

Company data lives on Cloudflare and is kept when you redeploy.

To host the game somewhere else, such as Netlify, put the server's address in `public/config.js` and upload the `public` folder.
