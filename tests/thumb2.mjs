// The full map by thumb at every place, held sideways: the part THUMB of free.mjs. A file of its own so that it gets its own machine on GitHub.
// Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
process.env.THUMB = '1'; await import('./free.mjs');
