// The pictures of towns.mjs for everything west of Geneseo: the Big X, the airport and the way up the bluff. A file of its own so that it gets its own machine on GitHub.
// Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
process.env.CITIES = '1'; await import('./towns.mjs');
