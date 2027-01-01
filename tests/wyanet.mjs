// The pictures of towns.mjs for US 6 from IL 40 to Princeton and for Wyanet. A file of its own so that it gets its own machine on GitHub.
// Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
process.env.EAST = '1'; await import('./towns.mjs');
