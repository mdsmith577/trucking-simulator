// Day and night: the color of the sky, the sun and moon, stars, lit windows and headlights.
import * as T from './three.module.min.js';
import { hourOf } from './clock.js';
import { CLEAR } from './weather.js';

// Headlights skim the road at such a flat angle that real light would hardly show on it. This lets flat ground catch more of a spotlight. Only spotlights are changed.
{ const k = 'lights_fragment_begin', find = 'getSpotLightInfo( spotLight, geometryPosition, directLight );'; T.ShaderChunk[k] = T.ShaderChunk[k].replace(find, find + '\n\t\t{ float skim = saturate( dot( geometryNormal, directLight.direction ) ); directLight.color *= skim > 0.0 ? ( 0.5 + 0.5 * skim ) / max( skim, 0.004 ) : 0.0; }'); }

// hour, top of the sky, horizon and haze, light from above, light from the ground, how much, sun or moon color, how strong.
// The sun and moon trade places at 5.9 and 19.3, when neither gives any light. 8.2 to 17.2 is the daytime look.
const NIGHT = [0x0a1530, 0x22365a, 0x8ea8dc, 0x3c465e, 0.85, 0x9db8ee, 0.85], NOON = [0xa0cee4, 0xbcdce8, 0xe8f4ff, 0x9a8f5c, 1.9, 0xfff0d2, 2.6];
const KEYS = [[0, ...NIGHT], [4.7, ...NIGHT], [5.9, 0x3d5680, 0xd99a7a, 0xb9b8d0, 0x6a5a50, 1, 0x9db8ee, 0], [5.9, 0x3d5680, 0xd99a7a, 0xb9b8d0, 0x6a5a50, 1, 0xffa868, 0], [6.9, 0x8bbbd8, 0xf3cfa6, 0xe0e4f0, 0x8a7c5c, 1.5, 0xffc890, 1.6], [8.2, ...NOON], [17.2, ...NOON], [18.4, 0x7fa6c8, 0xf2b981, 0xe6d8d8, 0x8a7458, 1.5, 0xffb070, 1.7], [19.3, 0x3f4f7e, 0xd67f66, 0xb4a8c4, 0x62525a, 1, 0xff8a50, 0], [19.3, 0x3f4f7e, 0xd67f66, 0xb4a8c4, 0x62525a, 1, 0x9db8ee, 0], [20.4, ...NIGHT], [24, ...NIGHT]]
  .map(([h, ...v]) => [h, ...v.map((q, i) => i === 4 || i === 6 ? q : new T.Color(q))]);
// Weather: top of the sky, the haze near the ground, how far you see, where the haze starts, how much sun is lost.
const GRAY = { rain: [0x75838c, 0x98a5ad, 480, 50, 0.88], snow: [0xaab4bc, 0xccd4da, 340, 30, 0.85], fog: [0xc3cccf, 0xccd3d5, 150, 2, 0.8] }, bright = c => c.r * 0.3 + c.g * 0.6 + c.b * 0.1, FULL = bright(new T.Color(NOON[1]));
for (const v of Object.values(GRAY)) { v[0] = new T.Color(v[0]); v[1] = new T.Color(v[1]); }
const MOON = new T.Vector3(-0.55, 0.5, -0.62).normalize();

export class Sky {
  constructor(scene) {
    this.scene = scene; this.at = -1; this.key = 0; this.murk = 0; this.c = new T.Color(); this.glow = []; this.night = 0; // glow: { set(n) } things that light up at night, 0 to 1
    scene.fog = new T.Fog(0xbcdce8, 160, 760);
    this.hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1); this.sun = new T.DirectionalLight(0xffffff, 1); this.toward = new T.Vector3(0, 1, 0);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); Object.assign(this.sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 10, far: 160 }); this.sun.shadow.bias = -0.0015;
    scene.add(this.hemi, this.sun, this.sun.target);
    const u = this.u = { top: { value: new T.Color() }, low: { value: new T.Color() }, ball: { value: new T.Color() }, to: { value: this.toward }, size: { value: 0.999 }, halo: { value: 0 }, show: { value: 1 } };
    this.dome = new T.Mesh(new T.SphereGeometry(1400, 24, 16), new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
      fragmentShader: 'uniform vec3 top, low, ball, to; uniform float size, halo, show; varying vec3 v; void main() { vec3 d = normalize( v ); float up = clamp( d.y / 0.55, 0.0, 1.0 ), near = max( dot( d, to ), 0.0 ); vec3 c = mix( low, top, pow( up, 0.7 ) ); c += ball * halo * pow( near, 24.0 ); c = mix( c, ball, show * smoothstep( size, size + 0.0004, near ) ); gl_FragColor = vec4( c, 1.0 ); \n#include <colorspace_fragment>\n}' }));
    this.dome.frustumCulled = false; this.dome.renderOrder = -30; scene.add(this.dome);
    { const p = []; let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 520; i++) { const y = 0.05 + rnd() * 0.93, a = rnd() * Math.PI * 2, q = Math.sqrt(1 - y * y) * 1350; p.push(Math.cos(a) * q, y * 1350, Math.sin(a) * q); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); this.stars = new T.Points(g, new T.PointsMaterial({ color: 0xe6eeff, size: 2.2, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false })); this.stars.frustumCulled = false; this.stars.renderOrder = -29; scene.add(this.stars); }
    // Always the same two lamps, one for you and one for the closest teammate. Adding or removing lights makes the phone rebuild every shader, which stutters.
    this.lamps = [0, 1].map(() => { const l = new T.SpotLight(0xfff0cc, 0, 80, 0.5, 0.75, 0.5); scene.add(l, l.target); return l; });
  }
  // m: game minutes. w: the weather, see weather.js. Changes slowly, so most frames do nothing.
  time(m, w = CLEAR) {
    const key = w.rain + w.snow * 3 + w.fog * 9; if (Math.abs(m - this.at) < 0.1 && Math.abs(key - this.key) < 0.004) return; this.at = m; this.key = key;
    const h = hourOf(m); let i = KEYS.length - 2; while (i > 0 && KEYS[i][0] > h) i--;
    const a = KEYS[i], b = KEYS[i + 1], k = (h - a[0]) / (b[0] - a[0] || 1), mix = (o, j) => o.copy(a[j]).lerp(b[j], k), num = j => a[j] + (b[j] - a[j]) * k, day = h > 5.9 && h < 19.3;
    mix(this.u.top.value, 1); mix(this.u.low.value, 2); let far = 760, start = 160, veil = 0; { const lit = Math.max(0.05, Math.min(1, bright(this.u.low.value) / FULL)); for (const [id, [top, low, see, from, shade]] of Object.entries(GRAY)) { const n = w[id]; if (!n) continue; this.u.top.value.lerp(this.c.copy(top).multiplyScalar(lit), n); this.u.low.value.lerp(this.c.copy(low).multiplyScalar(lit), n); far *= (see / 760) ** n; start *= (from / 160) ** n; veil = Math.max(veil, shade * n); } }
    this.murk = veil; this.scene.fog.near = start; this.scene.fog.far = far; this.scene.fog.color.copy(this.u.low.value); mix(this.hemi.color, 3); mix(this.hemi.groundColor, 4); this.hemi.intensity = num(5); mix(this.sun.color, 6); this.sun.intensity = num(7) * (1 - veil); this.hemi.intensity *= 1 + veil * 0.12;
    if (day) { const g = (h - 5.9) / 13.4 * Math.PI; this.toward.set(Math.cos(g) * 0.85, Math.max(0.12, Math.sin(g)), 0.42).normalize(); } else this.toward.copy(MOON);
    this.u.ball.value.copy(this.sun.color); if (!day) this.u.ball.value.set(0xe9efff); this.u.size.value = day ? 0.9988 : 0.9993; this.u.halo.value = (day ? 0.35 : 0.1) * (1 - veil); this.u.show.value = (day ? 1 : Math.min(1, num(7) * 2)) * Math.max(0, 1 - veil * 1.4);
    this.night = Math.max(0, Math.min(1, h < 12 ? (6.9 - h) / 1.4 : (h - 18.2) / 1.4)); this.stars.material.opacity = Math.max(0, this.night * 1.6 - 0.75) * Math.max(0, 1 - veil * 1.4); this.stars.visible = this.stars.material.opacity > 0;
    for (const g of this.glow) g(Math.max(this.night, veil * 0.4)); // windows and yard lights also come on under dark clouds
  }
  // Keeps the sky around the camera and the sun's shadows around the truck.
  place(t, camera) {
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
