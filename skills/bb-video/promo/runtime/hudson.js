// hudson.js: Hudson River School luminous landscape painting (哈德逊河画派), one of bb-video's visual styles (style notes in styles/hudson/STYLE.md). Load after promo.js.
// One frame: a 19th-century American wilderness panorama in smooth oil glazes — a low sun veiled in haze, ridge behind ridge fading paler and bluer into the
// distance (aerial perspective), light rays in the valley mist, a mirror lake, a dark detailed foreground of framing trees and rocks, and a tiny figure for scale;
// fine canvas weave, craquelure and amber varnish over it, and around it a gilt frame on a museum wall.
// The whole landscape is one WebGL2 fragment shader (sky, clouds, rays, up to 8 terrain layers, air, water); trees, rocks and figures are painted in Canvas 2D once
// and composited as depth-sorted textures; the last pass is the varnished canvas, the frame and the wall. Every frame is a pure function of t; no libraries.
//
//   const H = PROMO.hudson(F, { light: 'golden', seed, wall: 'burgundy' | 'green' | 'slate' | '#hex', captions })
//   World units: 1 unit = 1 px of a 1080-short-side frame at zoom 1; (0, 0) is the centre of the painting, y grows downward.
//   SCENES   H.scene(name, { at, trans: 'gallery' | 'dissolve', dur, light, air })        a new painting; 'gallery' walks along the wall to the next frame
//   PAINT    H.sky · H.range (a terrain layer; returns a handle) · H.water · H.falls · H.tree · H.rocks · H.figure · H.deer · H.canoe · H.birds · H.earth · H.paintIn
//   TIME     H.light(t, name | {…}) · H.air(t, amount) · H.rays(t, amount) · H.sun(t, [x, y]) · H.cam(t, { x, y, z }) · H.wall(t, { x, y, z })
//   INFO     H.note (engraved label + leader) · H.measure (surveyor's sight line) · H.swatches (oil colour chips) · H.card (museum wall label) · H.plate (brass title plate)
//   TYPE     H.title (engraved capitals)
//   HELPERS  H.L(landscape, portrait, square) · H.hazed(hex, depth, t) · layer.yAt(x)
// Sounds the runtime emits (styles/hudson/sound.js): brush, glaze, nib, chime, steps, plate.
(function () {
  const P = window.PROMO;
  const L10N = (P && P.M) || ((zh, en) => (/^zh/i.test(document.documentElement.lang || '') ? zh : en));
  if (!P) throw new Error(L10N('hudson.js 要在 promo.js 之后加载', 'hudson.js must load after promo.js'));
  const { el, set } = P;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, q) => a + (b - a) * q;
  const sm = (q) => { q = cl(q); return q * q * (3 - 2 * q); };
  const seg = (t, a, b) => sm((t - a) / Math.max(1e-4, b - a));
  const TAU = Math.PI * 2;
  const rgb = (h) => { if (Array.isArray(h)) return h; const s = String(h).replace('#', ''); const f = s.length === 3 ? s.split('').map((c) => c + c).join('') : s; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255); };
  const toHex = (c) => '#' + c.map((x) => Math.round(cl(x) * 255).toString(16).padStart(2, '0')).join('');
  const mixC = (a, b, q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)];
  const css = (c, a = 1) => { const v = rgb(c); return `rgba(${Math.round(v[0] * 255)},${Math.round(v[1] * 255)},${Math.round(v[2] * 255)},${a})`; };
  const hashS = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const mix32 = (x) => { x = Math.imul(x ^ (x >>> 16), 0x7feb352d); x = Math.imul(x ^ (x >>> 15), 0x846ca68b); return (x ^ (x >>> 16)) >>> 0; };
  const rngOf = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // the same 1D value noise as the shader (integer hash), so the page knows where a ridge runs and can stand a tree on it
  const h1 = (i, s) => mix32(((i | 0) ^ Math.imul(s, 0x9e3779b1)) >>> 0) / 4294967296;
  const n1 = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10), a = h1(i, s); return a + (h1(i + 1, s) - a) * u; };

  // ---------- Light: one preset is a whole hour of the day (sky, sun, the tint of lit and shaded ground, the colour of the air) ----------
  const LIGHTS = {
    golden: { zen: '#5a82a4', mid: '#b4c3b6', hor: '#f4d7a2', sun: '#ffc46e', core: '#fff2cf', amb: '#74839c', key: '#ffe2b4', haze: '#a9bbd0', hazeSun: '#f6d7a3', cloudLit: '#ffe4ba', cloudDark: '#8d8794', water: '#3a4c54', glow: 1.0, disk: 1, stars: 0, size: 0.030, varnish: 1.0 },
    noon: { zen: '#3d76b3', mid: '#8db8dc', hor: '#d3e4ee', sun: '#fff3da', core: '#ffffff', amb: '#8799b3', key: '#fff5e4', haze: '#a8c6e6', hazeSun: '#d7e6f1', cloudLit: '#ffffff', cloudDark: '#a4b3c6', water: '#33566c', glow: 0.5, disk: 1, stars: 0, size: 0.024, varnish: 0.6 },
    dawn: { zen: '#6c90b3', mid: '#d5c2c7', hor: '#ffd8c2', sun: '#ffcfae', core: '#fff5e8', amb: '#8a95af', key: '#ffe2d0', haze: '#c3cde0', hazeSun: '#ffdccb', cloudLit: '#ffe5da', cloudDark: '#a19bb2', water: '#546977', glow: 0.9, disk: 1, stars: 0, size: 0.030, varnish: 0.8 },
    sunset: { zen: '#3d5c88', mid: '#c68d86', hor: '#ffb25c', sun: '#ff9646', core: '#ffe7ac', amb: '#676a92', key: '#ffb876', haze: '#9a92b6', hazeSun: '#ffb672', cloudLit: '#ffae78', cloudDark: '#69597a', water: '#393d54', glow: 1.25, disk: 1, stars: 0, size: 0.034, varnish: 1.0 },
    dusk: { zen: '#253e69', mid: '#8a6d8d', hor: '#ee8849', sun: '#ff7638', core: '#ffce88', amb: '#4a557c', key: '#d58868', haze: '#646b94', hazeSun: '#e5875a', cloudLit: '#ff6c48', cloudDark: '#473d61', water: '#292e47', glow: 0.9, disk: 0, stars: 0.12, size: 0.03, varnish: 1.0 },
    storm: { zen: '#39444f', mid: '#69757d', hor: '#c6bfa6', sun: '#ffe4ae', core: '#fff5da', amb: '#59646f', key: '#f1e0b6', haze: '#84909b', hazeSun: '#d6ccae', cloudLit: '#d6d1c1', cloudDark: '#373d47', water: '#2d383e', glow: 0.7, disk: 0, stars: 0, size: 0.03, varnish: 0.9 },
    night: { zen: '#0e1830', mid: '#1d2f50', hor: '#3c5377', sun: '#cbdcff', core: '#f3f7ff', amb: '#2f4167', key: '#a5bce4', haze: '#2f4368', hazeSun: '#6b86b2', cloudLit: '#9bb2da', cloudDark: '#1a2740', water: '#0f1b2f', glow: 0.6, disk: 1, stars: 0.85, size: 0.026, varnish: 0.7 },
    // no air at all (the Moon): a black sky, hard white sun, nothing between the eye and the far ridge
    vacuum: { zen: '#000000', mid: '#000000', hor: '#020203', sun: '#ffffff', core: '#ffffff', amb: '#34353b', key: '#f7f3ea', haze: '#000000', hazeSun: '#000000', cloudLit: '#000000', cloudDark: '#000000', water: '#000000', glow: 0.1, disk: 1, stars: 1, size: 0.02, varnish: 0.25 },
  };
  const L_COL = ['zen', 'mid', 'hor', 'sun', 'core', 'amb', 'key', 'haze', 'hazeSun', 'cloudLit', 'cloudDark', 'water'], L_NUM = ['glow', 'disk', 'stars', 'size', 'varnish'];
  const resolveLight = (spec) => { const base = typeof spec === 'string' ? LIGHTS[spec] : { ...(LIGHTS[spec.base || 'golden']), ...spec }; if (!base) throw new Error(L10N(`没有这种光：${spec}`, `No such light: ${spec}`)); const o = {}; for (const k of L_COL) o[k] = rgb(base[k]); for (const k of L_NUM) o[k] = base[k]; return o; };
  const mixLight = (a, b, q) => { const o = {}; for (const k of L_COL) o[k] = mixC(a[k], b[k], q); for (const k of L_NUM) o[k] = lerp(a[k], b[k], q); return o; };

  // ---------- Ground: two tones broken into each other, an accent dabbed over them ----------
  const MATS = {
    forest: ['#1f3520', '#36502a', '#5d7033', 0.22],
    autumn: ['#39472a', '#8d5a22', '#cc6428', 0.5],
    meadow: ['#54692f', '#84903f', '#c6ae58', 0.3],
    rock: ['#655d54', '#8a7f70', '#b3a58e', 0.2],
    earth: ['#2b221a', '#463725', '#6d5d38', 0.2],
    moon: ['#6b6966', '#8a8782', '#a6a29b', 0.15],
  };
  const KINDS = { peaks: 0, hills: 1, forest: 2 };

  // ---------- Shaders ----------
  const COMMON = `
precision highp float; precision highp int;
#define MAXL 8
uniform vec2 uRes; uniform float uS, uTime;
uniform vec3 uCam, uAmb, uKey, uHaze, uHazeSun, uSunCol;
uniform vec2 uSunPos; uniform float uGlow, uAir, uSunSide;
uniform int uNL;
uniform vec4 uLa[MAXL], uLb[MAXL], uLe[MAXL], uLm[MAXL];
uint hu(uint x){ x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
float h1(int i, uint s){ return float(hu(uint(i) ^ (s * 0x9e3779b1U))) * (1.0 / 4294967296.0); }
float h2(ivec2 p, uint s){ return float(hu(uint(p.x) * 0x27d4eb2dU ^ hu(uint(p.y) ^ (s * 0x9e3779b1U)))) * (1.0 / 4294967296.0); }
float n1(float x, uint s){ float i = floor(x), f = x - i; float u = f*f*f*(f*(f*6.0 - 15.0) + 10.0); float a = h1(int(i), s); return a + (h1(int(i) + 1, s) - a) * u; }
float n2(vec2 p, uint s){ vec2 i = floor(p), f = p - i; vec2 u = f*f*(3.0 - 2.0*f); ivec2 I = ivec2(i);
  return mix(mix(h2(I, s), h2(I + ivec2(1, 0), s), u.x), mix(h2(I + ivec2(0, 1), s), h2(I + ivec2(1, 1), s), u.x), u.y); }
float fbm2(vec2 p, uint s, int oct){ float a = 0.5, v = 0.0, n = 0.0; for (int k = 0; k < oct; k++){ v += a * n2(p, s + uint(k) * 17U); n += a; p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.03 + 11.7; a *= 0.5; } return v / n; }
// one terrain layer's skyline at x (painting units, y up)
float ridge(int i, float x){
  vec4 A = uLa[i], B = uLb[i], E = uLe[i]; uint sd = uint(A.w); int kind = int(B.y + 0.5);
  float f = A.z, a = 1.0, s = 0.0, n = 0.0;
  for (int k = 0; k < 6; k++){
    float v = n1(x * f + float(k) * 3.1, sd + uint(k) * 101U);
    if (kind == 0) { v = 1.0 - abs(2.0 * v - 1.0); v = pow(v, 1.5); }
    s += v * a; n += a; a *= B.z; f *= 2.07;
  }
  float e = (x - E.x) / max(E.y, 1e-3);
  float y = A.x + A.y * (s / n - 0.5) * 2.0 + E.z * exp(-e * e) + E.w * x;
  if (kind == 2) { float T = uLm[i].z; y += pow(n1(x * T * 4.5, sd + 7U), 0.7) * (0.13 / T) + (n1(x * T * 13.0, sd + 8U) - 0.5) * (0.05 / T) + pow(n1(x * T * 9.0, sd + 9U), 6.0) * (0.14 / T); }
  return y;
}
// the camera: near layers slide and grow more than far ones (a real push-in, not a flat zoom)
vec2 xf(vec2 p, float d){ float zl = 1.0 + (uCam.z - 1.0) * mix(1.0, 0.22, d); return p / zl + uCam.xy * mix(1.0, 0.05, d); }
vec2 sunScreen(){ return (uSunPos - uCam.xy * 0.05) * (1.0 + (uCam.z - 1.0) * 0.22); }
float fogOf(float d){ return 1.0 - exp(-uAir * pow(d, 1.6) * 1.9); }
vec3 airCol(vec2 p){ return mix(uHaze, uHazeSun, exp(-length(p - sunScreen()) * 2.6) * min(uGlow, 1.0) * 0.85); }
`;
  const FULL_VS = `#version 300 es
layout(location = 0) in vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;
  const LAND_FS = `#version 300 es
${COMMON}
uniform float uHorizon, uSunSize, uDisk, uStars, uRays, uRevSky, uRevWater, uWaterY, uWaterOn, uWaterDepth;
uniform vec3 uZen, uMid, uHor, uSunCore, uCloudLit, uCloudDark, uWaterCol, uUnderA, uUnderB;
uniform vec4 uCloud; uniform int uWaterAfter;
uniform vec3 uLc1[MAXL], uLc2[MAXL], uLc3[MAXL];
out vec4 o;
vec3 skyCol(vec2 q){
  float e = q.y - uHorizon;
  vec3 c = mix(mix(uHor, uMid, smoothstep(-0.02, 0.30, e)), uZen, smoothstep(0.16, 0.85, e));
  vec2 d = q - uSunPos; float r = length(d);
  c += uSunCol * (0.50 * exp(-r * r * 46.0) + 0.26 * exp(-r * 5.5) + 0.10 * exp(-r * 2.0)) * uGlow;
  c = mix(c, uHazeSun, 0.30 * exp(-abs(e) * 8.0) * exp(-abs(d.x) * 1.1) * min(uGlow, 1.0));
  if (uStars > 0.01) {
    vec2 sp = q * 85.0; ivec2 ci = ivec2(floor(sp));
    float st = step(0.955, h2(ci, 77U)) * smoothstep(0.10, 0.0, length(fract(sp) - vec2(h2(ci, 78U), h2(ci, 79U)) * 0.8 - 0.1)) * (0.45 + 0.55 * h2(ci, 80U));
    c += vec3(st) * uStars * smoothstep(-0.02, 0.15, e);
  }
  c = mix(c, uSunCore * 1.3, smoothstep(uSunSize, uSunSize * 0.7, r) * uDisk);
  uint cs = uint(uCloud.w);
  if (uCloud.y > 0.01 && e > 0.02) {
    float n = fbm2(vec2(q.x * 2.1 + uCloud.z * 0.4 + q.y * 1.5, q.y * 12.0), cs + 31U, 4);
    c = mix(c, mix(uCloudLit, vec3(1.0), 0.15), smoothstep(0.52, 0.80, n) * uCloud.y * smoothstep(0.02, 0.35, e) * 0.55);
  }
  if (uCloud.x > 0.01 && e > 0.0) {
    float z = 1.0 / (e + 0.24);
    vec2 uv = vec2(q.x * z * 0.72 + uCloud.z, z * 1.1);
    vec2 w = (vec2(fbm2(uv * 1.6 + 3.1, cs + 5U, 3), fbm2(uv * 1.6 + 9.2, cs + 6U, 3)) - 0.5) * 0.6;
    vec2 sc2 = vec2(0.8, 1.6);
    float n = fbm2((uv + w) * sc2, cs, 5);
    float th = mix(0.72, 0.42, uCloud.x);
    float dens = smoothstep(th, th + 0.13, n);
    if (dens > 0.0) {
      vec2 ts = normalize(uSunPos - q + vec2(1e-4));
      vec2 q2 = q + ts * 0.035; float z2 = 1.0 / (max(q2.y - uHorizon, 0.0) + 0.24);
      float ns = fbm2((vec2(q2.x * z2 * 0.72 + uCloud.z, z2 * 1.1) + w) * sc2, cs, 5);
      float lit = clamp(0.5 + (n - ns) * 7.0, 0.0, 1.0);
      lit = mix(lit, 1.0, (1.0 - dens) * 0.6);
      vec3 cc = mix(uCloudDark, uCloudLit, lit) + uSunCol * exp(-r * 2.4) * 0.5 * uGlow;
      cc = mix(c, cc, 0.5 + 0.5 * smoothstep(0.0, 0.32, e));
      c = mix(c, cc, dens * smoothstep(0.0, 0.06, e) * 0.94);
    }
  }
  return c;
}
vec3 shade(int i, vec2 q, float edge, vec2 p, out float fog){
  vec4 A = uLa[i], B = uLb[i], M = uLm[i]; uint sd = uint(A.w); float T = M.z;
  bool wood = int(B.y + 0.5) == 2; vec2 wq = vec2(q.x, -q.y);
  // large forms: spurs and gullies running down the slope, one side to the sun
  vec2 us = vec2(wq.x * T * 0.24 + edge * T * 0.05, wq.y * T * 0.15);
  us += (vec2(n2(us * 0.7 + 5.0, sd + 35U), n2(us * 0.7 + 9.0, sd + 36U)) - 0.5) * 0.9;
  float sp0 = fbm2(us, sd + 37U, 3), sp1 = fbm2(us + vec2(-uSunSide * 0.24, 0.05), sd + 37U, 3);
  float rg = int(B.y + 0.5) == 0 ? 5.0 : 2.6;
  // small forms: foliage clumps, rock faces
  vec2 u = wood ? wq * T * 2.2 : vec2(wq.x * T, wq.y * T * 0.6);
  float m = fbm2(u, sd + 41U, 4), ml = fbm2(u + vec2(-uSunSide * 0.17, wood ? 0.16 : 0.07), sd + 41U, 4);
  vec3 c = mix(uLc1[i], uLc2[i], smoothstep(0.36, 0.64, m));
  c = mix(c, uLc3[i], smoothstep(1.0 - M.y * 0.45, 1.0, n2(u * 4.7 + 1.3, sd + 43U)) * 0.85);
  c *= 0.86 + 0.28 * n2(u * 9.0 + 3.3, sd + 47U);
  float lit = clamp(0.44 + (sp1 - sp0) * rg + (ml - m) * 3.0 + 0.28 * exp(-edge * 7.0), 0.0, 1.0);
  if (M.x < 5.0) {
    float sn = smoothstep(-0.03, 0.05, q.y - M.x + (m - 0.5) * 0.14) * smoothstep(0.30, 0.56, m + lit * 0.35);
    c = mix(c, mix(vec3(0.66, 0.73, 0.88), vec3(1.0, 0.98, 0.93), lit), sn);
  }
  c *= mix(uAmb, uKey, lit) * 1.12;
  float sunNear = exp(-abs(p.x - sunScreen().x) * 1.3);
  c += uSunCol * exp(-edge * 60.0) * 0.30 * sunNear * uGlow * (0.3 + 0.7 * B.x);
  fog = fogOf(B.x);
  float mist = B.w * smoothstep(0.02, 0.24, edge) * (0.55 + 0.45 * fbm2(vec2(q.x * 2.0 + uTime * 0.012, edge * 5.0), sd + 51U, 3));
  fog = clamp(fog + mist * min(uAir, 1.5) * (0.35 + 0.65 * B.x), 0.0, 1.0);
  return mix(c, airCol(p), fog);
}
void layers(vec2 p, int i0, int i1, inout vec3 col, inout float rev, inout float fog){
  float px = 1.2 / uS;
  for (int i = i0; i < i1; i++){
    vec2 q = xf(p, uLb[i].x); float edge = ridge(i, q.x) - q.y; float aa = smoothstep(-px, px, edge);
    if (aa > 0.0) { float f; vec3 c = shade(i, q, max(edge, 0.0), p, f); col = mix(col, c, aa); rev = mix(rev, uLm[i].w, aa); fog = mix(fog, f, aa); }
  }
}
void scene(vec2 p, int i1, out vec3 col, out float rev, out float fog){ col = skyCol(xf(p, 1.0)); rev = uRevSky; fog = 0.6; layers(p, 0, i1, col, rev, fog); }
vec3 soft(vec3 c){ return min(c, 0.86) + 0.14 * (1.0 - exp(-max(c - 0.86, 0.0) / 0.14)); }
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uS;
  vec3 col; float rev, fog;
  if (uWaterOn > 0.5) {
    scene(p, uWaterAfter, col, rev, fog);
    float zw = 1.0 + (uCam.z - 1.0) * mix(1.0, 0.22, uWaterDepth);
    float wy = (uWaterY - uCam.y * mix(1.0, 0.05, uWaterDepth)) * zw;
    if (p.y < wy) {
      float dy = wy - p.y, near = smoothstep(0.0, 0.30, dy);
      float r1 = n2(vec2(p.x * 26.0 + uTime * 0.06, dy * 240.0 - uTime * 0.22), 91U) - 0.5;
      float r2 = n2(vec2(p.x * 9.0 - uTime * 0.04, dy * 70.0 + uTime * 0.10), 92U) - 0.5;
      vec2 pm = vec2(p.x + (r1 * 0.010 + r2 * 0.022) * near, wy + dy * 0.94 + r1 * 0.004 * near);
      vec3 rc; float rr, rf; scene(pm, uWaterAfter, rc, rr, rf);
      float deep = smoothstep(0.0, 0.6, dy);
      vec3 wc = mix(rc * 0.88, uWaterCol, 0.16 + 0.42 * deep);
      wc += uHazeSun * smoothstep(0.62, 0.92, n2(vec2(p.x * 3.0 + uTime * 0.02, dy * 90.0), 93U)) * (1.0 - deep) * 0.09;
      vec2 ss = sunScreen();
      float glit = smoothstep(0.03 + dy * 0.40, 0.0, abs(p.x - ss.x)) * pow(n2(vec2(p.x * 60.0 + uTime * 0.5, dy * 300.0 - uTime * 0.9), 94U), 3.0);
      wc += uSunCol * glit * uGlow * 0.9 * smoothstep(-0.25, 0.0, ss.y - wy);
      wc = mix(wc, airCol(p), 0.42 * exp(-dy * 70.0) * min(uAir, 1.0));
      col = wc; rev = uRevWater; fog = rf;
    }
    layers(p, uWaterAfter, uNL, col, rev, fog);
  } else scene(p, uNL, col, rev, fog);
  // light rays caught by the haze
  vec2 qs = xf(p, 1.0); vec2 d = qs - uSunPos; float r = length(d); vec2 dn = d / max(r, 1e-4);
  float ry = smoothstep(0.48, 0.80, n2(dn * 9.0 + 7.0 + uTime * 0.010, 311U) * 0.55 + n2(dn * 23.0 + 3.0 - uTime * 0.008, 312U) * 0.45);
  col += uSunCol * ry * exp(-r * 1.3) * smoothstep(0.04, 0.30, r) * uRays * uGlow * (0.05 + 0.30 * fog);
  col = soft(col);
  // the umber underpainting, and colour glazed over it stroke by stroke
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  vec3 under = mix(uUnderB, uUnderA, smoothstep(0.04, 0.80, lum));
  float bn = fbm2(p * vec2(7.0, 16.0) + 3.0, 61U, 3);
  float th = 0.62 * (p.x * uS / uRes.x + 0.5) + 0.38 * bn;
  float m = smoothstep(th - 0.06, th + 0.06, rev * 1.18 - 0.06);
  col = mix(under, col, m) + vec3(0.10, 0.08, 0.05) * m * (1.0 - m) * 3.0;
  o = vec4(col, 1.0);
}`;
  const SPR_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
uniform vec4 uRect; uniform float uDepthV, uSway; uniform vec4 uAtlas; uniform vec3 uCamV; uniform vec2 uResV; uniform float uSV;
out vec2 vUV; out vec2 vP;
void main(){
  vec2 q = uRect.xy + vec2((aPos.x - 0.5) * uRect.z + uSway * aPos.y * aPos.y, aPos.y * uRect.w);
  float zl = 1.0 + (uCamV.z - 1.0) * mix(1.0, 0.22, uDepthV);
  vec2 p = (q - uCamV.xy * mix(1.0, 0.05, uDepthV)) * zl;
  vP = p; float ux = uAtlas.z > 0.5 ? 1.0 - aPos.x : aPos.x;
  vUV = vec2((uAtlas.y + ux) / uAtlas.x, 1.0 - aPos.y);
  gl_Position = vec4(p * uSV * 2.0 / uResV, 0.0, 1.0);
}`;
  const SPR_FS = `#version 300 es
${COMMON}
uniform sampler2D uTex; uniform float uDepth, uReveal, uAlpha, uProc, uAspect, uUnlit;
in vec2 vUV; in vec2 vP; out vec4 o;
void main(){
  for (int i = 0; i < uNL; i++) { float d = uLb[i].x; if (d < uDepth - 0.004) { vec2 q = xf(vP, d); if (ridge(i, q.x) > q.y) discard; } }
  vec3 c; float a;
  if (uProc > 0.5) {   // a waterfall: falling streaks, a bright lip, mist at the foot
    vec2 uv = vUV; float y = 1.0 - uv.y;
    float side = smoothstep(0.0, 0.22, uv.x) * smoothstep(1.0, 0.78, uv.x);
    float fl = n2(vec2(uv.x * 13.0, uv.y * 3.0 * uAspect - uTime * 1.5), 81U) * 0.6 + n2(vec2(uv.x * 37.0, uv.y * 9.0 * uAspect - uTime * 2.6), 82U) * 0.4;
    a = side * (0.55 + 0.45 * fl) * smoothstep(1.0, 0.94, y);
    c = mix(vec3(0.74, 0.81, 0.88), vec3(1.0, 0.99, 0.96), fl);
    float foot = exp(-y * 9.0) * (0.6 + 0.4 * n2(vec2(uv.x * 5.0 + uTime * 0.2, y * 6.0 - uTime * 0.3), 83U));
    c = mix(c, vec3(1.0), foot * 0.7); a = max(a, foot * smoothstep(0.0, 0.3, uv.x) * smoothstep(1.0, 0.7, uv.x) * 0.9);
    c *= mix(uAmb, uKey, 0.7) * 1.05;
  } else {
    vec4 t = texture(uTex, vUV); if (t.a < 0.004) discard;
    c = t.rgb / max(t.a, 1e-3); a = t.a;
    c = mix(c * mix(uAmb, uKey, smoothstep(0.20, 0.80, dot(c, vec3(0.299, 0.587, 0.114)))) * 0.96, c, uUnlit);
  }
  c = mix(c, airCol(vP), fogOf(uDepth) * (1.0 - uUnlit));
  float bn = n2(vP * 90.0, 71U) * 0.5 + n2(vP * 24.0, 72U) * 0.5;
  float th = (1.0 - vUV.y) * 0.70 + bn * 0.30;
  a *= smoothstep(th - 0.07, th + 0.07, uReveal * 1.14 - 0.07) * uAlpha;
  o = vec4(c * a, a);
}`;
  const PRES_FS = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D uA, uB; uniform vec2 uRes, uHalf; uniform float uS, uMix, uFrameW, uVarnA, uVarnB, uCrackle, uCanvas, uBrush, uVig;
uniform vec3 uWall, uWallCol, uGoldDark, uGold, uGoldHi; uniform vec3 uRA, uRB;
out vec4 o;
uint hu(uint x){ x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
float h2(ivec2 p, uint s){ return float(hu(uint(p.x) * 0x27d4eb2dU ^ hu(uint(p.y) ^ (s * 0x9e3779b1U)))) * (1.0 / 4294967296.0); }
float n2(vec2 p, uint s){ vec2 i = floor(p), f = p - i; vec2 u = f*f*(3.0 - 2.0*f); ivec2 I = ivec2(i);
  return mix(mix(h2(I, s), h2(I + ivec2(1, 0), s), u.x), mix(h2(I + ivec2(0, 1), s), h2(I + ivec2(1, 1), s), u.x), u.y); }
float fbm2(vec2 p, uint s, int oct){ float a = 0.5, v = 0.0, n = 0.0; for (int k = 0; k < oct; k++){ v += a * n2(p, s + uint(k) * 17U); n += a; p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.03 + 11.7; a *= 0.5; } return v / n; }
float crack(vec2 x){ vec2 i = floor(x), f = fract(x); float f1 = 9.0, f2 = 9.0;
  for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++){ ivec2 c = ivec2(i) + ivec2(a, b); float d = length(vec2(float(a), float(b)) + vec2(h2(c, 31U), h2(c, 32U)) - f); if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d; }
  return f2 - f1; }
// the paint surface: dabbed edges, bristle grain, canvas weave, age cracks, amber varnish
vec3 finish(sampler2D tex, vec2 uv, float varn){
  vec2 px = uv * uRes / uS * 1080.0;
  vec2 w1 = vec2(n2(px / 7.0, 5U), n2(px / 7.0 + 31.7, 6U)) - 0.5, w2 = vec2(n2(px / 38.0, 7U), n2(px / 38.0 + 11.3, 8U)) - 0.5;
  vec3 c = texture(tex, uv + (w1 * 2.4 + w2 * 3.2) * uBrush * (uS / 1080.0) / uRes).rgb;
  c *= 1.0 + (n2(vec2(px.x / 26.0, px.y / 3.2), 9U) - 0.5) * 0.05 * uBrush;
  c *= 1.0 + (sin(px.x * 2.094) * sin(px.y * 2.094) * 0.5 + n2(px / 2.0, 10U) - 0.5) * 0.04 * uCanvas;
  if (uCrackle > 0.0) { float line = smoothstep(0.024, 0.0, crack(px / 30.0 + w2 * 0.6)) * smoothstep(0.38, 0.72, n2(px / 280.0, 12U)); c *= 1.0 - line * uCrackle * (0.05 + 0.13 * dot(c, vec3(0.299, 0.587, 0.114))); }
  c = mix(c, c * vec3(1.05, 0.99, 0.85) + vec3(0.014, 0.009, 0.0), varn * 0.8);
  vec2 v = uv - 0.5; c *= 1.0 - uVig * smoothstep(0.38, 0.98, length(v * vec2(1.12, 1.32)));
  return c;
}
float prof(float t, float s){
  float h;
  if (t < 0.08) h = 0.30 + 0.22 * sin(3.14159 * t / 0.08);
  else if (t < 0.22) h = 0.28;
  else if (t < 0.56) { float u = (t - 0.22) / 0.34; h = 0.28 + 0.52 * u * u + 0.085 * (0.5 + 0.5 * sin(s * 150.0 + sin(s * 75.0) * 1.2)) * sin(3.14159 * u) * (0.6 + 0.4 * sin(u * 9.0 + s * 150.0)); }
  else if (t < 0.84) { float u = (t - 0.56) / 0.28; h = 0.80 + 0.20 * sin(3.14159 * u) + 0.05 * sin(s * 210.0 + u * 6.0) * sin(3.14159 * u); }
  else if (t < 0.92) { float u = (t - 0.84) / 0.08; h = 0.74 + 0.16 * sin(3.14159 * u) * (0.35 + 0.65 * abs(sin(s * 380.0))); }
  else h = 0.74 - 0.30 * (t - 0.92) / 0.08;
  return h;
}
vec3 frameCol(vec2 l, vec2 a, float d){
  float t = d / uFrameW; bool hz = a.y > a.x; float s = hz ? l.x : l.y;
  float h0 = prof(t, s), sc = (prof(min(t + 0.012, 1.0), s) - h0) / 0.012 * 0.55, ss = (prof(t, s + 0.0012) - h0) / 0.0012 * 0.006;
  vec2 O = hz ? vec2(0.0, sign(l.y)) : vec2(sign(l.x), 0.0), Al = hz ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec3 n = normalize(vec3(-sc * O - ss * Al, 1.0)), L = normalize(vec3(-0.30, 0.62, 0.72));
  float diff = max(dot(n, L), 0.0), spec = pow(max(dot(n, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0), 28.0);
  vec3 c = mix(uGoldDark, uGold, smoothstep(0.15, 0.88, diff)) * (0.55 + 0.45 * h0);
  c = mix(c, uGoldHi, clamp(spec * 0.85 + smoothstep(0.90, 1.0, diff) * 0.25, 0.0, 1.0));
  c *= 0.84 + 0.32 * fbm2(l * 60.0, 41U, 3);
  c *= 1.0 - 0.4 * smoothstep(0.004, 0.0, abs(a.x - a.y));
  return c;
}
vec3 wallCol(vec2 w){
  vec3 c = uWallCol * (0.84 + 0.26 * fbm2(w * 3.0, 21U, 4) + 0.06 * (n2(w * 230.0, 22U) - 0.5));
  c *= 1.0 + 0.04 * smoothstep(0.2, 0.9, sin(w.x * 26.0) * sin(w.y * 26.0 + sin(w.x * 13.0) * 1.5));
  return c;
}
float rectD(vec2 l){ vec2 a = abs(l) - uHalf; return max(a.x, a.y); }
void main(){
  vec2 sp = (gl_FragCoord.xy - 0.5 * uRes) / uS;
  vec2 w = sp / uWall.z + uWall.xy;
  float framed = smoothstep(0.999, 0.97, uWall.z);
  vec3 col = wallCol(w); float pool = 0.0;
  for (int k = 0; k < 2; k++) {
    vec3 R = k == 0 ? uRA : uRB; if (R.z < 0.5) continue;
    vec2 l = w - R.xy; pool = max(pool, exp(-(l.x * l.x * 0.55 + (l.y - 0.2) * (l.y - 0.2) * 1.5)));
  }
  col *= 0.42 + 0.85 * pool;
  for (int k = 0; k < 2; k++) {
    vec3 R = k == 0 ? uRA : uRB; if (R.z < 0.5) continue;
    vec2 l = w - R.xy; vec2 a = abs(l) - uHalf; float d = max(a.x, a.y);
    if (d <= 0.0) {
      vec2 uv = l / (2.0 * uHalf) + 0.5;
      vec3 c = k == 0 ? finish(uA, uv, uVarnA) : finish(uB, uv, uVarnB);
      if (k == 0 && uMix > 0.0) {   // dissolve: the next painting soaks through like a glaze
        float nn = fbm2(uv * vec2(9.0, 5.0), 51U, 4);
        float m = smoothstep(nn - 0.25, nn + 0.25, uMix * 1.5 - 0.25);
        c = mix(c, finish(uB, uv, uVarnB), m) + vec3(0.10, 0.08, 0.04) * m * (1.0 - m) * 2.0;
      }
      c *= 1.0 - framed * (0.38 * exp(-(uHalf.y - l.y) * 55.0) + 0.22 * exp(-(l.x + uHalf.x) * 70.0));
      col = c;
    } else if (d < uFrameW) col = frameCol(l, a, d) * (0.62 + 0.5 * pool);
    else col *= 1.0 - 0.55 * exp(-max(rectD(l - vec2(0.016, -0.026)) - uFrameW, 0.0) * 24.0);
  }
  col *= 1.0 - framed * 0.35 * smoothstep(0.55, 1.25, length(sp * vec2(0.9, 1.25)));
  col += (h2(ivec2(gl_FragCoord.xy), 3U) - 0.5) / 255.0;
  o = vec4(col, 1.0);
}`;

  // ---------- Painters (Canvas 2D, once per sprite): trees, rocks, staffage ----------
  const dab = (c, x, y, len, w, ang, col, a = 1) => { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(0.6, len / 2), Math.max(0.5, w / 2), ang, 0, TAU); c.fill(); };
  const pick = (R, arr) => arr[Math.floor(R() * arr.length) % arr.length];
  const GREENS = { dark: ['#1b2a19', '#22351f', '#2a3f24'], mid: ['#3a552b', '#476430', '#557036'], hi: ['#7a8c42', '#92a04f', '#b0ad5e'] };
  const FALL = { dark: ['#2e2217', '#3d2415', '#272b1c'], mid: ['#7d4a1b', '#8f531d', '#6f6425', '#7f3019'], hi: ['#bd7c2a', '#cf983a', '#b55226', '#c4a03e'] };
  const trunkPoly = (c, pts, col) => { c.globalAlpha = 1; c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
  const PAINT = {
    pine(c, W, Hh, R, o) {
      const u = W / 220, cx = W * 0.5, lean = (R() - 0.5) * W * 0.14, sun = o.sunSide;
      const tx = (f) => cx + lean * f + Math.sin(f * 3.1 + 1) * W * 0.014, ty = (f) => Hh * (1 - f * 0.975);
      const L = [], Rr = [];
      for (let i = 0; i <= 40; i++) { const f = i / 40, hw = lerp(W * 0.036, W * 0.006, Math.pow(f, 0.8)); L.push([tx(f) - hw, ty(f)]); Rr.unshift([tx(f) + hw, ty(f)]); }
      trunkPoly(c, [...L, ...Rr], '#281f18');
      for (let i = 0; i < 70; i++) { const f = R() * 0.95, hw = lerp(W * 0.036, W * 0.006, Math.pow(f, 0.8)); dab(c, tx(f) + sun * hw * 0.55, ty(f), 9 * u, 2.4 * u, Math.PI / 2 + (R() - 0.5) * 0.2, R() < 0.5 ? '#7d6448' : '#5b4733', 0.55); }
      const n = 14 + Math.floor(R() * 6), boughs = [];
      for (let k = 0; k < n; k++) {
        const f = lerp(0.30, 0.985, Math.pow(k / (n - 1), 0.85)), len = (W * 0.47 * (1 - Math.pow((f - 0.30) / 0.70, 1.2)) + W * 0.03) * (0.7 + R() * 0.45);
        for (const side of [-1, 1]) { if (R() < 0.13 && k < n - 2) continue; boughs.push({ f, len: len * (0.75 + R() * 0.4), side, droop: 0.08 + R() * 0.24 }); }
      }
      const bez = (b, q) => { const x0 = tx(b.f), y0 = ty(b.f), x2 = x0 + b.side * b.len, y2 = y0 + b.len * b.droop, x1 = x0 + b.side * b.len * 0.5, y1 = y0 - b.len * 0.14; const m = 1 - q; return [m * m * x0 + 2 * m * q * x1 + q * q * x2, m * m * y0 + 2 * m * q * y1 + q * q * y2]; };
      for (const b of boughs) {
        c.globalAlpha = 0.9; c.strokeStyle = '#231b15'; c.lineWidth = Math.max(1, 2.2 * u); c.beginPath(); for (let j = 0; j <= 8; j++) { const [x, y] = bez(b, j / 8); j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
        const m = Math.round(16 + b.len / (2.6 * u));
        for (let j = 0; j < m; j++) { const q = Math.pow(R(), 0.8), [x, y] = bez(b, q), sp = W * 0.07 * (1 - q * 0.45); dab(c, x + (R() - 0.5) * sp, y + (R() - 0.2) * sp * 0.9, (10 + R() * 11) * u, (4 + R() * 4) * u, b.side * (0.25 + R() * 0.7), pick(R, GREENS.dark), 0.95); }
      }
      for (const b of boughs) {
        const m = Math.round(7 + b.len / (5 * u)), pLit = b.side === sun ? 0.85 : 0.35;
        for (let j = 0; j < m; j++) { if (R() > pLit) continue; const q = Math.pow(R(), 0.7), [x, y] = bez(b, q); dab(c, x + (R() - 0.5) * W * 0.05, y - R() * W * 0.035, (6 + R() * 7) * u, (2.4 + R() * 2) * u, b.side * (0.2 + R() * 0.5), R() < 0.3 ? pick(R, GREENS.hi) : pick(R, GREENS.mid), 0.85); }
      }
      for (let j = 0; j < 9; j++) dab(c, tx(1) + (R() - 0.5) * 6 * u, ty(0.97 + R() * 0.03), 7 * u, 3 * u, Math.PI / 2, pick(R, GREENS.dark), 0.95);
    },
    broadleaf(c, W, Hh, R, o) {
      const u = W / 260, cx = W * 0.5, lean = (R() - 0.5) * W * 0.1, sun = o.sunSide, pal = o.autumn ? FALL : GREENS;
      const top = [cx + lean, Hh * 0.46];
      trunkPoly(c, [[cx - W * 0.045, Hh], [cx - W * 0.03, Hh * 0.72], [top[0] - W * 0.018, top[1]], [top[0] + W * 0.018, top[1]], [cx + W * 0.03, Hh * 0.72], [cx + W * 0.05, Hh]], '#2a2019');
      c.strokeStyle = '#2a2019'; c.lineCap = 'round';
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.42 + (R() - 0.5) * 0.2, len = Hh * (0.16 + R() * 0.12); c.globalAlpha = 1; c.lineWidth = (5 - Math.abs(k - 2)) * 1.6 * u; c.beginPath(); c.moveTo(top[0], top[1] + Hh * 0.04); c.quadraticCurveTo(top[0] + Math.cos(a) * len * 0.5, top[1] - len * 0.25, top[0] + Math.cos(a) * len, top[1] + Math.sin(a) * len); c.stroke(); }
      for (let i = 0; i < 46; i++) dab(c, cx + sun * W * 0.022 + (R() - 0.5) * 4 * u, lerp(Hh * 0.5, Hh * 0.98, R()), 12 * u, 3 * u, Math.PI / 2, R() < 0.5 ? '#7a6248' : '#57452f', 0.5);
      const clumps = [];
      for (let k = 0; k < 36; k++) { const a = R() * TAU, rr = Math.sqrt(R()); clumps.push({ x: cx + lean * 0.5 + Math.cos(a) * rr * W * 0.31, y: Hh * 0.36 + Math.sin(a) * rr * Hh * 0.24, r: W * (0.075 + R() * 0.07), fam: o.autumn ? Math.floor(R() * 4) : 0 }); }
      const tone = (cl2, set2) => (o.autumn ? set2[cl2.fam % set2.length] : pick(R, set2));
      for (const k of clumps) for (let j = 0; j < 64; j++) { const a = R() * TAU, rr = Math.sqrt(R()) * k.r; dab(c, k.x + Math.cos(a) * rr, k.y + Math.sin(a) * rr * 0.85, (8 + R() * 7) * u, (4 + R() * 3) * u, R() * Math.PI, o.autumn && R() < 0.5 ? pick(R, pal.dark) : pick(R, pal.dark), 0.95); }
      for (const k of clumps) for (let j = 0; j < 42; j++) { const a = R() * TAU, rr = Math.sqrt(R()) * k.r * 0.8; dab(c, k.x + sun * k.r * 0.16 + Math.cos(a) * rr, k.y - k.r * 0.2 + Math.sin(a) * rr * 0.8, (6 + R() * 6) * u, (3.2 + R() * 2.4) * u, R() * Math.PI, tone(k, pal.mid), 0.9); }
      for (const k of clumps) for (let j = 0; j < 24; j++) { const a = R() * TAU, rr = Math.sqrt(R()) * k.r * 0.52; dab(c, k.x + sun * k.r * 0.36 + Math.cos(a) * rr, k.y - k.r * 0.42 + Math.sin(a) * rr * 0.7, (5 + R() * 5) * u, (2.6 + R() * 2) * u, R() * Math.PI, tone(k, pal.hi), 0.85); }
    },
    dead(c, W, Hh, R, o) {
      const u = W / 200, cx = W * 0.48, sun = o.sunSide, lean = (R() - 0.5) * W * 0.16;
      const topY = Hh * 0.08, tx = (f) => cx + lean * f;
      trunkPoly(c, [[cx - W * 0.07, Hh], [tx(0.5) - W * 0.045, Hh * 0.54], [tx(1) - W * 0.03, topY + Hh * 0.05], [tx(1) - W * 0.012, topY], [tx(1) + W * 0.006, topY + Hh * 0.035], [tx(1) + W * 0.03, topY + Hh * 0.015], [tx(0.5) + W * 0.04, Hh * 0.54], [cx + W * 0.075, Hh]], '#4b4239');
      for (let i = 0; i < 90; i++) { const f = R(); dab(c, tx(f) + sun * W * lerp(0.045, 0.02, f) * (0.4 + R() * 0.5), lerp(Hh, topY + Hh * 0.04, f), 14 * u, 2.6 * u, Math.PI / 2 + (R() - 0.5) * 0.15, R() < 0.6 ? '#b3a48a' : '#8d7f69', 0.6); }
      for (let i = 0; i < 40; i++) { const f = R(); dab(c, tx(f) - sun * W * 0.02, lerp(Hh, topY + Hh * 0.05, f), 12 * u, 1.6 * u, Math.PI / 2, '#231d18', 0.55); }
      c.lineCap = 'round';
      for (let k = 0; k < 5; k++) {
        const f = 0.42 + k * 0.11 + R() * 0.04, side = k % 2 ? 1 : -1, len = W * (0.3 - k * 0.035) * (0.7 + R() * 0.5), x0 = tx(f), y0 = lerp(Hh, topY, f), a = -0.5 - R() * 0.5;
        const x1 = x0 + side * len * 0.55, y1 = y0 + Math.sin(a) * len * 0.5, x2 = x1 + side * len * 0.4, y2 = y1 - len * (0.1 + R() * 0.3);
        c.globalAlpha = 1; c.strokeStyle = '#4b4239'; c.lineWidth = Math.max(1.2, (5 - k * 0.6) * u); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        c.lineWidth = Math.max(1, 2 * u); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 + side * len * 0.2, y1 - len * 0.32); c.stroke();
        c.globalAlpha = 0.6; c.strokeStyle = '#b3a48a'; c.lineWidth = Math.max(0.8, 1.4 * u); c.beginPath(); c.moveTo(x0, y0 - 2 * u); c.lineTo(x1, y1 - 2 * u); c.stroke();
      }
    },
    birch(c, W, Hh, R, o) {
      const u = W / 180, sun = o.sunSide;
      for (let s = 0; s < 3; s++) {
        const x0 = W * (0.3 + s * 0.2), lean = (R() - 0.3) * W * 0.22, hw = W * (0.028 - s * 0.004), h0 = Hh * (0.02 + R() * 0.1);
        trunkPoly(c, [[x0 - hw, Hh], [x0 + lean - hw * 0.4, h0], [x0 + lean + hw * 0.4, h0], [x0 + hw, Hh]], '#d8d2c2');
        for (let i = 0; i < 26; i++) { const f = R(); dab(c, x0 + lean * f - sun * hw * 0.5, lerp(Hh, h0, f), 12 * u, 2 * u, Math.PI / 2, '#8f8d84', 0.6); }
        for (let i = 0; i < 16; i++) { const f = R(); dab(c, x0 + lean * f + (R() - 0.5) * hw, lerp(Hh, h0, f), 5 * u, 1.6 * u, (R() - 0.5) * 0.4, '#24201c', 0.85); }
        for (let i = 0; i < 150; i++) { const f = 0.45 + R() * 0.55, sp = W * 0.2 * (1.1 - f * 0.5); dab(c, x0 + lean * f + (R() - 0.5) * sp * 2, lerp(Hh, h0, f) + (R() - 0.5) * Hh * 0.08, (4 + R() * 4) * u, (2.4 + R() * 2) * u, R() * Math.PI, o.autumn ? pick(R, ['#d9a332', '#e8c048', '#b9892a']) : pick(R, ['#7f9a44', '#9cae52', '#5f7f38']), 0.8); }
      }
    },
    bush(c, W, Hh, R, o) {
      const u = W / 220, sun = o.sunSide, pal = o.autumn ? FALL : GREENS;
      const cl2 = []; for (let k = 0; k < 11; k++) { const fx = (k + R()) / 11, dome = 1 - Math.pow(2 * fx - 1, 2); cl2.push({ x: W * (0.1 + 0.8 * fx), y: Hh * (0.9 - 0.5 * dome * (0.45 + R() * 0.55)), r: Hh * (0.13 + 0.17 * dome) * (0.8 + R() * 0.4) }); }
      for (const k of cl2) dab(c, k.x, k.y + k.r * 0.25, k.r * 2.6, k.r * 2.1, 0, pal.dark[0], 1);
      for (const k of cl2) for (let j = 0; j < 46; j++) { const a = R() * TAU, rr = Math.sqrt(R()) * k.r; dab(c, k.x + Math.cos(a) * rr * 1.4, Math.min(Hh - 2, k.y + Math.sin(a) * rr * 0.8), 8 * u, 4 * u, R() * Math.PI, pick(R, pal.dark), 0.95); }
      for (const k of cl2) for (let j = 0; j < 26; j++) { const a = R() * TAU, rr = Math.sqrt(R()) * k.r * 0.7; dab(c, k.x + sun * k.r * 0.2 + Math.cos(a) * rr * 1.3, k.y - k.r * 0.3 + Math.sin(a) * rr * 0.6, 6 * u, 3 * u, R() * Math.PI, R() < 0.3 ? pick(R, pal.hi) : pick(R, pal.mid), 0.88); }
    },
    rocks(c, W, Hh, R, o) {
      const u = W / 300, sun = o.sunSide, n = 3 + Math.floor(R() * 3);
      for (let k = 0; k < n; k++) {
        const bx = W * (0.2 + (k / Math.max(1, n - 1)) * 0.6 + (R() - 0.5) * 0.08), bw = W * (0.3 + R() * 0.16), bh = Hh * (0.45 + R() * 0.45), pts = [], m = 12;
        const ph = R() * 6; for (let j = 0; j <= m; j++) { const a = Math.PI + (j / m) * Math.PI, rr = 0.92 + 0.08 * Math.sin(j * 1.7 + ph); pts.push([bx + Math.cos(a) * bw * 0.5, Hh - Math.pow(Math.abs(Math.sin(a)), 0.55) * bh * rr]); }
        trunkPoly(c, [[bx - bw * 0.55, Hh], ...pts, [bx + bw * 0.55, Hh]], '#423c35');
        c.save(); c.beginPath(); c.moveTo(bx - bw * 0.55, Hh); pts.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(bx + bw * 0.55, Hh); c.closePath(); c.clip();
        for (let j = 0; j < 40; j++) dab(c, bx + (R() - 0.5 - sun * 0.2) * bw, Hh - bh * R() * 0.5, (18 + R() * 18) * u, (8 + R() * 8) * u, (R() - 0.5) * 0.5, '#26221e', 0.6);
        for (let j = 0; j < 46; j++) dab(c, bx + (R() - 0.5) * bw, Hh - bh * (0.2 + R() * 0.8), (16 + R() * 16) * u, (7 + R() * 7) * u, (R() - 0.5) * 0.7, R() < 0.5 ? '#6f675c' : '#5b544b', 0.7);
        for (let j = 0; j < 46; j++) { const x = bx + sun * bw * (0.05 + R() * 0.36), y = Hh - bh * (0.55 + R() * 0.5); dab(c, x, y, (15 + R() * 16) * u, (6 + R() * 6) * u, (R() - 0.5) * 0.6, R() < 0.5 ? '#c2b59d' : '#a39784', 0.85); }
        if (!o.bare) for (let j = 0; j < 30; j++) dab(c, bx + (R() - 0.5) * bw, Hh - bh * (0.75 + R() * 0.4), 9 * u, 5 * u, R() * Math.PI, pick(R, ['#46562d', '#56682f', '#3a4a28']), 0.8);
        c.globalAlpha = 0.6; c.strokeStyle = '#1b1815'; c.lineWidth = Math.max(0.8, 1.4 * u);
        for (let j = 0; j < 3; j++) { c.beginPath(); const x = bx + (R() - 0.5) * bw * 0.7; c.moveTo(x, Hh - bh * (0.3 + R() * 0.5)); c.lineTo(x + (R() - 0.5) * bw * 0.25, Hh - R() * bh * 0.2); c.stroke(); }
        c.restore();
      }
      if (!o.bare) for (let j = 0; j < 60; j++) dab(c, R() * W, Hh - R() * Hh * 0.12, 10 * u, 2 * u, -Math.PI / 2 + (R() - 0.5) * 0.7, pick(R, ['#3c4c28', '#55632f', '#2c3a22']), 0.9);
    },
    // the tiny figure that gives the wilderness its scale: back turned, a walking staff, one touch of red
    wanderer(c, W, Hh, R, o, x0 = W * 0.5, s = 1) {
      const h = Hh * s, by = Hh, sun = o.sunSide, Y = (f) => by - h * f;
      c.lineCap = 'round'; c.globalAlpha = 1; c.strokeStyle = '#1a1714'; c.lineWidth = h * 0.085;
      c.beginPath(); c.moveTo(x0 - h * 0.05, Y(0.48)); c.lineTo(x0 - h * 0.075, Y(0.02)); c.moveTo(x0 + h * 0.045, Y(0.48)); c.lineTo(x0 + h * 0.085, Y(0.02)); c.stroke();
      trunkPoly(c, [[x0 - h * 0.115, Y(0.80)], [x0 + h * 0.115, Y(0.80)], [x0 + h * 0.14, Y(0.42)], [x0 - h * 0.14, Y(0.42)]], o.coat || '#2a2c38');
      dab(c, x0 + sun * h * 0.07, Y(0.62), h * 0.32, h * 0.07, Math.PI / 2, '#6c6d78', 0.7);
      dab(c, x0, Y(0.80), h * 0.2, h * 0.07, 0, o.accent || '#b5302a', 1);
      dab(c, x0, Y(0.875), h * 0.12, h * 0.13, 0, '#3a2a20', 1); dab(c, x0 + sun * h * 0.03, Y(0.87), h * 0.06, h * 0.09, 0, '#c59a77', 0.9);
      dab(c, x0, Y(0.93), h * 0.30, h * 0.045, 0, '#2a2119', 1); dab(c, x0, Y(0.965), h * 0.14, h * 0.09, 0, '#2a2119', 1);
      if (o.staff !== false) { c.strokeStyle = '#3a2d21'; c.lineWidth = Math.max(1, h * 0.03); c.beginPath(); c.moveTo(x0 + sun * h * 0.22, Y(0.86)); c.lineTo(x0 + sun * h * 0.27, Y(0.0)); c.stroke(); c.lineWidth = h * 0.05; c.strokeStyle = '#2a2c38'; c.beginPath(); c.moveTo(x0 + sun * h * 0.1, Y(0.74)); c.lineTo(x0 + sun * h * 0.23, Y(0.58)); c.stroke(); }
    },
    painter(c, W, Hh, R, o) {
      const sun = o.sunSide, fx = W * (0.5 - sun * 0.2), ex = W * (0.5 + sun * 0.2), h = Hh;
      PAINT.wanderer(c, W, Hh, R, { ...o, staff: false }, fx, 0.92);
      c.lineCap = 'round'; c.globalAlpha = 1; c.strokeStyle = '#3a2d21'; c.lineWidth = Math.max(1, h * 0.028);
      c.beginPath(); c.moveTo(ex, h * 0.18); c.lineTo(ex - h * 0.17, h); c.moveTo(ex, h * 0.18); c.lineTo(ex + h * 0.17, h); c.moveTo(ex, h * 0.18); c.lineTo(ex + sun * h * 0.05, h * 0.95); c.stroke();
      trunkPoly(c, [[ex - h * 0.21, h * 0.22], [ex + h * 0.21, h * 0.24], [ex + h * 0.21, h * 0.56], [ex - h * 0.21, h * 0.54]], '#e6dabd');
      dab(c, ex - h * 0.05, h * 0.36, h * 0.2, h * 0.08, 0.05, '#8fb0c8', 0.9); dab(c, ex + h * 0.02, h * 0.46, h * 0.26, h * 0.07, 0.03, '#5d7a45', 0.9); dab(c, ex + h * 0.08, h * 0.33, h * 0.07, h * 0.05, 0, '#f1c66a', 0.95);
      c.strokeStyle = '#2a2c38'; c.lineWidth = h * 0.045; c.beginPath(); c.moveTo(fx + sun * h * 0.09, h * 0.33); c.lineTo(ex - sun * h * 0.2, h * 0.42); c.stroke();
    },
    pair(c, W, Hh, R, o) {
      PAINT.wanderer(c, W, Hh, R, o, W * 0.36, 1);
      const x = W * 0.68, h = Hh * 0.6;
      trunkPoly(c, [[x - h * 0.2, Hh], [x + h * 0.26, Hh], [x + h * 0.1, Hh - h * 0.62], [x - h * 0.1, Hh - h * 0.62]], '#4a3628');
      dab(c, x, Hh - h * 0.56, h * 0.3, h * 0.16, 0, '#9c3a30', 1); dab(c, x, Hh - h * 0.76, h * 0.16, h * 0.17, 0, '#3a2a20', 1); dab(c, x + o.sunSide * h * 0.03, Hh - h * 0.75, h * 0.08, h * 0.11, 0, '#c59a77', 0.9);
    },
    deer(c, W, Hh, R, o) {
      const h = Hh, sun = o.sunSide; c.lineCap = 'round'; c.globalAlpha = 1; c.strokeStyle = '#3a2a1c'; c.lineWidth = Math.max(1, h * 0.05);
      for (const x of [0.3, 0.38, 0.6, 0.68]) { c.beginPath(); c.moveTo(W * x, h * 0.58); c.lineTo(W * (x + (x < 0.5 ? -0.01 : 0.015)), h); c.stroke(); }
      dab(c, W * 0.5, h * 0.52, W * 0.46, h * 0.26, 0, '#6b4a2e', 1); dab(c, W * 0.5, h * 0.46, W * 0.34, h * 0.1, 0, '#a2794c', 0.8);
      c.lineWidth = h * 0.11; c.strokeStyle = '#6b4a2e'; c.beginPath(); c.moveTo(W * 0.7, h * 0.46); c.lineTo(W * 0.78, h * 0.2); c.stroke();
      dab(c, W * 0.82, h * 0.17, W * 0.13, h * 0.09, -0.2, '#6b4a2e', 1); dab(c, W * 0.29, h * 0.47, W * 0.05, h * 0.1, 0.3, '#eadfc8', 0.95);
      c.lineWidth = Math.max(1, h * 0.028); c.strokeStyle = '#3a2a1c'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(W * 0.79, h * 0.12); c.lineTo(W * (0.79 + d * 0.035), h * 0.01); c.lineTo(W * (0.79 + d * 0.07), h * 0.04); c.stroke(); }
      void sun;
    },
    canoe(c, W, Hh, R, o) {
      const y = Hh * 0.5, h = Hh * 0.5; c.globalAlpha = 1; c.fillStyle = '#231a14';
      c.beginPath(); c.moveTo(W * 0.04, y - h * 0.16); c.quadraticCurveTo(W * 0.5, y + h * 0.3, W * 0.96, y - h * 0.16); c.quadraticCurveTo(W * 0.5, y + h * 0.02, W * 0.04, y - h * 0.16); c.fill();
      for (const [x, col] of [[0.34, '#b5302a'], [0.64, '#2a2c38']]) { dab(c, W * x, y - h * 0.34, h * 0.26, h * 0.44, 0, col, 1); dab(c, W * x, y - h * 0.66, h * 0.17, h * 0.19, 0, '#3a2a20', 1); }
      c.strokeStyle = '#3a2d21'; c.lineWidth = Math.max(1, h * 0.05); c.beginPath(); c.moveTo(W * 0.7, y - h * 0.5); c.lineTo(W * 0.82, y + h * 0.16); c.stroke();
      c.globalAlpha = 0.28; c.fillStyle = '#16110d'; c.beginPath(); c.moveTo(W * 0.06, y + h * 0.12); c.quadraticCurveTo(W * 0.5, y + h * 0.62, W * 0.94, y + h * 0.12); c.quadraticCurveTo(W * 0.5, y + h * 0.3, W * 0.06, y + h * 0.12); c.fill();
    },
    earth(c, W, Hh, R) {   // the Earth hanging in a black sky (unlit: it keeps its own colours)
      const r = Math.min(W, Hh) * 0.47, cx = W / 2, cy = Hh / 2;
      c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.clip();
      c.globalAlpha = 1; c.fillStyle = '#1c4f93'; c.fillRect(0, 0, W, Hh);
      for (let i = 0; i < 26; i++) dab(c, cx + (R() - 0.5) * r * 1.6, cy + (R() - 0.5) * r * 1.6, r * (0.2 + R() * 0.4), r * (0.1 + R() * 0.18), R() * Math.PI, R() < 0.5 ? '#3d7a4c' : '#8a7a4a', 0.85);
      for (let i = 0; i < 34; i++) dab(c, cx + (R() - 0.5) * r * 1.9, cy + (R() - 0.5) * r * 1.9, r * (0.3 + R() * 0.6), r * (0.05 + R() * 0.09), (R() - 0.5) * 0.9, '#ffffff', 0.7);
      const g = c.createLinearGradient(cx - r, cy - r * 0.4, cx + r, cy + r * 0.5); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.05)'); g.addColorStop(0.72, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,1)');
      c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, W, Hh); c.restore();
    },
    bird(c, W, Hh) {   // two wing poses side by side
      c.globalAlpha = 1; c.strokeStyle = '#1c1a1c'; c.lineCap = 'round'; c.lineWidth = Math.max(1, Hh * 0.11);
      const w = W / 2; [[0.2, 0.62], [0.46, 0.5]].forEach(([tip, mid], k) => { const x0 = k * w; c.beginPath(); c.moveTo(x0 + w * 0.08, Hh * tip); c.quadraticCurveTo(x0 + w * 0.3, Hh * (mid - 0.18), x0 + w * 0.5, Hh * mid); c.quadraticCurveTo(x0 + w * 0.7, Hh * (mid - 0.18), x0 + w * 0.92, Hh * tip); c.stroke(); });
    },
  };
  const ASPECT = { pine: 0.42, broadleaf: 0.82, dead: 0.5, birch: 0.5, bush: 1.7, rocks: 2.2, wanderer: 0.7, painter: 1.3, pair: 1.3, deer: 1.3, canoe: 4.2 };

  P.hudson = function hudson(F, opt = {}) {
    const W0 = F.W, H0 = F.H, PT = F.portrait, SQ = W0 === H0, U = F.u, S = Math.min(W0, H0);
    const seed0 = hashS(opt.seed ?? document.title ?? 'hudson');
    const H = { opt, LIGHTS, MATS };
    H.L = (l, p, s) => (SQ ? (s !== undefined ? s : l) : PT ? (p !== undefined ? p : l) : l);
    const FONT_CAPS = (opt.fonts && opt.fonts.caps) || '"Cinzel", "Noto Serif SC", "Songti SC", serif';
    const FONT_TEXT = (opt.fonts && opt.fonts.text) || '"Libre Caslon Text", "Noto Serif SC", "Songti SC", Georgia, serif';
    const CREAM = '#fff4dc', INKD = 'rgba(22,15,8,';
    const HALF = [W0 / S / 2, H0 / S / 2], FRAME_W = 0.115, SLOT = HALF[0] * 2 + FRAME_W * 2 + 0.5;
    const WALLS = { burgundy: '#4d2023', green: '#1f3a34', slate: '#2b3038' }, wallCol = rgb(WALLS[opt.wall] || opt.wall || WALLS.burgundy);
    const finishOpt = { crackle: opt.crackle ?? 0.55, canvas: opt.canvas ?? 1, brush: opt.brush ?? 1, vignette: opt.vignette ?? 0.2 };

    // ---------- Scenes ----------
    const scenes = [];
    const mkScene = (name, o = {}) => {
      const prev = scenes[scenes.length - 1];
      const trans = prev ? (o.trans ?? 'gallery') : null, dur = o.dur ?? (trans === 'dissolve' ? 1.3 : 2.0);
      const sc = {
        name, id: scenes.length, at: o.at ?? 0, trans, dur, slot: prev ? prev.slot + (trans === 'gallery' ? 1 : 0) : 0,
        seed: mix32(seed0 ^ hashS(name) ^ (scenes.length * 977)),
        layers: [], sprites: [], water: null, paint: null,
        sky: { clouds: 0.45, cirrus: 0.25, wind: 0.006, rays: 0.5, horizon: 80, seed: 0 },
        lightKeys: [], airKeys: [], sunKeys: [], camKeys: [], wallKeys: [], rayKeys: [],
      };
      sc.sky.seed = sc.seed % 9973;
      sc.lightKeys.push({ t: sc.at, v: resolveLight(o.light ?? opt.light ?? 'golden') });
      sc.airKeys.push({ t: sc.at, v: o.air ?? 1 });
      scenes.push(sc);
      if (prev) { F.transition(sc.at, sc.at + dur); F.live(sc.at, sc.at + dur); F.sfx(sc.at, trans === 'gallery' ? 'steps' : 'glaze', 0.5, { dur, keep: true }); }
      F.info('illustration', sc.at, F.duration, { group: 'hudson-' + name });
      return sc;
    };
    let cur = mkScene(opt.name ?? 'canvas', { at: 0, light: opt.light, air: opt.air });
    H.scene = (name, o = {}) => { cur = mkScene(name, o); return cur; };
    const sceneEnd = (sc) => { const nx = scenes[sc.id + 1]; return nx ? nx.at + 0.3 : F.duration + 1; };
    const addKey = (keys, t, v) => { keys.push({ t, v }); keys.sort((a, b) => a.t - b.t); };
    const keyAt = (keys, t, mixFn) => {
      if (t <= keys[0].t) return keys[0].v;
      for (let i = 0; i < keys.length - 1; i++) { const a = keys[i], b = keys[i + 1]; if (t <= b.t) return mixFn(a.v, b.v, sm((t - a.t) / Math.max(1e-4, b.t - a.t))); }
      return keys[keys.length - 1].v;
    };

    // ---------- Paint: sky, terrain, water ----------
    // H.sky({ sun: [x, y], light, clouds 0–1, cirrus 0–1, wind, rays 0–1, horizon (y of the sky's horizon line), seed })
    H.sky = (o = {}) => {
      const sc = cur;
      for (const k of ['clouds', 'cirrus', 'wind', 'rays', 'horizon', 'seed']) if (o[k] !== undefined) sc.sky[k] = o[k];
      if (o.sun) { sc.sunKeys = sc.sunKeys.filter((k) => k.t !== sc.at); addKey(sc.sunKeys, sc.at, o.sun); }
      if (o.light) sc.lightKeys[0] = { t: sc.at, v: resolveLight(o.light) };
      return H;
    };
    // H.range({ y, amp, freq, depth 0 (here) – 1 (the far distance), kind: 'peaks' | 'hills' | 'forest', mat | colors, rough, mist, snow (y of the snow line), peak: { x, w, h }, slope, tex, front, seed })
    //   Call far to near. Returns a handle: layer.yAt(x) is where its skyline runs (stand trees and figures on it with { on: layer }).
    H.range = (o = {}) => {
      const sc = cur; if (sc.layers.length >= 8) throw new Error(L10N('一幅画最多 8 层山', 'A painting holds at most 8 terrain layers'));
      const depth = cl(o.depth ?? 0.5, 0, 0.98), mat = o.colors || MATS[o.mat || (depth > 0.6 ? 'rock' : 'forest')] || MATS.forest;
      const ly = {
        base: -(o.y ?? 100) / 1080, amp: (o.amp ?? 90) / 1080, freq: o.freq ?? lerp(1.4, 2.6, depth), depth, kind: KINDS[o.kind ?? (depth > 0.55 ? 'peaks' : 'hills')] ?? 1,
        rough: o.rough ?? 0.5, mist: o.mist ?? (depth > 0.15 ? 0.35 : 0), seed: (o.seed ?? mix32(sc.seed ^ (sc.layers.length * 7919))) % 900000,
        peak: o.peak ? [(o.peak.x ?? 0) / 1080, Math.max(1, o.peak.w ?? 300) / 1080, (o.peak.h ?? 0) / 1080] : [0, 1, 0], slope: -(o.slope ?? 0),
        snow: o.snow !== undefined ? -o.snow / 1080 : 9, accent: o.accent ?? mat[3] ?? 0.2, tex: o.tex ?? lerp(9, 30, depth),
        c1: rgb(mat[0]), c2: rgb(mat[1]), c3: rgb(mat[2]), front: !!sc.water || !!o.front, order: sc.layers.length,
      };
      // layer.yAt(x): the skyline in world units — the same arithmetic as the shader's ridge()
      ly.yAt = (xw) => {
        const x = xw / 1080; let f = ly.freq, a = 1, s = 0, n = 0;
        for (let k = 0; k < 6; k++) { let v = n1(x * f + k * 3.1, ly.seed + k * 101); if (ly.kind === 0) { v = Math.pow(1 - Math.abs(2 * v - 1), 1.5); } s += v * a; n += a; a *= ly.rough; f *= 2.07; }
        const e = (x - ly.peak[0]) / Math.max(ly.peak[1], 1e-3);
        let y = ly.base + ly.amp * (s / n - 0.5) * 2 + ly.peak[2] * Math.exp(-e * e) + ly.slope * x;
        if (ly.kind === 2) y += Math.pow(n1(x * ly.tex * 4.5, ly.seed + 7), 0.7) * (0.13 / ly.tex) + (n1(x * ly.tex * 13, ly.seed + 8) - 0.5) * (0.05 / ly.tex) + Math.pow(n1(x * ly.tex * 9, ly.seed + 9), 6) * (0.14 / ly.tex);
        return -y * 1080;
      };
      sc.layers.push(ly); sc._sorted = null;
      return ly;
    };
    // H.water({ y, color, depth }): a still lake below y that mirrors everything painted before it; ranges added after it stand in front (the near shore)
    H.water = (o = {}) => { cur.water = { y: -(o.y ?? 260) / 1080, color: o.color ? rgb(o.color) : null, depth: o.depth ?? 0.3 }; return H; };
    const sorted = (sc) => (sc._sorted ??= (() => { const L = [...sc.layers].sort((a, b) => (a.front === b.front ? b.depth - a.depth || a.order - b.order : a.front ? 1 : -1)); L.forEach((l, i) => { l.idx = i; }); return L; })());

    // ---------- Sprites ----------
    const mkSprite = (sc, kind, o, extra = {}) => {
      const on = o.on, depth = o.depth ?? (on ? Math.max(0, on.depth - 0.006) : 0.05), h = o.h ?? 300, w = o.w ?? h * (ASPECT[kind] || 1);
      const x = o.x ?? 0, y = o.y ?? (on ? on.yAt(x) + (o.sink ?? h * 0.035) : 300);
      const sp = { kind, x, y, w, h, depth, at: o.at ?? null, until: o.until ?? null, sway: o.sway ?? 0, flip: !!o.flip, seed: mix32(sc.seed ^ hashS(kind) ^ Math.round(x * 13 + h * 7) ^ (o.seed ?? 0)), o, frames: 1, proc: 0, ...extra };
      sc.sprites.push(sp); sc._spr = null;
      if (sp.at != null && sp.at > sc.at + 0.01) F.appear(sp.at);
      return sp;
    };
    // H.tree({ on: layer, x, h, kind: 'pine' | 'broadleaf' | 'birch' | 'dead' | 'bush', autumn, sway, flip, at })
    H.tree = (o = {}) => mkSprite(cur, o.kind ?? 'pine', o, { sway: o.sway ?? (o.kind === 'dead' ? 0 : 1) });
    H.rocks = (o = {}) => mkSprite(cur, 'rocks', { h: 110, ...o });
    // H.figure({ on: layer, x, h, kind: 'wanderer' | 'painter' | 'pair', accent, coat, at })
    H.figure = (o = {}) => mkSprite(cur, o.kind ?? 'wanderer', { h: 64, ...o });
    // H.earth({ x, y, h }): the Earth in the Moon's sky
    H.earth = (o = {}) => mkSprite(cur, 'earth', { h: 90, depth: 0.985, ...o }, { unlit: true });
    H.deer = (o = {}) => mkSprite(cur, 'deer', { h: 44, ...o });
    H.canoe = (o = {}) => mkSprite(cur, 'canoe', { h: 30, depth: 0.25, ...o }, { drift: o.drift ?? 5 });
    // H.birds({ x, y, n, depth, speed, spread, size }): a small flock crossing the sky
    H.birds = (o = {}) => { const sc = cur, R = rngOf(sc.seed ^ 0xb1d), n = o.n ?? 7, out = []; for (let i = 0; i < n; i++) out.push(mkSprite(sc, 'bird', { x: (o.x ?? 0) + (i - n / 2) * (o.spread ?? 34) + (R() - 0.5) * 20, y: (o.y ?? -250) + Math.abs(i - n / 2) * 12 + (R() - 0.5) * 14, h: (o.size ?? 13) * (0.8 + R() * 0.5), w: (o.size ?? 13) * 2.2, depth: o.depth ?? 0.55, at: o.at }, { frames: 2, speed: o.speed ?? 16, phase: R() })); return out; };
    // H.falls({ x, y (top), w, h, depth, on }): a waterfall dropping from (x, y)
    H.falls = (o = {}) => mkSprite(cur, 'falls', { ...o, y: (o.y ?? 0) + (o.h ?? 300), h: o.h ?? 300, w: o.w ?? 60, depth: o.depth ?? 0.4 }, { proc: 1 });
    // H.paintIn({ at, dur, order: 'far' | 'near' }): the painting begins as an umber underpainting; colour is glazed over it back to front, then the light comes up
    H.paintIn = (o = {}) => { const sc = cur; sc.paint = { at: o.at ?? sc.at, dur: o.dur ?? 3, near: o.order === 'near' }; F.live(sc.paint.at, sc.paint.at + sc.paint.dur * 1.15); F.sfx(sc.paint.at + 0.1, 'brush', 0.45, { dur: sc.paint.dur * 0.8 }); F.sfx(sc.paint.at + sc.paint.dur * 0.9, 'chime', 0.4); return H; };

    // ---------- Time: light, air, sun, cameras ----------
    H.light = (t, spec) => { addKey(cur.lightKeys, t, resolveLight(spec)); F.sfx(t - 0.2, 'glaze', 0.3, { dur: 1.2 }); return H; };
    H.air = (t, v) => { addKey(cur.airKeys, t, v); return H; };
    H.rays = (t, v) => { addKey(cur.rayKeys, t, v); return H; };
    H.sun = (t, xy) => { addKey(cur.sunKeys, t, xy); return H; };
    H.cam = (t, v) => { addKey(cur.camKeys, t, { x: v.x ?? 0, y: v.y ?? 0, z: v.z ?? 1 }); return H; };
    // H.wall(t, { x, y, z }): the gallery camera — z < 1 steps back from the canvas so the gilt frame and the wall show
    H.wall = (t, v) => { addKey(cur.wallKeys, t, { x: v.x ?? 0, y: v.y ?? 0, z: v.z ?? 1 }); return H; };
    const mixCam = (a, b, q) => ({ x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), q)) });
    const centre = (sc) => sc.slot * SLOT;
    const wallOf = (sc, t) => { const v = sc.wallKeys.length ? keyAt(sc.wallKeys, t, mixCam) : { x: 0, y: 0, z: 1 }; return { x: centre(sc) + v.x / 1080, y: -v.y / 1080, z: v.z }; };
    const wallAt = (t) => {
      let si = 0; for (let i = 0; i < scenes.length; i++) if (t >= scenes[i].at) si = i;
      const sc = scenes[si], prev = scenes[si - 1];
      if (prev && sc.trans === 'gallery' && t < sc.at + sc.dur) {
        const a = wallOf(prev, sc.at), b = wallOf(sc, sc.at + sc.dur), q = (t - sc.at) / sc.dur, e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
        const pull = Math.sin(Math.PI * sm(q));
        return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), e)) * (1 - pull * 0.42) };
      }
      return wallOf(sc, t);
    };
    const stateAt = (sc, t) => {
      const L = keyAt(sc.lightKeys, t, mixLight), air = keyAt(sc.airKeys, t, lerp);
      const sun = sc.sunKeys.length ? keyAt(sc.sunKeys, t, (a, b, q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]) : [H.L(-420, -120), -60];
      const c = sc.camKeys.length ? keyAt(sc.camKeys, t, mixCam) : { x: 0, y: 0, z: 1 };
      const n = Math.max(1, sorted(sc).length), p = sc.paint;
      const rv = (f, len = 0.38) => (p ? seg(t, p.at + p.dur * f, p.at + p.dur * (f + len)) : 1);
      return {
        L, air, rays: sc.rayKeys.length ? keyAt(sc.rayKeys, t, lerp) : sc.sky.rays, sun: [sun[0] / 1080, -sun[1] / 1080], cam: { x: c.x / 1080, y: -c.y / 1080, z: c.z },
        glow: L.glow * (p ? lerp(0.3, 1, seg(t, p.at + p.dur * 0.72, p.at + p.dur * 1.12)) : 1),
        revSky: p && p.near ? rv(0.6, 0.4) : rv(0, 0.45), revLayer: (i) => rv(p && p.near ? 0.52 * (1 - (i + 1) / n) : 0.14 + 0.52 * (i / n)), revDepth: (d) => rv(p && p.near ? 0.52 * d + 0.04 : 0.14 + 0.52 * (1 - d) + 0.06, 0.3),
      };
    };
    // H.hazed(hex, depth, t): the colour a surface of that colour takes at that depth, seen through the scene's air and light (for swatches that match the painting)
    H.hazed = (hex, depth, t = cur.at, sc = cur) => { const st = stateAt(sc, t), c = rgb(hex), lit = mixC(st.L.amb, st.L.key, 0.6); const fog = 1 - Math.exp(-st.air * Math.pow(depth, 1.6) * 1.9); return toHex(mixC([c[0] * lit[0] * 1.12, c[1] * lit[1] * 1.12, c[2] * lit[2] * 1.12], st.L.haze, fog)); };

    // ---------- WebGL ----------
    const canvas = el('canvas', `left:0;top:0;width:${W0}px;height:${H0}px;z-index:1;pointer-events:none`, F.stage);
    canvas.width = W0; canvas.height = H0; canvas.dataset.motion = 'skip';
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error(L10N('哈德逊河画派风格需要 WebGL2（Chrome 请开启硬件加速）', 'The hudson style needs WebGL2 (enable hardware acceleration in Chrome)'));
    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('hudson shader: ' + gl.getShaderInfoLog(s)); return s; };
    const program = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('hudson program: ' + gl.getProgramInfoLog(p)); const loc = new Map(); return { p, u: (n) => { if (!loc.has(n)) loc.set(n, gl.getUniformLocation(p, n)); return loc.get(n); } }; };
    const landP = program(FULL_VS, LAND_FS), sprP = program(SPR_VS, SPR_FS), presP = program(FULL_VS, PRES_FS);
    const vbuf = (data) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return vao; };
    const triVao = vbuf([-1, -1, 3, -1, -1, 3]), quadVao = vbuf([0, 0, 1, 0, 0, 1, 1, 1]);
    const mkTarget = () => { const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W0, H0, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); return { tex, fb }; };
    const targets = [mkTarget(), mkTarget()];
    const spriteTex = (sc, sp) => {
      if (sp.tex || sp.proc) return sp.tex;
      const k = Math.min(2.2, 1500 / Math.max(sp.w * sp.frames, sp.h)) * Math.max(1, U), cw = Math.max(8, Math.round(sp.w * sp.frames * k)), ch = Math.max(8, Math.round(sp.h * k));
      const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
      const c = cv.getContext('2d'), st = stateAt(sc, sc.at), sunSide = st.sun[0] >= sp.x / 1080 ? 1 : -1;
      (PAINT[sp.kind] || PAINT.pine)(c, cw, ch, rngOf(sp.seed), { ...sp.o, sunSide: sp.flip ? -sunSide : sunSide });
      const fadeH = { rocks: 0.16, bush: 0.16, pine: 0.03, broadleaf: 0.03, dead: 0.03, birch: 0.03 }[sp.kind];
      if (fadeH) { const g = c.createLinearGradient(0, ch * (1 - fadeH), 0, ch); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(0, ch * (1 - fadeH), cw, ch * fadeH + 1); c.globalCompositeOperation = 'source-over'; }
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      for (const [kk, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, kk, v);
      sp.tex = tex; return tex;
    };
    const fa = { a: new Float32Array(32), b: new Float32Array(32), e: new Float32Array(32), m: new Float32Array(32), c1: new Float32Array(24), c2: new Float32Array(24), c3: new Float32Array(24) };
    const setCommon = (pr, sc, st, t) => {
      const u = pr.u, L = st.L, Ls = sorted(sc);
      gl.uniform2f(u('uRes'), W0, H0); gl.uniform1f(u('uS'), S); gl.uniform1f(u('uTime'), t);
      gl.uniform3f(u('uCam'), st.cam.x, st.cam.y, st.cam.z);
      gl.uniform3fv(u('uAmb'), L.amb); gl.uniform3fv(u('uKey'), L.key); gl.uniform3fv(u('uHaze'), L.haze); gl.uniform3fv(u('uHazeSun'), L.hazeSun); gl.uniform3fv(u('uSunCol'), L.sun);
      gl.uniform2f(u('uSunPos'), st.sun[0], st.sun[1]); gl.uniform1f(u('uGlow'), st.glow); gl.uniform1f(u('uAir'), st.air); gl.uniform1f(u('uSunSide'), st.sun[0] >= 0 ? 1 : -1);
      gl.uniform1i(u('uNL'), Ls.length);
      Ls.forEach((l, i) => { fa.a.set([l.base, l.amp, l.freq, l.seed], i * 4); fa.b.set([l.depth, l.kind, l.rough, l.mist], i * 4); fa.e.set([l.peak[0], l.peak[1], l.peak[2], l.slope], i * 4); fa.m.set([l.snow, l.accent, l.tex, st.revLayer(i)], i * 4); });
      gl.uniform4fv(u('uLa[0]'), fa.a); gl.uniform4fv(u('uLb[0]'), fa.b); gl.uniform4fv(u('uLe[0]'), fa.e); gl.uniform4fv(u('uLm[0]'), fa.m);
    };
    const drawScene = (sc, t, target) => {
      const st = stateAt(sc, t), L = st.L, Ls = sorted(sc);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb); gl.viewport(0, 0, W0, H0); gl.disable(gl.BLEND);
      gl.useProgram(landP.p); setCommon(landP, sc, st, t);
      const u = landP.u;
      gl.uniform1f(u('uHorizon'), -sc.sky.horizon / 1080); gl.uniform1f(u('uSunSize'), L.size); gl.uniform1f(u('uDisk'), L.disk); gl.uniform1f(u('uStars'), L.stars); gl.uniform1f(u('uRays'), st.rays);
      gl.uniform1f(u('uRevSky'), st.revSky);
      for (const k of [['uZen', L.zen], ['uMid', L.mid], ['uHor', L.hor], ['uSunCore', L.core], ['uCloudLit', L.cloudLit], ['uCloudDark', L.cloudDark]]) gl.uniform3fv(u(k[0]), k[1]);
      gl.uniform3f(u('uUnderA'), 0.79, 0.68, 0.51); gl.uniform3f(u('uUnderB'), 0.22, 0.155, 0.10);
      gl.uniform4f(u('uCloud'), sc.sky.clouds, sc.sky.cirrus, sc.sky.wind * t + 3.7, sc.sky.seed);
      const nBack = Ls.filter((l) => !l.front).length, wt = sc.water;
      gl.uniform1i(u('uWaterAfter'), nBack); gl.uniform1f(u('uWaterOn'), wt ? 1 : 0);
      if (wt) { gl.uniform1f(u('uWaterY'), wt.y); gl.uniform1f(u('uWaterDepth'), wt.depth); gl.uniform3fv(u('uWaterCol'), wt.color || L.water); gl.uniform1f(u('uRevWater'), st.revDepth(wt.depth)); }
      Ls.forEach((l, i) => { fa.c1.set(l.c1, i * 3); fa.c2.set(l.c2, i * 3); fa.c3.set(l.c3, i * 3); });
      gl.uniform3fv(u('uLc1[0]'), fa.c1); gl.uniform3fv(u('uLc2[0]'), fa.c2); gl.uniform3fv(u('uLc3[0]'), fa.c3);
      gl.bindVertexArray(triVao); gl.drawArrays(gl.TRIANGLES, 0, 3);
      // sprites, far to near
      const spr = (sc._spr ??= [...sc.sprites].sort((a, b) => b.depth - a.depth));
      if (spr.length) {
        gl.useProgram(sprP.p); setCommon(sprP, sc, st, t);
        const v = sprP.u;
        gl.uniform3f(v('uCamV'), st.cam.x, st.cam.y, st.cam.z); gl.uniform2f(v('uResV'), W0, H0); gl.uniform1f(v('uSV'), S); gl.uniform1i(v('uTex'), 0);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(quadVao); gl.activeTexture(gl.TEXTURE0);
        for (const sp of spr) {
          let rev = sp.at != null && sp.at > sc.at + 0.01 ? seg(t, sp.at, sp.at + 0.9) : st.revDepth(sp.depth);
          const alpha = sp.until != null ? 1 - seg(t, sp.until - 0.5, sp.until) : 1;
          if (rev <= 0.001 || alpha <= 0.001) continue;
          let x = sp.x, y = sp.y, frame = 0, sway = 0;
          if (sp.kind === 'bird') { x += (t - sc.at) * sp.speed; y += Math.sin(t * 0.7 + sp.phase * TAU) * 5; frame = Math.floor(t * 3.2 + sp.phase * 2) % 2; }
          if (sp.drift) x += (t - sc.at) * sp.drift;
          if (sp.sway) sway = Math.sin(t * 0.55 + (sp.seed % 100) * 0.37) * sp.h * 0.0045 * sp.sway / 1080;
          if (!sp.proc) gl.bindTexture(gl.TEXTURE_2D, spriteTex(sc, sp));
          gl.uniform4f(v('uRect'), x / 1080, -y / 1080, sp.w / 1080, sp.h / 1080); gl.uniform1f(v('uDepthV'), sp.depth); gl.uniform1f(v('uSway'), sway);
          gl.uniform4f(v('uAtlas'), sp.frames, frame, sp.flip ? 1 : 0, 0);
          gl.uniform1f(v('uDepth'), sp.depth); gl.uniform1f(v('uReveal'), rev); gl.uniform1f(v('uAlpha'), alpha); gl.uniform1f(v('uProc'), sp.proc); gl.uniform1f(v('uUnlit'), sp.unlit ? 1 : 0); gl.uniform1f(v('uAspect'), sp.h / Math.max(1, sp.w));
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        gl.disable(gl.BLEND);
      }
      return st;
    };

    // ---------- Engraved annotations (DOM text + a hairline overlay) ----------
    const over = el('canvas', `left:0;top:0;width:${W0}px;height:${H0}px;z-index:6;pointer-events:none`, F.stage);
    over.width = W0; over.height = H0; over.dataset.motion = 'skip';
    const ox = over.getContext('2d');
    const nodes = [], marks = [];
    const SHADOW = `0 0 ${Math.round(F.px(14))}px ${INKD}0.9), 0 ${Math.max(1, Math.round(F.px(2)))}px ${Math.round(F.px(3))}px ${INKD}0.95)`;
    const reg = (elx, text, at, node, o) => { if (o.fact !== false) { F.text(elx, o.kind ?? 'label', text, at, o.until ?? F.duration, { noFact: !!o.noFact, overlap: !!o.overlap }); node.texts.push(F.texts[F.texts.length - 1]); } };
    const mkNode = (sc, pt, at, until, wrapCss) => { const wrap = el('div', `left:0;top:0;opacity:0;pointer-events:none;white-space:nowrap;${wrapCss || ''}`, F.stage); const n = { el: wrap, pt, at, until, sc, texts: [], ax: 'translate(-50%,-50%)' }; nodes.push(n); F.appear(at); return n; };
    // H.title(text, { x, y, size, sub, at, until, align }): engraved capitals on the canvas, a hairline rule and an italic line under them
    H.title = (text, o = {}) => {
      const sc = cur, at = o.at ?? sc.at + 0.4, n = mkNode(sc, { x: o.x ?? 0, y: o.y ?? H.L(-330, -520), depth: null }, at, o.until ?? null, `text-align:center;z-index:20`);
      const size = F.px(o.size ?? 62);
      n.head = el('div', `position:relative;font:600 ${size}px/1.15 ${FONT_CAPS};color:${o.color ?? CREAM};letter-spacing:.12em;text-shadow:${SHADOW}`, n.el); n.head.textContent = text;
      reg(n.head, text, at, n, { ...o, kind: 'headline' });
      if (o.sub) {
        el('div', `position:relative;margin:${F.px(12)}px auto ${F.px(10)}px;width:${F.px(o.rule ?? 220)}px;height:${Math.max(1, Math.round(F.px(1.5)))}px;background:linear-gradient(90deg,transparent,${css(CREAM, 0.85)},transparent)`, n.el);
        const s = el('div', `position:relative;font:italic 400 ${F.px(o.subSize ?? 30)}px/1.3 ${FONT_TEXT};color:${css(CREAM, 0.96)};letter-spacing:.03em;text-shadow:${SHADOW}`, n.el); s.textContent = o.sub;
        reg(s, o.sub, at, n, o);
      }
      n.track = true;
      return n.el;
    };
    // H.note(text, { to: [x, y], depth | on, dx, dy, sub, at, until }): a naturalist's label — a small ring on the thing, a hairline leader, italic serif text
    H.note = (text, o = {}) => {
      const sc = cur, at = o.at ?? sc.at + 0.6, depth = o.depth ?? (o.on ? o.on.depth : 0.3), to = o.to ?? [0, 0];
      const dx = o.dx ?? 90, dy = o.dy ?? -70;
      const n = mkNode(sc, { x: to[0], y: to[1], depth }, at + 0.25, o.until ?? null, `z-index:22;text-align:${dx >= 0 ? 'left' : 'right'}`);
      n.off = [dx, dy]; n.ax = `translate(${dx >= 0 ? '0' : '-100%'},-50%)`;
      const s1 = el('div', `position:relative;font:italic 400 ${F.px(o.size ?? 44)}px/1.25 ${FONT_TEXT};color:${CREAM};text-shadow:${SHADOW}`, n.el); s1.textContent = text; reg(s1, text, at + 0.25, n, o);
      if (o.sub) { const s2 = el('div', `position:relative;margin-top:${F.px(2)}px;font:600 ${F.px(o.subSize ?? 25)}px/1.25 ${FONT_CAPS};letter-spacing:.14em;color:${css(CREAM, 0.9)};text-shadow:${SHADOW}`, n.el); s2.textContent = o.sub; reg(s2, o.sub, at + 0.25, n, o); }
      marks.push({ type: 'note', sc, at, until: o.until ?? null, pt: n.pt, off: n.off, ring: o.ring ?? 9 });
      F.info('annotate', at, o.until ?? F.duration, { group: 'hudson-note-' + nodes.length }); F.sfx(at, 'nib', 0.3);
      return n.el;
    };
    // H.measure({ from: [x, y], to: [x, y], depth (or fromDepth / toDepth), label, at, until, dy }): a surveyor's sight line — dashes, end ticks, a figure
    H.measure = (o = {}) => {
      const sc = cur, at = o.at ?? sc.at + 0.6, a = { x: o.from[0], y: o.from[1], depth: o.fromDepth ?? o.depth ?? 0.3 }, b = { x: o.to[0], y: o.to[1], depth: o.toDepth ?? o.depth ?? 0.3 };
      marks.push({ type: 'measure', sc, at, until: o.until ?? null, a, b });
      if (o.label) { const n = mkNode(sc, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, depth: (a.depth + b.depth) / 2 }, at + 0.35, o.until ?? null, 'z-index:22;text-align:center'); n.off = [0, o.dy ?? -30]; const s = el('div', `position:relative;font:600 ${F.px(o.size ?? 30)}px/1.2 ${FONT_CAPS};letter-spacing:.12em;color:${CREAM};text-shadow:${SHADOW}`, n.el); s.textContent = o.label; reg(s, o.label, at + 0.35, n, o); }
      F.info('annotate', at, o.until ?? F.duration, { group: 'hudson-measure-' + marks.length }); F.sfx(at, 'nib', 0.26, { dur: 0.5 });
    };
    // H.swatches({ x, y, w, h, gap, items: [[label, hex | (t) => hex, sub]…], at, step, until }): oil colour chips laid on the canvas, each brushed on in turn
    H.swatches = (o = {}) => {
      const sc = cur, at = o.at ?? sc.at + 0.6, items = o.items || [], w = o.w ?? 150, h = o.h ?? 92, gap = o.gap ?? 34, step = o.step ?? 0.45;
      const total = items.length * w + (items.length - 1) * gap, x0 = (o.x ?? 0) - total / 2, y = o.y ?? 250;
      items.forEach((it, i) => {
        const t0 = Array.isArray(o.ats) ? o.ats[i] : at + i * step, cx = x0 + i * (w + gap) + w / 2;
        const grain = document.createElement('canvas'); grain.width = 160; grain.height = 100; const g = grain.getContext('2d'), R = rngOf(sc.seed ^ (i * 131 + 7));
        for (let k = 0; k < 90; k++) { g.globalAlpha = 0.015 + R() * 0.035; g.fillStyle = R() < 0.5 ? '#fff' : '#000'; g.fillRect(0, R() * 100, 160, 1 + R() * 2.5); }
        marks.push({ type: 'chip', sc, at: t0, until: o.until ?? null, pt: { x: cx, y, depth: null }, w, h, color: it[1], grain });
        const n = mkNode(sc, { x: cx, y: y + h / 2 + (o.labelGap ?? 16), depth: null }, t0 + 0.25, o.until ?? null, 'z-index:22;text-align:center'); n.ax = 'translate(-50%,0)';
        const s1 = el('div', `position:relative;font:600 ${F.px(o.size ?? 23)}px/1.2 ${FONT_CAPS};letter-spacing:.12em;color:${CREAM};text-shadow:${SHADOW}`, n.el); s1.textContent = it[0]; reg(s1, it[0], t0 + 0.25, n, o);
        if (it[2]) { const s2 = el('div', `position:relative;margin-top:${F.px(3)}px;font:italic 400 ${F.px(o.subSize ?? 22)}px/1.25 ${FONT_TEXT};color:${css(CREAM, 0.92)};text-shadow:${SHADOW}`, n.el); s2.textContent = it[2]; reg(s2, it[2], t0 + 0.25, n, o); }
        F.sfx(t0, 'brush', 0.3, { dur: 0.4 });
      });
      F.info('compare', at, o.until ?? F.duration, { group: 'hudson-swatches-' + marks.length });
    };
    // H.plate(title, { sub, at, until }): the brass plate under the frame (shows when the gallery camera has stepped back)
    H.plate = (title, o = {}) => {
      const sc = cur, at = o.at ?? sc.at + 0.3, n = mkNode(sc, { x: o.x ?? 0, y: (HALF[1] + FRAME_W + 0.085) * 1080 + (o.dy ?? 0), wall: true }, at, o.until ?? null, `z-index:24;text-align:center;padding:${F.px(11)}px ${F.px(34)}px;background:linear-gradient(180deg,#e6c878 0%,#b98f3e 46%,#8a6524 100%);border:${Math.max(1, Math.round(F.px(1.5)))}px solid #5c4317;border-radius:${F.px(3)}px;box-shadow:0 ${F.px(5)}px ${F.px(14)}px rgba(0,0,0,.55), inset 0 ${Math.max(1, F.px(1))}px 0 rgba(255,244,200,.7)`);
      const s1 = el('div', `position:relative;font:700 ${F.px(o.size ?? 44)}px/1.2 ${FONT_CAPS};letter-spacing:.13em;color:#2c1f0a;text-shadow:0 1px 0 rgba(255,238,180,.55)`, n.el); s1.textContent = title; reg(s1, title, at, n, { ...o, kind: 'headline' });
      if (o.sub) { const s2 = el('div', `position:relative;margin-top:${F.px(2)}px;font:italic 400 ${F.px(o.subSize ?? 30)}px/1.25 ${FONT_TEXT};color:#3a2a10;text-shadow:0 1px 0 rgba(255,238,180,.45)`, n.el); s2.textContent = o.sub; reg(s2, o.sub, at, n, o); }
      F.sfx(at, 'plate', 0.3);
      return n.el;
    };
    // H.card({ x, y, title, lines: [text…], at, step, until, w }): a museum wall label beside the frame (wall units: 0, 0 is the centre of the painting)
    H.card = (o = {}) => {
      const sc = cur, at = o.at ?? sc.at + 0.4, n = mkNode(sc, { x: o.x ?? 0, y: o.y ?? 0, wall: true }, at, o.until ?? null, `z-index:24;white-space:normal;width:${F.px(o.w ?? 420)}px;padding:${F.px(24)}px ${F.px(28)}px;background:#f3ead6;box-shadow:0 ${F.px(6)}px ${F.px(18)}px rgba(0,0,0,.5);border-radius:${F.px(2)}px`);
      if (o.title) { const s1 = el('div', `position:relative;font:700 ${F.px(o.size ?? 27)}px/1.25 ${FONT_CAPS};letter-spacing:.1em;color:#2a2118;margin-bottom:${F.px(10)}px`, n.el); s1.textContent = o.title; reg(s1, o.title, at, n, o); }
      n.lines = (o.lines || []).map((ln, i) => { const t0 = Array.isArray(o.ats) ? o.ats[i] : at + 0.3 + i * (o.step ?? 0.5); const s = el('div', `position:relative;font:400 ${F.px(o.textSize ?? 24)}px/1.42 ${FONT_TEXT};color:#33291f;margin-top:${F.px(6)}px;opacity:0`, n.el); s.textContent = ln; reg(s, ln, t0, n, o); F.appear(t0); return { el: s, at: t0 }; });
      F.info('box', at, o.until ?? F.duration, { group: 'hudson-card-' + nodes.length }); F.sfx(at, 'plate', 0.22);
      return n.el;
    };

    // world point → frame px: through the painting's own camera (parallax by depth), then the gallery camera
    const project = (sc, st, wall, pt) => {
      let px = pt.x / 1080, py = -pt.y / 1080;
      if (!pt.wall && pt.depth != null) { const zl = 1 + (st.cam.z - 1) * lerp(1, 0.22, pt.depth), k = lerp(1, 0.05, pt.depth); px = (px - st.cam.x * k) * zl; py = (py - st.cam.y * k) * zl; }
      return { x: W0 / 2 + (centre(sc) + px - wall.x) * wall.z * S, y: H0 / 2 - (py - wall.y) * wall.z * S, s: wall.z };
    };

    // ---------- Frame loop ----------
    F.blurBase(1);
    F.add((t) => {
      let si = 0; for (let i = 0; i < scenes.length; i++) if (t >= scenes[i].at) si = i;
      const sc = scenes[si], prev = scenes[si - 1], inTrans = !!prev && t < sc.at + sc.dur;
      const wall = wallAt(t), states = new Map();
      const A = inTrans ? prev : sc, B = inTrans ? sc : null;
      states.set(A, drawScene(A, t, targets[0])); if (B) states.set(B, drawScene(B, t, targets[1]));
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W0, H0); gl.disable(gl.BLEND);
      gl.useProgram(presP.p); const u = presP.u;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, targets[0].tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, targets[1].tex); gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(u('uA'), 0); gl.uniform1i(u('uB'), 1); gl.uniform2f(u('uRes'), W0, H0); gl.uniform2f(u('uHalf'), HALF[0], HALF[1]); gl.uniform1f(u('uS'), S);
      const dissolve = B && sc.trans === 'dissolve';
      gl.uniform1f(u('uMix'), dissolve ? seg(t, sc.at, sc.at + sc.dur) : 0);
      gl.uniform3f(u('uRA'), centre(A), 0, 1); gl.uniform3f(u('uRB'), B ? centre(B) : 0, 0, B && !dissolve ? 1 : 0);
      gl.uniform3f(u('uWall'), wall.x, wall.y, wall.z); gl.uniform3fv(u('uWallCol'), wallCol);
      gl.uniform3f(u('uGoldDark'), 0.24, 0.16, 0.05); gl.uniform3f(u('uGold'), 0.74, 0.55, 0.22); gl.uniform3f(u('uGoldHi'), 1.0, 0.90, 0.62);
      gl.uniform1f(u('uFrameW'), FRAME_W); gl.uniform1f(u('uVarnA'), states.get(A).L.varnish); gl.uniform1f(u('uVarnB'), B ? states.get(B).L.varnish : 0);
      gl.uniform1f(u('uCrackle'), finishOpt.crackle); gl.uniform1f(u('uCanvas'), finishOpt.canvas); gl.uniform1f(u('uBrush'), finishOpt.brush); gl.uniform1f(u('uVig'), finishOpt.vignette);
      gl.bindVertexArray(triVao); gl.drawArrays(gl.TRIANGLES, 0, 3);

      // annotations
      const stOf = (s2) => states.get(s2) || null;
      const visOf = (m) => { const st = stOf(m.sc); if (!st) return 0; const end = m.until ?? sceneEnd(m.sc); return t < m.at || t > end ? 0 : Math.min(seg(t, m.at, m.at + 0.45), 1 - seg(t, end - 0.35, end)); };
      ox.clearRect(0, 0, W0, H0);
      for (const m of marks) {
        const a = visOf(m); if (a <= 0.002) continue; const st = stOf(m.sc), u1 = F.px(1) * wall.z;
        ox.globalAlpha = a; ox.lineCap = 'round'; ox.strokeStyle = CREAM; ox.fillStyle = CREAM; ox.shadowColor = 'rgba(22,15,8,0.85)'; ox.shadowBlur = F.px(5);
        if (m.type === 'note') {
          const p0 = project(m.sc, st, wall, m.pt), q = seg(t, m.at, m.at + 0.5), r = m.ring * u1 * lerp(1.8, 1, seg(t, m.at, m.at + 0.3));
          ox.lineWidth = Math.max(1, 2 * u1); ox.beginPath(); ox.arc(p0.x, p0.y, r, 0, TAU); ox.stroke(); ox.beginPath(); ox.arc(p0.x, p0.y, 2.2 * u1, 0, TAU); ox.fill();
          const lx = p0.x + m.off[0] * u1 - Math.sign(m.off[0] || 1) * 10 * u1, ly = p0.y + m.off[1] * u1, d = Math.hypot(lx - p0.x, ly - p0.y) || 1, sx = p0.x + ((lx - p0.x) / d) * r, sy = p0.y + ((ly - p0.y) / d) * r;
          ox.lineWidth = Math.max(1, 1.5 * u1); ox.beginPath(); ox.moveTo(sx, sy); ox.lineTo(lerp(sx, lx, q), lerp(sy, ly, q)); ox.stroke();
        } else if (m.type === 'measure') {
          const p0 = project(m.sc, st, wall, m.a), p1 = project(m.sc, st, wall, m.b), q = seg(t, m.at, m.at + 0.7), ex = lerp(p0.x, p1.x, q), ey = lerp(p0.y, p1.y, q);
          const d = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1, nx = -(p1.y - p0.y) / d, ny = (p1.x - p0.x) / d, tk = 9 * u1;
          ox.lineWidth = Math.max(1, 1.6 * u1); ox.setLineDash([9 * u1, 7 * u1]); ox.beginPath(); ox.moveTo(p0.x, p0.y); ox.lineTo(ex, ey); ox.stroke(); ox.setLineDash([]);
          ox.beginPath(); ox.moveTo(p0.x - nx * tk, p0.y - ny * tk); ox.lineTo(p0.x + nx * tk, p0.y + ny * tk); if (q > 0.98) { ox.moveTo(p1.x - nx * tk, p1.y - ny * tk); ox.lineTo(p1.x + nx * tk, p1.y + ny * tk); } ox.stroke();
        } else if (m.type === 'chip') {
          const p0 = project(m.sc, st, wall, m.pt), w = m.w * u1, h = m.h * u1, q = seg(t, m.at, m.at + 0.5), col = typeof m.color === 'function' ? m.color(t) : m.color;
          ox.save(); ox.beginPath(); ox.rect(p0.x - w / 2, p0.y - h / 2, w * q, h); ox.clip();
          ox.shadowBlur = F.px(10); ox.fillStyle = col; ox.fillRect(p0.x - w / 2, p0.y - h / 2, w, h); ox.shadowBlur = 0; ox.drawImage(m.grain, p0.x - w / 2, p0.y - h / 2, w, h); ox.restore();
          ox.globalAlpha = a * q; ox.lineWidth = Math.max(1, 1.5 * u1); ox.strokeRect(p0.x - w / 2 - 5 * u1, p0.y - h / 2 - 5 * u1, w + 10 * u1, h + 10 * u1);
        }
        ox.shadowBlur = 0;
      }
      ox.globalAlpha = 1;
      for (const n of nodes) {
        const st = stOf(n.sc), end = n.until ?? sceneEnd(n.sc);
        if (!st || t < n.at || t > end) { set(n.el, { opacity: 0 }); continue; }
        const fi = seg(t, n.at, n.at + 0.5), fo = 1 - seg(t, end - 0.35, end), p0 = project(n.sc, st, wall, n.pt);
        const off = n.off ? [n.off[0] * F.px(1) * wall.z, n.off[1] * F.px(1) * wall.z] : [0, 0];
        set(n.el, { opacity: (fi * fo).toFixed(3), left: `${(p0.x + off[0]).toFixed(1)}px`, top: `${(p0.y + off[1] + lerp(F.px(10), 0, fi)).toFixed(1)}px`, transform: `${n.ax} scale(${p0.s.toFixed(4)})` });
        if (n.track) set(n.head, { letterSpacing: `${lerp(0.3, 0.12, seg(t, n.at, n.at + 1.1)).toFixed(3)}em` });
        if (n.lines) for (const ln of n.lines) set(ln.el, { opacity: seg(t, ln.at, ln.at + 0.4).toFixed(3) });
      }
    });
    // text stays on screen until its scene ends: fix the windows once every scene is known
    F.prep(() => { for (const n of nodes) { const end = n.until ?? Math.min(sceneEnd(n.sc), F.duration); for (const tx of n.texts) tx.win[1] = end; } });

    // ---------- Captions: warm cream serif with a dark halo ----------
    if (F.T && F.voiced && !F.caps && opt.captions !== false) {
      const co = opt.captions || {}, segs = window.EV.captionSegments(F.T, co.max ?? (PT ? 14 : 26)), size = F.px(co.size ?? (PT ? 42 : 38));
      const box = el('div', `left:0;right:0;top:${co.top ?? (PT ? H0 * 0.80 : H0 * 0.875)}px;text-align:center;z-index:880;pointer-events:none;display:none`, F.stage);
      const sp = el('span', `position:relative;display:inline-block;max-width:${W0 * 0.86}px;color:${CREAM};font:700 ${Math.round(size * 10) / 10}px/1.35 ${FONT_TEXT};letter-spacing:.01em;paint-order:stroke fill;-webkit-text-stroke:${Math.round(F.px(8))}px ${INKD}0.86);text-shadow:0 2px ${Math.round(F.px(14))}px ${INKD}0.8)`, box);
      F.add((t) => { const c = segs.find((x) => t >= x.start && t < x.end); set(box, { display: c ? '' : 'none' }); if (c && sp.textContent !== c.text) sp.textContent = c.text; });
      for (const c of segs) { F.appear(c.start); F.appear(c.end); }
      F.caps = segs;
    }

    F.addLint(() => {
      const out = [];
      for (const sc of scenes) {
        if (!sc.layers.length) out.push({ level: 'error', t: sc.at, src: '', what: L10N('画里没有山', 'no terrain in the painting'), msg: L10N(`「${sc.name}」这幅画没有地形：用 H.range 从远到近画几层山`, `The painting "${sc.name}" has no terrain: add a few H.range layers, far to near`) });
        const far = sc.layers.filter((l) => l.depth > 0.5).length;
        if (sc.layers.length && sc.layers.length < 3) out.push({ level: 'warn', t: sc.at, src: '', what: L10N('层次太少', 'too few layers'), msg: L10N(`「${sc.name}」只有 ${sc.layers.length} 层：哈德逊河画派靠层层远山做出纵深，至少 3 层（近、中、远）`, `"${sc.name}" has ${sc.layers.length} layer(s): this style gets its depth from ridge behind ridge — use at least 3 (near, middle, far)`) });
        else if (sc.layers.length && !far) out.push({ level: 'warn', t: sc.at, src: '', what: L10N('没有远景', 'no far distance'), msg: L10N(`「${sc.name}」没有 depth > 0.5 的远山：加一层让空气透视显出来`, `"${sc.name}" has no layer with depth > 0.5: add a far range so the aerial perspective shows`) });
      }
      return out;
    });
    return H;
  };
})();
