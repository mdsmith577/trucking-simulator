// What each truck type looks like from outside. Every cab is merged into a few shapes, so four different trucks on screen stay cheap to draw.
// +x is the driver's left, +z is forward and 0 is the hitch pin, like in sim.js. Every shape has to stay between 1.6 and 6.35 m ahead of the pin above the frame: the trailer swings behind that and the solid part of the cab ends there. tests/garage.mjs checks it.
// hull: always drawn. shell: the parts around the driver, hidden in the cab view. Each is split by material: paint (one color per truck), fixed (its own colors) and lamp (glows).
import * as T from './three.module.min.js';
import { FIRST, typeOf } from './trucks.js';
import { lookKey, tintOf } from './parts.js';
import { spotOf } from './livery.js';
const DARK = 0x22262a, CHROME = 0xcfd6da, GLASS = 0x35505e, TIRE = 0x1b1d1f, GREY = 0x7d8588, LAMP = 0xfffbe0, AMBER = 0xffa630;

// Where things that are not part of the shape go. seat: how far the inside and the driver's eyes move from the first truck's. axle: [half the width between the front wheels, how far ahead]. door: the name, [out, up, ahead, width]. lamp: headlight glow. blink: front blinker, [out, up, ahead].
// roof: [height, ahead] for a mirror ball. eyes: the same for googly eyes. pipes: where exhaust comes out.
export const SPOTS = {
  tamarack: { seat: [0, 0], axle: [1, 5], door: [1.21, 1.75, 4.05, 1.2], lamp: [0.98, 1.3, 6.4], blink: [1.26, 1.32, 5.75], roof: [4.18, 2.7], eyes: [4.62, 3.35], pipes: [[1.14, 4.7, 1.75], [-1.14, 4.7, 1.75]] },
  long: { seat: [0.08, -0.46], axle: [1.05, 5.25], door: [1.125, 1.82, 3.73, 0.95], lamp: [0.97, 1.55, 6.45], blink: [1.23, 1.55, 5.98], roof: [3.8, 2.4], eyes: [4.02, 3.55], pipes: [[1.22, 4.75, 3.05], [-1.22, 4.75, 3.05]] },
  slope: { seat: [0.1, -0.12], axle: [1.05, 5.05], door: [1.2, 1.9, 3.85, 1.1], lamp: [0.98, 1.14, 6.3], blink: [1.18, 0.78, 5.9], roof: [3.95, 2.28], eyes: [4.3, 2.95], pipes: [[1.05, 4, 1.9], [-1.05, 4, 1.9]] },
  flat: { seat: [0.5, 1.5], axle: [1.05, 5], door: [1.245, 2, 3.95, 1.15], lamp: [0.98, 1.5, 6.55], blink: [1.24, 1.5, 6.08], roof: [3.92, 3.8], eyes: [4.4, 5.2], pipes: [[1.05, 4.55, 2.95], [-1.05, 4.55, 2.95]] },
  stubby: { seat: [0.15, -0.32], axle: [1.05, 5.1], door: [1.18, 1.85, 3.66, 1.1], lamp: [1.04, 1.35, 6.4], blink: [1.24, 1.35, 5.9], roof: [3.48, 3.3], eyes: [3.98, 3.85], pipes: [[-1, 4.25, 2.7]] },
  parcel: { seat: [-0.42, 0.62], axle: [0.96, 5], door: [1.19, 1.42, 4.3, 0.8], lamp: [0.86, 1.18, 6.3], blink: [1.14, 1.2, 5.72], roof: [3.2, 2.2], eyes: [3.55, 4.6], pipes: [[-0.85, 0.45, -1.35]], side: [1.182, 2.2, 1.35, 4.3], van: true },
  sleeper: { seat: [0.1, 0.16], axle: [1.05, 5.1], door: [1.25, 1.95, 3.75, 1.1], lamp: [1, 1.45, 6.3], blink: [1.21, 0.8, 5.95], roof: [4.2, 2.6], eyes: [4.62, 3.1], pipes: [[1.05, 4.25, 1.9], [-1.05, 4.25, 1.9]] },
};
const SHAPES = {
  tamarack(a) {
    a.on('shell'); if (a.look.lights) a.lights(4.21, 3.45); a.box(2.4, 2.3, 2, 0, 0, 2.35, 2.9); a.box(2.3, 0.75, 1.7, 0, 0, 3.8, 2.75); a.box(2.3, 1.9, 1.3, 0, 0, 2.15, 4.05); a.box(2.1, 0.85, 0.12, GLASS, 0, 2.75, 4.74, -0.18); a.both(x => a.box(0.05, 0.75, 0.9, GLASS, x * 1.17, 2.65, 4.1));
    a.on('hull'); a.box(1.75, 1.15, 1.5, 0, 0, 1.65, 5.35); a.box(1.35, 0.95, 0.1, CHROME, 0, 1.6, 6.12); a.box(2.4, 0.4, 0.35, CHROME, 0, 0.72, 6.1);
    a.both(x => { a.box(0.5, 0.45, 1.4, 0, x * 0.98, 1.25, 5.2); a.lamp(0.36, 0.26, 0.1, LAMP, x * 0.98, 1.3, 5.95); a.pipe(x * 1.1408, 1.75, 1.4, 3.2); a.lying(0.36, 1.5, CHROME, x * 1.0664, 0.9, 2.9, 10); a.box(0.3, 0.55, 0.12, DARK, x * 1.426, 2.7, 4.68); });
  },
  long(a) { // a long square hood, a tall grille and stacks beside the doors
    a.on('shell'); a.hull([[1.8, 1.2, 1.2], [1.8, 3.65, 1.2], [1.95, 3.8, 1.12], [3, 3.8, 1.12], [3.05, 1.2, 1.2]]); a.hull([[3.05, 1.2, 1.1], [3.05, 3.35, 1.08], [3.2, 3.5, 1], [3.95, 3.45, 1], [4.12, 3.2, 1.08], [4.28, 2.45, 1.1], [4.28, 1.2, 1.1]]);
    a.pane(1.08, 2.62, 4.25, 3.19, 4.125, true); a.side(1.105, [[3.2, 2.5], [3.2, 3.12], [3.98, 3.12], [4.1, 2.5]]); a.side(1.21, [[2.1, 2.75], [2.1, 3.15], [2.6, 3.15], [2.6, 2.75]]); if (!a.look.visor || a.look.visor === 'lashes') a.box(2.2, 0.05, 0.42, CHROME, 0, 3.2, 4.33, 0.3); a.lights(3.52, 3.7);
    a.on('hull'); a.tanks(2.75, 1.7, 0.4); a.hull([[4.2, 1.1, 0.86], [4.2, 2.6, 0.84], [6.05, 2.5, 0.68], [6.1, 2.4, 0.7], [6.1, 1.05, 0.72]]); a.box(0.05, 0.05, 1.8, CHROME, 0, 2.58, 5.15, 0.054); a.box(0.07, 0.16, 0.26, CHROME, 0, 2.63, 5.92, -0.3);
    a.box(1.36, 1.38, 0.1, CHROME, 0, 1.75, 6.13); for (let i = 0; i < 9; i++) a.box(0.05, 1.2, 0.05, GREY, -0.56 + i * 0.14, 1.75, 6.18); a.arch(5.25, 0.72, 1.2); a.box(2.42, 0.46, 0.16, CHROME, 0, 0.62, 6.2);
    a.both(x => { a.box(0.46, 0.24, 0.24, CHROME, x * 0.97, 1.55, 6); a.lamp(0.17, 0.16, 0.06, LAMP, x * 0.86, 1.55, 6.14); a.lamp(0.17, 0.16, 0.06, LAMP, x * 1.07, 1.55, 6.14); a.tube(0.2, 0.95, CHROME, x * 1.02, 1.95, 4.48, 14); a.stack(x * 1.22, 3.05, 3.5); }); a.mirrors('long');
  },
  slope(a) { // one line from the windshield down to the bumper
    a.on('shell'); a.hull([[1.85, 0.55, 1.2], [1.85, 3.35, 1.2], [2.05, 3.95, 1.08], [2.5, 3.95, 1.05], [3.4, 3.4, 1.12], [3.4, 0.55, 1.2]]); a.hull([[3.38, 0.55, 1.18], [3.38, 3.4, 1.1], [3.9, 3.32, 1.04], [4.62, 2.5, 1.12], [4.62, 0.75, 1.18]]);
    a.pane(1.08, 2.52, 4.61, 3.25, 3.97); a.side(1.165, [[3.5, 2.45], [3.5, 3.05], [3.92, 3.05], [4.4, 2.45]]); a.lights(3.98, 2.3, 0.6); a.side(1.205, [[1.95, 0.5], [1.95, 0.62], [3.95, 0.62], [3.95, 0.5]], DARK);
    a.on('hull'); a.hull([[4.55, 0.95, 1.02], [4.55, 2.52, 1.06], [5.3, 2.02, 0.95], [6.05, 1.32, 0.78], [6.22, 1.02, 0.76], [6.22, 0.8, 0.78]]); a.arch(5.05, 0.7, 1.2, 1.32); a.hull([[5.7, 0.38, 1.17], [5.7, 0.92, 1.17], [6.12, 0.92, 1.05], [6.28, 0.72, 0.95], [6.28, 0.38, 0.95]]); a.box(1.2, 0.2, 0.05, DARK, 0, 0.6, 6.28);
    a.hull([[5.72, 1.6, 0.5], [5.72, 1.66, 0.5], [6.16, 1.22, 0.45], [6.16, 1.16, 0.45]], DARK); a.both(x => a.lamp(0.34, 0.15, 0.34, LAMP, x * 0.98, 1.12, 5.92, 0.6)); a.mirrors('slope');
  },
  flat(a) { // no hood at all: the driver sits over the front wheels
    a.on('shell'); a.hull([[3.25, 1.15, 1.22], [3.25, 3.75, 1.22], [3.4, 3.92, 1.14], [5.95, 3.92, 1.14], [6.12, 3.75, 1.2], [6.24, 2.6, 1.22], [6.24, 0.95, 1.22], [5.75, 0.95, 1.22], [5.6, 1.15, 1.22]]);
    a.pane(1.18, 2.55, 6.245, 3.55, 6.14, true); a.side(1.225, [[4.75, 2.45], [4.75, 3.4], [5.85, 3.4], [5.95, 2.45]]); a.side(1.225, [[3.5, 2.9], [3.5, 3.4], [4.1, 3.4], [4.1, 2.9]]); a.lights(3.98, 5.8);
    a.on('hull'); a.tanks(2.45, 1.45, 0.4); a.box(1.5, 0.85, 0.06, CHROME, 0, 1.7, 6.27); for (let i = 0; i < 5; i++) a.box(1.36, 0.06, 0.04, DARK, 0, 1.4 + i * 0.15, 6.31); a.box(2.46, 0.42, 0.14, CHROME, 0, 0.72, 6.25); a.box(1.5, 0.06, 1.3, CHROME, 0, 1.08, 2.4);
    a.both(x => { a.across(0.64, 0.5, DARK, x * 0.98, 0.58, 5, 18); a.box(0.34, 0.3, 0.06, CHROME, x * 0.98, 1.5, 6.27); a.lamp(0.26, 0.2, 0.05, LAMP, x * 0.98, 1.5, 6.31); a.box(0.05, 0.9, 0.05, CHROME, x * 1.27, 2.4, 4.65); a.box(0.4, 0.06, 0.3, CHROME, x * 1.12, 1.02, 5.72); a.stack(x * 1.05, 2.95, 3.3); }); a.mirrors('flat');
  },
  stubby(a) { // short, wide and square, with nothing behind the seats
    a.on('shell'); a.hull([[2.95, 1.15, 1.16], [2.95, 3.3, 1.14], [3.12, 3.48, 1.04], [4.1, 3.48, 1.04], [4.25, 3.3, 1.12], [4.42, 2.6, 1.16], [4.42, 1.15, 1.16]]);
    a.pane(1.14, 2.66, 4.415, 3.26, 4.27); a.side(1.155, [[3.2, 2.55], [3.2, 3.15], [4.05, 3.15], [4.2, 2.55]]); a.box(1.7, 0.6, 0.05, GLASS, 0, 2.85, 2.93); a.lights(3.53, 4);
    a.on('hull'); a.tanks(3.35, 1.05, 0.42); a.hull([[4.38, 1.05, 1], [4.38, 2.62, 0.98], [5.75, 2.5, 0.88], [6.02, 2.28, 0.88], [6.08, 1, 0.9]]); a.box(1.5, 1.15, 0.1, CHROME, 0, 1.62, 6.1); for (let i = 0; i < 6; i++) a.box(1.34, 0.09, 0.05, DARK, 0, 1.18 + i * 0.18, 6.15);
    a.arch(5.1, 0.86, 1.24, 1.38, 0.76); a.hull([[5.95, 0.35, 1.24], [5.95, 0.98, 1.24], [6.27, 0.92, 1.12], [6.27, 0.35, 1.12]], DARK); a.both(x => { a.box(0.36, 0.36, 0.3, 0, x * 1.04, 1.35, 5.95); a.lamp(0.26, 0.26, 0.06, LAMP, x * 1.04, 1.35, 6.12); });
    a.stack(-1, 2.7, 3); a.tube(0.24, 0.8, CHROME, -1.08, 1.9, 4.65, 14); a.box(2.1, 0.1, 0.1, CHROME, 0, 3, 2.35); for (let i = 0; i < 7; i++) a.box(0.07, 1.9, 0.07, CHROME, -0.9 + i * 0.3, 2.05, 2.35); a.box(1.4, 0.05, 2, CHROME, 0, 1.04, 1.7); a.mirrors('stubby');
  },
  parcel(a) { // a step van: one tall box with a round-edged roof, a big upright windshield and a stubby nose
    const cream = 0xf3ecd9; a.on('shell');
    a.hull([[-1.22, 0.72, 1.16], [-1.22, 2.86, 1.16], [1.6, 2.86, 1.16], [1.6, 0.72, 1.16]]); a.hull([[1.6, 0.72, 1.16], [1.6, 2.86, 1.16], [4.72, 2.86, 1.16], [5.02, 1.72, 1.16], [5.02, 0.72, 1.16]]); // the box, in two parts because the paint picture starts at 1.5 m
    a.hull([[-1.22, 2.85, 1.165], [-1.22, 3.0, 1.12], [-1.12, 3.12, 1.0], [4.5, 3.12, 1.0], [4.72, 3.02, 1.1], [4.76, 2.85, 1.165]], cream); // the roof
    a.box(1.5, 0.05, 3.4, 0xdfe8ea, 0, 3.13, 1.1); // a skylight over the parcels
    a.pane(1.12, 1.82, 5.0, 2.74, 4.76, true); a.side(1.165, [[3.62, 1.72], [3.62, 2.68], [4.52, 2.68], [4.74, 1.72]]); a.lights(3.16, 4.45, 0.8);
    a.both(s => { a.box(0.02, 0.09, 5.7, cream, s * 1.17, 1.06, 1.7); a.box(0.03, 1.94, 0.05, GREY, s * 1.17, 1.72, 3.42); a.box(0.04, 0.05, 1.3, GREY, s * 1.18, 2.78, 4.02); a.box(0.05, 0.28, 0.05, CHROME, s * 1.19, 1.6, 3.55); });
    for (const x of [-0.48, 0.48]) a.box(0.9, 1.85, 0.04, 0, x, 1.85, -1.24); a.box(0.03, 1.85, 0.06, DARK, 0, 1.85, -1.25); for (const x of [-0.48, 0.48]) a.box(0.55, 0.42, 0.03, GLASS, x, 2.42, -1.27); a.box(0.3, 0.05, 0.05, CHROME, 0.2, 1.75, -1.28); // the back doors
    a.on('hull'); a.hull([[4.98, 0.72, 1.12], [4.98, 1.78, 1.1], [5.5, 1.68, 1.04], [6.0, 1.45, 0.94], [6.12, 1.25, 0.92], [6.12, 0.72, 0.94]]);
    a.box(1.1, 0.42, 0.05, DARK, 0, 1.12, 6.13); for (let i = 0; i < 4; i++) a.box(1.02, 0.04, 0.03, CHROME, 0, 0.97 + i * 0.1, 6.16); a.both(s => { a.geo(new T.CylinderGeometry(0.2, 0.2, 0.08, 16).rotateX(Math.PI / 2), CHROME, s * 0.76, 1.18, 6.11); a.geo(new T.CylinderGeometry(0.155, 0.155, 0.06, 16).rotateX(Math.PI / 2), LAMP, s * 0.76, 1.18, 6.15, 0, 'lamp'); });
    a.box(2.3, 0.24, 0.16, DARK, 0, 0.62, 6.2); a.box(2.3, 0.18, 0.16, DARK, 0, 0.6, -1.26); a.both(s => { for (const z of [0, 5]) a.across(0.68, 0.03, DARK, s * (z ? 1.125 : 1.155), 0.6, z, 20); a.box(0.3, 0.08, 0.9, DARK, s * 1.02, 0.55, 4.1); a.box(0.2, 0.42, 0.09, DARK, s * 1.427, 2.28, 5.3); a.box(0.34, 0.04, 0.04, DARK, s * 1.24, 2.44, 5.24); });
  },
  sleeper(a) { // a tall round sleeper with windows of its own
    a.on('shell'); a.hull([[1.82, 0.5, 1.24], [1.82, 3.9, 1.22], [1.98, 4.18, 1.1], [2.9, 4.2, 1.08], [3.7, 3.95, 1.1], [3.7, 0.5, 1.24]]); a.hull([[3.68, 0.5, 1.22], [3.68, 3.95, 1.1], [4.2, 3.55, 1.04], [4.42, 3.32, 1.06], [4.9, 2.52, 1.14], [4.9, 0.8, 1.22]]);
    a.pane(1.1, 2.54, 4.89, 3.28, 4.44); a.hull([[4.24, 3.42, 1.02], [4.02, 3.7, 1], [4.06, 3.74, 1], [4.5, 3.36, 1.05]], DARK); a.side(1.205, [[3.95, 2.45], [3.95, 3.12], [4.32, 3.12], [4.7, 2.45]]); a.side(1.23, [[2.1, 2.65], [2.1, 3.05], [2.75, 3.05], [2.75, 2.65]]); a.side(1.19, [[2.2, 3.5], [2.2, 3.78], [3.3, 3.7], [3.5, 3.5]]); a.side(1.25, [[1.95, 0.45], [1.95, 0.58], [4.3, 0.58], [4.3, 0.45]], DARK);
    a.on('hull'); a.hull([[4.85, 0.95, 1.08], [4.85, 2.54, 1.1], [5.5, 2.36, 1.02], [6, 2, 0.9], [6.18, 1.6, 0.86], [6.22, 0.8, 0.9]]); a.arch(5.1, 0.8, 1.24, 1.36); a.hull([[6.14, 0.72, 0.62], [6.02, 1.92, 0.56], [6.1, 1.95, 0.56], [6.27, 1.55, 0.6], [6.29, 0.72, 0.62]], DARK); for (let i = 0; i < 5; i++) a.box(1.1 - 0.02 * i, 0.04, 0.04, CHROME, 0, 0.88 + i * 0.18, 6.31 - i * 0.012);
    a.hull([[5.75, 0.35, 1.22], [5.75, 0.9, 1.22], [6.15, 0.9, 1.1], [6.3, 0.7, 1], [6.3, 0.35, 1]]); a.both(x => a.lamp(0.26, 0.4, 0.3, LAMP, x, 1.45, 5.88, -0.35)); a.mirrors('sleeper');
  },
};

// Where the parts from the shop go. grille: the plane it sits in, [low, ahead, high, ahead, half the width]. bump: [how far ahead, how high]. visor: the top of the windshield, [up, ahead, half the width]. row: a line of lights on the side, [out, from, to, up]. beam: a headlight, [out, up, ahead, half its width]
const FIT = {
  tamarack: { grille: [1.14, 6.18, 2.06, 6.18, 0.66], bump: [6.28, 0.72], visor: [3.18, 4.72, 1.06], row: [1.22, 2.05, 4.6, 1.32], beam: [0.98, 1.3, 6, 0.18] },
  long: { grille: [1.1, 6.2, 2.4, 6.2, 0.64], bump: [6.28, 0.62], visor: [3.2, 4.13, 1.08], row: [1.23, 1.95, 4.2, 1.32], beam: [0.97, 1.55, 6.17, 0.22] },
  slope: { grille: [1.2, 6.19, 1.63, 5.75, 0.46], bump: [6.29, 0.65], visor: [3.27, 3.99, 1.08], row: [1.22, 1.95, 4.2, 0.72], beam: [0.98, 1.12, 6.08, 0.19] },
  flat: { grille: [1.3, 6.31, 2.1, 6.31, 0.7], bump: [6.32, 0.72], visor: [3.57, 6.14, 1.16], row: [1.245, 3.35, 5.5, 1.3], beam: [0.98, 1.5, 6.34, 0.16] },
  stubby: { grille: [1.08, 6.16, 2.16, 6.16, 0.7], bump: [6.28, 0.65], visor: [3.28, 4.28, 1.12], row: [1.18, 3.05, 4.3, 1.28], beam: [1.04, 1.35, 6.15, 0.14] },
  parcel: { grille: [0.92, 6.17, 1.32, 6.17, 0.55], bump: [6.27, 0.62], visor: [2.78, 4.78, 1.1], row: [1.18, -1, 4.6, 0.86], beam: [0.76, 1.18, 6.16, 0.2] },
  sleeper: { grille: [0.8, 6.3, 1.6, 6.27, 0.54], bump: [6.3, 0.62], visor: [3.3, 4.46, 1.08], row: [1.26, 1.95, 4.5, 0.72], beam: [1, 1.45, 6.03, 0.14] },
};
const NO_PIPES = ['slope', 'sleeper', 'parcel'], GOLD = 0xd9a62e, BLACK = 0x26292c, TOOTH = 0xfaf6ea;
// What the shop adds, on top of the shape or in place of a part of it
function extras(a, id) {
  const L = a.look, f = FIT[id], [y0, z0, y1, z1, half] = f.grille, tilt = Math.atan2(z1 - z0, y1 - y0), high = Math.hypot(y1 - y0, z1 - z0), at = (v, out = 0.03) => [y0 + (y1 - y0) * v - Math.sin(tilt) * out, z0 + (z1 - z0) * v + Math.cos(tilt) * out], [front, mid] = f.bump, tint = tintOf(L);
  const panel = (w, h, d, c, x, v, out) => { const [y, z] = at(v, out); a.box(w, h, d, c, x, y, z, tilt); };
  if (NO_PIPES.includes(id) && L.stacks) { a.on('hull'); a.both(x => { a.pipe(x * 1.05, 1.76, 1.1, 3.2); }); }
  a.on('hull');
  if (L.grille === 'bars') { panel(half * 2, high, 0.03, DARK, 0, 0.5, 0.01); const n = Math.max(3, Math.round(high / 0.2)); for (let i = 0; i < n; i++) panel(half * 2.06, high / n * 0.52, 0.06, CHROME, 0, (i + 0.5) / n, 0.04); }
  if (L.grille === 'comb') { panel(half * 2, high, 0.03, DARK, 0, 0.5, 0.01); const r = 0.105, n = Math.floor((half * 2 - 0.1) / (r * 1.75)), m = Math.floor((high - 0.08) / (r * 1.55)); for (let j = 0; j < m; j++) for (let i = 0; i < n - j % 2; i++) { const g = new T.CylinderGeometry(r * 0.72, r * 0.72, 0.02, 6).rotateX(Math.PI / 2), [y, z] = at((j + 0.5) / m, 0.035); a.geo(g, 0x6b7377, (i - (n - 1 - j % 2) / 2) * r * 1.75, y, z, tilt); } for (const v of [0, 1]) panel(half * 2.1, 0.06, 0.07, CHROME, 0, v, 0.04); for (const x of [-1, 1]) panel(0.06, high, 0.07, CHROME, x * half, 0.5, 0.04); }
  if (L.grille === 'grin') { panel(half * 2, high, 0.03, 0x5a1518, 0, 0.5, 0.01); const n = 8, w = half * 2 / n; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w, k = Math.abs(i - (n - 1) / 2) / (n / 2), up = high * 0.44; panel(w * 0.9, up, 0.06, TOOTH, x, 0.99 - 0.22, 0.04); panel(w * 0.9, up * (1 - k * 0.55), 0.06, TOOTH, x, 0.03 + 0.21 + k * 0.12, 0.04); } }
  const zf = front + 0.05;
  if (L.bumper === 'slab') { a.hull([[front - 0.1, 0.27, 1.24], [front - 0.1, mid + 0.33, 1.24], [zf, mid + 0.3, 1.22], [zf + 0.02, 0.42, 1.22], [zf - 0.05, 0.27, 1.22]], CHROME); a.box(2.2, 0.03, 0.02, DARK, 0, mid + 0.13, zf + 0.02); }
  if (L.bumper === 'fog') { a.hull([[front - 0.1, 0.33, 1.25], [front - 0.1, mid + 0.26, 1.25], [zf, mid + 0.24, 1.2], [zf, 0.33, 1.2]], CHROME); for (const x of [-0.88, -0.52, 0.52, 0.88]) { a.geo(new T.CylinderGeometry(0.15, 0.15, 0.06, 14).rotateX(Math.PI / 2), DARK, x, mid, zf + 0.02); a.geo(new T.CylinderGeometry(0.115, 0.115, 0.05, 14).rotateX(Math.PI / 2), 0xfff1b8, x, mid, zf + 0.045, 0, 'lamp'); } a.box(0.5, 0.16, 0.03, TOOTH, 0, mid, zf + 0.01); }
  if (L.bumper === 'guard') { const z = Math.max(front, z0, f.beam[2]) + 0.13, up = Math.max(y1, f.beam[1] + 0.25) + 0.08; a.box(2.3, 0.5, 0.12, CHROME, 0, 0.6, front + 0.02); for (const x of [-1.12, -0.42, 0.42, 1.12]) a.tube(0.055, (Math.abs(x) > 1 ? up - 0.3 : up) - 0.4, CHROME, x, ((Math.abs(x) > 1 ? up - 0.3 : up) + 0.4) / 2, z, 8); a.across(0.055, 0.94, CHROME, 0, up, z, 8); for (const y of [0.45, up - 0.3]) a.across(0.05, 2.3, CHROME, 0, y, z, 8); a.across(0.045, 0.84, CHROME, 0, (up + 0.6) / 2, z, 8); for (const x of [-0.42, 0.42]) a.box(0.08, 0.1, z - front + 0.1, DARK, x, 0.6, (z + front) / 2 - 0.05); }
  const [vy, vz, vh] = f.visor, reach = Math.min(0.46, 6.36 - vz); a.on('shell');
  if (L.visor === 'drop') { a.hull([[vz - 0.12, vy + 0.1, vh], [vz - 0.1, vy + 0.16, vh], [vz + reach, vy - 0.12, vh], [vz + reach, vy - 0.2, vh]]); }
  if (L.visor === 'brim') { const n = 7; for (let i = 0; i < n; i++) { const x0 = -1 + i * 2 / n, m = x0 + 1 / n, l = Math.min(0.8, reach * 1.7, 6.4 - vz) * Math.sqrt(1 - m * m * 0.72); a.hull([[vz - 0.12, vy + 0.13, vh / n], [vz - 0.12, vy + 0.19, vh / n], [vz + l, vy + 0.05 - m * m * 0.06, vh / n], [vz + l, vy - 0.01 - m * m * 0.06, vh / n]], 0x24506e, m * vh); } a.box(vh * 1.9, 0.12, 0.05, TOOTH, 0, vy + 0.2, vz - 0.02); }
  a.on('hull');
  if (L.visor === 'lashes') { const [x, y, z, w] = f.beam; a.both(s => { for (let i = 0; i < 5; i++) { const k = (i - 2) / 2; for (const [l, b, up, on] of [[0.17, 0.95, 0, 0], [0.15, 0.35, 0.1, 0.138]]) { const g = new T.BoxGeometry(0.05, l, 0.04); g.translate(0, l / 2, 0); g.rotateX(b); g.rotateZ(-k * 0.35); a.geo(g, BLACK, s * x + k * (w + 0.03) + k * (up ? 0.035 : 0), y + w * 0.8 + up, z + 0.03 + on); } } a.box(w * 2 + 0.14, 0.05, 0.07, BLACK, s * x, y + w * 0.8, z + 0.03); }); }
  if (L.lights) { const [x, from, to, y] = f.row, n = Math.round((to - from) / 0.28); for (let i = 0; i <= n; i++) a.both(s => a.lamp(0.05, 0.075, 0.12, tint, s * (x + 0.015), y, from + i * (to - from) / n)); if (L.bumper !== 'guard') for (let i = 0; i < 7; i++) a.lamp(0.1, 0.06, 0.05, tint, -0.93 + i * 0.31, L.bumper === 'slab' ? 0.36 : L.bumper ? 0.4 : mid - 0.13, zf + (L.bumper ? 0.03 : -0.04)); }
  if (L.trim === 'extra' || L.trim === 'gold') { const [x, from, to, y] = f.row; a.both(s => { a.box(0.03, 0.12, to - from + 0.1, CHROME, s * (x + 0.005), y - 0.11, (from + to) / 2); a.box(0.03, 0.05, to - from + 0.1, CHROME, s * (x + 0.005), y + 0.1, (from + to) / 2); }); }
}

class Builder {
  constructor(look = {}) { this.look = look || {}; const t = this.look.trim; this.swap = t === 'black' ? { [CHROME]: BLACK, [GREY]: DARK } : t === 'gold' ? { [CHROME]: GOLD, [GREY]: 0x8a6a1c } : t === 'extra' ? { [GREY]: CHROME } : {}; this.parts = {}; for (const w of ['shell', 'hull']) this.parts[w] = { paint: [[], []], fixed: [[], []], lamp: [[], []] }; this.on('hull'); }
  on(where) { this.at = this.parts[where]; this.where = where; }
  put(list, color, kind = color ? 'fixed' : 'paint') { const [p, c] = this.at[kind], q = new T.Color((kind === 'fixed' && this.swap[color]) || color || 0xffffff); p.push(...list); for (let i = 0; i < list.length; i += 3) c.push(q.r, q.g, q.b); }
  geo(g, color, x, y, z, tilt = 0, kind) { const f = g.index ? g.toNonIndexed() : g; if (tilt) f.rotateX(tilt); f.translate(x, y, z); this.put(Array.from(f.attributes.position.array), color, kind); }
  both(f) { for (const x of [1, -1]) f(x); }
  box(w, h, d, color, x, y, z, tilt) { this.geo(new T.BoxGeometry(w, h, d), color, x, y, z, tilt); }
  lamp(w, h, d, color, x, y, z, tilt) { this.geo(new T.BoxGeometry(w, h, d), color, x, y, z, tilt, 'lamp'); }
  tube(r, h, color, x, y, z, n = 12) { this.geo(new T.CylinderGeometry(r, r, h, n), color, x, y, z); }
  lying(r, l, color, x, y, z, n) { this.geo(new T.CylinderGeometry(r, r, l, n), color, x, y, z, Math.PI / 2); }
  across(r, l, color, x, y, z, n) { this.geo(new T.CylinderGeometry(r, r, l, n).rotateZ(Math.PI / 2), color, x, y, z); }
  // A side outline pulled across the truck: [ahead, up, half its width there], in order around it. It must bulge everywhere.
  hull(o, color = 0, x = 0) {
    let a = 0; o.forEach(([z, y], i) => { const [q, w] = o[(i + 1) % o.length]; a += z * w - q * y; }); if (a > 0) o = [...o].reverse();
    const v = [], L = o.map(([z, y, w]) => [x + w, y, z]), R = o.map(([z, y, w]) => [x - w, y, z]), t = (...q) => { for (const p of q) v.push(...p); }, n = o.length;
    for (let i = 1; i < n - 1; i++) { t(L[0], L[i], L[i + 1]); t(R[0], R[i + 1], R[i]); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; t(L[i], R[i], L[j]); t(L[j], R[i], R[j]); } this.put(v, color);
  }
  side(x, pts, color = GLASS) { this.both(s => this.hull(pts.map(([z, y]) => [z, y, 0.02]), color, s * x)); }
  pane(w, y0, z0, y1, z1, split) { const e = 0.03, h = w - 0.08, one = (a, b) => this.put([a, y0, z0 + e, b, y0, z0 + e, b, y1, z1 + e, a, y0, z0 + e, b, y1, z1 + e, a, y1, z1 + e], GLASS); if (split) { one(-h, -0.04); one(0.04, h); } else one(-h, h); }
  arch(z, w0, w1, y = 1.28, r = 0.72) { this.both(s => { const x = s * (w0 + w1) / 2, h = (w1 - w0) / 2; this.hull([[z - r - 0.12, 0.85, h], [z - r + 0.05, y - 0.1, h], [z - 0.35, y + 0.1, h], [z + 0.35, y + 0.1, h], [z + r - 0.08, y - 0.14, h], [z + r - 0.02, y - 0.3, h]], 0, x); this.across(0.6, h * 2 - 0.04, DARK, x, 0.56, z, 16); }); }
  tanks(z, l, r) { this.both(s => { this.lying(r, l, CHROME, s * 0.88, 0.88, z, 14); for (const e of [-0.3, 0.3]) this.lying(r + 0.02, 0.06, DARK, s * 0.88, 0.88, z + e * l, 14); }); }
  stack(x, z, h) { this.pipe(x, z, 1.2, h); this.tube(0.16, 1.3, CHROME, x, 2.15, z); }
  // One exhaust pipe, from low up, h long
  pipe(x, z, low, h) {
    const kind = this.look.stacks, top = Math.min(4.93, low + h + (kind === 'tall' ? 0.6 : kind === 'bent' ? 0.05 : 0.15)), r = kind === 'fat' ? 0.19 : 0.1; if (kind) z = Math.max(z, 1.62 + r + 0.02); else return this.tube(r, h, CHROME, x, low + h / 2, z, h > 3.1 && low > 1.3 ? 8 : 12);
    const s = Math.sign(x); if (kind !== 'bent') { this.tube(r, top - low, CHROME, x, (top + low) / 2, z, 14); if (kind === 'tall') for (const y of [top - 0.35, top - 0.5]) this.tube(0.125, 0.05, DARK, x, y, z, 12); return this.tube(r * 0.8, 0.02, DARK, x, top + 0.005, z, 14); }
    this.tube(r + 0.02, top - 0.45 - low, CHROME, x, (top - 0.45 + low) / 2, z, 12); let y = top - 0.45, o = x; for (let i = 0; i < 4; i++) { const a = (i + 0.6) * 0.33, l = 0.17, g = new T.CylinderGeometry(r + 0.02, r + 0.02, l + 0.05, 12); g.rotateZ(-s * a); this.geo(g, CHROME, o + s * Math.sin(a) * l / 2, y + Math.cos(a) * l / 2, z); o += s * Math.sin(a) * l; y += Math.cos(a) * l; }
  }
  mirrors(id) { const [up, on] = SPOTS[id].seat, y = 2.7 + up, z = 4.68 + on; const c = ['extra', 'gold'].includes(this.look.trim) ? CHROME : DARK; this.both(s => { this.box(0.24, 0.52, 0.1, c, s * 1.427, y, z); this.box(0.34, 0.05, 0.05, c, s * 1.2, y + 0.2, z - 0.03); }); } // around the mirror glass in cab.js
  lights(y, z, w = 0.8) { const on = this.look.lights, n = on ? 9 : 5; for (let i = 0; i < n; i++) this.lamp(0.12, 0.07, 0.12, on ? tintOf(this.look) : AMBER, -w + i * w * 2 / (n - 1), y, z); }
  done() {
    const out = {}; for (const w in this.parts) { out[w] = {}; for (const [k, [p, c]] of Object.entries(this.parts[w])) { if (!p.length) continue; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); if (k !== 'paint') g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); if (k === 'paint') { const n = g.attributes.normal.array, uv = []; for (let i = 0; i < p.length; i += 9) { const mid = (p[i + 2] + p[i + 5] + p[i + 8]) / 3; for (let j = i; j < i + 9; j += 3) uv.push(...spotOf(p[j], p[j + 1], p[j + 2], n[i], n[i + 1], n[i + 2], mid)); } g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); } out[w][k] = g; } } return out;
  }
}
const made = new Map(), OUTSIDE = ['trim', 'stacks', 'grille', 'bumper', 'visor', 'lights'];
// Made once, then shared by every truck that looks the same. The oldest go when many looks have been tried. The paint job and its colors are not part of the shape, see livery.js.
export function shapeOf(type, look) {
  const id = typeOf(type), o = {}; for (const s of OUTSIDE) if (look?.[s]) o[s] = look[s]; if (o.lights && look.tint) o.tint = look.tint; const key = id + lookKey(o);
  if (made.has(key)) { const s = made.get(key); made.delete(key); made.set(key, s); return s; }
  const a = new Builder(o); SHAPES[id](a); extras(a, id); const s = a.done(); made.set(key, s); if (made.size > 40) { const [k, q] = made.entries().next().value; made.delete(k); for (const w in q) for (const g of Object.values(q[w])) g.dispose(); } return s;
}
// The wheels at the back: two axles under a truck, one under a van. backs: the wheels, an even number on each side.
export function setAxles(backs, van) { let n = { 1: 0, '-1': 0 }; for (const g of backs) { const s = Math.sign(g.position.x), first = !n[s]++; g.visible = !van || first; g.position.z = van ? 0 : first ? -0.6 : 0.55; g.position.x = s * (van ? 0.85 : 0.92); } }
export const spotsOf = type => SPOTS[typeOf(type)];

// The middle of a wheel, w wide, lying on its side. null for the plain ones
const hubs = new Map();
export function hubOf(look, w) {
  const kind = look?.wheels || '', trim = look?.trim || ''; if (!kind && !['black', 'gold'].includes(trim)) return null; const key = [kind, trim, w].join(); if (hubs.has(key)) return hubs.get(key);
  const a = new Builder({ trim }), disc = (r, l, c, n = 18, x = 0) => a.across(r, l, c, x, 0, 0, n), out = w / 2;
  if (kind === 'discs') { disc(0.43, w + 0.03, CHROME, 22); for (const s of [1, -1]) { a.geo(new T.CylinderGeometry(0.1, 0.36, 0.09, 20).rotateZ(-s * Math.PI / 2), CHROME, s * (out + 0.05), 0, 0); } }
  else if (kind === 'white') { disc(0.485, w + 0.015, TOOTH, 24); disc(0.36, w + 0.02, TIRE, 24); disc(0.29, w + 0.05, CHROME, 6); }
  else if (kind === 'holes') { disc(0.41, w + 0.03, CHROME, 22); for (let i = 0; i < 10; i++) { const q = i / 10 * Math.PI * 2; a.across(0.055, w + 0.045, DARK, 0, Math.cos(q) * 0.3, Math.sin(q) * 0.3, 8); } disc(0.13, w + 0.1, CHROME, 10); }
  else if (kind === 'spikes') { disc(0.4, w + 0.03, CHROME, 20); for (const s of [1, -1]) { for (let i = 0; i < 8; i++) { const q = i / 8 * Math.PI * 2; a.geo(new T.CylinderGeometry(0.008, 0.045, 0.17, 6).rotateZ(-s * Math.PI / 2), CHROME, s * (out + 0.09), Math.cos(q) * 0.28, Math.sin(q) * 0.28); } a.geo(new T.CylinderGeometry(0.01, 0.12, 0.2, 10).rotateZ(-s * Math.PI / 2), CHROME, s * (out + 0.11), 0, 0); } }
  else disc(0.27, w + 0.04, CHROME, 6);
  const g = a.done().hull.fixed; hubs.set(key, g); return g;
}

// hubs: [{ o: the mesh, w: its width, geo, mat: the plain ones }]
export function fitHubs(hubs, look, fixed) { for (const h of hubs) { const g = hubOf(look, h.w); h.o.geometry = g || h.geo; h.o.material = g ? fixed : h.mat; h.o.rotation.z = g ? 0 : Math.PI / 2; } }

// The body of one truck. mats: { paint, fixed, lamp }, made for the scene it stands in. set() changes the type and the parts on it at any time.
export class Body {
  constructor(cab, mats) { this.mats = mats; this.shell = new T.Group(); this.hull = new T.Group(); cab.add(this.shell, this.hull); this.type = null; this.shape = null; this.set(FIRST); }
  set(type, look) {
    const id = typeOf(type), s = shapeOf(id, look), first = id !== this.type; if (s === this.shape) return false; this.type = id; this.shape = s;
    for (const w of ['shell', 'hull']) { this[w].clear(); for (const [k, g] of Object.entries(s[w])) { const o = new T.Mesh(g, this.mats[k]); o.castShadow = k !== 'lamp'; o.receiveShadow = true; this[w].add(o); } } return first;
  }
}
// The light on the road under a cab. Lies flat, adds light and stays hidden until worn. mat: the material, made where the scene is
export class Glow {
  constructor(cab, mat) { this.mat = mat; const o = this.mesh = new T.Mesh(new T.PlaneGeometry(8, 13), mat); o.rotation.x = -Math.PI / 2; o.position.set(0, 0.1, 2.6); o.renderOrder = -2; o.visible = false; cab.add(o); }
  wear(look) { this.mesh.visible = !!look?.glow; if (look?.glow) this.mat.color.set(tintOf(look)).multiplyScalar(2.4); }
}
export const fixedMat = () => new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), lampMat = () => new T.MeshBasicMaterial({ vertexColors: true });
