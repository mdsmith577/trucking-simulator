// The pictures in pics/ are left out on purpose: they are kept the first time the features page is opened.
// Keeps a copy of the game on the phone. Uses the newest version online, the saved copy offline.
const CACHE = 'tamarack-haul';
const FILES = ["./","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","main.js","sim.js","gears.js","roads.js","signs.js","cities.js","citykit.js","cityart.js","tower.js","guide.js","speech.js","facts.js","refuel.js","scenery.js","street.js","props.js","ridge.js","world.js","shapes.js","pieces.js","land.js","west.js","heights.js","towns.js","hamlet.js","moline.js","davenport.js", "north.js", "kasbeer.js", "ohio.js","river.js","riverroad.js","arches.js","plains.js","prairie.js","windmills.js","loads.js","net.js","saves.js","sounds.js","diesel.js","skids.js","cab.js","sky.js","clock.js","costs.js","goals.js","unlocks.js","weird.js","living.js","traffic.js","cars.js","autos.js","weather.js","storm.js","wet.js","version.js","voice.js","help.js","hq.js","room.js","toss.js","patio.js","trucks.js","fleet.js","rigs.js","cargo.js","garage.js","bay.js","parcels.js","courier.js","rounds.js","parts.js","livery.js","decals.js","stickers.js","desk.js","touch.js","fade.js","pause.js","home.js","arrival.js","moments.js","tour.js","nature.js","tint.js","config.js","three.module.min.js","overpass-600.woff2","overpass-900.woff2"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin || e.request.url.includes('/api/')) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
