// Drives a truck between every pair of depots. Run: node tests/routes.mjs
const t0=performance.now();const S=await import('../public/sim.js'),R=await import('../public/roads.js'),G=await import('../public/land.js');const L=await import('../public/loads.js');console.log('load ms',performance.now()-t0|0);const t1=performance.now();const C=S.scenery();console.log('scenery ms',performance.now()-t1|0,'houses',C.HOUSES.length,'shops',C.SHOPS.length,'trees',C.TREES.length,'farms',C.FARMS.length,'ends',C.STOPS.length);
// The trips themselves: trips.mjs drives each one once and saves it, drive.mjs is the driver.
const {LIMIT,STUCK,saved}=await import('./drive.mjs'),trips=saved(),site=id=>S.ALL.find(s=>s.id===id);let fails=0;
for(const s of S.SITES)console.log(s.id,s.e.name,'spawn',S.hits(S.newTruck(s.id)),S.hits(S.newTruck(s.id,-6)),S.hits(S.newTruck(s.id,6)));
for(const q of trips){const ok=q.steps<LIMIT&&q.stuck<=STUCK;if(!ok)fails++;console.log(ok?'ok  ':'FAIL',q.a,'>',q.b,(S.roadBetween(site(q.a),site(q.b))|0)+'m',(q.steps/60|0)+'s',JSON.stringify(q.hit),q.signs.join(' | '))}
console.log('trips',trips.length,'of',S.ALL.length*(S.ALL.length-1));
console.log('fails',fails);
