// The other half of the trips in guide.mjs, split so that neither runs into the time limit. Rules only: guide.mjs has the phones.
process.env.HALF = '1'; process.env.RULES = '1'; await import('./guide.mjs'); // env.RULES: never starts a phone
