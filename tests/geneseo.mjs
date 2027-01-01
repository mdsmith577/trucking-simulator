// The second half of the pictures in towns.mjs: every new road west of Exit 27, to Geneseo. A file of its own so that it gets its own machine on GitHub.
// Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
process.env.FURTHER = '1'; process.env.HALF = '0'; await import('./towns.mjs');
