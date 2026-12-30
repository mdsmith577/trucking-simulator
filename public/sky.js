// Day and night: the color of the sky, clouds, the hills far away, the sun and moon, stars, lit windows and headlights.
import * as T from './three.module.min.js';
import { hourOf } from './clock.js';
import { CLEAR } from './weather.js';
import { HILL } from './storm.js';

// Headlights skim the road at such a flat angle that real light would hardly show on it. This lets flat ground catch more of a spotlight. Only spotlights are changed.
{ const k = 'lights_fragment_begin', find = 'getSpotLightInfo( spotLight, geometryPosition, directLight );'; T.ShaderChunk[k] = T.ShaderChunk[k].replace(find, find + '\n\t\t{ float skim = saturate( dot( geometryNormal, directLight.direction ) ); directLight.color *= skim > 0.0 ? ( 0.5 + 0.5 * skim ) / max( skim, 0.004 ) : 0.0; }'); }

// Things sink behind the horizon where the haze has all but hidden them, or a far building shows as a pale shape in front of the hills. Only things that take the haze.
T.ShaderChunk.fog_pars_vertex = T.ShaderChunk.fog_pars_vertex.replace('varying float vFogDepth;', 'varying float vFogDepth;\n\tuniform float fogFar;');
T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace('gl_Position =', '#ifdef USE_FOG\n\t{ vec3 sky = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz; mvPosition.xyz -= sky * max( dot( mvPosition.xyz, sky ) + cameraPosition.y - 0.2, 0.0 ) * smoothstep( fogFar * 0.84, fogFar, - mvPosition.z ); }\n#endif\ngl_Position =');

// hour, top of the sky, horizon and haze, light from above, light from the ground, how much, sun or moon color, how strong, middle of the sky, hills, clouds.
// The sun and moon trade places at 5.9 and 19.3, when neither gives any light. 8.2 to 15.4 is the daytime look, and the warm evening light runs from there to 20.6: about 5 real minutes.
const NIGHT = [0x0a1433, 0x2d4270, 0x93a9dc, 0x3c465e, 0.9, 0x9db8ee, 0.85, 0x1b2c56, 0x131f40, 0x33466f], NOON = [0x6fb4e2, 0xd2e9ee, 0xeaf4ff, 0x9a8f5c, 1.9, 0xfff0d2, 2.6, 0xa3d4ec, 0x7fae9f, 0xffffff];
const DAWN = [0x4b5f9a, 0xf3b7a0, 0xd9bfd4, 0x7a6260, 1.45], DUSK = [0x37407a, 0xf08c62, 0xd8a8b8, 0x7a5a58, 1.45], PINK = [0xc593b4, 0x6c608a, 0xf0a8a8], ROSE = [0xc0607f, 0x5a3d66, 0xf08a7a];
const KEYS = [[0, ...NIGHT], [4.7, ...NIGHT], [5.9, ...DAWN, 0x9db8ee, 0, ...PINK], [5.9, ...DAWN, 0xffa868, 0, ...PINK], [6.7, 0x7aa6d6, 0xfcd6ac, 0xffe6d0, 0x9a8462, 1.85, 0xffc080, 2.2, 0xf2c3b4, 0x8d89a4, 0xffe0cc], [8.2, ...NOON], [15.4, ...NOON],
  [16.7, 0x6fa3d0, 0xfcdca0, 0xffeac4, 0xa08a56, 1.95, 0xffcf86, 3.2, 0xf3d5a6, 0x97987f, 0xfff0d0], [18.4, 0x5577b4, 0xffbb70, 0xffdcae, 0xa8845a, 2.05, 0xffa04e, 3.4, 0xf09c78, 0x87607c, 0xffc09a], [19.3, ...DUSK, 0xff7a40, 0, ...ROSE], [19.3, ...DUSK, 0x9db8ee, 0, ...ROSE], [20.6, ...NIGHT], [24, ...NIGHT]]
  .map(([h, ...v]) => [h, ...v.map((q, i) => i === 4 || i === 6 ? q : new T.Color(q))]);
// Weather: top of the sky, the haze near the ground, how far you see, where the haze starts, how much sun is lost.
const GRAY = { rain: [0x75838c, 0x98a5ad, 480, 50, 0.88], snow: [0xaab4bc, 0xccd4da, 340, 30, 0.85], fog: [0xc3cccf, 0xccd3d5, 150, 2, 0.8] }, bright = c => c.r * 0.3 + c.g * 0.6 + c.b * 0.1, FULL = bright(new T.Color(NOON[1]));
for (const v of Object.values(GRAY)) { v[0] = new T.Color(v[0]); v[1] = new T.Color(v[1]); }
const RAINY = [0x0b1228, 0x141f3a, 0x24324f].map(c => new T.Color(c)); // rain at night is a deep blue: top, middle, near the ground
const MOON = new T.Vector3(-0.55, 0.5, -0.62).normalize();

export class Sky {
  constructor(scene) {
    this.scene = scene; this.at = -1; this.key = 0; this.murk = 0; this.c = new T.Color(); this.glow = []; this.night = 0; // glow: { set(n) } things that light up at night, 0 to 1
    scene.fog = new T.Fog(0xbcdce8, 160, 760);
    this.hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1); this.sun = new T.DirectionalLight(0xffffff, 1); this.toward = new T.Vector3(0, 1, 0);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); Object.assign(this.sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 10, far: 160 }); this.sun.shadow.bias = -0.0015;
    scene.add(this.hemi, this.sun, this.sun.target);
    const col = () => ({ value: new T.Color() }), u = this.u = { top: col(), mid: col(), low: col(), ball: col(), ridge: col(), cloud: col(), to: { value: this.sunAt = new T.Vector3(0, 1, 0) }, moon: { value: MOON }, halo: { value: 0 }, show: { value: 1 }, luna: { value: 0 }, clear: { value: 1 }, bolt: { value: 0 }, toward: { value: new T.Vector3(0, 0.2, 1) } };
    this.dome = new T.Mesh(new T.SphereGeometry(1400, 24, 16), new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
      fragmentShader: `uniform vec3 top, mid, low, ball, ridge, cloud, to, moon, toward; uniform float halo, show, luna, clear, bolt; varying vec3 v;
        float dice( vec2 p ) { p = fract( p * vec2( 0.1031, 0.1137 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x ); }
        float soft( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( dice( i ), dice( i + vec2( 1.0, 0.0 ) ), f.x ), mix( dice( i + vec2( 0.0, 1.0 ) ), dice( i + 1.0 ), f.x ), f.y ); }
        void main() {
          vec3 d = normalize( v ); if ( d.y < -0.02 ) { gl_FragColor = vec4( low, 1.0 );
          #include <colorspace_fragment>
          return; }
          float y = max( d.y, 0.0 ), near = max( dot( d, to ), 0.0 );
          vec3 c = mix( mix( low, mid, smoothstep( 0.03, 0.26, y ) ), top, smoothstep( 0.14, 0.75, y ) );
          float up = smoothstep( 0.0, 0.1, y ); c += ball * halo * up * ( 0.32 * pow( near, 7.0 ) + 0.5 * pow( near, 70.0 ) );
          if ( y > 0.05 && clear > 0.0 ) { vec2 p = d.xz / ( y + 0.16 ) * vec2( 2.6, 0.75 ); float n = soft( p + 7.0 ) * 0.62 + soft( p * 2.3 ) * 0.27 + soft( p * 5.1 ) * 0.11; c = mix( c, cloud, smoothstep( 0.56, 0.82, n ) * 0.62 * clear * smoothstep( 0.07, 0.2, y ) * ( 1.0 - smoothstep( 0.5, 0.9, y ) ) ); }
          if ( bolt > 0.0 ) { vec2 p = d.xz / ( y + 0.2 ) * 1.6; c += vec3( 0.075, 0.085, 0.13 ) * bolt * pow( max( dot( d, toward ), 0.0 ), 5.0 ) * smoothstep( 0.0, 0.12, y ) * ( 0.35 + 0.65 * smoothstep( 0.3, 0.75, soft( p + 3.0 ) * 0.7 + soft( p * 2.7 ) * 0.3 ) ); } // a storm far away lights up its clouds
          c = mix( c, max( c, mix( ball, vec3( 1.0, 0.93, 0.7 ), 0.6 ) ) + 0.12, show * smoothstep( 0.9983, 0.9987, near ) );
          c = mix( c, vec3( 0.84, 0.88, 1.0 ), luna * smoothstep( 0.9992, 0.9995, dot( d, moon ) ) );
          if ( d.y < 0.13 ) { float a = atan( d.z, d.x );
            float h1 = 0.056 + 0.013 * sin( a * 5.0 + 1.0 ) + 0.008 * sin( a * 11.0 + 4.0 ) + 0.002 * sin( a * 29.0 );
            float h2 = 0.035 + 0.008 * sin( a * 7.0 + 3.0 ) + 0.005 * sin( a * 17.0 + 1.0 ) + 0.002 * sin( a * 47.0 );
            float h3 = 0.017 + 0.004 * sin( a * 9.0 + 5.0 ) + 0.0025 * sin( a * 23.0 + 2.0 ) + 0.0012 * sin( a * 160.0 ) * sin( a * 61.0 );
            float e = 0.0012; vec3 hz = low;
            c = mix( c, mix( hz, ridge, clear * ( 0.12 + 0.30 * smoothstep( 0.03, h1, y ) ) ), clear * smoothstep( h1 + e, h1 - e, y ) );
            c = mix( c, mix( hz, ridge, clear * ( 0.12 + 0.55 * smoothstep( 0.01, h2, y ) ) ), clear * smoothstep( h2 + e, h2 - e, y ) );
            c = mix( c, mix( hz, ridge, clear * ( 0.95 * smoothstep( -0.004, h3, y ) ) ), clear * smoothstep( h3 + e, h3 - e, y ) ); }
          gl_FragColor = vec4( c, 1.0 );
          #include <colorspace_fragment>
        }` }));
    this.dome.frustumCulled = false; this.dome.renderOrder = -30; scene.add(this.dome);
    { const p = []; let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 520; i++) { const y = 0.1 + rnd() * 0.88, a = rnd() * Math.PI * 2, q = Math.sqrt(1 - y * y) * 1350; p.push(Math.cos(a) * q, y * 1350, Math.sin(a) * q); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); this.stars = new T.Points(g, new T.PointsMaterial({ color: 0xe6eeff, size: 2.2, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false })); this.stars.frustumCulled = false; this.stars.renderOrder = -29; scene.add(this.stars); }
    // Always the same two lamps, one for you and one for the closest teammate. Adding or removing lights makes the phone rebuild every shader, which stutters.
    this.lamps = [0, 1].map(() => { const l = new T.SpotLight(0xfff0cc, 0, 80, 0.5, 0.75, 0.5); scene.add(l, l.target); return l; });
  }
  // m: game minutes. w: the weather, see weather.js. Changes slowly, so most frames do nothing.
  time(m, w = CLEAR) {
    const key = w.rain + w.snow * 3 + w.fog * 9; if (Math.abs(m - this.at) < 0.1 && Math.abs(key - this.key) < 0.004) return; this.at = m; this.key = key;
    const h = hourOf(m); let i = KEYS.length - 2; while (i > 0 && KEYS[i][0] > h) i--;
    const a = KEYS[i], b = KEYS[i + 1], k = (h - a[0]) / (b[0] - a[0] || 1), mix = (o, j) => o.copy(a[j]).lerp(b[j], k), num = j => a[j] + (b[j] - a[j]) * k, day = h > 5.9 && h < 19.3;
    mix(this.u.top.value, 1); mix(this.u.low.value, 2); mix(this.u.mid.value, 8); mix(this.u.ridge.value, 9); mix(this.u.cloud.value, 10); let far = 760, start = 160, veil = 0; { const lit = Math.max(0.05, Math.min(1, bright(this.u.low.value) / FULL)); for (const [id, [top, low, see, from, shade]] of Object.entries(GRAY)) { const n = w[id]; if (!n) continue; this.u.top.value.lerp(this.c.copy(top).multiplyScalar(lit), n); this.u.low.value.lerp(this.c.copy(low).multiplyScalar(lit), n); this.u.mid.value.lerp(this.c.copy(low).lerp(top, 0.5).multiplyScalar(lit), n); far *= (see / 760) ** n; start *= (from / 160) ** n; veil = Math.max(veil, shade * n); } }
    { const k = w.rain * Math.max(0, Math.min(1, h < 12 ? (6.9 - h) / 1.4 : (h - 18.2) / 1.4)) * 0.9; if (k > 0) ['top', 'mid', 'low'].forEach((q, i) => this.u[q].value.lerp(RAINY[i], k)); }
    this.murk = veil; this.scene.fog.near = start; this.scene.fog.far = far; this.scene.fog.color.copy(this.u.low.value); mix(this.hemi.color, 3); mix(this.hemi.groundColor, 4); this.hemi.intensity = num(5); mix(this.sun.color, 6); this.sun.intensity = num(7) * (1 - veil); this.hemi.intensity *= 1 + veil * 0.12;
    if (day) { const g = (h - 5.9) / 13.4 * Math.PI; this.toward.set(Math.cos(g) * 0.85, Math.max(0.12, Math.sin(g)), 0.42).normalize(); } else this.toward.copy(MOON);
    const g = (h - 5.9) / 13.4 * Math.PI, dusk = h < 12 ? (h - 4.7) / 1.2 : (20.6 - h) / 1.3; this.sunAt.set(Math.cos(g) * 0.85, Math.sin(g), 0.42).normalize(); // the sun you see goes all the way down behind the hills
    if (day) this.u.ball.value.copy(this.sun.color); else this.u.ball.value.set(0xff8a58); const warm = Math.max(0, Math.min(1, dusk)); this.u.clear.value = Math.max(0, 1 - veil * 1.4); this.u.halo.value = warm * (1 - Math.min(1, Math.sin(g)) * 0.55) * (1 - veil); this.u.show.value = warm * this.u.clear.value; this.u.luna.value = day ? 0 : Math.min(1, num(7) * 2) * this.u.clear.value;
    this.night = Math.max(0, Math.min(1, h < 12 ? (6.9 - h) / 1.4 : (h - 18.2) / 1.4)); this.stars.material.opacity = Math.max(0, this.night * 1.6 - 0.75) * Math.max(0, 1 - veil * 1.4); this.stars.visible = this.stars.material.opacity > 0;
    for (const g of this.glow) g(Math.max(this.night, veil * 0.4)); // windows and yard lights also come on under dark clouds
  }
  // The sky for pictures drawn on a flat page: top, middle and horizon. In steps, so they are not drawn again all the time.
  seen() { const c = this.c, u = this.u; return [u.top, u.mid, u.low].map(q => { c.copy(q.value); c.setRGB(...['r', 'g', 'b'].map(k => Math.round(Math.sqrt(c[k]) * 24) / 24).map(v => v * v)); return '#' + c.getHexString(); }); }
  // Keeps the sky around the camera and the sun's shadows around the truck.
  place(t, camera) {
    HILL.value.copy(this.u.low.value).lerp(this.u.ridge.value, 0.62 * this.u.clear.value).convertLinearToSRGB(); // the library mixes haze in after its colors are ready for the screen
    const d = this.toward, y = Math.max(0.42, d.y), l = 95 / Math.hypot(d.x, y, d.z); this.sun.position.set(t.x + d.x * l, y * l, t.z + d.z * l); this.sun.target.position.set(t.x, 0, t.z); // never so low that shadows run out of the picture
    this.dome.position.copy(camera.position); this.stars.position.copy(camera.position);
  }
  // level: 0 off, 1 on, 2 brights. p is the truck, ground(along) the height of the road that far ahead of its hitch.
  lamp(i, level, p, ground) {
    const l = this.lamps[i]; if (!level) { l.intensity = 0; return; }
    const s = Math.sin(p.h), c = Math.cos(p.h), far = level > 1 ? 60 : 32; l.position.set(p.x + s * 6.2, ground(5) + 1.9, p.z + c * 6.2); l.target.position.set(p.x + s * far, ground(far) + (level > 1 ? 1.4 : 0), p.z + c * far); l.target.updateMatrixWorld();
    l.intensity = level > 1 ? 32 : 19; l.distance = level > 1 ? 240 : 95; l.angle = level > 1 ? 0.62 : 0.5;
  }
}
