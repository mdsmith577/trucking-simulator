// Small helpers for the facts file of a city (davenport.js is the example). No graphics and no imports, so every facts file can use it.
export const LOW = -21; // how high the river towns lie: downtown Moline, Bettendorf and Davenport
// A piece of level ground that lies at an angle. u0 to u1: along turn from the point x, z. v0 to v1: across it. fade: over how many meters the hills begin
export const lot = (u0, u1, v0, v1, x, z, turn, fade) => { const u = (u0 + u1) / 2, v = (v0 + v1) / 2, c = Math.cos(turn), s = Math.sin(turn); return { x: x + u * c + v * s, z: z - u * s + v * c, w: (u1 - u0) / 2, d: (v1 - v0) / 2, turn, fade }; };
// Level ground at a height of its own
export const level = (pads, y = LOW) => pads.map(q => ({ ...q, at: y }));
// Is x, z in a yard? s: the depot or truck stop, standing on the road and facing h. u0 to u1: to its left and right, -2 to v1: from the road to the back
export const inYard = (s, x, z, u0, u1, v1) => { const a = x - s.x, b = z - s.z, c = Math.cos(s.h), n = Math.sin(s.h), u = a * c - b * n, v = a * n + b * c; return u > u0 && u < u1 && v > -2 && v < v1; };
// How far x, z is from a line of points, in meters. For a short street. A long one that every corner of a truck asks about needs its pieces sorted, like gap67
export const gap = (line, x, z) => { let d = Infinity; for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return d; };
// A sign beside a road. rows: what it says. h: the way it faces. w: how wide, tall, up: from the ground to its lower edge
export const sign = (rows, p, h, w, tall, up, color = '#0a6248') => ({ rows, x: p.x, z: p.z, h, w, tall, up, color });
