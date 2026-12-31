// A rainy night: lamps and lit windows reflected on wet pavement, soft halos around lamps, drops on the windshield, the warm light in the cab, and far-off thunder.
// None of it uses real lights. Reflections are drawn upside down below the ground. That shows through because roads do not write depth, and PAVED keeps it off the grass.
import * as T from './three.module.min.js';

// Put this on the material of anything that shines when wet. It marks those dots of the picture, and the reflections are drawn only there. Needs stencil: true on the renderer.
export const PAVED = { stencilWrite: true, stencilRef: 1, stencilZPass: 7681 }; // 7681: replace
const ONLY = { stencilWrite: true, stencilRef: 1, stencilFunc: 514 }; // 514: equal
const MOST = 280, NOISE = `float dice( vec2 p ) { p = fract( p * vec2( 0.1031, 0.1137 ) + 0.17 ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x ); }
  float soft( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( dice( i ), dice( i + vec2( 1.0, 0.0 ) ), f.x ), mix( dice( i + vec2( 0.0, 1.0 ) ), dice( i + 1.0 ), f.x ), f.y ); }`;
// How bright the wet ground is where the line of sight meets it, uneven like real asphalt, and fading far away.
const GROUND = `float ground( vec3 at, float from, float to ) { vec3 e = cameraPosition, r = at - e; vec2 q = e.xz + r.xz * e.y / max( e.y - at.y, 0.01 ); float near = smoothstep( 90.0, 15.0, length( q - e.xz ) ); q = mod( q, 512.0 );
    return mix( 0.62, 0.45 + 0.55 * smoothstep( 0.2, 0.8, soft( q * 1.6 ) * 0.65 + soft( q * 5.0 ) * 0.35 ), near ) * ( 1.0 - smoothstep( from, to, length( r.xz ) ) ); }`;
const glowing = q => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, ...q });

export class Wet {
  constructor(scene) {
    this.on = { value: 0 }; this.n = this.h = 0; const on = this.on;
    const many = (mat, order, names) => { const g = new T.PlaneGeometry(2, 2), m = new T.InstancedMesh(g, mat, MOST), kind = m.instanceMatrix.constructor; for (const k of names) g.setAttribute(k, new kind(new Float32Array(MOST * 4), 4)); m.frustumCulled = false; m.count = 0; m.visible = false; m.renderOrder = order; scene.add(m); return m; };
    // spot: where the lamp is and half its width. hue: its color and half the length of its streak.
    this.streaks = many(glowing({ ...ONLY, side: T.DoubleSide, uniforms: { on },
      vertexShader: 'attribute vec4 spot, hue; varying vec3 vAt, vHue; varying vec2 vU; void main() { vec3 c = vec3( spot.x, - spot.y - hue.a * 0.25, spot.z ); vec2 to = normalize( cameraPosition.xz - c.xz + 0.0001 ); vAt = c + vec3( to.y, 0.0, - to.x ) * position.x * spot.w + vec3( 0.0, position.y * hue.a, 0.0 ); vAt.y = min( vAt.y, -0.02 ); vU = position.xy; vHue = hue.rgb; gl_Position = projectionMatrix * viewMatrix * vec4( vAt, 1.0 ); }',
      fragmentShader: `uniform float on; varying vec3 vAt, vHue; varying vec2 vU; ${NOISE} ${GROUND} void main() { float k = 1.0 - vU.x * vU.x; gl_FragColor = vec4( vHue * on * k * k * ( 1.0 - vU.y * vU.y ) * ground( vAt, 80.0, 230.0 ), 1.0 ); }` }), 1, ['spot', 'hue']);
    this.halos = many(glowing({ uniforms: { on },
      vertexShader: 'attribute vec4 spot; varying vec2 vU; varying float vFar; void main() { vU = position.xy; vec4 p = viewMatrix * vec4( spot.xyz, 1.0 ); vFar = - p.z; p.xy += vU * spot.w; p.z += 0.4; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform float on; varying vec2 vU; varying float vFar; void main() { float k = max( 0.0, 1.0 - length( vU ) ); gl_FragColor = vec4( vec3( 1.0, 0.62, 0.28 ) * k * k * 0.55 * on * ( 1.0 - smoothstep( 120.0, 260.0, vFar ) ), 1.0 ); }' }), 3, ['spot']);
    // Only the side of a building that faces the camera is reflected in front of it. Upside down, that is the back side.
    this.glass = glowing({ ...ONLY, side: T.BackSide, uniforms: { on }, vertexShader: 'varying vec3 vAt; void main() { vec4 p = modelMatrix * vec4( position, 1.0 ); p.y *= -1.3; vAt = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: `uniform float on; varying vec3 vAt; ${NOISE} ${GROUND} void main() { gl_FragColor = vec4( vec3( 0.62, 0.43, 0.2 ) * on * exp( vAt.y * 0.07 ) * ground( vAt, 60.0, 170.0 ), 1.0 ); }` });
    this.glass.visible = false; this.spare = new T.Mesh(new T.PlaneGeometry(1, 1), this.glass); // never drawn, only to make the glass ready
  }
  window(o) { const m = new T.Mesh(o.geometry, this.glass); m.renderOrder = 1; o.add(m); } // the lit windows of one map square, see pieces.js
  // Gets the phone to prepare these before the first rainy night, so nothing stutters on the road.
  ready(renderer, scene, camera) { try { for (const o of [this.streaks, this.halos, this.spare, windshield()]) if (o) { const v = o.material.visible; o.material.visible = true; renderer.compile(o, camera, scene); o.material.visible = v; } } catch { /* it is made ready when it is first seen */ } }
  start(on) { this.on.value = on; this.n = this.h = 0; return on > 0.01; }
  // One light above wet ground. wide and tall: half the size of its streak. facing: [x, z] it shines toward, none for all around
  lamp(x, y, z, wide, tall, [r, g, b], eye, facing) {
    const dx = eye.x - x, dz = eye.z - z, d = Math.hypot(dx, dz); if (this.n >= MOST || d > 230) return; let k = 1; if (facing) { k = (dx * facing[0] + dz * facing[1]) / (d || 1); if (k < 0.08) return; k = Math.min(1, k * 1.6); }
    const q = this.streaks.geometry.attributes; q.spot.setXYZW(this.n, x, y, z, wide); q.hue.setXYZW(this.n++, r * k, g * k, b * k, tall);
  }
  halo(x, y, z, size) { if (this.h < MOST) this.halos.geometry.attributes.spot.setXYZW(this.h++, x, y, z, size); }
  end() {
    const go = this.on.value > 0.01; this.glass.visible = go; for (const [m, n] of [[this.streaks, this.n], [this.halos, this.h]]) { m.count = n; m.visible = go && n > 0; if (m.visible) for (const k of ['spot', 'hue']) if (m.geometry.attributes[k]) m.geometry.attributes[k].needsUpdate = true; }
  }
}

/* ---------- inside the cab ---------- */
// A small lamp in the ceiling of the cab, worked out in the material, so there is no light to add or remove. dome: where it is in the world. warm: how bright, 0 to 1.
export function lamplit(m, u) {
  m.onBeforeCompile = q => { q.uniforms.uDome = u.dome; q.uniforms.uWarm = u.warm;
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uDome; uniform float uWarm;').replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
    { vec3 l = ( viewMatrix * vec4( uDome, 1.0 ) ).xyz + vViewPosition; float f = length( l ); totalEmissiveRadiance += diffuseColor.rgb * vec3( 1.0, 0.56, 0.24 ) * uWarm * ( 0.1 + max( dot( normal, l / f ), 0.0 ) / ( 0.5 + f * f ) ); }`); };
}
export const WIPERS = [0.72, -0.28], SWING = [-1.42, 1.64]; // where the two are fastened, and the angle they start at and how far they go
// Drops on the glass. Each wiper clears its half circle, and the drops come back one by one until it passes again. wipe: how far through a wipe they are, 0 to 1.
export function windshield(on = { value: 0 }, wipe = { value: 0 }) {
  const m = new T.Mesh(new T.PlaneGeometry(2.24, 1.06), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { on, wipe },
    vertexShader: 'varying vec2 p; void main() { p = position.xy + vec2( 0.0, 3.0 ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `uniform float on, wipe; varying vec2 p; ${NOISE}
      float since( vec2 at, float x ) { vec2 d = at - vec2( x, 2.46 ); float r = length( d ), u = ( atan( - d.x, d.y ) - ( ${SWING[0].toFixed(2)} ) ) / ${SWING[1].toFixed(2)}; if ( r > 0.8 || r < 0.18 || u < 0.0 || u > 1.0 ) return 1.0; float a = acos( 1.0 - 2.0 * u ) / 6.28318; return min( fract( wipe - a ), fract( wipe + a ) ); }
      vec4 beads( float size, float keep, float s ) { vec2 g = p / size, i = floor( g ); if ( dice( i + s + 11.0 ) > keep ) return vec4( 0.0 ); vec2 c = vec2( dice( i + s ), dice( i + s + 7.3 ) ); float r = 0.12 + 0.22 * dice( i + s + 3.1 ); vec2 mid = i + 0.34 + c * 0.32, d = ( g - mid ) / r; d.y *= 0.82; float l = length( d ); if ( l > 1.0 ) return vec4( 0.0 );
        float age = min( since( mid * size, ${WIPERS[0].toFixed(2)} ), since( mid * size, ${WIPERS[1].toFixed(2)} ) ); if ( age < 0.06 + 0.8 * dice( i + s + 5.0 ) ) return vec4( 0.0 );
        float low = smoothstep( 0.1, 1.0, - d.y * 0.8 + l * 0.35 ), spot = smoothstep( 0.35, 0.0, length( d - vec2( -0.3, 0.4 ) ) ); return vec4( mix( vec3( 0.05, 0.07, 0.12 ), vec3( 0.95, 0.72, 0.42 ), low * 0.75 ) + spot * 0.7, smoothstep( 1.0, 0.75, l ) * ( 0.28 + 0.5 * low + spot * 0.4 ) ); }
      void main() { vec4 b = beads( 0.041, 0.2, 50.0 ); gl_FragColor = b.a > 0.0 ? b : beads( 0.02, 0.34, 0.0 ); gl_FragColor.a *= on; if ( gl_FragColor.a < 0.01 ) discard; }` }));
  m.position.set(0, 3, 4.7); m.rotation.x = -0.12; m.renderOrder = 6; m.visible = false; return m;
}

/* ---------- the storm far away ---------- */
// Every minute or two a glow swells in the clouds and dies down again over about 3 seconds, and thunder follows. Never a flash: the light takes most of a second to come up. Each phone has its own.
export class Thunder {
  constructor(random = Math.random) { this.random = random; this.wait = 20 + random() * 40; this.age = -1; this.glow = 0; this.toward = [0, 0.2, 1]; }
  step(dt, on) { // true once, when the thunder should be heard
    let boom = false; if (on) this.wait -= dt; if (this.age < 0 && on && this.wait <= 0) { const a = this.random() * Math.PI * 2; this.toward = [Math.cos(a) * 0.97, 0.24, Math.sin(a) * 0.97]; this.age = 0; this.late = 4 + this.random() * 4; this.wait = 60 + this.random() * 60; }
    if (this.age >= 0) { const was = this.age; this.age += dt; boom = on && was < this.late && this.age >= this.late; if (this.age > 9) this.age = -1; }
    const t = this.age, up = Math.max(0, Math.min(1, t / 0.9)), down = Math.max(0, Math.min(1, (3.2 - t) / 2.1)); this.glow = t < 0 ? 0 : up * up * (3 - 2 * up) * down * down * (3 - 2 * down); return boom;
  }
}
