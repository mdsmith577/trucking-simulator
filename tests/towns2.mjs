// The other half of the pictures in towns.mjs. A file of its own so that it gets its own machine on GitHub.
// Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
process.env.HALF = '1'; process.env.SECOND = '1'; await import('./towns.mjs');
