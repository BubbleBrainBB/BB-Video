// monolith.js: monumental science fiction (巨物科幻), one of bb-video's visual styles (style notes in styles/monolith/STYLE.md). Load after promo.js.
// One frame: something colossal and geometric standing in fog, a human figure a few pixels tall at its foot, a near-monochrome palette, a dim sun
// veiled by haze, hard-edged brutalist forms with long soft shadows, drifting dust, thin letterbox bars and a hairline technical overlay in small
// wide-tracked capitals. The look of contemporary monumental sci-fi cinema — as an original set, never a film's own ships, creatures or logos.
// The set is real 3D: a WebGL2 fragment shader sphere-traces signed-distance bodies over a ground (flat, dunes or shallow water) with soft shadows,
// height fog, shadowed light shafts, a mirror floor, dust motes and film grain. Hairlines, labels and figures are projected from 3D each frame.
// Every frame is a pure function of t; no libraries.
//
//   const M = PROMO.monolith(F, { look: 'mist' | 'amber' | 'dune' | 'dusk' | 'void' | 'sodium', seed, bars: 2.2, captions })
//   World: metres, y up. Screen positions (titles, readouts): px of a 1080-short-side frame from the centre, y down.
//   SCENES   M.scene(name, { at, look, trans: 'fog' | 'fade' | 'cut', dur })
//   SET      M.ground({ kind: 'flat' | 'dunes' | 'water' | 'none', y, amp, freq, color }) · M.body({ shape, at, size, rot, spin, mat, … }) → handle.move(t, {…})
//            M.sun({ az, el, size, disk, flare }) · M.fog({ vis, height, shafts }) · M.motes(amount) · M.figure({ at, h })
//   TIME     M.cam(t, { pos, look, fov }) · M.fogAt(t, vis) · M.lookAt(t, name | {…})
//   INFO     M.scale (a dimension line between two points) · M.tag (a mark, a leader, a label) · M.path (a trajectory drawn on) · M.ring (an orbit) · M.readout (typed data lines)
//   TYPE     M.title (thin capitals, wide tracking)
//   HELPERS  M.L(landscape, portrait, square) · M.groundY(x, z)
// Sounds the runtime emits (styles/monolith/sound.js): swell, hit, tick, ping, wind.
(function () {
  const P = window.PROMO;
  const L10N = (P && P.M) || ((zh, en) => (/^zh/i.test(document.documentElement.lang || '') ? zh : en));
  if (!P) throw new Error(L10N('monolith.js 要在 promo.js 之后加载', 'monolith.js must load after promo.js'));
  const { el, set } = P;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, q) => a + (b - a) * q;
  const sm = (q) => { q = cl(q); return q * q * (3 - 2 * q); };
  const seg = (t, a, b) => sm((t - a) / Math.max(1e-4, b - a));
  const TAU = Math.PI * 2, RAD = Math.PI / 180;
  const rgb = (h) => { if (Array.isArray(h)) return h; const s = String(h).replace('#', ''); const f = s.length === 3 ? s.split('').map((c) => c + c).join('') : s; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255); };
  const css = (c, a = 1) => { const v = rgb(c); return `rgba(${Math.round(cl(v[0]) * 255)},${Math.round(cl(v[1]) * 255)},${Math.round(cl(v[2]) * 255)},${a})`; };
  const mixV = (a, b, q) => a.map((v, i) => lerp(v, b[i], q));
  const hashS = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // the shader's 2D value noise and dune field, mirrored so the page knows how high the ground is (to stand a body or a figure on it)
  const mix32 = (x) => { x = Math.imul(x ^ (x >>> 16), 0x7feb352d); x = Math.imul(x ^ (x >>> 15), 0x846ca68b); return (x ^ (x >>> 16)) >>> 0; };
  const h2 = (ix, iy) => mix32((Math.imul(ix | 0, 0x27d4eb2d) ^ mix32(((iy | 0) ^ 0x9e3779b1) >>> 0)) >>> 0) / 4294967296;
  const n2 = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return lerp(lerp(h2(ix, iy), h2(ix + 1, iy), ux), lerp(h2(ix, iy + 1), h2(ix + 1, iy + 1), ux), uy); };
  const duneH = (x, z, amp, freq) => { let qx = x * freq; const qy = z * freq; qx += Math.sin(qy * 0.6) * 0.8; const n = n2(qx * 0.35 + 3, qy * 0.35 + 3); return amp * Math.pow(1 - Math.abs(Math.sin(qx + 2.2 * n)), 1.6) * (0.35 + 0.65 * n2(qx * 0.2 + 7, qy * 0.2 + 7)); };
  const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };

  // ---------- Looks: one near-monochrome air each (sky, fog, the colour of light and of shade, the ground) ----------
  const LOOKS = {
    mist: { zen: '#7c8989', hor: '#b7c0bd', fog: '#a8b2af', sun: '#f2f5ef', glow: '#e4eae4', amb: '#6c7878', ground: '#343a3a', vis: 3400, height: 320, disk: 0.45, stars: 0, size: 1.6, soft: 6 },
    amber: { zen: '#6b3a15', hor: '#e49b44', fog: '#d98b3a', sun: '#ffd8a4', glow: '#ffc276', amb: '#7b4a20', ground: '#4f2e15', vis: 2600, height: 900, disk: 0.85, stars: 0, size: 1.9, soft: 8 },
    dune: { zen: '#c6bfad', hor: '#efe6d3', fog: '#e5d8bc', sun: '#fff4dc', glow: '#fff1cf', amb: '#9d8763', ground: '#c19d69', vis: 9000, height: 1600, disk: 1, stars: 0, size: 1.5, soft: 14 },
    dusk: { zen: '#1b2540', hor: '#c68c6c', fog: '#4f5a75', sun: '#ffc8a0', glow: '#ee9d70', amb: '#353f5a', ground: '#1c2029', vis: 3600, height: 500, disk: 0.75, stars: 0.35, size: 1.7, soft: 8 },
    void: { zen: '#000000', hor: '#000000', fog: '#000000', sun: '#fff6ea', glow: '#000000', amb: '#07090d', ground: '#262626', vis: 0, height: 0, disk: 1, stars: 1, size: 0.9, soft: 40 },
    sodium: { zen: '#171204', hor: '#8b6511', fog: '#a77c15', sun: '#ffd162', glow: '#ffc940', amb: '#382b08', ground: '#191407', vis: 900, height: 400, disk: 0.6, stars: 0, size: 2.2, soft: 6 },
  };
  const LK_COL = ['zen', 'hor', 'fog', 'sun', 'glow', 'amb', 'ground'], LK_NUM = ['vis', 'height', 'disk', 'stars', 'size', 'soft'];
  const resolveLook = (spec) => { const b = typeof spec === 'string' ? LOOKS[spec] : { ...(LOOKS[spec.base || 'mist']), ...spec }; if (!b) throw new Error(L10N(`没有这种空气：${spec}`, `No such look: ${spec}`)); const o = {}; for (const k of LK_COL) o[k] = rgb(b[k]); for (const k of LK_NUM) o[k] = b[k]; return o; };
  const mixLook = (a, b, q) => { const o = {}; for (const k of LK_COL) o[k] = mixV(a[k], b[k], q); for (const k of LK_NUM) o[k] = lerp(a[k], b[k], q); return o; };
  const MATS = { stone: ['#8b867d', 0.05], concrete: ['#a09c93', 0.04], dark: ['#131416', 0.25], chalk: ['#dad5c9', 0.03], rust: ['#6b3d2f', 0.04], metal: ['#3b3e43', 0.55], sand: ['#c39f6c', 0.02], light: ['#fff3da', 0] };
  const SHAPES = { slab: 0, box: 0, pillar: 0, ovoid: 1, sphere: 1, ring: 2, disc: 3, cylinder: 3, ziggurat: 4, rock: 5 };
  const GROUNDS = { none: 0, flat: 1, dunes: 2, water: 3 };

  const VS = `#version 300 es
layout(location = 0) in vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;
  const FS = `#version 300 es
precision highp float; precision highp int;
#define MAXB 10
uniform vec2 uRes; uniform float uTime, uFrame, uBars, uFovT, uMotes, uSoft, uStep;
uniform vec3 uCam; uniform mat3 uCamM;
uniform vec3 uZen, uHor, uFog, uSun, uGlow, uAmb, uGround, uSunDir, uSunScr;
uniform vec4 uFogP;    // density at y0, falloff, y0, shafts
uniform vec4 uSunP;    // angular radius (rad), disk, stars, flare
uniform vec4 uGnd;     // kind, y, dune amp, dune freq
uniform vec4 uPost;    // grain, vignette, fade to black, white-out to fog
uniform int uNB;
uniform vec4 uBt[MAXB];   // type, round, noise amp, noise freq
uniform vec3 uBp[MAXB], uBs[MAXB], uBc[MAXB];
uniform mat3 uBr[MAXB];
uniform vec4 uBm[MAXB];   // spec, emissive, seam spacing, unused
out vec4 o;
uint hu(uint x){ x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
float h2(ivec2 p, uint s){ return float(hu(uint(p.x) * 0x27d4eb2dU ^ hu(uint(p.y) ^ (s * 0x9e3779b1U)))) * (1.0 / 4294967296.0); }
float h3(ivec3 p){ return float(hu(uint(p.x) * 0x27d4eb2dU ^ hu(uint(p.y) * 0x165667b1U ^ hu(uint(p.z))))) * (1.0 / 4294967296.0); }
float n2(vec2 p){ vec2 i = floor(p), f = p - i; vec2 u = f*f*(3.0 - 2.0*f); ivec2 I = ivec2(i);
  return mix(mix(h2(I, 1U), h2(I + ivec2(1, 0), 1U), u.x), mix(h2(I + ivec2(0, 1), 1U), h2(I + ivec2(1, 1), 1U), u.x), u.y); }
float n3(vec3 p){ vec3 i = floor(p), f = p - i; vec3 u = f*f*(3.0 - 2.0*f); ivec3 I = ivec3(i);
  return mix(mix(mix(h3(I), h3(I + ivec3(1,0,0)), u.x), mix(h3(I + ivec3(0,1,0)), h3(I + ivec3(1,1,0)), u.x), u.y),
             mix(mix(h3(I + ivec3(0,0,1)), h3(I + ivec3(1,0,1)), u.x), mix(h3(I + ivec3(0,1,1)), h3(I + ivec3(1,1,1)), u.x), u.y), u.z); }
float fbm3(vec3 p){ float a = 0.5, v = 0.0; for (int k = 0; k < 4; k++){ v += a * n3(p); p = p * 2.03 + 7.1; a *= 0.5; } return v / 0.9375; }
float fbm2(vec2 p){ float a = 0.5, v = 0.0; for (int k = 0; k < 4; k++){ v += a * n2(p); p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.03 + 11.7; a *= 0.5; } return v / 0.9375; }
float sdBox(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
float sdEll(vec3 p, vec3 r){ float k0 = length(p / r), k1 = max(length(p / (r * r)), 1e-6); return k0 * (k0 - 1.0) / k1; }
float body(int i, vec3 p){
  vec3 q = uBr[i] * (p - uBp[i]), s = uBs[i]; vec4 T = uBt[i]; int ty = int(T.x + 0.5); float d;
  if (ty == 0) d = sdBox(q, s, T.y);
  else if (ty == 2) { vec2 w = vec2(length(q.xy) - s.x, q.z); d = length(w) - s.y; }
  else if (ty == 3) { vec2 w = abs(vec2(length(q.xz), q.y)) - vec2(s.x, s.y) + T.y; d = min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - T.y; }
  else if (ty == 4) { d = 1e9; for (int k = 0; k < 4; k++) { float f = 1.0 - 0.22 * float(k); d = min(d, sdBox(q - vec3(0.0, -s.y + (2.0 * float(k) + 1.0) * s.y * 0.25, 0.0), vec3(s.x * f, s.y * 0.25, s.z * f), T.y)); } }
  else d = sdEll(q, s);
  if (T.z > 0.0) { d += (fbm3(q * T.w) - 0.5) * T.z; if (ty == 5) d += (n3(q * T.w * 0.32 + 3.1) - 0.5) * T.z * 1.7; }
  return d;
}
float duneH(vec2 x){ vec2 q = x * uGnd.w; q.x += sin(q.y * 0.6) * 0.8; float n = n2(q * 0.35 + 3.0);
  return uGnd.z * pow(1.0 - abs(sin(q.x + 2.2 * n)), 1.6) * (0.35 + 0.65 * n2(q * 0.2 + 7.0)); }
float ground(vec3 p){ int k = int(uGnd.x + 0.5); if (k == 0) return 1e9; if (k == 2) return (p.y - uGnd.y - duneH(p.xz)) * 0.55; return p.y - uGnd.y; }
float map(vec3 p){ float d = ground(p); for (int i = 0; i < uNB; i++) d = min(d, body(i, p)); return d; }
float march(vec3 ro, vec3 rd, float tmax, int steps){
  float t = 0.05;
  for (int i = 0; i < steps; i++){ float d = map(ro + rd * t); if (d < 0.0007 * t + 0.002) return t; t += d * uStep; if (t > tmax) break; }
  return -1.0;
}
float shadow(vec3 ro, vec3 rd, int steps){
  float res = 1.0, t = 0.6;
  for (int i = 0; i < steps; i++){ float d = map(ro + rd * t); res = min(res, uSoft * d / t); t += clamp(d, 0.6, 140.0); if (res < 0.004 || t > 9000.0) break; }
  return clamp(res, 0.0, 1.0);
}
float mapB(vec3 p){ float d = 1e9; for (int i = 0; i < uNB; i++) d = min(d, body(i, p)); return d; }
float shadowB(vec3 ro, vec3 rd){
  float res = 1.0, t = 1.0;
  for (int i = 0; i < 12; i++){ float d = mapB(ro + rd * t); res = min(res, uSoft * d / t); t += clamp(d, 2.0, 220.0); if (res < 0.004 || t > 6000.0) break; }
  return clamp(res, 0.0, 1.0);
}
float fogOD(vec3 ro, vec3 rd, float t){ float k = uFogP.y, a = uFogP.x * exp(clamp(-(ro.y - uFogP.z) * k, -30.0, 30.0)), b = rd.y * k; return a * (abs(b) > 1e-6 ? (1.0 - exp(clamp(-b * t, -30.0, 30.0))) / b : t); }
vec3 sky(vec3 rd){
  vec3 c = mix(uHor, uZen, pow(max(rd.y, 0.0), 0.45));
  float sd = max(dot(rd, uSunDir), 0.0);
  c += uGlow * (pow(sd, 6.0) * 0.30 + pow(sd, 48.0) * 0.45) * uSunP.y;
  c = mix(c, uSun * 1.35, smoothstep(uSunP.x, uSunP.x * 0.86, acos(min(sd, 1.0))) * uSunP.y);
  if (uSunP.z > 0.01) { vec3 g = rd * 190.0; ivec3 ci = ivec3(floor(g)); float hh = h3(ci); if (hh > 0.9935) c += vec3(smoothstep(0.42, 0.0, length(fract(g) - 0.5))) * (0.35 + 0.65 * h3(ci + 17)) * uSunP.z; }
  return c;
}
vec3 surface(vec3 pos, vec3 rd, float t){
  float e = 0.0015 * t + 0.01; vec2 k = vec2(1.0, -1.0);
  vec3 n = normalize(k.xyy * map(pos + k.xyy * e) + k.yyx * map(pos + k.yyx * e) + k.yxy * map(pos + k.yxy * e) + k.xxx * map(pos + k.xxx * e));
  float dg = ground(pos), db = 1e9; int id = -1;
  for (int i = 0; i < uNB; i++){ float d = body(i, pos); if (d < db) { db = d; id = i; } }
  vec3 alb; float spec = 0.02, emis = 0.0;
  if (dg < db) { alb = uGround * (0.80 + 0.40 * fbm2(pos.xz * 0.012)); id = -1; }
  else {
    vec3 q = uBr[id] * (pos - uBp[id]); float sc = 6.0 / max(uBs[id].x, max(uBs[id].y, uBs[id].z));
    alb = uBc[id] * (0.70 + 0.60 * fbm3(q * sc)) * (0.88 + 0.24 * n3(q * sc * 9.0));
    float sp = uBm[id].z;
    if (sp > 0.0) { vec3 nl = uBr[id] * n, g = abs(fract(q / sp) - 0.5) * 2.0; float w = 1.0 - 0.012 * (1.0 + 0.004 * t) * 40.0 / sp; float ln = max(smoothstep(w, 1.0, g.x) * step(abs(nl.x), 0.7), max(smoothstep(w, 1.0, g.y) * step(abs(nl.y), 0.7), smoothstep(w, 1.0, g.z) * step(abs(nl.z), 0.7))); alb *= 1.0 - 0.45 * ln; }
    spec = uBm[id].x; emis = uBm[id].y;
  }
  float ndl = max(dot(n, uSunDir), 0.0), sh = ndl > 0.0 ? shadow(pos + n * (e * 3.0 + 0.05), uSunDir, 36) : 0.0;
  float ao = 1.0, hs = 0.0; for (int i = 1; i <= 4; i++){ hs = float(i) * (2.0 + 0.004 * t); ao -= max(hs - map(pos + n * hs), 0.0) / hs * 0.16; }
  vec3 col = alb * (uSun * ndl * sh + uAmb * clamp(ao, 0.0, 1.0) * (0.62 + 0.38 * n.y));
  col += uSun * spec * pow(max(dot(reflect(rd, n), uSunDir), 0.0), 26.0) * sh;
  col += uFog * pow(1.0 - max(dot(-rd, n), 0.0), 3.0) * 0.10;
  col += alb * emis;
  return col;
}
vec3 fogged(vec3 col, vec3 ro, vec3 rd, float t, float jit){
  float fa = 1.0 - exp(-fogOD(ro, rd, t));
  if (fa < 0.0005) return col;
  float sd = max(dot(rd, uSunDir), 0.0);
  vec3 fc = uFog + uGlow * (pow(sd, 5.0) * 0.40 + pow(sd, 30.0) * 0.55) * uSunP.y;
  if (uFogP.w > 0.01) {   // bodies cast shadows through the haze
    float tm = min(t, 3.2 / max(uFogP.x, 1e-6)), lit = 0.0, ws = 0.0;
    for (int i = 0; i < 16; i++){ float ts = (float(i) + jit) * tm / 16.0; vec3 p = ro + rd * ts; float w = exp(-fogOD(ro, rd, ts)) * exp(clamp(-(p.y - uFogP.z) * uFogP.y, -30.0, 30.0)); lit += w * shadowB(p, uSunDir); ws += w; }
    fc *= mix(1.0, 0.30 + 0.70 * lit / max(ws, 1e-6), uFogP.w);
  }
  return mix(col, fc, fa);
}
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  if (abs(p.y) > uBars) { o = vec4(0.0, 0.0, 0.0, 1.0); return; }
  vec3 rd = normalize(uCamM * vec3(p * 2.0 * uFovT, 1.0));
  float jit = h2(ivec2(gl_FragCoord.xy), 7U);
  float t = march(uCam, rd, 60000.0, 140);
  vec3 col;
  if (t > 0.0) {
    vec3 pos = uCam + rd * t;
    if (int(uGnd.x + 0.5) == 3 && abs(pos.y - uGnd.y) < 0.02 + 0.001 * t && ground(pos) <= map(pos) + 1e-4) {
      // shallow water: a mirror with slow ripples
      vec2 w = pos.xz * 0.035; vec2 rp = (vec2(n2(w + uTime * 0.05), n2(w + 9.0 - uTime * 0.04)) - 0.5) * 0.05 + (vec2(n2(w * 7.0 + uTime * 0.2), n2(w * 7.0 + 5.0)) - 0.5) * 0.012;
      vec3 n = normalize(vec3(rp.x, 1.0, rp.y)), rr = reflect(rd, n); rr.y = abs(rr.y);
      float t2 = march(pos + n * 0.05, rr, 30000.0, 90);
      vec3 rc = t2 > 0.0 ? surface(pos + rr * t2, rr, t2) : sky(rr);
      rc = fogged(rc, pos, rr, t2 > 0.0 ? t2 : 40000.0, jit);
      float fr = 0.22 + 0.78 * pow(1.0 - max(dot(-rd, n), 0.0), 3.0);
      col = mix(uGround * uAmb * 0.5, rc, fr);
    } else col = surface(pos, rd, t);
  } else col = sky(rd);
  col = fogged(col, uCam, rd, t > 0.0 ? t : 40000.0, jit);
  // dust in the light
  if (uMotes > 0.0) {
    float acc = 0.0;
    for (int L = 0; L < 3; L++){ float fl = float(L); vec2 q = p * (9.0 + fl * 7.0) + vec2(uTime * (0.020 + 0.012 * fl), -uTime * (0.008 + 0.006 * fl)) + fl * 17.3; ivec2 ci = ivec2(floor(q)); float hh = h2(ci, 5U + uint(L));
      if (hh > 0.70) acc += smoothstep(0.065 - 0.014 * fl, 0.0, length(fract(q) - vec2(h2(ci, 9U), h2(ci, 11U)) * 0.7 - 0.15)) * (0.3 + 0.7 * h2(ci, 13U)) * (0.6 + 0.4 * sin(uTime * 0.7 + hh * 40.0)); }
    col += (uFog + uSun * 0.4) * acc * uMotes * 0.30;
  }
  // an anamorphic streak through the sun
  if (uSunP.w > 0.0 && uSunScr.z > 0.5) col += uSun * exp(-abs(p.y - uSunScr.y) * 70.0) * exp(-abs(p.x - uSunScr.x) * 1.7) * uSunP.w * 0.35;
  col = mix(col, uFog, uPost.w);
  col = min(col, 0.86) + 0.14 * (1.0 - exp(-max(col - 0.86, 0.0) / 0.14));
  col *= 1.0 - uPost.y * smoothstep(0.35, 1.05, length(p * vec2(0.9, 1.5)));
  col += (h2(ivec2(gl_FragCoord.xy) + ivec2(int(uFrame) * 131, int(uFrame) * 71), 3U) - 0.5) * uPost.x;
  col *= 1.0 - uPost.z;
  o = vec4(col, 1.0);
}`;

  P.monolith = function monolith(F, opt = {}) {
    const W0 = F.W, H0 = F.H, PT = F.portrait, SQ = W0 === H0, S = Math.min(W0, H0);
    const seed0 = hashS(opt.seed ?? document.title ?? 'monolith');
    const M = { opt, LOOKS, MATS };
    M.L = (l, p, s) => (SQ ? (s !== undefined ? s : l) : PT ? (p !== undefined ? p : l) : l);
    const FONT_CAPS = (opt.fonts && opt.fonts.caps) || '"Jost", "Noto Sans SC", "PingFang SC", sans-serif';
    const FONT_MONO = (opt.fonts && opt.fonts.mono) || '"IBM Plex Mono", "Noto Sans SC", "PingFang SC", monospace';
    const INK = opt.ink ?? '#f4f1ea';
    // letterbox: picture aspect (width / height); portrait and square run full frame
    const aspect = opt.bars === false || PT || SQ ? 0 : (opt.bars ?? 2.2), BARS = aspect ? Math.min(0.5, (W0 / aspect) / H0 / 2) : 0.5, barPx = (0.5 - BARS) * H0;
    const post = { grain: opt.grain ?? 0.045, vignette: opt.vignette ?? 0.32 };

    // ---------- Scenes ----------
    const scenes = [];
    const addKey = (keys, t, v) => { keys.push({ t, v }); keys.sort((a, b) => a.t - b.t); };
    const keyAt = (keys, t, mixFn) => {
      if (t <= keys[0].t) return keys[0].v;
      for (let i = 0; i < keys.length - 1; i++) { const a = keys[i], b = keys[i + 1]; if (t <= b.t) return mixFn(a.v, b.v, sm((t - a.t) / Math.max(1e-4, b.t - a.t))); }
      return keys[keys.length - 1].v;
    };
    const mkScene = (name, o = {}) => {
      const prev = scenes[scenes.length - 1], trans = prev ? (o.trans ?? 'fog') : null, dur = o.dur ?? (trans === 'fog' ? 1.8 : trans === 'fade' ? 1.4 : 0);
      const look = resolveLook(o.look ?? opt.look ?? 'mist');
      const sc = { name, id: scenes.length, at: o.at ?? 0, trans, dur, bodies: [], figures: [], lookKeys: [{ t: o.at ?? 0, v: look }], camKeys: [], fogKeys: [],
        ground: { kind: 1, y: 0, amp: 40, freq: 0.004, color: null }, sun: { az: 30, el: 14, size: null, disk: null, flare: 0.25 }, fog: { vis: null, height: null, shafts: 0, base: 0 }, motes: 0.5 };
      scenes.push(sc);
      if (prev && dur) { F.transition(sc.at - dur / 2, sc.at + dur / 2); F.live(sc.at - dur / 2, sc.at + dur / 2); F.sfx(sc.at - dur / 2, 'wind', 0.4, { dur, keep: true }); }
      if (prev && trans === 'cut') F.cut(sc.at);
      F.sfx(sc.at + (trans === 'cut' ? 0 : dur / 2), 'swell', 0.5, { dur: 2.4, keep: true });
      F.info('illustration', sc.at, F.duration, { group: 'monolith-' + name });
      return sc;
    };
    let cur = mkScene(opt.name ?? 'set', { at: 0, look: opt.look });
    M.scene = (name, o = {}) => { cur = mkScene(name, o); return cur; };
    const sceneEnd = (sc) => { const nx = scenes[sc.id + 1]; return nx ? nx.at - nx.dur / 2 + 0.05 : F.duration + 1; };

    // ---------- Set ----------
    // M.ground({ kind: 'flat' | 'dunes' | 'water' | 'none', y, amp, freq (dunes per metre), color })
    M.ground = (o = {}) => { const g = cur.ground; if (o.kind) g.kind = GROUNDS[o.kind] ?? 1; for (const k of ['y', 'amp', 'freq']) if (o[k] !== undefined) g[k] = o[k]; if (o.color) g.color = rgb(o.color); return M; };
    // M.sun({ az (degrees from +z towards +x), el (degrees above the horizon), size (degrees), disk 0–1, flare 0–1, toward: [x, y, z] (the light sits behind this point, wherever the camera goes) })
    M.sun = (o = {}) => { Object.assign(cur.sun, o); return M; };
    // M.fog({ vis (how far you can see, metres; 0 = no fog), height (metres over which the fog thins), base (y of the fog floor), shafts 0–1 })
    M.fog = (o = {}) => { Object.assign(cur.fog, o); return M; };
    // M.groundY(x, z): the height of the ground there (dunes follow the shader's own field)
    M.groundY = (x, z, sc = cur) => sc.ground.y + (sc.ground.kind === 2 ? duneH(x, z, sc.ground.amp, sc.ground.freq) : 0);
    M.motes = (amount) => { cur.motes = amount; return M; };
    // M.body({ shape: 'slab' | 'pillar' | 'ovoid' | 'sphere' | 'ring' | 'disc' | 'ziggurat' | 'rock', at: [x, y, z] (its centre), size: [half extents] (ring: [radius, thickness]; disc: [radius, half height]),
    //          rot: [yaw, pitch, roll] degrees, spin: [degrees per second], mat: 'stone' | 'concrete' | 'dark' | 'chalk' | 'rust' | 'metal' | 'sand' | 'light', color, round, noise: [amp, per-metre freq], seams (panel spacing), emissive })
    //   → handle.move(t, { at, rot, size }): keyframes, eased
    M.body = (o = {}) => {
      const sc = cur; if (sc.bodies.length >= 10) throw new Error(L10N('一个场景最多 10 个物体', 'A scene holds at most 10 bodies'));
      const mat = MATS[o.mat || 'stone'] || MATS.stone, size = typeof o.size === 'number' ? [o.size, o.size, o.size] : (o.size || [100, 100, 100]);
      const b = { type: SHAPES[o.shape ?? 'slab'] ?? 0, color: rgb(o.color || mat[0]), spec: o.spec ?? mat[1], emissive: o.emissive ?? (o.mat === 'light' ? 1.6 : 0), round: o.round ?? 0.4, noise: o.noise ?? (o.shape === 'rock' ? [Math.min(...size.slice(0, 3)) * 0.8, 3.0 / Math.max(...size)] : [0, 1]), seams: o.seams ?? 0, spin: o.spin || [0, 0, 0],
        keys: [{ t: sc.at, v: { at: o.at || [0, size[1], 0], rot: o.rot || [0, 0, 0], size: size.length === 2 ? [size[0], size[1], size[1]] : size } }] };
      b.move = (t, v) => { const last = b.keys[b.keys.length - 1].v; addKey(b.keys, t, { at: v.at || last.at, rot: v.rot || last.rot, size: v.size || last.size }); return b; };
      b.at = (t) => keyAt(b.keys, t, (x, y, q) => ({ at: mixV(x.at, y.at, q), rot: mixV(x.rot, y.rot, q), size: mixV(x.size, y.size, q) }));
      sc.bodies.push(b);
      return b;
    };
    // M.figure({ at: [x, y, z] (the feet), h }): a human silhouette, there for scale
    M.figure = (o = {}) => { cur.figures.push({ at: o.at || [0, 0, 0], h: o.h ?? 1.8, t0: o.t ?? null }); return M; };
    M.cam = (t, v) => { addKey(cur.camKeys, t, { pos: v.pos || [0, 2, -400], look: v.look || [0, 60, 0], fov: v.fov ?? 34 }); return M; };
    M.fogAt = (t, vis) => { addKey(cur.fogKeys, t, vis); return M; };
    M.lookAt = (t, spec) => { addKey(cur.lookKeys, t, resolveLook(spec)); return M; };

    const stateAt = (sc, t) => {
      const L = keyAt(sc.lookKeys, t, mixLook);
      const c = sc.camKeys.length ? keyAt(sc.camKeys, t, (a, b, q) => ({ pos: mixV(a.pos, b.pos, q), look: mixV(a.look, b.look, q), fov: lerp(a.fov, b.fov, q) })) : { pos: [0, 2, -400], look: [0, 60, 0], fov: 34 };
      const fwd = v3.norm(v3.sub(c.look, c.pos)), right = v3.norm(v3.cross([0, 1, 0], fwd)), up = v3.cross(fwd, right), fovT = Math.tan(c.fov * RAD / 2);
      const az = sc.sun.az * RAD, elv = sc.sun.el * RAD, sun = sc.sun.toward ? v3.norm(v3.sub(sc.sun.toward, c.pos)) : [Math.sin(az) * Math.cos(elv), Math.sin(elv), Math.cos(az) * Math.cos(elv)];
      const vis = sc.fogKeys.length ? keyAt(sc.fogKeys, t, lerp) : (sc.fog.vis ?? L.vis), hgt = sc.fog.height ?? L.height;
      return { L, cam: c, fwd, right, up, fovT, sun, dens: vis > 0 ? 3 / vis : 0, fall: hgt > 0 ? 1 / hgt : 0 };
    };
    // world → frame px (null when behind the camera)
    const project = (st, pt) => { const v = v3.sub(pt, st.cam.pos), z = v3.dot(v, st.fwd); if (z < 0.5) return null; return { x: W0 / 2 + (v3.dot(v, st.right) / z) / (2 * st.fovT) * H0, y: H0 / 2 - (v3.dot(v, st.up) / z) / (2 * st.fovT) * H0, z }; };
    const fogAmount = (sc, st, pt) => { const v = v3.sub(pt, st.cam.pos), t = Math.hypot(v[0], v[1], v[2]) || 1, rdy = v[1] / t, k = st.fall, a = st.dens * Math.exp(cl(-(st.cam.pos[1] - sc.fog.base) * k, -30, 30)), b = rdy * k; return 1 - Math.exp(-a * (Math.abs(b) > 1e-6 ? (1 - Math.exp(cl(-b * t, -30, 30))) / b : t)); };

    // ---------- WebGL ----------
    const canvas = el('canvas', `left:0;top:0;width:${W0}px;height:${H0}px;z-index:1;pointer-events:none`, F.stage);
    canvas.width = W0; canvas.height = H0; canvas.dataset.motion = 'skip';
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error(L10N('巨物科幻风格需要 WebGL2（Chrome 请开启硬件加速）', 'The monolith style needs WebGL2 (enable hardware acceleration in Chrome)'));
    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('monolith shader: ' + gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram(); gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('monolith program: ' + gl.getProgramInfoLog(prog));
    const locs = new Map(), u = (n) => { if (!locs.has(n)) locs.set(n, gl.getUniformLocation(prog, n)); return locs.get(n); };
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const fa = { t: new Float32Array(40), p: new Float32Array(30), s: new Float32Array(30), c: new Float32Array(30), r: new Float32Array(90), m: new Float32Array(40) };
    const rotT = (yaw, pitch, roll) => {   // transpose of Ry·Rx·Rz, column-major for the shader (it maps world → body space)
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), cz = Math.cos(roll), sz = Math.sin(roll);
      const R = [[cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx], [cx * sz, cx * cz, -sx], [-sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx]];
      return [R[0][0], R[0][1], R[0][2], R[1][0], R[1][1], R[1][2], R[2][0], R[2][1], R[2][2]];
    };
    const draw = (sc, t, st, fx) => {
      const L = st.L;
      gl.viewport(0, 0, W0, H0); gl.useProgram(prog); gl.bindVertexArray(vao);
      gl.uniform2f(u('uRes'), W0, H0); gl.uniform1f(u('uTime'), t); gl.uniform1f(u('uFrame'), Math.round(t * 30)); gl.uniform1f(u('uBars'), BARS); gl.uniform1f(u('uFovT'), st.fovT);
      gl.uniform1f(u('uMotes'), sc.motes); gl.uniform1f(u('uSoft'), L.soft);
      gl.uniform3fv(u('uCam'), st.cam.pos); gl.uniformMatrix3fv(u('uCamM'), false, [...st.right, ...st.up, ...st.fwd]);
      for (const [n, v] of [['uZen', L.zen], ['uHor', L.hor], ['uFog', L.fog], ['uSun', L.sun], ['uGlow', L.glow], ['uAmb', L.amb], ['uGround', sc.ground.color || L.ground], ['uSunDir', st.sun]]) gl.uniform3fv(u(n), v);
      gl.uniform4f(u('uFogP'), st.dens, st.fall, sc.fog.base, sc.fog.shafts);
      gl.uniform4f(u('uSunP'), (sc.sun.size ?? L.size) * RAD, sc.sun.disk ?? L.disk, L.stars, sc.sun.flare);
      const ss = project(st, [st.cam.pos[0] + st.sun[0] * 1e5, st.cam.pos[1] + st.sun[1] * 1e5, st.cam.pos[2] + st.sun[2] * 1e5]);
      gl.uniform3f(u('uSunScr'), ss ? (ss.x - W0 / 2) / H0 : 0, ss ? (H0 / 2 - ss.y) / H0 : 0, ss ? 1 : 0);
      gl.uniform4f(u('uGnd'), sc.ground.kind, sc.ground.y, sc.ground.amp, sc.ground.freq);
      gl.uniform4f(u('uPost'), post.grain, post.vignette, fx.fade, fx.white);
      let noisy = false;
      sc.bodies.forEach((b, i) => {
        const k = b.at(t), dt = t - sc.at, rot = [(k.rot[0] + b.spin[0] * dt) * RAD, (k.rot[1] + b.spin[1] * dt) * RAD, (k.rot[2] + b.spin[2] * dt) * RAD];
        fa.t.set([b.type, b.round, b.noise[0], b.noise[1]], i * 4); fa.p.set(k.at, i * 3); fa.s.set(k.size, i * 3); fa.c.set(b.color, i * 3); fa.r.set(rotT(rot[0], rot[1], rot[2]), i * 9); fa.m.set([b.spec, b.emissive, b.seams, 0], i * 4);
        if (b.noise[0] > 0) noisy = true;
      });
      gl.uniform1i(u('uNB'), sc.bodies.length); gl.uniform1f(u('uStep'), noisy ? 0.5 : sc.ground.kind === 2 ? 0.8 : 0.95);
      gl.uniform4fv(u('uBt[0]'), fa.t); gl.uniform3fv(u('uBp[0]'), fa.p); gl.uniform3fv(u('uBs[0]'), fa.s); gl.uniform3fv(u('uBc[0]'), fa.c); gl.uniformMatrix3fv(u('uBr[0]'), false, fa.r); gl.uniform4fv(u('uBm[0]'), fa.m);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // ---------- Overlay: hairlines, figures, labels ----------
    const over = el('canvas', `left:0;top:0;width:${W0}px;height:${H0}px;z-index:6;pointer-events:none`, F.stage);
    over.width = W0; over.height = H0; over.dataset.motion = 'skip';
    const ox = over.getContext('2d');
    const marks = [], nodes = [];
    const px = (n) => F.px(n);
    const SHADOW = `0 0 ${Math.round(px(12))}px rgba(0,0,0,.55), 0 ${Math.max(1, Math.round(px(1)))}px ${Math.round(px(2))}px rgba(0,0,0,.6)`;
    const reg = (elx, text, at, node, o) => { if (o.fact !== false) { F.text(elx, o.kind ?? 'label', text, at, o.until ?? F.duration, { noFact: !!o.noFact, overlap: !!o.overlap, chrome: !!o.chrome }); node.texts.push(F.texts[F.texts.length - 1]); } };
    const mkNode = (sc, anchor, at, until, cssText) => { const wrap = el('div', `left:0;top:0;opacity:0;pointer-events:none;white-space:nowrap;z-index:20;${cssText || ''}`, F.stage); const n = { el: wrap, anchor, at, until, sc, texts: [], ax: 'translate(-50%,-50%)', off: [0, 0] }; nodes.push(n); F.appear(at); return n; };
    const capsCss = (size, weight = 400, track = 0.32) => `position:relative;font:${weight} ${px(size)}px/1.25 ${FONT_CAPS};letter-spacing:${track}em;text-transform:uppercase;color:${INK};text-shadow:${SHADOW}`;
    const monoCss = (size, a = 0.9) => `position:relative;font:400 ${px(size)}px/1.4 ${FONT_MONO};letter-spacing:.14em;text-transform:uppercase;color:${css(INK, a)};text-shadow:${SHADOW}`;
    // M.title(text, { x, y, size, sub, at, until }): thin capitals, very wide tracking that settles; a mono line under them
    M.title = (text, o = {}) => {
      const sc = cur, at = o.at ?? sc.at + 0.5, n = mkNode(sc, { s: [o.x ?? 0, o.y ?? 0] }, at, o.until ?? null, 'text-align:center');
      n.head = el('div', capsCss(o.size ?? 72, o.weight ?? 300, 0.5), n.el); n.head.textContent = text; n.track = [o.track ?? 0.42, o.size ?? 72]; reg(n.head, text, at, n, { ...o, kind: 'headline' });
      if (o.sub) { const s = el('div', monoCss(o.subSize ?? 24) + `;margin-top:${px(22)}px`, n.el); s.textContent = o.sub; reg(s, o.sub, at, n, o); }
      n.slow = true; F.sfx(at, 'hit', 0.5);
      return n.el;
    };
    // M.tag(text, { to: [x, y, z], dx, dy, sub, at, until, size, mark: false (no cross: for a figure) }): a small cross on the thing, a hairline leader, a label in capitals
    M.tag = (text, o = {}) => {
      const sc = cur, at = o.at ?? sc.at + 0.6, dx = o.dx ?? 90, dy = o.dy ?? -70;
      const n = mkNode(sc, { w: o.to || [0, 0, 0], follow: o.follow || null }, at + 0.2, o.until ?? null, `text-align:${dx >= 0 ? 'left' : 'right'}`);
      n.off = [dx, dy]; n.ax = `translate(${dx >= 0 ? '0' : '-100%'},-50%)`;
      const s1 = el('div', capsCss(o.size ?? 44, 400, 0.2), n.el); s1.textContent = text; reg(s1, text, at + 0.2, n, o);
      if (o.sub) { const s2 = el('div', monoCss(o.subSize ?? 22, 0.82) + `;margin-top:${px(4)}px`, n.el); s2.textContent = o.sub; reg(s2, o.sub, at + 0.2, n, o); }
      marks.push({ type: 'tag', sc, at, until: o.until ?? null, anchor: n.anchor, off: n.off, mark: o.mark !== false });
      F.info('annotate', at, o.until ?? F.duration, { group: 'monolith-tag-' + nodes.length }); F.sfx(at, 'ping', 0.3);
      return n.el;
    };
    // M.scale({ from: [x, y, z], to: [x, y, z], label, sub, at, until, side }): a dimension line with end ticks and a figure
    M.scale = (o = {}) => {
      const sc = cur, at = o.at ?? sc.at + 0.6, a = o.from, b = o.to;
      marks.push({ type: 'scale', sc, at, until: o.until ?? null, a, b });
      if (o.label) {
        const n = mkNode(sc, { w: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] }, at + 0.35, o.until ?? null, 'text-align:center'); n.off = [o.dx ?? 0, o.dy ?? -40];
        const s1 = el('div', capsCss(o.size ?? 46, 400, 0.22), n.el); s1.textContent = o.label; reg(s1, o.label, at + 0.35, n, o);
        if (o.sub) { const s2 = el('div', monoCss(o.subSize ?? 22, 0.82) + `;margin-top:${px(4)}px`, n.el); s2.textContent = o.sub; reg(s2, o.sub, at + 0.35, n, o); }
      }
      F.info('annotate', at, o.until ?? F.duration, { group: 'monolith-scale-' + marks.length }); F.sfx(at, 'ping', 0.26);
    };
    // M.path({ points: [[x, y, z]…], at, dur, until, dash, head, width }): a trajectory drawn on in world space; head: a moving point at its tip
    M.path = (o = {}) => { const sc = cur, at = o.at ?? sc.at + 0.6; const m = { type: 'path', sc, at, dur: o.dur ?? 2.5, until: o.until ?? null, pts: o.points || [], dash: o.dash || null, head: o.head !== false, width: o.width ?? 2, alpha: o.alpha ?? 1 }; marks.push(m); F.info('diagram', at, o.until ?? F.duration, { group: 'monolith-path-' + marks.length }); F.live(at, at + m.dur); return m; };
    // M.ring({ c: [x, y, z], r, at, dur, until, alpha, label }): a circle in the horizontal plane (an orbit, a perimeter)
    M.ring = (o = {}) => {
      const pts = []; const c = o.c || [0, 0, 0], r = o.r ?? 100; for (let i = 0; i <= 96; i++) { const a = (i / 96) * TAU + (o.start ?? 0); pts.push([c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r]); }
      const m = M.path({ points: pts, at: o.at, dur: o.dur ?? 1.6, until: o.until, head: false, width: o.width ?? 1.4, alpha: o.alpha ?? 0.55 });
      if (o.label) { const sc = cur, at = (o.at ?? sc.at + 0.6) + 0.5, n = mkNode(sc, { w: pts[o.labelAt ?? 12] }, at, o.until ?? null, 'text-align:left'); n.off = [14, -16]; n.ax = 'translate(0,-50%)'; const s = el('div', monoCss(o.size ?? 20, 0.7), n.el); s.textContent = o.label; reg(s, o.label, at, n, { ...o, chrome: true }); }
      return m;
    };
    // M.readout(lines, { x, y, at, step, until, size, align }): data lines typed on, one after another (screen position)
    M.readout = (lines, o = {}) => {
      const sc = cur, at = o.at ?? sc.at + 0.6, n = mkNode(sc, { s: [o.x ?? M.L(-760, -400), o.y ?? M.L(250, 560)] }, at, o.until ?? null, `text-align:${o.align ?? 'left'}`);
      n.ax = `translate(${(o.align ?? 'left') === 'left' ? '0' : (o.align === 'right' ? '-100%' : '-50%')},-50%)`;
      n.typed = lines.map((ln, i) => { const t0 = Array.isArray(o.ats) ? o.ats[i] : at + i * (o.step ?? 0.7); const s = el('div', (i === 0 && o.head !== false ? capsCss(o.size ?? 44, 400, 0.2) : monoCss(o.subSize ?? 24)) + `;margin-top:${px(i ? 8 : 0)}px;min-height:1em`, n.el); reg(s, ln, t0, n, o); F.appear(t0); F.sfx(t0, 'tick', 0.22); return { el: s, text: ln, at: t0 }; });
      F.info('box', at, o.until ?? F.duration, { group: 'monolith-readout-' + nodes.length });
      return n.el;
    };

    // ---------- Frame loop ----------
    F.blurBase(1);
    if (aspect) { for (const top of [true, false]) { const b = el('div', `left:0;${top ? 'top' : 'bottom'}:0;width:${W0}px;height:${Math.ceil(barPx)}px;background:#000;z-index:8;pointer-events:none`, F.stage); b.dataset.motion = 'skip'; } }
    const figureAt = (sc, st, f) => {
      const p0 = project(st, f.at), p1 = project(st, [f.at[0], f.at[1] + f.h, f.at[2]]); if (!p0 || !p1) return;
      const h = Math.max(px(5), p0.y - p1.y), fog = fogAmount(sc, st, f.at), c = mixV(mixV([0.02, 0.02, 0.025], st.L.amb, 0.15), st.L.fog.map((v) => v * 0.72), cl(fog * 0.8));
      ox.fillStyle = css(c, 1); ox.beginPath();
      ox.moveTo(p0.x - h * 0.13, p0.y); ox.lineTo(p0.x - h * 0.15, p0.y - h * 0.48); ox.lineTo(p0.x - h * 0.12, p0.y - h * 0.80); ox.lineTo(p0.x + h * 0.12, p0.y - h * 0.80); ox.lineTo(p0.x + h * 0.15, p0.y - h * 0.48); ox.lineTo(p0.x + h * 0.13, p0.y); ox.closePath(); ox.fill();
      ox.beginPath(); ox.arc(p0.x, p0.y - h * 0.90, h * 0.085, 0, TAU); ox.fill();
    };
    F.add((t) => {
      let si = 0; for (let i = 0; i < scenes.length; i++) if (t >= scenes[i].at) si = i;
      const sc = scenes[si], nx = scenes[si + 1], st = stateAt(sc, t), fx = { fade: 0, white: 0 };
      for (const s2 of [sc, nx]) { if (!s2 || !s2.trans || !s2.dur) continue; const k = 1 - cl(Math.abs(t - s2.at) / (s2.dur / 2)); if (k > 0) fx[s2.trans === 'fog' ? 'white' : 'fade'] = Math.max(fx[s2.trans === 'fog' ? 'white' : 'fade'], sm(k)); }
      draw(sc, t, st, fx);
      const veil = 1 - Math.max(fx.fade, fx.white), u1 = px(1);
      ox.clearRect(0, 0, W0, H0);
      for (const f of sc.figures) figureAt(sc, st, f);
      const visOf = (m) => { if (m.sc !== sc) return 0; const end = m.until ?? sceneEnd(m.sc); return t < m.at || t > end ? 0 : Math.min(seg(t, m.at, m.at + 0.5), 1 - seg(t, end - 0.4, end)) * veil; };
      const anchorPx = (a) => { if (a.s) return { x: W0 / 2 + a.s[0] * u1, y: H0 / 2 + a.s[1] * u1 }; const w = a.follow ? a.follow.at(t).at : a.w; return project(st, w); };
      ox.lineCap = 'round'; ox.strokeStyle = INK; ox.fillStyle = INK;
      for (const m of marks) {
        const a = visOf(m); if (a <= 0.002) continue; ox.globalAlpha = a;
        if (m.type === 'tag') {
          const p0 = anchorPx(m.anchor); if (!p0) continue; const q = seg(t, m.at, m.at + 0.5), r = 7 * u1;
          if (m.mark) { ox.lineWidth = Math.max(1, 1.6 * u1); ox.beginPath(); ox.moveTo(p0.x - r, p0.y); ox.lineTo(p0.x + r, p0.y); ox.moveTo(p0.x, p0.y - r); ox.lineTo(p0.x, p0.y + r); ox.stroke(); }
          const lx = p0.x + m.off[0] * u1 - Math.sign(m.off[0] || 1) * 12 * u1, ly = p0.y + m.off[1] * u1, d = Math.hypot(lx - p0.x, ly - p0.y) || 1, sx = p0.x + ((lx - p0.x) / d) * r * 1.8, sy = p0.y + ((ly - p0.y) / d) * r * 1.8;
          ox.lineWidth = Math.max(1, 1.2 * u1); ox.beginPath(); ox.moveTo(sx, sy); ox.lineTo(lerp(sx, lx, q), lerp(sy, ly, q)); ox.stroke();
        } else if (m.type === 'scale') {
          const p0 = project(st, m.a), p1 = project(st, m.b); if (!p0 || !p1) continue;
          const q = seg(t, m.at, m.at + 0.8), mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2, ax = lerp(mx, p0.x, q), ay = lerp(my, p0.y, q), bx = lerp(mx, p1.x, q), by = lerp(my, p1.y, q);
          const d = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1, nx2 = -(p1.y - p0.y) / d, ny2 = (p1.x - p0.x) / d, tk = 10 * u1;
          ox.lineWidth = Math.max(1, 1.4 * u1); ox.beginPath(); ox.moveTo(ax, ay); ox.lineTo(bx, by); ox.moveTo(ax - nx2 * tk, ay - ny2 * tk); ox.lineTo(ax + nx2 * tk, ay + ny2 * tk); ox.moveTo(bx - nx2 * tk, by - ny2 * tk); ox.lineTo(bx + nx2 * tk, by + ny2 * tk); ox.stroke();
        } else if (m.type === 'path') {
          const q = seg(t, m.at, m.at + m.dur), n = m.pts.length, upto = q * (n - 1); let last = null, tip = null;
          ox.globalAlpha = a * m.alpha; ox.lineWidth = Math.max(1, m.width * u1); if (m.dash) ox.setLineDash(m.dash.map((v) => v * u1)); ox.beginPath();
          for (let i = 0; i < n; i++) {
            if (i > Math.ceil(upto)) break;
            let w = m.pts[i]; if (i > upto) { const f = upto - Math.floor(upto), p = m.pts[i - 1]; w = [lerp(p[0], w[0], f), lerp(p[1], w[1], f), lerp(p[2], w[2], f)]; }
            const s2 = project(st, w); if (!s2) { last = null; continue; }
            if (last) ox.lineTo(s2.x, s2.y); else ox.moveTo(s2.x, s2.y); last = s2; tip = s2;
          }
          ox.stroke(); ox.setLineDash([]);
          if (m.head && tip && q < 1) { ox.globalAlpha = a; ox.beginPath(); ox.arc(tip.x, tip.y, 4 * u1, 0, TAU); ox.fill(); }
        }
      }
      ox.globalAlpha = 1;
      for (const n of nodes) {
        const end = n.until ?? sceneEnd(n.sc);
        if (n.sc !== sc || t < n.at || t > end) { set(n.el, { opacity: 0 }); continue; }
        const p0 = anchorPx(n.anchor); if (!p0) { set(n.el, { opacity: 0 }); continue; }
        const fi = seg(t, n.at, n.at + (n.slow ? 1.4 : 0.5)), fo = 1 - seg(t, end - 0.4, end);
        set(n.el, { opacity: (fi * fo * veil).toFixed(3), left: `${(p0.x + n.off[0] * u1).toFixed(1)}px`, top: `${(p0.y + n.off[1] * u1).toFixed(1)}px`, transform: n.ax });
        if (n.track) set(n.head, { letterSpacing: `${lerp(n.track[0] + 0.22, n.track[0], seg(t, n.at, n.at + 2.6)).toFixed(3)}em` });
        if (n.typed) { const tq = P.frameT(t); for (const ln of n.typed) { const k = Math.max(0, Math.floor((tq - ln.at) * 34)), txt = ln.text.slice(0, k) + (k > 0 && k < ln.text.length ? '▌' : ''); if (ln.el.textContent !== txt) ln.el.textContent = txt; } }
      }
    });
    F.prep(() => { for (const n of nodes) { const end = n.until ?? Math.min(sceneEnd(n.sc), F.duration); for (const tx of n.texts) tx.win[1] = end; } });

    // ---------- Captions: quiet white, inside the picture just above the lower bar ----------
    if (F.T && F.voiced && !F.caps && opt.captions !== false) {
      const co = opt.captions || {}, segs = window.EV.captionSegments(F.T, co.max ?? (PT ? 15 : 30)), size = px(co.size ?? (PT ? 42 : 36));
      const top = co.top ?? (PT ? H0 * 0.80 : H0 - barPx - size * 2.3);
      const box = el('div', `left:0;right:0;top:${top}px;text-align:center;z-index:880;pointer-events:none;display:none`, F.stage);
      const sp = el('span', `position:relative;display:inline-block;max-width:${W0 * 0.84}px;color:${INK};font:500 ${Math.round(size * 10) / 10}px/1.35 ${FONT_CAPS};letter-spacing:.04em;text-shadow:0 0 ${Math.round(px(10))}px rgba(0,0,0,.85), 0 ${Math.max(1, Math.round(px(2)))}px ${Math.round(px(3))}px rgba(0,0,0,.9)`, box);
      F.add((t) => { const c = segs.find((x) => t >= x.start && t < x.end); set(box, { display: c ? '' : 'none' }); if (c && sp.textContent !== c.text) sp.textContent = c.text; });
      for (const c of segs) { F.appear(c.start); F.appear(c.end); }
      F.caps = segs;
    }

    F.addLint(() => {
      const out = [];
      for (const sc of scenes) {
        if (!sc.bodies.length && sc.ground.kind === 0) out.push({ level: 'error', t: sc.at, src: '', what: L10N('场景是空的', 'the set is empty'), msg: L10N(`「${sc.name}」里没有物体也没有地面：用 M.body / M.ground 搭一个`, `"${sc.name}" has no body and no ground: build the set with M.body / M.ground`) });
        if (!sc.camKeys.length) out.push({ level: 'warn', t: sc.at, src: '', what: L10N('没有镜头', 'no camera'), msg: L10N(`「${sc.name}」没有 M.cam：这种风格每个镜头都是一次很慢的推进，给它起点和终点`, `"${sc.name}" has no M.cam: every shot in this style is one very slow move — give it a start and an end`) });
        else if (sc.camKeys.length === 1) out.push({ level: 'warn', t: sc.at, src: '', what: L10N('镜头不动', 'a locked camera'), msg: L10N(`「${sc.name}」只有一个 M.cam：再加一个终点，让镜头极慢地推或移`, `"${sc.name}" has a single M.cam key: add an end key so the camera creeps`) });
        if (sc.bodies.length && !sc.figures.length && sc.ground.kind !== 0) out.push({ level: 'warn', t: sc.at, src: '', what: L10N('没有比例参照', 'nothing for scale'), msg: L10N(`「${sc.name}」里没有人：放一个 M.figure，巨物才显得巨大`, `"${sc.name}" has no figure: stand one M.figure in it — size only reads against a human`) });
      }
      return out;
    });
    return M;
  };
})();
