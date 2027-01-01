// The pictures of towns.mjs for Moline: down the bluff, downtown and along the river. A file of its own so that it gets its own machine on GitHub.
// Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
process.env.MOLINE = '1'; await import('./towns.mjs');
