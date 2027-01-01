// The other half of the trips in routes.mjs, split so that neither runs into the time limit.
process.env.HALF = '1'; await import('./routes.mjs');
