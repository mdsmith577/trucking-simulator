// The other half of the trips in speech.mjs, split so that neither runs into the time limit. Rules only: speech.mjs has the phones.
process.env.HALF = '1'; process.env.RULES = '1'; await import('./speech.mjs'); // env.RULES: never starts a phone
