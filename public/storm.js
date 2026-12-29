// Draws the weather: rain, snowflakes, wet roads and white ground. What the weather is comes from weather.js, the sky and haze are in sky.js.
import * as T from './three.module.min.js';

const ON = { snow: { value: 0 }, wet: { value: 0 }, sheen: { value: new T.Color() } }, ROAD = { value: new T.Color(0x565b5f) }; // shared by every material below
export const HILL = { value: new T.Color() }; // the haze in front of the hills, set by sky.js. A far building fades into this above the horizon, or it shows as a pale shape
// Lets a material turn white on top and wet. snow: how white it gets, 0 to 1. wet: how dark and shiny. Only numbers change while playing, so nothing is rebuilt.
export function frost(m, snow, wet = 0) {
  const much = { value: { x: snow, y: wet, isVector2: true } };
  m.onBeforeCompile = q => {
    Object.assign(q.uniforms, { uSnow: ON.snow, uWet: ON.wet, uSheen: ON.sheen, uRoad: ROAD, uMuch: much, uHill: HILL });
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <fog_vertex>', '#include <fog_vertex>\n\tvUp = dot( mvPosition.xyz, ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) / length( mvPosition.xyz );');
    q.fragmentShader = q.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\n\tgl_FragColor.rgb = mix( gl_FragColor.rgb, mix( fogColor, uHill, smoothstep( 0.0, 0.018, vUp ) ), smoothstep( fogNear, fogFar, vFogDepth ) );\n#endif');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSnow, uWet; uniform vec3 uSheen, uRoad, uHill; varying float vUp; uniform vec2 uMuch;').replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
    { vec3 sky = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ); float thick = uSnow * uMuch.x * smoothstep( 0.3, 0.7, dot( normal, sky ) ), wet = uWet * uMuch.y;
    #ifdef USE_COLOR
      if ( distance( vColor.rgb, uRoad ) < 0.012 ) thick *= 0.22; // the road on the overpass is drawn with the buildings
      if ( vColor.r > 0.5 && vColor.b < 0.1 ) thick = 0.0; // so are its yellow lines
    #endif
    diffuseColor.rgb = mix( diffuseColor.rgb * ( 1.0 - wet * 0.4 ), vec3( 0.84, 0.88, 0.94 ), thick );
    totalEmissiveRadiance += uSheen * wet * 0.5 * pow( 1.0 - clamp( dot( normalize( vViewPosition ), sky ), 0.0, 1.0 ), 4.0 ); }`);
  };
  return m;
}

// For see-through glows that add light: the haze dims them. Without this it paints their whole square white.
export const shine = m => { m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\n\tgl_FragColor.rgb *= 1.0 - smoothstep( fogNear, fogFar, vFogDepth );\n#endif'); }; return m; };
// Lamps carry farther through haze than walls do, so a red light can be seen in time to stop. glow: it adds light.
export const pierce = (m, glow = false) => { m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\n\tfloat haze = smoothstep( fogFar * 0.6, max( fogFar * 1.25, 330.0 ), vFogDepth ); ' + (glow ? 'gl_FragColor.rgb *= 1.0 - haze;' : 'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, haze );') + '\n#endif'); }; m.customProgramCacheKey = () => 'pierce' + glow; return m; };

// Drops or flakes in a box around the camera. The phone's graphics chip moves them, so they cost one draw and almost no computing.
const BOX = [46, 26, 46];
class Falling {
  constructor(scene, count, rain) {
    let r = 5; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647), p = [], c = [], idx = []; this.count = count; this.rain = rain; this.at = [0, 0, 0];
    for (let i = 0; i < count; i++) { const s = [rnd(), rnd(), rnd()]; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(...s); c.push(x, y); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
    const g = this.geo = new T.BufferGeometry(), v3 = () => ({ value: new T.Vector3() }); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('corner', new T.Float32BufferAttribute(c, 2)); g.setIndex(idx);
    const u = this.u = { shift: v3(), eye: v3(), dir: { value: new T.Vector3(0, -1, 0) }, hole: v3(), tone: { value: new T.Color() }, time: { value: 0 } };
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide,
      vertexShader: `attribute vec2 corner; uniform vec3 shift, eye, dir, hole; uniform float time; varying vec2 vAt; varying float vSee; const vec3 box = vec3( ${BOX.map(v => v.toFixed(1)).join(', ')} );
      void main() { vec3 p = mod( position * box + shift, box ) - box * 0.5; ${rain ? '' : 'p.xz += vec2( sin( time * 1.3 + position.x * 40.0 ), cos( time * 1.1 + position.z * 40.0 ) ) * 0.5;'}
        float d = length( p ); vSee = smoothstep( 1.2, 4.0, d ) * ( 1.0 - smoothstep( 15.0, 23.0, d ) ); vAt = corner; vec3 w = eye + p; if ( distance( w.xz, hole.xy ) < hole.z ) vSee = 0.0;
        ${rain ? 'vec3 side = normalize( cross( dir, p ) + vec3( 0.0001 ) ); w += side * corner.x * ( 0.008 + d * 0.0011 ) + dir * corner.y * 0.42; gl_Position = projectionMatrix * viewMatrix * vec4( w, 1.0 );'
        : 'vec4 q = viewMatrix * vec4( w, 1.0 ); q.xy += corner * ( 0.045 + position.y * 0.035 + d * 0.0016 ); gl_Position = projectionMatrix * q;'}
        if ( vSee < 0.01 ) gl_Position = vec4( 0.0, 0.0, 2.0, 1.0 ); }`,
      fragmentShader: `uniform vec3 tone; varying vec2 vAt; varying float vSee; void main() { float a = ${rain ? '( 1.0 - vAt.y * vAt.y ) * 0.42' : '( 1.0 - smoothstep( 0.4, 1.0, length( vAt ) ) ) * 0.92'}; gl_FragColor = vec4( tone, a * vSee ); \n#include <colorspace_fragment>\n}` }));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 5; scene.add(this.mesh);
  }
  move(dt, much, camera, flow, night, cab) { // flow: how the camera moves, m/s. cab: { x, z } keeps the inside of the cab dry
    this.mesh.visible = much > 0.02; if (!this.mesh.visible) return; const fall = this.rain ? [1.5, -17, 1] : [1.1, -2.6, 0.8], u = this.u, e = camera.position, c = [e.x, e.y, e.z];
    this.geo.setDrawRange(0, Math.ceil(this.count * much) * 6); u.time.value = (u.time.value + dt) % 628; this.at = this.at.map((v, i) => (v + fall[i] * dt) % BOX[i]);
    u.shift.value.set(...this.at.map((v, i) => (((v - c[i]) % BOX[i]) + BOX[i]) % BOX[i])); u.eye.value.copy(e); u.dir.value.set(fall[0] - flow.x * 0.35, fall[1], fall[2] - flow.z * 0.35).normalize(); u.hole.value.set(cab ? cab.x : 0, cab ? cab.z : 0, cab ? 1.9 : 0);
    u.tone.value.set(this.rain ? 0xdfe9f0 : 0xffffff).multiplyScalar(1 - night * 0.62);
  }
}
export class Storm {
  constructor(scene) { this.drops = new Falling(scene, 2600, true); this.flakes = new Falling(scene, 2600, false); this.flow = new T.Vector3(); this.was = new T.Vector3(); }
  // w: the weather, from weather.js. low: the color of the sky near the ground.
  draw(dt, w, camera, night, low, cab) {
    ON.snow.value = w.snow; ON.wet.value = w.rain; ON.sheen.value.copy(low); const e = camera.position;
    if (dt > 0) { const k = 1 - Math.exp(-dt * 6), x = (e.x - this.was.x) / dt, z = (e.z - this.was.z) / dt; if (Math.hypot(x, z) < 70) { this.flow.x += (x - this.flow.x) * k; this.flow.z += (z - this.flow.z) * k; } } this.was.copy(e);
    this.drops.move(dt, w.rain, camera, this.flow, night, cab); this.flakes.move(dt, w.snow, camera, this.flow, night, cab);
  }
}
