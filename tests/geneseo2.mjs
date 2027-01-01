// The other half of the pictures in geneseo.mjs. A file of its own so that it gets its own machine on GitHub.
// Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
process.env.FURTHER = '1'; process.env.HALF = '1'; await import('./towns.mjs');
