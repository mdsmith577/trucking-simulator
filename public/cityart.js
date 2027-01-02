// Draws the cities of cities.js: first what each has drawn for itself (ART), then the plain buildings and pavement from its facts. world.js calls it once.
import { CITIES } from './cities.js';
import { riverRoad } from './riverroad.js';
import { tower } from './tower.js';
// A drawing function for each city with landmarks of its own. It gets { land, at, solid, road, lines, pads, text, plant }
const ART = [riverRoad];
export function drawCities(tools) {
  for (const draw of ART) draw(tools);
  for (const c of CITIES) {
    for (const [x, z, w, tall, d, color, more] of c.towers || []) tower(tools, x, z, w, tall, d, color, more);
    for (const [x, z, w, d] of c.paving || []) tools.at(tools.pads, { x, z, h: 0 }).flat(0, 0, w, d, 0xb9b6aa, 0.03);
  }
}
