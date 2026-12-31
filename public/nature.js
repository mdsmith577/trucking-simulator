// Draws the small moments (moments.js): everything solid is one draw, everything soft (glows, smoke, mist, fireflies) another. Shapes are written again each frame while one shows, and cost nothing the rest of the time. No lights are added.
import * as T from './three.module.min.js';
import { chain, momentOf } from './moments.js';
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
const inks = new Map(), ink = hex => { let c = inks.get(hex); if (!c) { const q = new T.Color(hex); inks.set(hex, c = [q.r, q.g, q.b]); } return c; };

// Solid shapes with flat sides. set() says where the next shape stands, then x is across, y up and z ahead.
class Pen {
  constructor(scene, most) {
    this.most = most; this.n = 0; this.p = new Float32Array(most * 3); this.c = new Float32Array(most * 3); this.m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]; const g = this.geo = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); this.p = g.attributes.position.array; this.c = g.attributes.color.array;
    this.mesh = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, side: T.DoubleSide })); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 1; scene.add(this.mesh);
  }
  start(x, z) { this.n = 0; this.mesh.position.set(x, 0, z); this.ox = x; this.oz = z; }
  set(x, y, z, h = 0, k = 1, roll = 0, pitch = 0) { const c = Math.cos(h), s = Math.sin(h), a = Math.cos(roll), b = Math.sin(roll), d = Math.cos(pitch), e = Math.sin(pitch), m = this.m; m[0] = c * a + s * b * e; m[1] = -c * b + s * a * e; m[2] = s * d; m[3] = b * d; m[4] = a * d; m[5] = -e; m[6] = -s * a + c * b * e; m[7] = s * b + c * a * e; m[8] = c * d; m[9] = x - this.ox; m[10] = y; m[11] = z - this.oz; m[12] = k; }
  dot(x, y, z, c) { if (this.n >= this.most) return; const m = this.m, i = this.n++ * 3, k = m[12]; x *= k; y *= k; z *= k; this.p[i] = m[9] + m[0] * x + m[1] * y + m[2] * z; this.p[i + 1] = m[10] + m[3] * x + m[4] * y + m[5] * z; this.p[i + 2] = m[11] + m[6] * x + m[7] * y + m[8] * z; this.c[i] = c[0]; this.c[i + 1] = c[1]; this.c[i + 2] = c[2]; }
  tri(a, b, c, color) { const q = ink(color); this.dot(a[0], a[1], a[2], q); this.dot(b[0], b[1], b[2], q); this.dot(c[0], c[1], c[2], q); }
  quad(a, b, c, d, color) { this.tri(a, b, c, color); this.tri(a, c, d, color); }
  box(x, y, z, w, h, l, color) { const a = w / 2, b = l / 2, q = (i, j, k) => [x + i * a, y + j * h, z + k * b]; for (const [i, j, k, m] of [[[-1, 0, 1], [1, 0, 1], [1, 1, 1], [-1, 1, 1]], [[1, 0, -1], [-1, 0, -1], [-1, 1, -1], [1, 1, -1]], [[1, 0, 1], [1, 0, -1], [1, 1, -1], [1, 1, 1]], [[-1, 0, -1], [-1, 0, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]]]) this.quad(q(...i), q(...j), q(...k), q(...m), color); }
  limb(a, b, u, v, color) { // four-sided, u wide at a and v wide at b
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, w = Math.abs(d[1]) / l > 0.9 ? [0, 0, 1] : [0, 1, 0]; let e = [d[1] * w[2] - d[2] * w[1], d[2] * w[0] - d[0] * w[2], d[0] * w[1] - d[1] * w[0]]; const n = Math.hypot(...e); e = e.map(q => q / n); const f = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]].map(q => q / l);
    const at = (p, r, i) => { const s = i === 0 || i === 3 ? -1 : 1, t = i < 2 ? -1 : 1; return p.map((q, j) => q + (e[j] * s + f[j] * t) * r / 2); }; for (let i = 0; i < 4; i++) this.quad(at(a, u, i), at(a, u, (i + 1) % 4), at(b, v, (i + 1) % 4), at(b, v, i), color); this.quad(at(b, v, 0), at(b, v, 1), at(b, v, 2), at(b, v, 3), color);
  }
  wheel(x, y, z, r, w, color, hub) { const N = 10, q = (i, s, k = 1) => [x + s * w / 2, y + Math.sin(i / N * TAU) * r * k, z + Math.cos(i / N * TAU) * r * k]; for (let i = 0; i < N; i++) { this.quad(q(i, -1), q(i + 1, -1), q(i + 1, 1), q(i, 1), color); for (const s of [-1, 1]) { this.tri([x + s * w / 2, y, z], q(i, s), q(i + 1, s), color); this.tri([x + s * (w / 2 + 0.02), y, z], q(i, s * 1.02, 0.5), q(i + 1, s * 1.02, 0.5), hub); } } }
  // A bird one meter across. up: how high the wings are, -1 to 1.
  bird(up, body, wing, tip = wing, neck = 0) {
    const a = up * 0.75, b = up * 0.45 - 0.12, x1 = 0.06 + Math.cos(a) * 0.24, y1 = Math.sin(a) * 0.24, x2 = x1 + Math.cos(b) * 0.24, y2 = y1 + Math.sin(b) * 0.24, n = [0, 0.02, 0.3 + neck], e = [0, 0.02, -0.34];
    for (const s of [1, -1]) { const m = [s * 0.065, 0, 0.02]; this.tri(n, m, [0, 0.07, 0], body); this.tri(e, [0, 0.07, 0], m, body); this.tri(n, [0, -0.07, 0], m, body); this.tri(e, m, [0, -0.07, 0], body); this.tri([0, 0.01, -0.2], [s * 0.1, 0.01, -0.42], [0, 0.01, -0.38], body); this.quad([s * 0.04, 0.03, 0.13], [s * x1, y1, 0.15], [s * x1, y1, -0.08], [s * 0.04, 0.03, -0.13], wing); this.tri([s * x1, y1, 0.15], [s * x2, y2, 0], [s * x1, y1, -0.08], tip); }
  }
  end(see) { const m = this.mesh; m.visible = this.n > 0 && see > 0.01; if (!m.visible) return; m.material.opacity = see; this.geo.setDrawRange(0, this.n); this.geo.attributes.position.needsUpdate = this.geo.attributes.color.needsUpdate = true; }
}

// Soft round things that face you. cover: 0 adds light like a lamp, 1 hides what is behind like smoke. hard: 1 has crisp edges.
class Mistbrush {
  constructor(scene, most) {
    this.most = most; const g = this.geo = new T.BufferGeometry(), idx = [], add = (name, n) => { g.setAttribute(name, new T.Float32BufferAttribute(new Float32Array(most * 4 * n), n)); return g.attributes[name].array; }; this.p = add('position', 3); this.a = add('at', 3); this.t = add('tone', 4); this.k = add('cover', 1); for (let i = 0; i < most; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); g.setIndex(idx);
    this.u = { near: { value: 160 }, far: { value: 760 } };
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms: this.u, transparent: true, premultipliedAlpha: true, depthWrite: false, side: T.DoubleSide,
      vertexShader: 'attribute vec3 at; attribute vec4 tone; attribute float cover; uniform float near, far; varying vec3 vAt; varying vec4 vTone; varying float vCover; void main() { vec4 q = modelViewMatrix * vec4( position, 1.0 ); vAt = at; vTone = tone; vCover = cover; if ( cover >= 0.0 ) vTone.a *= 1.0 - smoothstep( near, far, - q.z ); gl_Position = projectionMatrix * q; }',
      fragmentShader: 'varying vec3 vAt; varying vec4 vTone; varying float vCover; void main() { float d = length( vAt.xy ), s = 1.0 - smoothstep( 0.0, 1.0, d ), a = mix( s * s, 1.0 - smoothstep( 0.8, 1.0, max( abs( vAt.x ), abs( vAt.y ) ) ), vAt.z ) * vTone.a; gl_FragColor = vec4( vTone.rgb, 1.0 );\n#include <colorspace_fragment>\ngl_FragColor = vec4( gl_FragColor.rgb * a, a * max( vCover, 0.0 ) ); }' }));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 3; scene.add(this.mesh); this.n = 0;
  }
  start(x, z, camera, fog, see) { this.n = 0; this.mesh.position.set(x, 0, z); this.ox = x; this.oz = z; const e = camera.matrixWorld.elements; this.r = [e[0], e[1], e[2]]; this.up = [e[4], e[5], e[6]]; this.eye = camera.position; this.see = see; this.u.near.value = fog.near; this.u.far.value = fog.far; }
  corner(i, x, y, z, u, v, hard, c, a, cover) { const j = i * 3, k = i * 4; this.p[j] = x - this.ox; this.p[j + 1] = y; this.p[j + 2] = z - this.oz; this.a[j] = u; this.a[j + 1] = v; this.a[j + 2] = hard; this.t[k] = c[0]; this.t[k + 1] = c[1]; this.t[k + 2] = c[2]; this.t[k + 3] = a * this.see; this.k[i] = cover; }
  blot(x, y, z, w, h, color, a, cover = 0, hard = 0) { if (this.n >= this.most || a <= 0.003) return; const c = Array.isArray(color) ? color : ink(color), n = this.n++ * 4, r = this.r, u = this.up; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, j], q) => this.corner(n + q, x + r[0] * w * i + u[0] * h * j, y + r[1] * w * i + u[1] * h * j, z + r[2] * w * i + u[2] * h * j, i, j, hard, c, a, cover)); }
  // From a to b, brightest at b. For the sky: the haze leaves it alone (cover -1).
  streak(a, b, w, color, k) { if (this.n >= this.most) return; const c = ink(color), n = this.n++ * 4, e = this.eye, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], s = [b[0] - e.x, b[1] - e.y, b[2] - e.z], v = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]], l = Math.hypot(...v) || 1, o = v.map(q => q / l * w); this.corner(n, a[0] - o[0], a[1] - o[1], a[2] - o[2], -1, -1, 0, c, k, -1); this.corner(n + 1, b[0] - o[0], b[1] - o[1], b[2] - o[2], 0, -1, 0, c, k, -1); this.corner(n + 2, b[0] + o[0], b[1] + o[1], b[2] + o[2], 0, 1, 0, c, k, -1); this.corner(n + 3, a[0] + o[0], a[1] + o[1], a[2] + o[2], -1, 1, 0, c, k, -1); }
  end() { this.mesh.visible = this.n > 0; if (!this.n) return; this.geo.setDrawRange(0, this.n * 6); for (const n of ['position', 'at', 'tone', 'cover']) this.geo.attributes[n].needsUpdate = true; }
}

// A band across the sky, drawn behind everything but the sky itself: the rainbow and the northern lights.
function band(scene, steps, uniforms, vertex, fragment) {
  const p = [], idx = []; for (let i = 0; i <= steps; i++) { p.push(i / steps, 0, 0, i / steps, 1, 0); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, vertexShader: `uniform vec3 way; varying vec2 v; varying float up; void main() { v = position.xy; vec3 d; ${vertex} up = d.y; gl_Position = projectionMatrix * viewMatrix * vec4( cameraPosition + d * 1150.0, 1.0 ); }`, fragmentShader: `uniform float see, time; varying vec2 v; varying float up; void main() { ${fragment}\n#include <colorspace_fragment>\n}` }));
  m.frustumCulled = false; m.visible = false; m.renderOrder = -28; scene.add(m); return m;
}

/* ---------- one line for each moment. q: what place() gave. t: seconds since it began. at(along, across): a point on the ground, counted from where the truck was then ---------- */
const DEER = 0x9c6d44, DEER2 = 0x85593a, PALE = 0xf0e6d4;
const DRAW = {
  geese({ pen, q, t, at, r }) {
    const n = 9 + Math.floor(r() * 3), go = q.v * 0.94 + 5, side = q.side, x = mix(-46, 58, t / 26) * side, turn = Math.atan2(4 * side, go); for (let i = 0; i < n; i++) { const row = Math.ceil(i / 2), s = i % 2 ? 1 : -1, a = 118 + go * t - q.v * t * 0.04 - row * 6.4, p = at(a - (go - q.v) * t * 0.55, x + s * row * 5 + Math.sin(t * 0.7 + i) * 0.5); pen.set(p.x, 31 + Math.sin(t * 0.9 + i * 1.7) * 0.7 + row * 0.3, p.z, q.h + turn, 5.4); pen.bird(Math.sin(t * 6.2 - row * 0.8), 0x6d5f50, 0x574c42, 0x3d3631, 0.2); }
  },
  flock({ pen, q, t, r, m, near }) {
    m.up ??= -1; if (m.up < 0 && (near < 170 || t > 11)) m.up = t; const T0 = m.up < 0 ? 0 : t - m.up, out = q.h + q.side * Math.PI / 2; for (let i = 0; i < 34; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 11, wait = r() * 1.6, f = 0.8 + r() * 0.4, w = r() * TAU, u = Math.max(0, T0 - wait), go = u * u / (u + 1.5) * 7.5 * f, h = out + Math.sin(u * 0.55 + w * 0.25) * 0.8 - q.side * 0.75; const x = q.spot.x + Math.cos(a) * d + Math.sin(h) * go, z = q.spot.z + Math.sin(a) * d + Math.cos(h) * go, y = 0.35 + ease(u / 7) * (17 + 9 * f) + Math.sin(u * 1.9 + w) * Math.min(1.6, u * 0.4); pen.set(x, y, z, u ? h : w, 2.7); pen.bird(u ? Math.sin(t * 17 + w) : 0.9, 0x2e2b31, 0x37343d, 0x23222a); }
  },
  leaves({ pen, q, t, r, p, y, eye }) {
    const X = 34, Z = 46, c = Math.cos(q.h), s = Math.sin(q.h), INK = [0xd9892b, 0xc4602a, 0xe0b23c, 0xa8752f], wrap = (v, n) => ((v % n) + n) % n - n / 2; for (let i = 0; i < 80; i++) { const sp = 2.6 + r() * 2.4, w = r() * TAU, u = r() * X, v = r() * Z, hi = 0.3 + r() * 5.5, k = 0.5 + r() * 0.35, color = INK[Math.floor(r() * 4)], mx = p.x * c - p.z * s, mz = p.x * s + p.z * c; const a = wrap(u + q.side * sp * t - mx, X), b = wrap(v + Math.sin(t * 0.6 + w) * 1.5 - mz, Z) + 19, edge = Math.min(1, (X / 2 - Math.abs(a)) / 3), h = y + Math.max(0.06, hi + Math.sin(t * 1.5 + w) * 0.9); if (Math.abs(a) < 1.9 && b < 8.5) continue; const wx = p.x + a * c + b * s, wz = p.z - a * s + b * c; if (Math.hypot(wx - eye.x, h - eye.y, wz - eye.z) < 6) continue; // never inside the truck, or right in front of your eyes
      pen.set(wx, h, wz, w + t * 1.4, k * edge, Math.sin(t * 2.3 + w) * 1.2, Math.cos(t * 1.9 + w) * 1.1); pen.quad([0, 0, 0.5], [0.26, 0.04, 0], [0, 0, -0.5], [-0.26, 0.04, 0], color); }
  },
  deer({ pen, q, t, r, near, p }) {
    for (let i = 0; i < 4; i++) { const x = q.spot.x + (r() - 0.5) * 15, z = q.spot.z + (r() - 0.5) * 15, h = r() * TAU, small = i === 3 ? 0.66 : 1, late = r() * 1.2, look = ease((150 - near) / 22 - late * 0.6), graze = (1 - look) * (i % 2 ? 1 : ease(Math.sin(t * 0.5 + i * 2) + 0.5)), to = Math.atan2(p.x - x, p.z - z) - h, turn = Math.atan2(Math.sin(to), Math.cos(to)) * look, yaw = clamp(turn, -1.5, 1.5), k = 2.1 * small; pen.set(x, 0, z, h, k);
      pen.limb([0, 0.98, -0.62], [0, 1.02, 0.55], 0.5, 0.46, DEER); pen.box(0, 0.98, -0.72, 0.16, 0.26, 0.12, PALE); for (const a of [-1, 1]) for (const b of [-0.52, 0.45]) pen.limb([a * 0.15, 0.85, b], [a * 0.15, 0, b + 0.03], 0.15, 0.07, DEER2);
      const nx = Math.sin(yaw) * 0.3, hy = mix(1.72, 0.3, graze), hz = mix(0.88, 1.12, graze), hx = nx * (1 - graze * 0.6); pen.limb([0, 1.06, 0.5], [hx, hy, hz], 0.34, 0.2, DEER); const f = [Math.sin(yaw), Math.cos(yaw)]; pen.limb([hx - f[0] * 0.08, hy + 0.03, hz - f[1] * 0.08], [hx + f[0] * 0.36, hy - 0.08 - graze * 0.12, hz + f[1] * 0.36], 0.23, 0.11, DEER);
      for (const a of [-1, 1]) { const ex = hx + f[1] * a * 0.1, ez = hz - f[0] * a * 0.1; pen.limb([ex, hy + 0.1, ez], [ex + f[1] * a * 0.2, hy + 0.26, ez - f[0] * a * 0.2], 0.1, 0.03, DEER2); if (i === 0) { const b = [ex + f[1] * a * 0.22, hy + 0.5, ez - f[0] * a * 0.22]; pen.limb([ex, hy + 0.1, ez], b, 0.05, 0.04, 0xd8c8a4); pen.limb(b, [b[0] + f[0] * 0.2, b[1] + 0.26, b[2] + f[1] * 0.2], 0.04, 0.02, 0xd8c8a4); pen.limb(b, [b[0] - f[0] * 0.12, b[1] + 0.24, b[2] - f[1] * 0.12], 0.04, 0.02, 0xd8c8a4); } } }
  },
  balloon({ pen, soft, q, t, at, r }) {
    const p = at(300 + q.v * 0.93 * t, q.side * (mix(66, 34, t / 46))), y = 52 + t * 0.12 + Math.sin(t * 0.4) * 0.8, C = [[0xe2574c, 0xf6e7c8], [0x3f7fb8, 0xf4c95d], [0xe88b3a, 0xfaf0dc]][Math.floor(r() * 3)], N = 16, R = [[-1.05, 0.16], [-0.8, 0.45], [-0.4, 0.82], [0.05, 1], [0.5, 0.9], [0.85, 0.55], [1.02, 0]]; pen.set(p.x, y, p.z, t * 0.03, 15);
    for (let i = 0; i < N; i++) for (let j = 1; j < R.length; j++) { const v = ([h, w], k) => [Math.cos(k / N * TAU) * w, h, Math.sin(k / N * TAU) * w], a = R[j - 1], b = R[j]; pen.quad(v(a, i), v(a, i + 1), v(b, i + 1), v(b, i), j === 3 && i % 2 ? C[1] : C[i % 2]); }
    pen.box(0, -1.6, 0, 0.2, 0.17, 0.2, 0x8a5a33); for (const a of [-1, 1]) for (const b of [-1, 1]) pen.limb([a * 0.09, -1.43, b * 0.09], [a * 0.12, -1.05, b * 0.12], 0.014, 0.014, 0x5a4a3c); const f = ease(Math.sin(t * 0.8) * 4 - 2.6); soft.blot(p.x, y - 15.5, p.z, 5, 6, 0xffb046, f * 0.8);
  },
  hawk({ pen, q, t, at }) { const a = t * 0.5 * q.side, p = at(108 + q.v * 0.98 * t + Math.sin(a) * 17, q.side * 14 + Math.cos(a) * 17), h = q.h + (q.side > 0 ? Math.PI / 2 : -Math.PI / 2) - a * -1; const dx = Math.cos(a) * q.side * 17 * 0.5, dc = -Math.sin(a) * q.side * 17 * 0.5; pen.set(p.x, 21 + Math.sin(t * 0.3) * 1.5, p.z, q.h + Math.atan2(dc, dx), 9, q.side * 0.32); pen.bird(0.26 + (Math.sin(t * 0.7) > 0.93 ? Math.sin(t * 9) * 0.4 : 0), 0x8a5b38, 0x6f4a30, 0x3f2d22); },
  tractor({ pen, soft, q, t, r }) {
    const go = t * 2.4 - 20, h = q.h, x = q.spot.x + Math.sin(h) * go * 0.7, z = q.spot.z + Math.cos(h) * go * 0.7, B = 0xc9432f, D = 0x2b2a2b, H = 0xe9d9a8; pen.set(x, 0, z, h, 1.7, 0, Math.sin(t * 5) * 0.012);
    pen.box(0, 0.85, 1.05, 0.85, 0.75, 1.9, B); pen.box(0, 0.8, -0.45, 1.05, 0.5, 1.2, B); pen.box(0, 1.3, -0.45, 1.15, 1, 1.15, 0x4c6470); pen.box(0, 2.3, -0.45, 1.35, 0.12, 1.35, B); pen.limb([0.3, 1.6, 1.5], [0.3, 2.35, 1.5], 0.1, 0.1, D); for (const s of [-1, 1]) { pen.wheel(s * 0.85, 0.85, -0.55, 0.85, 0.42, D, H); pen.wheel(s * 0.65, 0.5, 1.55, 0.5, 0.28, D, H); } pen.box(0, 0.35, -2.4, 3.4, 0.22, 1.1, 0x7b7f82); pen.limb([0, 0.55, -1.1], [0, 0.5, -2.4], 0.14, 0.14, D);
    for (let i = 0; i < 26; i++) { const life = 5.5, a = (t + i * life / 26) % life, w = r(), b = -4 - a * 2.6 * 0.7 - w; soft.blot(x + Math.sin(h) * b + Math.cos(h) * (w - 0.5) * 5, 0.6 + a * 0.6, z + Math.cos(h) * b - Math.sin(h) * (w - 0.5) * 5, 1.4 + a * 1.1, 0.8 + a * 0.6, 0xc9ae82, 0.3 * (1 - a / life) * Math.min(1, a * 2), 1); }
  },
  stars({ soft, q, t, r, eye }) {
    for (let i = 0; i < 4; i++) { const start = 0.6 + i * 3.1 + r() * 1.2, a = q.h + (r() - 0.5) * 0.42, e = 0.13 + r() * 0.09, s = r() < 0.5 ? 1 : -1, big = i === 1 ? 1.5 : 0.8 + r() * 0.3, u = (t - start) / (0.95 * big); if (u <= 0 || u >= 1.35) continue; const at = k => { const A = a + s * 0.36 * big * k, E = e - 0.085 * big * k; return [eye.x + Math.sin(A) * Math.cos(E) * 1100, eye.y + Math.sin(E) * 1100, eye.z + Math.cos(A) * Math.cos(E) * 1100]; }, head = Math.min(1, u), tail = Math.max(0, u - 0.4); soft.streak(at(tail), at(head), 4.2 * big, 0xeaf2ff, Math.min(1, u * 6) * clamp((1.35 - u) / 0.45)); if (u < 1) { const p = at(head); soft.streak([p[0], p[1] - 0.01, p[2]], [p[0] + 0.01, p[1], p[2]], 7 * big, 0xffffff, 0.9); } }
  },
  fireflies({ soft, q, t, at, r }) { const long = q.far + q.v * 26 + 60; for (let i = 0; i < 230; i++) { const a = r() * long - 10, s = r() < 0.5 ? 1 : -1, o = 9 + r() ** 1.6 * 30, w = r() * TAU, rate = 1.1 + r() * 0.9, y = 0.5 + r() * 2.6, p = at(a + Math.sin(t * 0.5 + w) * 1.4, s * (o + Math.cos(t * 0.43 + w * 2) * 1.2)), on = Math.max(0, Math.sin(t * rate + w)) ** 3; if (on < 0.03) continue; const h = y + Math.sin(t * 0.8 + w) * 0.5, d = Math.hypot(p.x - soft.eye.x, p.z - soft.eye.z), k = 0.05 + d * 0.0022; soft.blot(p.x, h, p.z, k * 5, k * 5, 0xb6e84a, on * 0.4); soft.blot(p.x, h, p.z, k * 1.5, k * 1.5, 0xf4ffb0, on); } },
  mist({ soft, q, t, at, r, haze }) { const long = q.far + q.v * 30 + 120, c = haze; for (let i = 0; i < 90; i++) { const a = r() * long, s = i % 2 ? 1 : -1, w = 16 + r() * 22, o = w + 13 + r() ** 1.4 * 80, h = 1.3 + r() * 1.9, p = at(a, s * (o + Math.sin(t * 0.08 + r() * 6) * 5)), d = Math.hypot(p.x - soft.eye.x, p.z - soft.eye.z); soft.blot(p.x, h * 0.8, p.z, w, h * 1.5, c, 0.55 * clamp((d - 14) / 26), 1); } },
  owl({ pen, q, t, at }) { const k = t / 11, p = at(22 + q.v * 0.99 * t + k * 12, q.side * mix(-30, 32, k)), flap = Math.sin(t * 1.3) > 0.35 ? Math.sin(t * 8) * 0.75 : 0.12; pen.set(p.x, 13 + 2.5 * (k - 0.5) ** 2 * 4, p.z, q.h + Math.atan2(q.side * 70 / 11, 14 / 11 + q.v * 0.5), 5.4, q.side * 0.12); pen.bird(flap, 0xf6ecd9, 0xe8d6b2, 0xcdb184, -0.04); },
  train({ pen, soft, q, t, at }) {
    const go = 440 + t * (q.v * 0.45 + 5); for (let i = 0; i < 9; i++) { const a = go - i * 15.6, p = at(a, q.side * q.out); pen.set(p.x, 0, p.z, q.h); if (!i) { pen.box(0, 1, 0, 3, 2.6, 14, 0x35506b); pen.box(0, 3.6, -3.6, 3, 1.2, 6.2, 0x35506b); const f = at(a + 8, q.side * q.out); soft.blot(f.x, 3.2, f.z, 5, 4, 0xffe9b8, 0.75); soft.blot(f.x, 3.2, f.z, 1, 1, 0xfffbe8, 1); continue; } pen.box(0, 1, 0, 3, 3.3, 14.6, 0x46586b); pen.box(0, 4.3, 0, 2.4, 0.35, 14, 0x3a4856); for (let k = 0; k < 6; k++) { const w = at(a - 5.6 + k * 2.25, q.side * (q.out - 1.75)); soft.blot(w.x, 3.1, w.z, 0.72, 0.62, 0xffcf7d, 0.95, 0, 1); soft.blot(w.x, 2.9, w.z, 2.6, 2.2, 0xffb65c, 0.16); } }
  },
  campfire({ pen, soft, q, t, r }) {
    const { x, z } = q.spot, f = 0.8 + 0.12 * Math.sin(t * 11) + 0.1 * Math.sin(t * 17.3 + 1); pen.set(x, 0, z, 0, 1.5); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; pen.limb([Math.cos(a) * 0.75, 0.08, Math.sin(a) * 0.75], [Math.cos(a) * 0.08, 0.6, Math.sin(a) * 0.08], 0.17, 0.13, 0x5a3c28); } for (const a of [0.6, 2.7, 4.6]) { const c = Math.cos(a), s = Math.sin(a); pen.limb([c * 2.3 - s * 0.9, 0.25, s * 2.3 + c * 0.9], [c * 2.3 + s * 0.9, 0.25, s * 2.3 - c * 0.9], 0.42, 0.42, 0x6b4a32); }
    soft.blot(x, 1.4, z, 9, 5.5, 0xff8a34, 0.34 * f); soft.blot(x, 1.2, z, 3.2, 2.7, 0xff7a22, 0.6 * f); for (let i = 0; i < 9; i++) { const a = (t * 1.3 + i / 9) % 1, w = r() * TAU; soft.blot(x + Math.sin(w) * 0.35 * (1 - a), 0.5 + a * 2.1, z + Math.cos(w) * 0.35 * (1 - a), 0.62 * (1 - a * 0.7), 0.85 * (1 - a * 0.5), i % 3 ? 0xffa436 : 0xffe08a, 0.8 * (1 - a)); }
    for (let i = 0; i < 22; i++) { const life = 16, a = (t + i * life / 22) % life; soft.blot(x + a * a * 0.05 + Math.sin(a * 0.7 + t * 0.2) * 0.5, 2.6 + a * 1.5, z + Math.sin(a * 0.5) * 0.7, 0.5 + a * 0.17, 0.9 + a * 0.14, 0x8f97a8, 0.24 * (1 - a / life) * Math.min(1, a), 1); }
  },
  bats({ pen, q, t, at, r }) { for (let i = 0; i < 12; i++) { const w = r() * TAU, a = 44 + r() * 34 + q.v * 0.96 * t, o = q.side * mix(-34, 34, t / 14) + (r() - 0.5) * 24, f = 1.5 + r(), x = Math.sin(t * f * 1.7 + w) * 2.6 + Math.sin(t * 5.1 + w) * 0.7, p = at(a + Math.cos(t * f + w) * 3, o + x); pen.set(p.x, 10 + r() * 7 + Math.sin(t * f * 2.1 + w * 2) * 1.6, p.z, q.h + q.side * 1.1 + Math.sin(t * f + w) * 0.9, 2.5); pen.bird(Math.sin(t * 21 + w * 3), 0x211d28, 0x2b2534, 0x2b2534); } },
  rainbow() {}, aurora() {},
};
// The one sound a moment makes: which, how loud, how far away, and when.
const CALLS = { geese: [['honks', 0.1, 60, 2.5], ['honks', 0.07, 90, 12]], train: [['farhorn', 0.14, 60, 5]] };

export class Nature {
  constructor(scene) {
    this.scene = scene; this.pen = new Pen(scene, 6600); this.soft = new Mistbrush(scene, 520); const u = () => ({ see: { value: 0 }, time: { value: 0 }, way: { value: new T.Vector3(0, 0, -1) } });
    // Smaller than a real one, so the whole bow fits on a phone.
    this.bow = band(scene, 90, u(), 'float a = position.x * 3.14159, r = mix( 0.275, 0.33, position.y ); vec3 c = normalize( vec3( way.x, -0.13, way.z ) ), s = normalize( cross( c, vec3( 0.0, 1.0, 0.0 ) ) ), t = cross( s, c ); d = cos( r ) * c + sin( r ) * ( cos( a ) * s + sin( a ) * t );', 'float k = v.y * 1.1 - 0.05; vec3 c = clamp( vec3( smoothstep( 0.42, 0.72, k ) + 0.55 * ( 1.0 - smoothstep( 0.0, 0.2, k ) ), smoothstep( 0.18, 0.45, k ) * ( 1.0 - smoothstep( 0.68, 0.95, k ) ), 1.0 - smoothstep( 0.3, 0.52, k ) ), 0.0, 1.0 ); gl_FragColor = vec4( c, see * 0.5 * smoothstep( 0.0, 0.18, v.y ) * ( 1.0 - smoothstep( 0.8, 1.0, v.y ) ) * smoothstep( 0.03, 0.2, up ) );');
    this.bow.material.blending = 1; // over the sky, not added to it, or a pale morning washes it out
    this.glow = band(scene, 60, u(), 'float a = ( position.x - 0.5 ) * 2.5, e = 0.05 + position.y * 0.62; vec3 s = vec3( - way.z, 0.0, way.x ); d = cos( e ) * ( cos( a ) * way + sin( a ) * s ) + vec3( 0.0, sin( e ), 0.0 );', 'float a = ( v.x - 0.5 ) * 2.5, f = a * 3.1; vec3 sum = vec3( 0.0 ); for ( int i = 0; i < 2; i ++ ) { float o = float( i ) * 2.4, b = 0.1 + float( i ) * 0.13 + 0.07 * sin( f + time * 0.11 + o ) + 0.035 * sin( f * 2.7 - time * 0.17 + o ), h = v.y - b, ray = 0.62 + 0.38 * sin( a * 41.0 + 3.0 * sin( f * 2.0 + time * 0.21 + o ) + time * 0.3 ) * sin( a * 17.0 - time * 0.13 + o ); float g = smoothstep( 0.0, 0.07, h ) * exp( - max( h, 0.0 ) * 4.6 ) * ray * ( 0.6 + 0.4 * sin( f * 1.3 - time * 0.09 + o ) ); sum += mix( vec3( 0.1, 0.9, 0.3 ), vec3( 0.42, 0.22, 0.75 ), smoothstep( 0.1, 0.5, h ) ) * g * ( 1.0 - float( i ) * 0.35 ); } gl_FragColor = vec4( sum, see * 0.62 * smoothstep( 0.0, 0.16, v.x ) * smoothstep( 1.0, 0.84, v.x ) * smoothstep( 1.0, 0.7, v.y ) );');
    this.parts = [this.pen.mesh, this.soft.mesh, this.bow, this.glow]; this.m = {}; this.key = null;
  }
  ready(renderer, camera) { for (const o of this.parts) o.visible = true; try { renderer.compile(this.scene, camera); } catch { /* made ready when first seen */ } this.hide(); } // so the phone does not stop for a moment when the first one shows
  hide() { for (const o of this.parts) o.visible = false; }
  // on: from Moments. t: its age. p: the truck, y: the height of the road under it. call(id, loud, away): plays a sound
  draw(on, t, p, y, camera, sky, call) {
    if (!on) { if (this.key) { this.key = null; this.hide(); } return; }
    if (this.key !== on) { this.hide(); this.key = on; this.m = { told: 0 }; }
    const { pen, soft } = this, { id, h } = on, secs = momentOf(id).secs, slow = id === 'aurora' ? 9 : ['rainbow', 'mist', 'fireflies'].includes(id) ? 5 : 2, see = ease(t / slow) * ease((secs - t) / slow), c = Math.cos(h), s = Math.sin(h), where = on.spot || p;
    pen.mesh.material.emissive.setScalar(id === 'owl' ? 0.3 : 0); // pale from below too
    camera.updateMatrixWorld(); pen.start(on.x, on.z); soft.start(on.x, on.z, camera, this.scene.fog, see); const low = sky.u.low.value, k = 0.35 * (1 - sky.night) + 0.1;
    DRAW[id]({ pen, soft, q: on, t, p, y, eye: camera.position, m: this.m, r: chain(on.seed ^ 0x77), near: Math.hypot(where.x - p.x, where.z - p.z), haze: [low.r + (1 - low.r) * k, low.g + (1 - low.g) * k, low.b + (1 - low.b) * k], at: (a, o) => ({ x: on.x + s * a + c * o, z: on.z + c * a - s * o }) }); pen.end(see); soft.end();
    for (const [o, name] of [[this.bow, 'rainbow'], [this.glow, 'aurora']]) { o.visible = id === name; if (o.visible) { o.material.uniforms.see.value = see; o.material.uniforms.time.value = t + 40; if (on.a) o.material.uniforms.way.value.set(on.a[0], 0, on.a[1]).normalize(); } }
    const list = CALLS[id] || []; if (list[this.m.told] && t > list[this.m.told][3]) call(...list[this.m.told++]);
  }
}
