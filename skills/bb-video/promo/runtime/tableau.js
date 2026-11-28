// tableau.js: staged twilight photography (暮色剧照), one of bb-video's visual styles (style notes in styles/tableau/STYLE.md). Load after promo.js.
// One frame: a large-format colour photograph of an ordinary place at the blue hour, staged like a film still. A suburban street after rain, or a
// bedroom or kitchen at 3 a.m.; one motionless figure; every light source visible and doing the lighting (a window, a table lamp, an open fridge,
// a streetlamp's cone, a car's dome light) and spilling warm into cold blue dark; halation round the lamps, mist, a wet road that mirrors it all,
// fine grain. Nothing moves except the light and the air. The look Gregory Crewdson's photographs made familiar, as original scenes.
// How it is made: every prop is drawn twice in Canvas 2D — its colour as if in daylight (albedo) and, on a second canvas, light. Whatever is drawn
// later blocks the light behind it, and a light lights what was drawn before it. A WebGL2 pass multiplies the two in linear light, adds bloom
// (two blur levels), the wet-ground mirror, mist, a teal-and-tungsten grade, vignette and grain. Every frame is a pure function of t; no libraries.
//
//   const T = PROMO.tableau(F, { look: 'night' | 'dusk' | 'dawn' | 'interior', seed, captions })
//   World: px of a 1080-short-side frame, (0, 0) at the centre, y down. Draw back to front.
//   SCENES    T.scene(name, { at, look, trans: 'dissolve' | 'shutter' | 'fade', dur, mist })
//   OUTDOORS  T.sky · T.treeline · T.ground · T.house · T.tree · T.pole · T.wires · T.lamp · T.car · T.trash · T.mailbox · T.box
//   INDOORS   T.room · T.window · T.door · T.bed · T.nightstand · T.tableLamp · T.clock · T.fridge · T.counter · T.table · T.picture · T.tv
//   PEOPLE    T.figure({ pose: 'stand' | 'sit', facing, clothes })
//   LIGHT     T.glow · T.pool · T.cone · T.beam → a light handle: light.set(t, level) · light.flicker(amount, speed)   (props return theirs: house.lights.name, lamp, fridge…)
//   CAMERA    T.cam(t, { x, y, z })
//   INFO      T.title · T.caption (a figure and a line) · T.label (a dot, a hairline, a few words)
//   HELPERS   T.L(landscape, portrait, square)
// Sounds the runtime emits (styles/tableau/sound.js): shutter, air, switch, tone, tick.
(function () {
  const P = window.PROMO;
  const L10N = (P && P.M) || ((zh, en) => (/^zh/i.test(document.documentElement.lang || '') ? zh : en));
  if (!P) throw new Error(L10N('tableau.js 要在 promo.js 之后加载', 'tableau.js must load after promo.js'));
  const { el, set } = P;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, q) => a + (b - a) * q;
  const sm = (q) => { q = cl(q); return q * q * (3 - 2 * q); };
  const seg = (t, a, b) => sm((t - a) / Math.max(1e-4, b - a));
  const TAU = Math.PI * 2;
  const rgb = (h) => { const m = /^rgba?\(([^)]+)\)/.exec(String(h)); if (m) return m[1].split(',').slice(0, 3).map((v) => Math.round(parseFloat(v))); const s = String(h).replace('#', ''); const f = s.length === 3 ? s.split('').map((c) => c + c).join('') : s; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)); };
  const rgba = (h, a) => { const v = rgb(h); return `rgba(${v[0]},${v[1]},${v[2]},${a})`; };
  const shade = (h, k) => { const v = rgb(h).map((x) => Math.round(cl(k >= 0 ? x + (255 - x) * k : x * (1 + k), 0, 255))); return `rgb(${v[0]},${v[1]},${v[2]})`; };
  const hashS = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rngOf = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const noise1 = (seed, x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), h = (n) => { let v = Math.imul((n ^ seed) | 0, 0x9e3779b1); v ^= v >>> 15; v = Math.imul(v, 0x85ebca6b); v ^= v >>> 13; return (v >>> 0) / 4294967296; }; return lerp(h(i), h(i + 1), u); };

  // the colour of each kind of light, and each look's dark (ambient is in linear light)
  const LIGHTS = { tungsten: '#ffb264', warm: '#ffcd94', sodium: '#ffa640', mercury: '#cdeedd', cool: '#9bc3ff', fridge: '#eef6ff', moon: '#a6c2ea', red: '#ff4632', white: '#ffffff' };
  const LOOKS = {
    night: { amb: [0.016, 0.030, 0.058], sky: ['#060c1a', '#0e1c36', '#1d3556', '#2c4a66'], skyLevel: 0.50, mist: 0.22, air: 0.07, exposure: 1.3 },
    dusk: { amb: [0.045, 0.066, 0.105], sky: ['#0d1730', '#243558', '#5e5878', '#b98466'], skyLevel: 0.60, mist: 0.2, air: 0.06, exposure: 1.25 },
    dawn: { amb: [0.085, 0.105, 0.125], sky: ['#34445f', '#7887a0', '#c4b4a2'], skyLevel: 0.68, mist: 0.4, air: 0.05, exposure: 1.15 },
    interior: { amb: [0.022, 0.030, 0.046], sky: ['#0a1424', '#1a2c48', '#2c4468'], skyLevel: 0.5, mist: 0.08, air: 0.035, exposure: 1.3 },
  };
  const GAIN = 4.2;

  const VS = `#version 300 es
layout(location = 0) in vec2 aPos; out vec2 vUV; out vec2 vG; void main(){ vG = aPos * 0.5 + 0.5; vUV = vec2(vG.x, 1.0 - vG.y); gl_Position = vec4(aPos, 0.0, 1.0); }`;
  const HEAD = `#version 300 es
precision highp float; precision highp int; in vec2 vUV; in vec2 vG; out vec4 o;
uint hu(uint x){ x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
float h2(ivec2 p, uint s){ return float(hu(uint(p.x) * 0x27d4eb2dU ^ hu(uint(p.y) ^ (s * 0x9e3779b1U)))) * (1.0 / 4294967296.0); }
float n2(vec2 p){ vec2 i = floor(p), f = p - i; vec2 u = f*f*(3.0 - 2.0*f); ivec2 I = ivec2(i);
  return mix(mix(h2(I, 1U), h2(I + ivec2(1, 0), 1U), u.x), mix(h2(I + ivec2(0, 1), 1U), h2(I + ivec2(1, 1), 1U), u.x), u.y); }
float fbm(vec2 p){ float a = 0.5, v = 0.0; for (int k = 0; k < 4; k++){ v += a * n2(p); p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.03 + 11.7; a *= 0.5; } return v / 0.9375; }
`;
  // 1 · light the scene: albedo × (ambient + light), in linear light, with the wet-ground mirror
  const FS_LIT = HEAD + `
uniform sampler2D uA, uL, uM; uniform vec3 uCam, uAmb; uniform float uGain, uWetY, uWet, uTime, uAir, uSkyL;
// light on a surface, plus a little of the light itself hanging in the air (so a lamp's cone and halo show; the sky's own glow is left out)
vec3 lit(vec2 s){ vec3 l = pow(texture(uL, s).rgb, vec3(1.5)) * uGain; return pow(texture(uA, s).rgb, vec3(2.2)) * (uAmb + l) + max(l - uSkyL * texture(uM, s).g, 0.0) * uAir; }
void main(){
  vec2 s = (vUV - 0.5) / uCam.z + uCam.xy;
  vec3 c = lit(s);
  float wet = texture(uM, s).r * uWet;
  if (wet > 0.004 && s.y > uWetY) {
    float d = s.y - uWetY;
    float rip = (n2(vec2(s.x * 90.0, s.y * 420.0 + uTime * 0.25)) - 0.5) * 0.004 + (n2(vec2(s.x * 22.0 + uTime * 0.03, s.y * 150.0)) - 0.5) * 0.006;
    vec3 r = vec3(0.0); float ws = 0.0;
    for (int k = 0; k < 7; k++){ float f = float(k) / 6.0, w = 1.0 - 0.55 * f; r += lit(vec2(s.x + rip * (1.0 + 2.5 * f), uWetY - d * (2.1 + 0.55 * f) - 0.004)) * w; ws += w; }
    c += r / ws * wet * (0.45 + 0.45 * smoothstep(0.0, 0.2, d));
  }
  o = vec4(c, 1.0);
}`;
  // 2 · bloom: keep the bright part, blur it (run twice per level: across, then down)
  const FS_BLUR = HEAD + `
uniform sampler2D uT; uniform vec2 uDir; uniform float uThr;
void main(){
  vec3 c = vec3(0.0); float ws = 0.0;
  for (int k = -6; k <= 6; k++){ float w = exp(-float(k * k) / 18.0); vec3 v = texture(uT, vG + uDir * float(k)).rgb; if (uThr > 0.0) v = max(v - uThr, 0.0) + v * 0.04; c += v * w; ws += w; }
  o = vec4(c / ws, 1.0);
}`;
  // 3 · the print: bloom, mist, exposure, a teal-and-tungsten grade, vignette, grain
  const FS_OUT = HEAD + `
uniform sampler2D uH, uB1, uB2; uniform vec3 uFog; uniform float uMist, uExp, uTime, uFrame, uGrain, uVig, uFade;
void main(){
  vec3 c = texture(uH, vG).rgb, b1 = texture(uB1, vG).rgb, b2 = texture(uB2, vG).rgb;
  c += b1 * 0.55 + b2 * 0.95;
  float m = fbm(vec2(vUV.x * 3.0 + uTime * 0.012, vUV.y * 7.0 - uTime * 0.006)) * (0.25 + 0.75 * smoothstep(0.30, 0.66, vUV.y) * smoothstep(0.98, 0.72, vUV.y));
  c += (uFog * 0.7 + b2 * 3.2) * m * uMist;
  c.r += b2.r * 0.10;
  c = 1.0 - exp(-c * uExp);
  c = pow(c, vec3(1.0 / 2.2));
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, 0.90);
  c += vec3(-0.010, 0.012, 0.022) * (1.0 - smoothstep(0.0, 0.5, l)) + vec3(0.020, 0.008, -0.016) * smoothstep(0.45, 1.0, l);
  c = c * 0.975 + vec3(0.006, 0.012, 0.018);
  c *= 1.0 - uVig * smoothstep(0.45, 1.15, length((vUV - 0.5) * vec2(1.15, 1.45)));
  c += (h2(ivec2(gl_FragCoord.xy) + ivec2(int(uFrame) * 131, int(uFrame) * 71), 3U) - 0.5) * uGrain * (1.0 - 0.5 * l);
  o = vec4(c * (1.0 - uFade), 1.0);
}`;
  const FS_MIX = HEAD + `uniform sampler2D uX, uY; uniform float uMix; void main(){ o = vec4(mix(texture(uX, vG).rgb, texture(uY, vG).rgb, uMix), 1.0); }`;

  P.tableau = function tableau(F, opt = {}) {
    const W0 = F.W, H0 = F.H, PT = F.portrait, SQ = W0 === H0, U = F.u, HW = W0 / U / 2, HH = H0 / U / 2;
    const SS = 1.2, K = SS * U, CW = Math.round(W0 * SS), CH = Math.round(H0 * SS), MS = 0.25;
    const seed0 = hashS(opt.seed ?? document.title ?? 'tableau');
    const T = { opt, LIGHTS, LOOKS, HW, HH };
    T.L = (l, p, s) => (SQ ? (s !== undefined ? s : l) : PT ? (p !== undefined ? p : l) : l);
    const FONT_SERIF = (opt.fonts && opt.fonts.serif) || '"Cormorant Garamond", "Noto Serif SC", "Songti SC", serif';
    const FONT_SANS = (opt.fonts && opt.fonts.sans) || '"Inter", "Noto Sans SC", "PingFang SC", sans-serif';
    const INK = opt.ink ?? '#f3efe6';
    const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const world = (c, k = K, w = CW, h = CH) => { const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, w / 2, h / 2); return x; };

    // ---------- Scenes ----------
    const scenes = [];
    const mkScene = (name, o = {}) => {
      const prev = scenes[scenes.length - 1], trans = prev ? (o.trans ?? 'dissolve') : null, dur = o.dur ?? (trans === 'dissolve' ? 1.6 : trans === 'fade' ? 1.2 : trans === 'shutter' ? 0.5 : 0);
      const look = { ...(LOOKS[o.look ?? opt.look ?? 'night'] || LOOKS.night) };
      const A = mkCanvas(CW, CH), Lc = mkCanvas(CW, CH), Mc = mkCanvas(Math.round(CW * MS), Math.round(CH * MS));
      const sc = { name, id: scenes.length, at: o.at ?? 0, trans, dur, look, A, Lc, Mc, a: world(A), l: world(Lc), m: world(Mc, K * MS, Mc.width, Mc.height), lights: [], dyn: [], camKeys: [], wetY: 9, wet: 0, mist: o.mist ?? look.mist, air: o.air ?? look.air, R: rngOf(seed0 ^ hashS(name) ^ (scenes.length * 977)), dirty: true };
      sc.a.fillStyle = '#000'; sc.a.fillRect(-HW - 4, -HH - 4, HW * 2 + 8, HH * 2 + 8); sc.l.fillStyle = '#000'; sc.l.fillRect(-HW - 4, -HH - 4, HW * 2 + 8, HH * 2 + 8);
      sc.m.fillStyle = '#000'; sc.m.fillRect(-HW - 4, -HH - 4, HW * 2 + 8, HH * 2 + 8);
      scenes.push(sc);
      if (prev && dur) { F.transition(sc.at - dur / 2, sc.at + dur / 2); F.live(sc.at - dur / 2, sc.at + dur / 2); F.sfx(sc.at - (trans === 'shutter' ? 0.05 : dur / 2), trans === 'shutter' ? 'shutter' : 'air', 0.45, { dur, keep: true }); }
      F.info('illustration', sc.at, F.duration, { group: 'tableau-' + name });
      return sc;
    };
    let cur = mkScene(opt.name ?? 'plate', { at: 0, look: opt.look, mist: opt.mist });
    T.scene = (name, o = {}) => { cur = mkScene(name, o); return cur; };
    const sceneEnd = (sc) => { const nx = scenes[sc.id + 1]; return nx ? nx.at - nx.dur / 2 + 0.05 : F.duration + 1; };

    // ---------- Drawing primitives: colour on one canvas, light on the other ----------
    // a solid thing: its colour goes on the albedo canvas, and it blocks every light drawn so far
    const solid = (path, style, sc = cur) => {
      sc.a.fillStyle = style; sc.a.fill(path); sc.l.fillStyle = '#000'; sc.l.fill(path); sc.m.fillStyle = '#000'; sc.m.fill(path);
      for (const lt of sc.lights) { lt.x.globalCompositeOperation = 'destination-out'; lt.x.fillStyle = '#000'; lt.x.fill(path); lt.x.globalCompositeOperation = 'lighter'; }
    };
    const stroke = (path, style, width, sc = cur) => {
      for (const c of [sc.a, sc.l]) { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = width; }
      sc.a.strokeStyle = style; sc.a.stroke(path); sc.l.strokeStyle = '#000'; sc.l.stroke(path);
      for (const lt of sc.lights) { lt.x.globalCompositeOperation = 'destination-out'; lt.x.lineCap = 'round'; lt.x.lineWidth = width; lt.x.strokeStyle = '#000'; lt.x.stroke(path); lt.x.globalCompositeOperation = 'lighter'; }
    };
    const rect = (x, y, w, h, r = 0) => { const p = new Path2D(); if (r) p.roundRect(x, y, w, h, r); else p.rect(x, y, w, h); return p; };
    const poly = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
    const ell = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); return p; };
    const lin = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([q, col]) => g.addColorStop(q, col)); return g; };
    // detail on the albedo only (lines, texture): it changes colour, not what blocks light
    const paint = (fn, sc = cur) => { sc.a.save(); fn(sc.a); sc.a.restore(); };
    const lines = (c, col, w, segs) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const [x0, y0, x1, y1] of segs) { c.moveTo(x0, y0); c.lineTo(x1, y1); } c.stroke(); };
    const speckle = (c, R, x, y, w, h, n, cols, size = 1.6, a = 0.5) => { for (let i = 0; i < n; i++) { c.globalAlpha = a * (0.3 + R() * 0.7); c.fillStyle = cols[Math.floor(R() * cols.length)]; const s = size * (0.5 + R()); c.fillRect(x + R() * w, y + R() * h, s, s); } c.globalAlpha = 1; };
    // light that is always on (the sky): straight onto the light canvas
    const emit = (path, level, sc = cur) => { const v = Math.round(cl(level) * 255); sc.l.fillStyle = `rgb(${v},${v},${v})`; sc.l.fill(path); };
    const wet = (path, amount, sc = cur) => { const v = Math.round(cl(amount) * 255); sc.m.fillStyle = `rgb(${v},0,0)`; sc.m.fill(path); };

    // ---------- Lights ----------
    // A light is its own small canvas, added to the light buffer every frame at its current level; things drawn after it cut their shape out of it.
    const mkLight = (bx, by, bw, bh, draw, o = {}) => {
      const sc = cur; bx = Math.max(-HW - 2, bx); by = Math.max(-HH - 2, by); bw = Math.min(HW + 2 - bx, bw); bh = Math.min(HH + 2 - by, bh);
      const cv = mkCanvas(Math.max(2, Math.ceil(bw * K)), Math.max(2, Math.ceil(bh * K))), x = cv.getContext('2d');
      x.setTransform(K, 0, 0, K, -bx * K, -by * K); x.globalCompositeOperation = 'lighter';
      draw(x);
      const lt = { cv, x, px: Math.round((bx + HW) * K), py: Math.round((by + HH) * K), keys: [{ t: -1, v: o.level ?? 1, e: 0 }], fl: null, sc, name: o.name };
      lt.set = (t, v, ease = 0.18) => { lt.keys.push({ t, v, e: ease }); lt.keys.sort((p, q) => p.t - q.t); F.sfx(t, 'switch', 0.3); F.appear(t); return lt; };
      lt.flicker = (amount = 0.3, speed = 9) => { lt.fl = [amount, speed, Math.floor(sc.R() * 9999)]; return lt; };
      lt.at = (t) => { let v = lt.keys[0].v; for (let i = 1; i < lt.keys.length; i++) { const k = lt.keys[i]; if (t >= k.t) v = lerp(v, k.v, k.e > 0 ? seg(t, k.t, k.t + k.e) : 1); } if (lt.fl) v *= 1 - lt.fl[0] * (0.5 + 0.5 * Math.sin(t * lt.fl[1] * 0.7 + lt.fl[2])) * noise1(lt.fl[2], t * lt.fl[1]); return Math.max(0, v); };
      sc.lights.push(lt);
      return lt;
    };
    const radial = (c, x, y, r, col, a = 1, sx = 1, sy = 1) => { c.save(); c.translate(x, y); c.scale(sx, sy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.14, rgba(col, a * 0.66)); g.addColorStop(0.38, rgba(col, a * 0.3)); g.addColorStop(0.66, rgba(col, a * 0.1)); g.addColorStop(0.86, rgba(col, a * 0.025)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); };
    const coneFill = (c, x0, y0, w0, x1, y1, w1, col, a0, a1, blur = 6) => {
      const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
      c.save(); if (blur) c.filter = `blur(${blur * K}px)`; c.fillStyle = lin(c, x0, y0, x1, y1, [[0, rgba(col, a0)], [1, rgba(col, a1)]]);
      c.beginPath(); c.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); c.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); c.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2); c.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); c.closePath(); c.fill(); c.restore();
    };
    const col = (c) => LIGHTS[c] || c || LIGHTS.tungsten;
    // T.glow({ x, y, r, color, level, a }): light spreading round a point, on whatever is already drawn there
    T.glow = (o = {}) => { const r = o.r ?? 300; return mkLight(o.x - r, o.y - r, r * 2, r * 2, (c) => radial(c, o.x, o.y, r, col(o.color), o.a ?? 0.8), o); };
    // T.pool({ x, y, rx, ry, color, a }): a patch of light lying on the ground
    T.pool = (o = {}) => { const rx = o.rx ?? 260, ry = o.ry ?? 60; return mkLight(o.x - rx, o.y - ry, rx * 2, ry * 2, (c) => radial(c, o.x, o.y, rx, col(o.color), o.a ?? 0.7, 1, ry / rx), o); };
    // T.cone({ from: [x, y], to: [x, y], w0, w1, color, a0, a1, blur }): a beam with soft edges
    T.cone = (o = {}) => { const [x0, y0] = o.from, [x1, y1] = o.to, w = Math.max(o.w0 ?? 20, o.w1 ?? 300) / 2 + 40; return mkLight(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.abs(x1 - x0) + w * 2, Math.abs(y1 - y0) + w * 2, (c) => coneFill(c, x0, y0, o.w0 ?? 20, x1, y1, o.w1 ?? 300, col(o.color), o.a0 ?? 0.5, o.a1 ?? 0.1, o.blur ?? 8), o); };
    // T.beam({ x, y, w, color }): a shaft of light from above the frame onto one spot — the unexplained light
    T.beam = (o = {}) => { const x = o.x ?? 0, y = o.y ?? 300, w = o.w ?? 240; return mkLight(x - w, -HH, w * 2, y + HH + 80, (c) => { coneFill(c, x + (o.lean ?? 40), -HH - 20, w * 0.35, x, y, w, col(o.color ?? 'moon'), o.a0 ?? 0.34, o.a1 ?? 0.18, 10); radial(c, x, y, w * 0.9, col(o.color ?? 'moon'), 0.6, 1, 0.26); }, o); };

    // ---------- Outdoors ----------
    // T.sky({ horizon, stars, moon: [x, y, r], colors, level })
    T.sky = (o = {}) => {
      const sc = cur, hy = o.horizon ?? 80, cols = o.colors ?? sc.look.sky, p = rect(-HW - 4, -HH - 4, HW * 2 + 8, hy + HH + 8);
      sc.a.fillStyle = lin(sc.a, 0, -HH, 0, hy, cols.map((c, i) => [Math.pow(i / (cols.length - 1), 1.25), c])); sc.a.fill(p); emit(p, o.level ?? sc.look.skyLevel); sc.m.fillStyle = 'rgb(0,255,0)'; sc.m.fill(p); sc.skyL = Math.pow(o.level ?? sc.look.skyLevel, 1.5) * GAIN;
      const n = Math.round((o.stars ?? 0.5) * 110);
      for (let i = 0; i < n; i++) { const x = (sc.R() * 2 - 1) * HW, y = -HH + sc.R() * (hy + HH) * 0.8, s = 0.8 + sc.R() * 1.4, a = 0.25 + sc.R() * 0.6; for (const c of [sc.a, sc.l]) { c.fillStyle = `rgba(255,255,255,${a})`; c.fillRect(x, y, s, s); } }
      if (o.moon) { const [mx, my, mr] = o.moon; solid(ell(mx, my, mr, mr), '#f1f4f8'); mkLight(mx - mr * 6, my - mr * 6, mr * 12, mr * 12, (c) => { radial(c, mx, my, mr * 6, LIGHTS.moon, 0.5); c.fillStyle = rgba('#ffffff', 0.95); c.fill(ell(mx, my, mr, mr)); }); }
    };
    // T.treeline({ y, h, color }): the dark line of trees behind the houses
    T.treeline = (o = {}) => { const sc = cur, y = o.y ?? 60, h = o.h ?? 90, p = new Path2D(); p.moveTo(-HW - 4, y + 4); for (let x = -HW - 4; x <= HW + 4; x += 9) p.lineTo(x, y - h * (0.45 + 0.35 * noise1(sc.id * 31 + 5, x * 0.012) + 0.2 * noise1(sc.id * 31 + 6, x * 0.05) + 0.06 * sc.R())); p.lineTo(HW + 4, y + 4); p.closePath(); solid(p, o.color ?? '#101b1c'); };
    // T.ground({ top, walk, road, wet, lawn, driveways }): the lawn from `top` down to the sidewalk at `walk`, the kerb, then the road from `road` to the bottom of the frame
    T.ground = (o = {}) => {
      const sc = cur, top = o.top ?? 150, walk = o.walk ?? 300, road = o.road ?? 350, R = sc.R;
      solid(rect(-HW - 4, top, HW * 2 + 8, walk - top), o.lawn ?? '#3c5733');
      paint((c) => { for (let i = 0; i < 2600; i++) { const x = (R() * 2 - 1) * HW, y = top + R() * (walk - top), q = (y - top) / (walk - top); c.globalAlpha = 0.25 + R() * 0.35; c.strokeStyle = R() < 0.5 ? '#2c4427' : '#557543'; c.lineWidth = 0.8 + q; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - 0.5) * 3, y - 3 - q * 5); c.stroke(); } });
      solid(rect(-HW - 4, walk, HW * 2 + 8, road - walk - 10), '#8c8e8a');
      paint((c) => { speckle(c, R, -HW, walk, HW * 2, road - walk - 10, 900, ['#6f716d', '#a5a7a2'], 1.5, 0.5); const s = []; for (let x = -HW; x < HW; x += 118) s.push([x, walk, x - 6, road - 10]); lines(c, 'rgba(40,42,44,.55)', 1.4, s); });
      solid(rect(-HW - 4, road - 10, HW * 2 + 8, 10), '#a9aaa5'); paint((c) => lines(c, 'rgba(20,22,24,.7)', 2, [[-HW, road, HW, road]]));
      const rp = rect(-HW - 4, road, HW * 2 + 8, HH - road + 4); solid(rp, '#35373b');
      paint((c) => { speckle(c, R, -HW, road, HW * 2, HH - road, 2600, ['#27292c', '#4a4d52', '#3e4045'], 2.2, 0.5); for (let i = 0; i < 9; i++) { c.globalAlpha = 0.18; c.fillStyle = '#26282b'; c.beginPath(); c.ellipse((R() * 2 - 1) * HW, road + 20 + R() * (HH - road - 20), 60 + R() * 160, 6 + R() * 16, 0, 0, TAU); c.fill(); } c.globalAlpha = 1; });
      wet(rp, o.wet ?? 0.7); sc.wetY = road; sc.wet = 1; sc.ground = { top, walk, road };
    };
    const windowAt = (sc, w, into) => {   // one window: frame, glass, and (when lit) the light it throws
      const { x, y, ww, hh } = w, trim = w.trim ?? '#e6e2d6';
      solid(rect(x - ww / 2 - 5, y - hh / 2 - 5, ww + 10, hh + 12), trim);
      const glass = rect(x - ww / 2, y - hh / 2, ww, hh);
      if (w.lit) {
        const c0 = col(w.color), lt = mkLight(x - ww / 2 - 260, y - hh / 2 - 220, ww + 520, hh + 620, (c) => { c.fillStyle = rgba(c0, 1); c.fillRect(x - ww / 2, y - hh / 2, ww, hh); radial(c, x, y, 250, c0, 0.34); if (w.spill !== false) coneFill(c, x, y + hh / 2 + 8, ww * 0.9, x, y + hh / 2 + (w.spillLen ?? 250), ww * 2.6, c0, 0.30, 0.02, 10); }, { level: w.level ?? 1, name: w.name });
        sc.a.fillStyle = lin(sc.a, x - ww / 2, 0, x + ww / 2, 0, [[0, shade(w.curtain ?? '#eadcbd', -0.12)], [0.5, w.curtain ?? '#eadcbd'], [1, shade(w.curtain ?? '#eadcbd', -0.16)]]); sc.a.fill(glass);
        paint((c) => { const s = []; for (let i = 1; i < 7; i++) s.push([x - ww / 2 + (ww * i) / 7, y - hh / 2, x - ww / 2 + (ww * i) / 7 + 2, y + hh / 2]); lines(c, 'rgba(120,96,60,.20)', 2.2, s); });
        if (w.name) into[w.name] = lt; (into.all ??= []).push(lt);
        if (w.figure) { const fy = y + hh / 2, h = hh * 0.86; const p = new Path2D(); p.ellipse(x + (w.figure.dx ?? 0), fy - h + h * 0.16, h * 0.14, h * 0.17, 0, 0, TAU); p.roundRect(x + (w.figure.dx ?? 0) - h * 0.27, fy - h * 0.66, h * 0.54, h * 0.7, h * 0.14); solid(p, '#1a1614'); }
      } else { solid(glass, '#141c25'); paint((c) => { c.fillStyle = lin(c, x - ww / 2, y - hh / 2, x + ww / 2, y + hh / 2, [[0, 'rgba(120,150,190,.22)'], [0.5, 'rgba(120,150,190,.03)'], [1, 'rgba(120,150,190,.12)']]); c.fill(glass); }); }
      const mull = new Path2D(); mull.rect(x - 1.6, y - hh / 2, 3.2, hh); mull.rect(x - ww / 2, y - 1.6, ww, 3.2); solid(mull, trim);
      solid(rect(x - ww / 2 - 9, y + hh / 2 + 5, ww + 18, 5), shade(trim, -0.1));
    };
    // T.house({ x, y (where the wall meets the lawn), w, h, roof: 'hip' | 'gable', roofH, color, roofColor, trim, door: { x, color }, porch, garage: { x, w },
    //           windows: [{ x, y (offsets from the centre of the wall base, y upward), w, h, lit, name, color, level, curtain, figure }], chimney })
    //   → { lights: { name… , porch, all: […] } }
    T.house = (o = {}) => {
      const sc = cur, { x = 0, y = 150, w = 420, h = 170 } = o, colW = o.color ?? '#b8b2a2', trim = o.trim ?? '#e6e2d6', roofC = o.roofColor ?? '#2b2b30', rh = o.roofH ?? h * 0.5, out = { lights: {} };
      if (o.chimney !== false) solid(rect(x + w * (o.chimneyX ?? 0.22), y - h - rh * 0.95, 26, rh * 0.8), '#6a4a3c');
      const roof = o.roof === 'gable' ? poly([[x - w / 2 - 22, y - h + 6], [x, y - h - rh], [x + w / 2 + 22, y - h + 6]]) : poly([[x - w / 2 - 24, y - h + 6], [x - w / 2 + w * 0.16, y - h - rh], [x + w / 2 - w * 0.16, y - h - rh], [x + w / 2 + 24, y - h + 6]]);
      solid(roof, roofC);
      paint((c) => { c.save(); c.clip(roof); const s = []; for (let yy = y - h - rh; yy < y - h + 6; yy += 7) s.push([x - w, yy, x + w, yy]); lines(c, 'rgba(255,255,255,.05)', 1, s); c.restore(); });
      solid(rect(x - w / 2, y - h, w, h), colW);
      paint((c) => { const s = []; for (let yy = y - h + 8; yy < y - 10; yy += 8.5) s.push([x - w / 2, yy, x + w / 2, yy]); lines(c, 'rgba(0,0,0,.17)', 1.1, s); lines(c, 'rgba(255,255,255,.07)', 0.8, s.map(([a, b, c2, d]) => [a, b + 1.4, c2, d + 1.4])); c.fillStyle = lin(c, 0, y - h, 0, y - h + 26, [[0, 'rgba(0,0,0,.34)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - w / 2, y - h, w, 26); });
      solid(rect(x - w / 2 - 26, y - h, w + 52, 8), trim); solid(rect(x - w / 2, y - 12, w, 12), '#6e6b67');
      if (o.garage) { const g = o.garage, gx = x + g.x, gw = g.w ?? 150, gh = g.h ?? 96; solid(rect(gx - gw / 2 - 5, y - gh - 5, gw + 10, gh + 5), trim); solid(rect(gx - gw / 2, y - gh, gw, gh), g.color ?? '#cfcabb'); paint((c) => { const s = []; for (let i = 1; i < 4; i++) s.push([gx - gw / 2, y - (gh * i) / 4, gx + gw / 2, y - (gh * i) / 4]); lines(c, 'rgba(0,0,0,.22)', 1.6, s); }); }
      for (const wd of o.windows || []) windowAt(sc, { ...wd, x: x + wd.x, y: y - (wd.y ?? h * 0.56), ww: wd.w ?? 70, hh: wd.h ?? 82, trim }, out.lights);
      if (o.door !== false) {
        const d = o.door || {}, dx = x + (d.x ?? 0), dw = 46, dh = 98;
        solid(rect(dx - dw / 2 - 26, y - 8, dw + 52, 8), '#8d8f8a'); solid(rect(dx - dw / 2 - 14, y - 15, dw + 28, 8), '#9a9c97');
        solid(rect(dx - dw / 2 - 5, y - 15 - dh - 5, dw + 10, dh + 5), trim); solid(rect(dx - dw / 2, y - 15 - dh, dw, dh), d.color ?? '#5a2a26');
        paint((c) => { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1.4; c.strokeRect(dx - dw / 2 + 7, y - 15 - dh + 8, dw - 14, dh * 0.36); c.strokeRect(dx - dw / 2 + 7, y - 15 - dh * 0.5, dw - 14, dh * 0.42); c.fillStyle = '#c9b074'; c.beginPath(); c.arc(dx + dw / 2 - 8, y - 15 - dh * 0.46, 2.4, 0, TAU); c.fill(); });
        if (o.porch) { const px = dx + dw / 2 + 20, py = y - 15 - dh * 0.78; solid(rect(px - 5, py - 8, 10, 16, 2), '#2a2a2c'); solid(rect(px - 3.5, py - 6, 7, 12), '#fff0d0'); out.lights.porch = mkLight(px - 230, py - 200, 460, 440, (c) => { radial(c, px, py, 220, col(o.porch.color ?? 'tungsten'), 0.75); c.fillStyle = rgba(col(o.porch.color ?? 'tungsten'), 1); c.fillRect(px - 3.5, py - 6, 7, 12); }, { level: o.porch.level ?? 1 }); }
      }
      return out;
    };
    // T.tree({ x, y, h, kind: 'bare' | 'leafy', lean, color })
    T.tree = (o = {}) => {
      const sc = cur, R = rngOf(sc.id * 7919 + Math.round((o.x ?? 0) * 13 + (o.h ?? 0))), { x = 0, y = 150, h = 380 } = o, bark = o.color ?? '#231c17', p = new Path2D(), tips = [];
      const br = (bx, by, ang, len, w, d) => { const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len, nx = Math.cos(ang + Math.PI / 2), ny = Math.sin(ang + Math.PI / 2); p.moveTo(bx + nx * w / 2, by + ny * w / 2); p.lineTo(ex + nx * w * 0.32, ey + ny * w * 0.32); p.lineTo(ex - nx * w * 0.32, ey - ny * w * 0.32); p.lineTo(bx - nx * w / 2, by - ny * w / 2); p.closePath(); if (d <= 0 || w < 1.2) { tips.push([ex, ey]); return; } const n = d > 2 ? 2 : 2 + (R() < 0.4 ? 1 : 0); for (let i = 0; i < n; i++) br(ex, ey, ang + (i - (n - 1) / 2) * (0.5 + R() * 0.35) + (R() - 0.5) * 0.3, len * (0.62 + R() * 0.16), w * 0.62, d - 1); };
      br(x, y, -Math.PI / 2 + (o.lean ?? 0), h * 0.36, h * 0.05, 5);
      solid(p, bark);
      if (o.kind === 'leafy') { const lp = new Path2D(); for (const [tx, ty] of tips) for (let k = 0; k < 2; k++) { const r = h * (0.045 + R() * 0.05), cx = tx + (R() - 0.5) * h * 0.08, cy = ty + (R() - 0.5) * h * 0.08; lp.moveTo(cx + r, cy); lp.ellipse(cx, cy, r, r * 0.8, 0, 0, TAU); } solid(lp, o.leaf ?? '#15231b'); paint((c) => { c.save(); c.clip(lp); for (let i = 0; i < 500; i++) { const [tx, ty] = tips[Math.floor(R() * tips.length)]; c.globalAlpha = 0.25; c.fillStyle = R() < 0.5 ? '#2a4030' : '#0c1611'; c.beginPath(); c.ellipse(tx + (R() - 0.5) * h * 0.2, ty + (R() - 0.5) * h * 0.2, 5 + R() * 7, 3 + R() * 4, R() * 3, 0, TAU); c.fill(); } c.restore(); }); }
    };
    // T.pole({ x, y, h }) → the pole's top, for wires; T.wires({ from: [x, y], to: [x, y], n, sag })
    T.pole = (o = {}) => { const { x = 0, y = 300, h = 520 } = o; solid(poly([[x - 5.5, y], [x - 3.6, y - h], [x + 3.6, y - h], [x + 5.5, y]]), '#33281f'); solid(rect(x - 46, y - h + 26, 92, 7), '#33281f'); solid(rect(x - 30, y - h + 62, 60, 6), '#33281f'); for (const dx of [-40, -14, 14, 40]) solid(rect(x + dx - 2.5, y - h + 17, 5, 9, 2), '#5d6a66'); return { top: [x, y - h + 22], x, y: y - h + 22 }; };
    T.wires = (o = {}) => { const [x0, y0] = o.from, [x1, y1] = o.to, n = o.n ?? 3, p = new Path2D(); for (let i = 0; i < n; i++) { const dy = i * 13 + (i > 1 ? 24 : 0), dx = (i - (n - 1) / 2) * 26; p.moveTo(x0 + dx, y0 + dy); p.quadraticCurveTo((x0 + x1) / 2 + dx, (y0 + y1) / 2 + dy + (o.sag ?? 46), x1 + dx, y1 + dy); } stroke(p, '#0b0c0e', 1.5); };
    // T.lamp({ x, y, h, arm: 1 | -1, color, level, name, moths }) → the streetlamp's light
    T.lamp = (o = {}) => {
      const sc = cur, { x = 0, y = 300, h = 430 } = o, dir = o.arm ?? 1, hx = x + dir * 74, hy = y - h - 4, c0 = col(o.color ?? 'sodium'), gy = (o.groundY ?? y) + 26, sp = h * 0.95;
      const p = new Path2D(); p.moveTo(x, y); p.lineTo(x, y - h + 26); p.quadraticCurveTo(x, y - h - 4, x + dir * 30, y - h - 6); p.lineTo(hx - dir * 12, hy); stroke(p, '#272b2e', 6.5);
      solid(ell(hx, hy + 2, 20, 6), '#34383b'); solid(ell(hx, hy + 6, 13, 3.6), '#fff6e0'); solid(rect(x - 8, y - 26, 16, 26, 2), '#272b2e');
      const lt = mkLight(hx - sp - 60, hy - 160, sp * 2 + 120, gy - hy + 260, (c) => { coneFill(c, hx, hy + 6, 30, hx, gy, sp * 1.9, c0, 0.26, 0.04, 22); radial(c, hx, gy, sp, c0, 0.9, 1, 0.24); radial(c, hx, hy + 6, 120, c0, 0.7); c.fillStyle = rgba('#ffffff', 1); c.fill(ell(hx, hy + 6, 13, 3.6)); }, { level: o.level ?? 1, name: o.name });
      if (o.moths !== false) { const sd = Math.floor(sc.R() * 9999); sc.dyn.push((ca, cl2, t) => { const lv = lt.at(t); if (lv < 0.05) return; for (let i = 0; i < 6; i++) { const a = t * (1.6 + i * 0.37) + i * 2.1 + sd, r = 16 + 22 * noise1(sd + i, t * 0.6 + i), mx = hx + Math.cos(a) * r * 1.5, my = hy + 20 + Math.sin(a * 1.3) * r * 0.7 + i * 5; for (const c of [ca, cl2]) { c.fillStyle = `rgba(255,255,255,${0.75 * lv})`; c.fillRect(mx, my, 2, 2); } } }); }
      lt.head = [hx, hy]; return lt;
    };
    // T.car({ x, y (the road under its wheels), len, facing: 1 | -1, color, door: true (open), dome, head, tail }) → { lights: { dome, head, tail } }
    T.car = (o = {}) => {
      const { x = 0, y = 420, len = 330 } = o, dir = o.facing ?? 1, body = o.color ?? '#5f6b70', out = { lights: {} };
      const X = (u) => x + dir * (u - 0.5) * len, Y = (v) => y - v * len, pt = (u, v) => [X(u), Y(v)];
      solid(ell(x, y + 3, len * 0.52, 9), '#17181a');
      const bp = new Path2D(); bp.moveTo(...pt(0.02, 0.065)); bp.lineTo(...pt(0.0, 0.15)); bp.quadraticCurveTo(...pt(0.0, 0.2), ...pt(0.05, 0.205)); bp.lineTo(...pt(0.2, 0.215)); bp.quadraticCurveTo(...pt(0.26, 0.315), ...pt(0.32, 0.32)); bp.lineTo(...pt(0.58, 0.322)); bp.quadraticCurveTo(...pt(0.64, 0.31), ...pt(0.72, 0.222)); bp.lineTo(...pt(0.95, 0.196)); bp.quadraticCurveTo(...pt(1.0, 0.185), ...pt(1.0, 0.13)); bp.lineTo(...pt(0.985, 0.065)); bp.closePath();
      solid(bp, body);
      paint((c) => { c.save(); c.clip(bp); c.fillStyle = lin(c, 0, Y(0.33), 0, Y(0.06), [[0, 'rgba(255,255,255,.16)'], [0.4, 'rgba(255,255,255,0)'], [0.75, 'rgba(0,0,0,.12)'], [1, 'rgba(0,0,0,.4)']]); c.fillRect(x - len, y - len, len * 2, len); c.restore(); lines(c, 'rgba(0,0,0,.4)', 1.5, [[...pt(0.46, 0.22), ...pt(0.455, 0.085)], [...pt(0.25, 0.215), ...pt(0.24, 0.1)], [...pt(0.7, 0.218), ...pt(0.705, 0.09)]]); lines(c, 'rgba(220,225,228,.5)', 1.6, [[...pt(0.03, 0.135), ...pt(0.98, 0.14)]]); });
      const glass = poly([pt(0.285, 0.3), pt(0.575, 0.304), pt(0.685, 0.224), pt(0.235, 0.224)]);
      if (o.dome) { const c0 = col(o.dome.color ?? 'warm'); out.lights.dome = mkLight(x - len * 0.9, y - len * 0.75, len * 1.8, len * 1.05, (c) => { c.fillStyle = rgba(c0, 0.9); c.fill(glass); radial(c, X(0.46), Y(0.24), len * 0.75, c0, 0.5); radial(c, X(0.62), y + 6, len * 0.5, c0, 0.55, 1, 0.2); }, { level: o.dome.level ?? 1 }); cur.a.fillStyle = '#d9cfbb'; cur.a.fill(glass); solid(rect(X(0.36) - 9, Y(0.3), 18, len * 0.07, 5), '#2b2622'); }
      else { solid(glass, '#161d24'); paint((c) => { c.fillStyle = lin(c, X(0.25), Y(0.3), X(0.68), Y(0.22), [[0, 'rgba(130,160,200,.25)'], [0.6, 'rgba(130,160,200,.02)']]); c.fill(glass); }); }
      solid(poly([pt(0.452, 0.302), pt(0.468, 0.302), pt(0.472, 0.224), pt(0.448, 0.224)]), body);
      for (const u of [0.19, 0.8]) { solid(ell(X(u), Y(0.058), len * 0.06, len * 0.06), '#141516'); paint((c) => { c.fillStyle = '#8f9498'; c.beginPath(); c.arc(X(u), Y(0.058), len * 0.03, 0, TAU); c.fill(); c.fillStyle = '#2a2c2e'; c.beginPath(); c.arc(X(u), Y(0.058), len * 0.011, 0, TAU); c.fill(); }); }
      if (o.door) { const dp = poly([pt(0.585, 0.222), pt(0.76, 0.205), pt(0.768, 0.062), pt(0.6, 0.08)]); solid(dp, shade(body, -0.35)); paint((c) => { c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.5; c.stroke(dp); }); const fr = new Path2D(); fr.moveTo(...pt(0.585, 0.222)); fr.lineTo(...pt(0.62, 0.3)); fr.lineTo(...pt(0.74, 0.292)); fr.lineTo(...pt(0.76, 0.205)); stroke(fr, shade(body, -0.3), 3); }
      const hp = pt(0.99, 0.158), tp = pt(0.008, 0.165);
      solid(ell(hp[0], hp[1], len * 0.012, len * 0.018), '#e8e6dc'); solid(ell(tp[0], tp[1], len * 0.01, len * 0.02), '#7a1c16');
      if (o.head) { const c0 = col(o.head.color ?? 'warm'), far = X(1) + dir * (o.head.reach ?? 620); out.lights.head = mkLight(Math.min(hp[0], far) - 60, hp[1] - 200, Math.abs(far - hp[0]) + 120, 420, (c) => { coneFill(c, hp[0], hp[1], 10, far, y + 40, 300, c0, 0.5, 0.0, 10); radial(c, (hp[0] + far) / 2, y + 20, Math.abs(far - hp[0]) * 0.5, c0, 0.6, 1, 0.12); radial(c, hp[0], hp[1], 120, c0, 0.9); c.fillStyle = '#fff'; c.fill(ell(hp[0], hp[1], len * 0.012, len * 0.018)); }, { level: o.head.level ?? 1 }); }
      if (o.tail) out.lights.tail = mkLight(tp[0] - 230, tp[1] - 160, 460, 340, (c) => { radial(c, tp[0], tp[1], 200, LIGHTS.red, 0.7); radial(c, tp[0] - dir * 70, y + 14, 200, LIGHTS.red, 0.5, 1, 0.16); c.fillStyle = '#ff6a50'; c.fill(ell(tp[0], tp[1], len * 0.01, len * 0.02)); }, { level: o.tail.level ?? 1 });
      return out;
    };
    // T.trash({ x, y, bags, bin }): what is waiting at the kerb
    T.trash = (o = {}) => {
      const sc = cur, R = sc.R, { x = 0, y = 345 } = o;
      if (o.bin !== false) { const bx = x + (o.binX ?? -78); solid(poly([[bx - 30, y - 96], [bx + 30, y - 96], [bx + 25, y], [bx - 25, y]]), '#33443c'); solid(rect(bx - 34, y - 106, 68, 13, 4), '#3d5047'); paint((c) => lines(c, 'rgba(0,0,0,.3)', 2, [[bx - 14, y - 90, bx - 12, y - 6], [bx + 14, y - 90, bx + 12, y - 6]])); }
      for (let i = 0; i < (o.bags ?? 4); i++) { const cx = x + i * 46 - 20 + (R() - 0.5) * 12, r = 30 + R() * 12, cy = y - r * 0.62 - (i % 2) * (o.stack ? 30 : 0), p = new Path2D(); for (let k = 0; k <= 14; k++) { const a = (k / 14) * TAU, rr = r * (0.86 + 0.2 * noise1(i * 7 + 3, k * 0.9)); const px = cx + Math.cos(a) * rr * 1.06, py = cy + Math.sin(a) * rr * 0.74; k ? p.lineTo(px, py) : p.moveTo(px, py); } p.closePath(); solid(p, '#14151a'); solid(poly([[cx - 5, cy - r * 0.7], [cx - 11, cy - r * 0.98], [cx + 2, cy - r * 0.9], [cx + 10, cy - r * 1.0], [cx + 5, cy - r * 0.7]]), '#14151a'); paint((c) => { c.save(); c.clip(p); for (let k = 0; k < 7; k++) { c.strokeStyle = `rgba(190,200,215,${0.10 + R() * 0.16})`; c.lineWidth = 1 + R() * 2; c.beginPath(); const ax = cx + (R() - 0.5) * r * 1.4, ay = cy + (R() - 0.7) * r; c.moveTo(ax, ay); c.quadraticCurveTo(ax + 8, ay + r * 0.3, ax + (R() - 0.5) * 20, ay + r * 0.6); c.stroke(); } c.restore(); }); }
    };
    // T.box({ x, y (what it stands on), w, h, color, r }): any small plain thing — a book, a box of tissues, a cup
    T.box = (o = {}) => { const { x = 0, y = 0, w = 40, h = 30 } = o; solid(rect(x - w / 2, y - h, w, h, o.r ?? 2), o.color ?? '#cfcabb'); return { top: y - h }; };
    T.mailbox = (o = {}) => { const { x = 0, y = 300 } = o; solid(rect(x - 3, y - 58, 6, 58), '#3a2e24'); const p = new Path2D(); p.roundRect(x - 22, y - 80, 44, 26, [12, 12, 2, 2]); solid(p, '#5c6468'); solid(rect(x + 10, y - 86, 3, 16), '#a8322a'); };

    // ---------- People: one figure, standing or sitting, perfectly still ----------
    const CLOTHES = { gown: '#c9d2d8', robe: '#6a2f36', pajamas: '#77848f', tee: '#9aa0a2', coat: '#3a4048', shirt: '#b9b4a6' };
    // T.figure({ x, y (the floor under the feet), h, pose: 'stand' | 'sit', facing: 'front' | 'back' | 'left' | 'right', clothes: 'gown' | 'robe' | 'pajamas' | 'tee' | 'coat', color, hair, skin, seat (sitting: height of the seat above the floor) })
    T.figure = (o = {}) => {
      const { x = 0, y = 300, h = 170 } = o, u = h, face = o.facing ?? 'front', cl2 = o.clothes ?? 'gown', gc = o.color ?? CLOTHES[cl2] ?? CLOTHES.gown, skin = o.skin ?? '#c8a084', hair = o.hair ?? '#2a211c', long = cl2 === 'gown' || o.longHair;
      const dir = face === 'left' ? -1 : face === 'right' ? 1 : 0, Y = (f) => y - u * f, shoe = cl2 === 'coat' ? '#1c1a19' : skin;
      const grad = (c0, wd = 0.14) => lin(cur.a, x - u * wd, 0, x + u * wd, 0, [[0, shade(c0, -0.22)], [0.5, c0], [1, shade(c0, -0.1)]]);
      const hem = cl2 === 'gown' ? 0.3 : cl2 === 'robe' ? 0.16 : cl2 === 'coat' ? 0.38 : 0.47, trousers = cl2 === 'pajamas' || cl2 === 'coat', legC = trousers ? shade(gc, cl2 === 'coat' ? -0.5 : -0.12) : skin;
      solid(ell(x, y + 2, u * 0.14, u * 0.022), '#121214');
      if (o.pose === 'sit') {   // on the edge of a bed or a chair, facing the camera, a little slumped
        const sy = y - (o.seat ?? u * 0.27), X = (f) => x + u * f, S = (f) => sy - u * f;
        for (const d of [-1, 1]) { solid(poly([[X(d * 0.03), S(-0.03)], [X(d * 0.105), S(-0.03)], [X(d * 0.092), y - u * 0.02], [X(d * 0.045), y - u * 0.02]]), legC); solid(ell(X(d * 0.068), y - u * 0.012, u * 0.04, u * 0.018), shoe); }
        solid(poly([[X(-0.118), S(0.03)], [X(0.118), S(0.03)], [X(0.122), S(-0.06)], [X(-0.122), S(-0.06)]]), grad(trousers ? legC : shade(gc, -0.08)));
        const torso = new Path2D(); torso.moveTo(X(-0.108), S(0.325)); torso.quadraticCurveTo(X(0), S(0.36), X(0.108), S(0.325)); torso.lineTo(X(0.1), S(0.0)); torso.lineTo(X(-0.1), S(0.0)); torso.closePath(); solid(torso, grad(gc));
        for (const d of [-1, 1]) { solid(poly([[X(d * 0.09), S(0.325)], [X(d * 0.135), S(0.29)], [X(d * 0.115), S(0.02)], [X(d * 0.06), S(-0.01)], [X(d * 0.05), S(0.04)]]), shade(gc, -0.14)); solid(ell(X(d * 0.072), S(-0.015), u * 0.026, u * 0.02), skin); }
        solid(rect(X(-0.024), S(0.385), u * 0.048, u * 0.06), shade(skin, -0.14));
        solid(ell(x, S(0.425), u * 0.046, u * 0.058), face === 'back' ? hair : skin);
        const hp = new Path2D(); if (face === 'back') { hp.ellipse(x, S(0.425), u * 0.048, u * 0.06, 0, 0, TAU); if (long) hp.roundRect(X(-0.052), S(0.44), u * 0.104, u * 0.17, u * 0.03); } else { hp.ellipse(x, S(0.44), u * 0.049, u * 0.05, 0, Math.PI * 0.95, Math.PI * 2.05); if (long) { hp.rect(X(-0.054), S(0.445), u * 0.022, u * 0.15); hp.rect(X(0.032), S(0.445), u * 0.022, u * 0.15); } } solid(hp, hair);
        return;
      }
      if (dir) {   // in profile
        const X = (f) => x + dir * u * f;
        solid(poly([[X(-0.07), Y(0.5)], [X(0.0), Y(0.5)], [X(-0.02), Y(0.02)], [X(-0.062), Y(0.02)]]), shade(legC, -0.18)); solid(ell(X(-0.02), y - u * 0.012, u * 0.05, u * 0.017), shoe);
        solid(poly([[X(-0.04), Y(0.5)], [X(0.05), Y(0.5)], [X(0.035), Y(0.02)], [X(-0.012), Y(0.02)]]), legC); solid(ell(X(0.04), y - u * 0.012, u * 0.056, u * 0.017), shoe);
        const torso = new Path2D(); torso.moveTo(X(-0.06), Y(0.815)); torso.quadraticCurveTo(X(0.0), Y(0.84), X(0.055), Y(0.79)); torso.quadraticCurveTo(X(0.08), Y(0.7), X(0.072), Y(0.55)); torso.lineTo(X(cl2 === 'gown' ? 0.1 : 0.068), Y(hem)); torso.lineTo(X(cl2 === 'gown' ? -0.1 : -0.078), Y(hem)); torso.quadraticCurveTo(X(-0.085), Y(0.65), X(-0.06), Y(0.815)); torso.closePath(); solid(torso, grad(gc, 0.1));
        if (cl2 === 'robe') paint((c) => lines(c, 'rgba(0,0,0,.35)', 2, [[X(-0.078), Y(0.58), X(0.072), Y(0.58)]]));
        const sleeve = cl2 === 'gown' || cl2 === 'tee' ? 0.66 : 0.5;
        solid(poly([[X(-0.028), Y(0.8)], [X(0.032), Y(0.8)], [X(0.05), Y(sleeve)], [X(0.0), Y(sleeve)]]), shade(gc, 0.06));
        if (sleeve > 0.5) solid(poly([[X(0.006), Y(sleeve)], [X(0.046), Y(sleeve)], [X(0.052), Y(0.5)], [X(0.02), Y(0.5)]]), skin);
        solid(ell(X(0.038), Y(0.475), u * 0.022, u * 0.03), skin);
        solid(rect(x - u * 0.024, Y(0.87), u * 0.048, u * 0.06), shade(skin, -0.14));
        const hd = new Path2D(); hd.ellipse(X(0.012), Y(0.928), u * 0.047, u * 0.058, 0, 0, TAU); hd.ellipse(X(0.058), Y(0.918), u * 0.011, u * 0.013, 0, 0, TAU); solid(hd, skin);
        const hp = new Path2D(); hp.ellipse(X(-0.008), Y(0.945), u * 0.05, u * 0.05, 0, 0, TAU); if (long) hp.roundRect(Math.min(X(-0.058), X(-0.012)), Y(0.95), u * 0.046, u * 0.18, u * 0.02); solid(hp, hair);
        return;
      }
      for (const d of [-1, 1]) { solid(poly([[x + d * u * 0.01, Y(0.5)], [x + d * u * 0.095, Y(0.5)], [x + d * u * 0.072, Y(0.02)], [x + d * u * 0.024, Y(0.02)]]), legC); solid(ell(x + d * u * 0.05, y - u * 0.012, u * 0.036, u * 0.018), shoe); }
      const body = new Path2D(); body.moveTo(x - u * 0.108, Y(0.812)); body.quadraticCurveTo(x, Y(0.845), x + u * 0.108, Y(0.812));
      if (cl2 === 'gown') { body.lineTo(x + u * 0.082, Y(0.61)); body.lineTo(x + u * 0.132, Y(hem)); body.lineTo(x - u * 0.132, Y(hem)); body.lineTo(x - u * 0.082, Y(0.61)); } else { body.lineTo(x + u * 0.108, Y(hem)); body.lineTo(x - u * 0.108, Y(hem)); }
      body.closePath(); solid(body, grad(gc));
      if (cl2 === 'tee') solid(poly([[x - u * 0.104, Y(0.47)], [x + u * 0.104, Y(0.47)], [x + u * 0.1, Y(0.36)], [x - u * 0.1, Y(0.36)]]), '#3f4650');
      if (cl2 === 'robe') paint((c) => lines(c, 'rgba(0,0,0,.35)', 2, [[x - u * 0.108, Y(0.58), x + u * 0.108, Y(0.58)], [x - u * 0.03, Y(0.812), x + u * 0.012, Y(0.58)], [x + u * 0.012, Y(0.58), x + u * 0.012, Y(hem)]]));
      const slv = cl2 === 'gown' || cl2 === 'tee' ? 0.66 : 0.5;
      for (const d of [-1, 1]) { solid(poly([[x + d * u * 0.092, Y(0.81)], [x + d * u * 0.142, Y(0.78)], [x + d * u * 0.158, Y(slv)], [x + d * u * 0.112, Y(slv)]]), shade(gc, -0.12)); if (slv > 0.5) solid(poly([[x + d * u * 0.118, Y(slv)], [x + d * u * 0.155, Y(slv)], [x + d * u * 0.158, Y(0.5)], [x + d * u * 0.126, Y(0.5)]]), skin); solid(ell(x + d * u * 0.142, Y(0.475), u * 0.022, u * 0.028), skin); }
      solid(rect(x - u * 0.024, Y(0.87), u * 0.048, u * 0.06), shade(skin, -0.14));
      solid(ell(x, Y(0.928), u * 0.046, u * 0.058), face === 'back' ? hair : skin);
      const hp = new Path2D(); if (face === 'back') { hp.ellipse(x, Y(0.928), u * 0.048, u * 0.06, 0, 0, TAU); if (long) hp.roundRect(x - u * 0.052, Y(0.945), u * 0.104, u * 0.17, u * 0.03); } else { hp.ellipse(x, Y(0.943), u * 0.049, u * 0.05, 0, Math.PI * 0.95, Math.PI * 2.05); if (long) { hp.rect(x - u * 0.054, Y(0.948), u * 0.022, u * 0.15); hp.rect(x + u * 0.032, Y(0.948), u * 0.022, u * 0.15); } } solid(hp, hair);
    };

    // ---------- Indoors: one room seen square on, the back wall facing the camera ----------
    // T.room({ back: [x0, y0, x1, y1], wall, floor: 'wood' | 'carpet' | 'lino', floorColor, ceiling, gloss }) → { floorPt(u, v) }
    T.room = (o = {}) => {
      const sc = cur, R = sc.R, [x0, y0, x1, y1] = o.back ?? [-520, -300, 520, 170], wall = o.wall ?? '#93a09a', fl = o.floor ?? 'wood', fc = o.floorColor ?? (fl === 'wood' ? '#7a5c40' : fl === 'lino' ? '#c9c4b2' : '#6f6a5e');
      const TLc = [-HW - 4, -HH - 4], TRc = [HW + 4, -HH - 4], BRc = [HW + 4, HH + 4], BLc = [-HW - 4, HH + 4];
      solid(poly([TLc, TRc, [x1, y0], [x0, y0]]), o.ceiling ?? '#bdbab0');
      solid(poly([TLc, [x0, y0], [x0, y1], BLc]), shade(wall, -0.14)); solid(poly([TRc, BRc, [x1, y1], [x1, y0]]), shade(wall, -0.2));
      solid(rect(x0, y0, x1 - x0, y1 - y0), wall);
      if (o.paper !== false) paint((c) => { const s = []; for (let x = x0 + 13; x < x1; x += 26) s.push([x, y0, x, y1]); lines(c, 'rgba(255,255,255,.055)', 7, s); c.fillStyle = lin(c, 0, y0, 0, y0 + 60, [[0, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(x0, y0, x1 - x0, 60); });
      const fpoly = poly([[x0, y1], [x1, y1], BRc, BLc]); solid(fpoly, fc);
      const rr = (x1 - x0) / (HW * 2 + 8), fpt = (uu, v) => { const q = v / (v + (1 - v) * rr), xa = lerp(x0, BLc[0], q), xb = lerp(x1, BRc[0], q); return [lerp(xa, xb, uu), lerp(y1, BRc[1], q)]; };
      paint((c) => {
        c.save(); c.clip(fpoly);
        if (fl === 'wood') { const s = []; for (let i = 0; i <= 26; i++) s.push([...fpt(i / 26, 0), ...fpt(i / 26, 1)]); lines(c, 'rgba(0,0,0,.26)', 1.6, s); for (let i = 0; i < 70; i++) { const uu = Math.floor(R() * 26) / 26, v = R(), a = fpt(uu, v), b = fpt(uu + 1 / 26, v); lines(c, 'rgba(0,0,0,.2)', 1.2, [[a[0], a[1], b[0], b[1]]]); } speckle(c, R, -HW, y1, HW * 2, HH - y1, 700, ['#5e442d', '#93714f'], 2.5, 0.35); }
        else if (fl === 'lino') { for (let i = 0; i < 14; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) { const a = fpt(i / 14, j / 9), b = fpt((i + 1) / 14, j / 9), d = fpt((i + 1) / 14, (j + 1) / 9), e = fpt(i / 14, (j + 1) / 9); c.fillStyle = shade(fc, -0.3); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.lineTo(...e); c.closePath(); c.fill(); } }
        else speckle(c, R, -HW, y1, HW * 2, HH - y1, 3000, [shade(fc, -0.2), shade(fc, 0.12)], 2.2, 0.5);
        c.restore();
      });
      solid(rect(x0, y1 - 13, x1 - x0, 13), o.trim ?? '#d9d5c8'); solid(poly([[x0, y1 - 13], [x0, y1], BLc, [BLc[0], BLc[1] - 34]]), shade(o.trim ?? '#d9d5c8', -0.2)); solid(poly([[x1, y1 - 13], [x1, y1], BRc, [BRc[0], BRc[1] - 34]]), shade(o.trim ?? '#d9d5c8', -0.26));
      wet(fpoly, o.gloss ?? (fl === 'carpet' ? 0 : fl === 'lino' ? 0.24 : 0.1)); sc.wetY = y1; sc.wet = 1;
      sc.room = { back: [x0, y0, x1, y1], floorPt: fpt }; return sc.room;
    };
    // T.window({ x, y (its centre), w, h, curtains: 'open' | 'sheer' | 'none', color, level, name, spill }) → the light that comes in through it
    T.window = (o = {}) => {
      const sc = cur, R = sc.R, { x = 0, y = -80, w = 200, h = 240 } = o, trim = o.trim ?? '#dedacd', c0 = col(o.color ?? 'moon');
      solid(rect(x - w / 2 - 9, y - h / 2 - 9, w + 18, h + 20), trim);
      const g = rect(x - w / 2, y - h / 2, w, h);
      sc.a.fillStyle = lin(sc.a, 0, y - h / 2, 0, y + h / 2, [[0, '#16284a'], [0.7, '#2c4a78'], [1, '#3a5a86']]); sc.a.fill(g);
      paint((c) => { c.save(); c.clip(g); c.fillStyle = '#0b1420'; c.beginPath(); c.moveTo(x - w / 2, y + h / 2); for (let xx = x - w / 2; xx <= x + w / 2; xx += 8) c.lineTo(xx, y + h * 0.22 + 26 * noise1(sc.id * 13 + 2, xx * 0.03)); c.lineTo(x + w / 2, y + h / 2); c.fill(); for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(255,196,120,${0.5 + R() * 0.4})`; c.beginPath(); c.arc(x - w / 2 + R() * w, y + h * (0.24 + R() * 0.2), 2 + R() * 2.5, 0, TAU); c.fill(); } c.restore(); });
      emit(g, o.sky ?? 0.36); sc.m.fillStyle = 'rgb(0,255,0)'; sc.m.fill(g); sc.skyL = Math.max(sc.skyL ?? 0, Math.pow(o.sky ?? 0.36, 1.5) * GAIN);
      const lt = mkLight(x - w * 1.6, y - h / 2 - 40, w * 3.2, h + 40 + (o.spillLen ?? 420), (c) => { c.fillStyle = rgba(c0, 0.5); c.fillRect(x - w / 2, y - h / 2, w, h); radial(c, x, y, w * 1.5, c0, 0.22); if (o.spill !== false) coneFill(c, x, y + h / 2 + 10, w * 0.9, x + (o.lean ?? -60), y + h / 2 + (o.spillLen ?? 420), w * 2.2, c0, 0.26, 0.03, 14); }, { level: o.level ?? 1, name: o.name });
      const m = new Path2D(); m.rect(x - 2, y - h / 2, 4, h); m.rect(x - w / 2, y - 2, w, 4); solid(m, trim);
      if (o.curtains !== 'none') { const cc = o.curtainColor ?? '#b9ae96', cw = o.curtains === 'sheer' ? w * 0.5 : w * 0.24; for (const d of [-1, 1]) { const cx0 = d < 0 ? x - w / 2 - 14 : x + w / 2 + 14 - cw, p = poly([[cx0, y - h / 2 - 16], [cx0 + cw, y - h / 2 - 16], [cx0 + cw * (d < 0 ? 0.86 : 1), y + h / 2 + 26], [cx0 + cw * (d < 0 ? 0 : 0.14), y + h / 2 + 26]]); if (o.curtains === 'sheer') paint((c) => { c.globalAlpha = 0.42; c.fillStyle = '#e9e4d6'; c.fill(p); }); else { solid(p, cc); paint((c) => { c.save(); c.clip(p); const s = []; for (let i = 1; i < 6; i++) s.push([cx0 + (cw * i) / 6, y - h / 2 - 16, cx0 + (cw * i) / 6 + 3, y + h / 2 + 26]); lines(c, 'rgba(0,0,0,.2)', 3, s); c.restore(); }); } } solid(rect(x - w / 2 - 26, y - h / 2 - 22, w + 52, 7, 3), '#5a4a3a'); }
      return lt;
    };
    // T.door({ x, y (the floor), w, h, color, ajar: true → a strip of hallway light }) → that light (when ajar)
    T.door = (o = {}) => { const { x = 0, y = 170, w = 150, h = 380 } = o, c0 = o.color ?? '#cfc9b8'; solid(rect(x - w / 2 - 9, y - h - 9, w + 18, h + 9), '#dedacd'); solid(rect(x - w / 2, y - h, w, h), c0); paint((c) => { c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; c.strokeRect(x - w / 2 + 16, y - h + 18, w - 32, h * 0.4); c.strokeRect(x - w / 2 + 16, y - h * 0.5, w - 32, h * 0.42); c.fillStyle = '#b89a5a'; c.beginPath(); c.arc(x + w / 2 - 16, y - h * 0.47, 5, 0, TAU); c.fill(); }); if (!o.ajar) return null; const c1 = col(o.lightColor ?? 'tungsten'); solid(rect(x - w / 2, y - h, 16, h), '#f1e3c2'); return mkLight(x - w / 2 - 240, y - h - 60, 520, h + 420, (c) => { c.fillStyle = rgba(c1, 1); c.fillRect(x - w / 2, y - h, 16, h); radial(c, x - w / 2 + 8, y - h / 2, 240, c1, 0.3); coneFill(c, x - w / 2 + 8, y, 16, x - w / 2 - 90, y + 330, 150, c1, 0.5, 0.05, 8); }, { level: o.level ?? 1 }); };
    // T.bed({ x, y (the floor), w, h (top of the mattress above the floor), head: 1 | -1, blanket, figure: true (someone lying awake), phone: true → the screen's light }) → { top (y of the mattress top), lights: { phone } }
    T.bed = (o = {}) => {
      const sc = cur, { x = 0, y = 170, w = 560, h = 120 } = o, hd = o.head ?? -1, bl = o.blanket ?? '#5b6f86', top = y - h, hx = x + hd * (w / 2 - 70), out = { top, lights: {} };
      solid(rect(x + hd * (w / 2) - (hd > 0 ? 0 : 18), top - 130, 18, 130 + h, 4), '#5b4636'); solid(rect(x - hd * (w / 2) - (hd > 0 ? 12 : 0), top - 30, 12, h + 30, 3), '#5b4636');
      solid(rect(x - w / 2 + 8, y - 44, w - 16, 24), '#4a392c'); for (const d of [-1, 1]) solid(rect(x + d * (w / 2 - 22) - 6, y - 22, 12, 22), '#3a2c22');
      solid(rect(x - w / 2 + 8, top, w - 16, h - 42, 10), '#d8d3c8'); solid(ell(hx, top - 12, 62, 22), '#eeeae0');
      if (o.figure) { solid(ell(hx + hd * 2, top - 36, 22, 26), o.skin ?? '#c8a084'); const hp = new Path2D(); hp.ellipse(hx + hd * 10, top - 40, 23, 25, 0, 0, TAU); solid(hp, o.hair ?? '#2a211c'); solid(ell(hx - hd * 4, top - 34, 19, 23), o.skin ?? '#c8a084'); }
      const bp = new Path2D(), fx = x - hd * (w / 2 - 10), sx = hx - hd * 62; bp.moveTo(sx, top + 6);
      if (o.figure) { bp.bezierCurveTo(sx - hd * 30, top - 52, sx - hd * 110, top - 44, sx - hd * 170, top - 30); bp.bezierCurveTo(sx - hd * 230, top - 22, sx - hd * 250, top - 50, sx - hd * 300, top - 34); bp.bezierCurveTo(sx - hd * 340, top - 22, fx + hd * 40, top - 40, fx, top - 14); } else bp.bezierCurveTo(sx - hd * 80, top - 16, fx + hd * 80, top - 12, fx, top - 6);
      bp.lineTo(fx, y - 46); bp.lineTo(sx + hd * 10, y - 46); bp.closePath(); solid(bp, bl);
      paint((c) => { c.save(); c.clip(bp); c.fillStyle = lin(c, 0, top - 50, 0, y - 46, [[0, 'rgba(255,255,255,.14)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.32)']]); c.fillRect(x - w, top - 60, w * 2, h + 60); for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 2.5; c.beginPath(); const ax = x - w / 2 + (w * (i + 0.5)) / 9; c.moveTo(ax, top - 30); c.quadraticCurveTo(ax + 16, top + 30, ax - 6, y - 46); c.stroke(); } c.restore(); });
      if (o.figure && o.phone) { const px = hx - hd * 78, py = top - 66; solid(poly([[px - 3, py + 26], [px + 5, py + 26], [px + 2, py + 2], [px - 6, py + 2]]), o.skin ?? '#c8a084'); solid(rect(px - 9, py - 20, 18, 30, 3), '#16181c'); out.lights.phone = mkLight(px - 220, py - 220, 440, 440, (c) => { radial(c, px + hd * 20, py - 4, 210, LIGHTS.cool, 0.65); c.fillStyle = '#dfeaff'; c.fillRect(px - 7, py - 18, 14, 26); }, { level: o.phoneLevel ?? 1 }); }
      return out;
    };
    T.nightstand = (o = {}) => { const { x = 0, y = 170, w = 96, h = 104 } = o, c0 = o.color ?? '#5f4a39'; solid(rect(x - w / 2, y - h, w, h, 2), c0); solid(rect(x - w / 2 - 4, y - h - 6, w + 8, 7, 2), shade(c0, 0.1)); paint((c) => { c.strokeStyle = 'rgba(0,0,0,.34)'; c.lineWidth = 1.6; c.strokeRect(x - w / 2 + 8, y - h + 9, w - 16, h * 0.36); c.strokeRect(x - w / 2 + 8, y - h * 0.5, w - 16, h * 0.4); c.fillStyle = '#b89a5a'; for (const yy of [y - h + 9 + h * 0.18, y - h * 0.3]) { c.beginPath(); c.arc(x, yy, 3, 0, TAU); c.fill(); } }); return { top: y - h - 6, x }; };
    // T.tableLamp({ x, y (what it stands on), h, color, level, name }) → its light
    T.tableLamp = (o = {}) => { const { x = 0, y = 60, h = 96 } = o, c0 = col(o.color ?? 'tungsten'), sy = y - h; solid(ell(x, y - 4, 17, 5), '#6a5a3e'); solid(rect(x - 3, y - h * 0.6, 6, h * 0.58), '#6a5a3e'); solid(ell(x, y - h * 0.36, 11, 15), '#7d6c4b'); const sp = poly([[x - 22, sy], [x + 22, sy], [x + 36, sy + h * 0.44], [x - 36, sy + h * 0.44]]); const lt = mkLight(x - 560, sy - 460, 1120, 980, (c) => { radial(c, x, sy + h * 0.2, 540, c0, 0.6); coneFill(c, x, sy - 2, 50, x, sy - 300, 460, c0, 0.14, 0.0, 26); coneFill(c, x, sy + h * 0.46, 70, x, sy + h * 0.46 + 150, 300, c0, 0.28, 0.0, 18); c.fillStyle = rgba(c0, 1); c.fill(sp); }, { level: o.level ?? 1, name: o.name }); cur.a.fillStyle = o.shade ?? '#f0e2c0'; cur.a.fill(sp); paint((c) => lines(c, 'rgba(120,90,50,.3)', 1.2, [[x - 22, sy + 1, x + 22, sy + 1], [x - 36, sy + h * 0.44 - 1, x + 36, sy + h * 0.44 - 1]])); return lt; };
    // T.clock({ x, y, w, kind: 'alarm' | 'wall', time: 'HH:MM' | (t) => 'HH:MM', color }): the time, told by something in the room
    T.clock = (o = {}) => {
      const sc = cur, { x = 0, y = 0 } = o, tm = typeof o.time === 'function' ? o.time : () => o.time ?? '03:00';
      if (o.kind === 'wall') { const r = (o.w ?? 70) / 2; solid(ell(x, y, r + 5, r + 5), '#2a2a2c'); solid(ell(x, y, r, r), '#e9e6dc'); const [hh, mm] = tm(sc.at).split(':').map(Number), am = (mm / 60) * TAU - Math.PI / 2, ah = (((hh % 12) + mm / 60) / 12) * TAU - Math.PI / 2; paint((c) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; lines(c, '#2a2a2c', 2, [[x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94]]); } c.lineCap = 'round'; lines(c, '#1c1c1e', 4, [[x, y, x + Math.cos(ah) * r * 0.5, y + Math.sin(ah) * r * 0.5]]); lines(c, '#1c1c1e', 2.6, [[x, y, x + Math.cos(am) * r * 0.78, y + Math.sin(am) * r * 0.78]]); }); return; }
      const w = o.w ?? 92, h = w * 0.42, c0 = o.color ?? '#ff4632'; solid(rect(x - w / 2, y - h, w, h, 4), '#0d0e10'); solid(rect(x - w / 2 + 6, y, 8, 3), '#0d0e10'); solid(rect(x + w / 2 - 14, y, 8, 3), '#0d0e10');
      sc.dyn.push((ca, cl2, t) => { const s = tm(t); for (const c of [ca, cl2]) { c.save(); c.font = `700 ${h * 0.66}px "IBM Plex Mono", ui-monospace, Menlo, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = c === ca ? c0 : rgba(c0, 0.95); c.fillText(s, x, y - h / 2 + 1); c.restore(); } cl2.save(); cl2.globalCompositeOperation = 'lighter'; radial(cl2, x, y - h / 2, w * 1.3, c0, 0.2); cl2.restore(); });
      F.fact(tm(sc.at));
    };
    // T.fridge({ x, y (the floor), w, h, open: true, side: 1 | -1 (which way the door swings), color, level }) → its light (when open)
    T.fridge = (o = {}) => {
      const sc = cur, R = sc.R, { x = 0, y = 170, w = 190, h = 430 } = o, sd = o.side ?? 1, c0 = o.color ?? '#dcdad2', fz = h * 0.3;
      solid(rect(x - w / 2, y - h, w, h, 6), c0); paint((c) => { lines(c, 'rgba(0,0,0,.3)', 2, [[x - w / 2, y - h + fz, x + w / 2, y - h + fz]]); c.fillStyle = '#9a9c98'; c.fillRect(x - sd * (w / 2 - 14) - 3, y - h + fz * 0.3, 6, fz * 0.5); });
      if (!o.open) { paint((c) => { c.fillStyle = '#9a9c98'; c.fillRect(x - sd * (w / 2 - 14) - 3, y - h + fz + 30, 6, 110); }); return null; }
      const ix = x - w / 2 + 12, iy = y - h + fz + 10, iw = w - 24, ih = h - fz - 26, inner = rect(ix, iy, iw, ih, 3), cF = LIGHTS.fridge;
      const dw = w * 0.56, dx0 = sd > 0 ? x + w / 2 : x - w / 2 - dw, door = poly(sd > 0 ? [[dx0, iy - 8], [dx0 + dw, iy - 28], [dx0 + dw, y + 22], [dx0, y - 4]] : [[dx0 + dw, iy - 8], [dx0, iy - 28], [dx0, y + 22], [dx0 + dw, y - 4]]);
      const lt = mkLight(x - 620, iy - 260, 1240, ih + 760, (c) => { c.fillStyle = rgba(cF, 0.4); c.fill(inner); radial(c, x, iy + ih * 0.45, 520, cF, 0.24); coneFill(c, x, y - 6, iw, x - sd * 40, y + 360, iw * 3.6, cF, 0.36, 0.02, 18); c.fillStyle = rgba(cF, 0.22); c.fill(door); }, { level: o.level ?? 1, name: o.name });
      sc.a.fillStyle = '#f2f4f5'; sc.a.fill(inner);
      paint((c) => { c.save(); c.clip(inner); for (let k = 1; k <= 3; k++) { const sy = iy + (ih * k) / 4; lines(c, 'rgba(120,140,150,.55)', 2.4, [[ix, sy, ix + iw, sy]]); let px = ix + 8; while (px < ix + iw - 16) { const bw = 12 + R() * 16, bh = 22 + R() * (ih / 4 - 34); c.fillStyle = ['#e9e4d4', '#7fa36a', '#d98a3c', '#b84a3a', '#d9d2a8', '#6d8fb0', '#f1eee4'][Math.floor(R() * 7)]; c.fillRect(px, sy - bh - 1, bw, bh); px += bw + 4 + R() * 12; } } c.restore(); });
      solid(door, shade(c0, -0.06)); paint((c) => { c.save(); c.clip(door); for (let k = 1; k <= 3; k++) { const yy = iy + (ih * k) / 4; lines(c, 'rgba(90,100,105,.5)', 3, [[dx0, yy, dx0 + dw, yy + (sd > 0 ? -1 : 1) * 4]]); } c.restore(); });
      return lt;
    };
    // T.counter({ x0, x1, y (the floor), h, upper: true, color, top, stove: x }): base cabinets with a worktop, wall cabinets above
    T.counter = (o = {}) => { const { x0 = -500, x1 = 200, y = 170, h = 150 } = o, c0 = o.color ?? '#8d9a92'; solid(rect(x0, y - h + 8, x1 - x0, h - 8), c0); solid(rect(x0, y - 12, x1 - x0, 12), shade(c0, -0.4)); solid(rect(x0 - 6, y - h, x1 - x0 + 12, 10, 2), o.top ?? '#d2cdbf'); const n = Math.max(1, Math.round((x1 - x0) / 96)), dw = (x1 - x0) / n; paint((c) => { for (let i = 0; i < n; i++) { c.strokeStyle = 'rgba(0,0,0,.26)'; c.lineWidth = 1.8; c.strokeRect(x0 + i * dw + 7, y - h + 20, dw - 14, 26); c.strokeRect(x0 + i * dw + 7, y - h + 54, dw - 14, h - 76); c.fillStyle = '#d7d2c2'; c.fillRect(x0 + i * dw + dw / 2 - 9, y - h + 31, 18, 3.5); c.fillRect(x0 + i * dw + dw - 16, y - h + 64, 3.5, 18); } }); if (o.upper !== false) { const uy = y - h - 250, uh = 150; solid(rect(x0, uy, x1 - x0, uh), c0); paint((c) => { for (let i = 0; i < n; i++) { c.strokeStyle = 'rgba(0,0,0,.26)'; c.lineWidth = 1.8; c.strokeRect(x0 + i * dw + 7, uy + 9, dw - 14, uh - 18); c.fillStyle = '#d7d2c2'; c.fillRect(x0 + i * dw + dw - 16, uy + uh - 34, 3.5, 18); } const s = []; for (let yy = uy + uh + 16; yy < y - h - 4; yy += 22) s.push([x0, yy, x1, yy]); for (let xx = x0 + 22; xx < x1; xx += 44) s.push([xx, uy + uh, xx, y - h]); lines(c, 'rgba(0,0,0,.09)', 1.2, s); }); } return { top: y - h }; };
    T.table = (o = {}) => { const { x = 0, y = 300, w = 300, h = 120 } = o, c0 = o.color ?? '#6a523c'; for (const d of [-1, 1]) solid(rect(x + d * (w / 2 - 16) - 5, y - h, 10, h), shade(c0, -0.2)); solid(rect(x - w / 2, y - h - 10, w, 12, 3), c0); if (o.chairs !== false) for (const d of [-1, 1]) { const cx = x + d * (w / 2 + 34); solid(rect(cx - 4 + d * 20, y - h - 80, 8, h + 80), shade(c0, -0.1)); solid(rect(cx - 24, y - h * 0.62, 48, 9, 2), shade(c0, 0.05)); solid(rect(cx - d * 20 - 4, y - h * 0.62, 8, h * 0.62), shade(c0, -0.25)); } return { top: y - h - 10 }; };
    T.picture = (o = {}) => { const { x = 0, y = -120, w = 110, h = 80 } = o; solid(rect(x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12), o.frame ?? '#4a3a2c'); solid(rect(x - w / 2, y - h / 2, w, h), '#d9d3c2'); paint((c) => { c.fillStyle = lin(c, 0, y - h / 2 + 8, 0, y + h / 2 - 8, [[0, '#7d8f98'], [0.55, '#9aa59a'], [1, '#55624a']]); c.fillRect(x - w / 2 + 9, y - h / 2 + 9, w - 18, h - 18); }); };
    // T.tv({ x, y (what it stands on), w, h, color, level, flicker }) → its light
    T.tv = (o = {}) => { const { x = 0, y = 60, w = 170, h = 120 } = o, c0 = col(o.color ?? 'cool'); solid(rect(x - w / 2, y - h, w, h, 8), '#1c1d20'); solid(rect(x - 30, y, 60, 6), '#1c1d20'); const scr = rect(x - w / 2 + 10, y - h + 10, w - 20, h - 22, 8); const lt = mkLight(x - 620, y - h - 420, 1240, 1000, (c) => { c.fillStyle = rgba(c0, 1); c.fill(scr); radial(c, x, y - h / 2, 600, c0, 0.45); coneFill(c, x, y, w, x, y + 360, w * 4.5, c0, 0.34, 0.02, 14); }, { level: o.level ?? 1, name: o.name }); cur.a.fillStyle = '#e9f0f6'; cur.a.fill(scr); if (o.flicker !== false) lt.flicker(o.flicker ?? 0.35, 7); return lt; };

    // ---------- Camera ----------
    const addKey = (keys, t, v) => { keys.push({ t, v }); keys.sort((a, b) => a.t - b.t); };
    // T.cam(t, { x, y, z }): the frame within the photograph — z ≥ 1 (1 shows all of it); it only ever drifts
    T.cam = (t, v) => { addKey(cur.camKeys, t, { x: v.x ?? 0, y: v.y ?? 0, z: Math.max(1, v.z ?? 1) }); return T; };
    const camAt = (sc, t) => {
      const ks = sc.camKeys; let c = { x: 0, y: 0, z: 1 };
      if (ks.length) { c = ks[ks.length - 1].v; if (t <= ks[0].t) c = ks[0].v; else for (let i = 0; i < ks.length - 1; i++) if (t <= ks[i + 1].t) { const q = sm((t - ks[i].t) / Math.max(1e-4, ks[i + 1].t - ks[i].t)), a = ks[i].v, b = ks[i + 1].v; c = { x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), q)) }; break; } }
      const mx = HW * (1 - 1 / c.z), my = HH * (1 - 1 / c.z); return { x: cl(c.x, -mx, mx), y: cl(c.y, -my, my), z: c.z };
    };

    // ---------- WebGL ----------
    const canvas = el('canvas', `left:0;top:0;width:${W0}px;height:${H0}px;z-index:1;pointer-events:none`, F.stage);
    canvas.width = W0; canvas.height = H0; canvas.dataset.motion = 'skip';
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error(L10N('暮色剧照风格需要 WebGL2（Chrome 请开启硬件加速）', 'The tableau style needs WebGL2 (enable hardware acceleration in Chrome)'));
    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('tableau shader: ' + gl.getShaderInfoLog(s)); return s; };
    const program = (fs) => { const p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('tableau program: ' + gl.getProgramInfoLog(p)); const loc = new Map(); return { p, u: (n) => { if (!loc.has(n)) loc.set(n, gl.getUniformLocation(p, n)); return loc.get(n); } }; };
    const pLit = program(FS_LIT), pBlur = program(FS_BLUR), pOut = program(FS_OUT), pMix = program(FS_MIX);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const hdr = !!gl.getExtension('EXT_color_buffer_float');
    const texOpts = (t) => { gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
    const target = (w, h, float) => { const tex = gl.createTexture(); texOpts(tex); gl.texImage2D(gl.TEXTURE_2D, 0, float && hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, float && hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null); const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); return { tex, fb, w, h }; };
    const q1 = [Math.round(W0 / 4), Math.round(H0 / 4)], q2 = [Math.round(W0 / 12), Math.round(H0 / 12)];
    const tH = target(W0, H0, true), tB1a = target(...q1, true), tB1b = target(...q1, true), tB2a = target(...q2, true), tB2b = target(...q2, true), tX = target(W0, H0, false), tY = target(W0, H0, false);
    const texA = gl.createTexture(), texL = gl.createTexture(), texM = gl.createTexture(); [texA, texL, texM].forEach(texOpts);
    const Lf = mkCanvas(CW, CH), lf = Lf.getContext('2d'), Af = mkCanvas(CW, CH), af = Af.getContext('2d');
    const upload = (tex, cv) => { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); };
    const bind = (unit, tex) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); };
    const pass = (pr, tgt) => { gl.bindFramebuffer(gl.FRAMEBUFFER, tgt ? tgt.fb : null); gl.viewport(0, 0, tgt ? tgt.w : W0, tgt ? tgt.h : H0); gl.useProgram(pr.p); gl.bindVertexArray(vao); };
    let lastA = null;
    const renderScene = (sc, t, out, fade) => {
      // this frame's light: what is always on, plus every light at its level now, plus whatever moves
      lf.setTransform(1, 0, 0, 1, 0, 0); lf.globalCompositeOperation = 'copy'; lf.globalAlpha = 1; lf.drawImage(sc.Lc, 0, 0); lf.globalCompositeOperation = 'lighter';
      for (const lt of sc.lights) { let v = lt.at(t); while (v > 0.004) { lf.globalAlpha = Math.min(1, v); lf.drawImage(lt.cv, lt.px, lt.py); v -= 1; } }
      lf.globalAlpha = 1;
      let aSrc = sc.A;
      if (sc.dyn.length) { af.setTransform(1, 0, 0, 1, 0, 0); af.globalCompositeOperation = 'copy'; af.drawImage(sc.A, 0, 0); af.globalCompositeOperation = 'source-over'; af.setTransform(K, 0, 0, K, CW / 2, CH / 2); lf.setTransform(K, 0, 0, K, CW / 2, CH / 2); lf.globalCompositeOperation = 'source-over'; for (const d of sc.dyn) d(af, lf, t); aSrc = Af; }
      if (lastA !== sc || sc.dyn.length) { upload(texA, aSrc); if (lastA !== sc) upload(texM, sc.Mc); lastA = sc; }
      upload(texL, Lf);
      const cam = camAt(sc, t);
      pass(pLit, tH); bind(0, texA); bind(1, texL); bind(2, texM);
      gl.uniform1i(pLit.u('uA'), 0); gl.uniform1i(pLit.u('uL'), 1); gl.uniform1i(pLit.u('uM'), 2);
      gl.uniform3f(pLit.u('uCam'), 0.5 + cam.x / (HW * 2), 0.5 + cam.y / (HH * 2), cam.z); gl.uniform3fv(pLit.u('uAmb'), sc.look.amb); gl.uniform1f(pLit.u('uGain'), GAIN);
      gl.uniform1f(pLit.u('uWetY'), 0.5 + sc.wetY / (HH * 2)); gl.uniform1f(pLit.u('uWet'), sc.wet); gl.uniform1f(pLit.u('uTime'), t); gl.uniform1f(pLit.u('uAir'), sc.air); gl.uniform1f(pLit.u('uSkyL'), sc.skyL ?? 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const blur = (src, dst, dx, dy, thr) => { pass(pBlur, dst); bind(0, src.tex); gl.uniform1i(pBlur.u('uT'), 0); gl.uniform2f(pBlur.u('uDir'), dx, dy); gl.uniform1f(pBlur.u('uThr'), thr); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      blur(tH, tB1a, 1.4 / q1[0], 0, 0.62); blur(tB1a, tB1b, 0, 1.4 / q1[1], 0); blur(tB1b, tB2a, 1.6 / q2[0], 0, 0); blur(tB2a, tB2b, 0, 1.6 / q2[1], 0);
      pass(pOut, out); bind(0, tH.tex); bind(1, tB1b.tex); bind(2, tB2b.tex);
      gl.uniform1i(pOut.u('uH'), 0); gl.uniform1i(pOut.u('uB1'), 1); gl.uniform1i(pOut.u('uB2'), 2);
      gl.uniform3f(pOut.u('uFog'), sc.look.amb[0] * 1.6, sc.look.amb[1] * 1.6, sc.look.amb[2] * 1.6); gl.uniform1f(pOut.u('uMist'), sc.mist); gl.uniform1f(pOut.u('uExp'), sc.look.exposure);
      gl.uniform1f(pOut.u('uTime'), t); gl.uniform1f(pOut.u('uFrame'), Math.round(t * 30)); gl.uniform1f(pOut.u('uGrain'), opt.grain ?? 0.05); gl.uniform1f(pOut.u('uVig'), opt.vignette ?? 0.42); gl.uniform1f(pOut.u('uFade'), fade);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return cam;
    };

    // ---------- Information: a title, a figure with one line, a small label ----------
    const nodes = [], marks = [], px = (n) => F.px(n);
    const over = el('canvas', `left:0;top:0;width:${W0}px;height:${H0}px;z-index:6;pointer-events:none`, F.stage); over.width = W0; over.height = H0; over.dataset.motion = 'skip';
    const ox = over.getContext('2d');
    const SHADOW = `0 0 ${Math.round(px(16))}px rgba(0,0,0,.7), 0 ${Math.max(1, Math.round(px(2)))}px ${Math.round(px(4))}px rgba(0,0,0,.75)`;
    const reg = (elx, text, at, node, o) => { if (o.fact !== false) { F.text(elx, o.kind ?? 'label', text, at, o.until ?? F.duration, { noFact: !!o.noFact, overlap: !!o.overlap }); node.texts.push(F.texts[F.texts.length - 1]); } };
    const mkNode = (sc, anchor, at, until, cssText) => { const wrap = el('div', `left:0;top:0;opacity:0;pointer-events:none;white-space:nowrap;z-index:20;${cssText || ''}`, F.stage); const n = { el: wrap, anchor, at, until, sc, texts: [], ax: 'translate(-50%,-50%)', off: [0, 0] }; nodes.push(n); F.appear(at); return n; };
    // T.title(text, { x, y, size, sub, at, until }): the photograph's title — serif, quiet, centred
    T.title = (text, o = {}) => {
      const sc = cur, at = o.at ?? sc.at + 0.5, n = mkNode(sc, { s: [o.x ?? 0, o.y ?? 0] }, at, o.until ?? null, 'text-align:center');
      const h = el('div', `position:relative;font:500 ${px(o.size ?? 84)}px/1.2 ${FONT_SERIF};letter-spacing:.1em;color:${INK};text-shadow:${SHADOW}`, n.el); h.textContent = text; reg(h, text, at, n, { ...o, kind: 'headline' });
      if (o.sub) { el('div', `position:relative;margin:${px(16)}px auto ${px(14)}px;width:${px(56)}px;height:${Math.max(1, Math.round(px(1.5)))}px;background:${rgba(INK, 0.7)}`, n.el); const s = el('div', `position:relative;font:400 ${px(o.subSize ?? 28)}px/1.4 ${FONT_SANS};letter-spacing:.28em;color:${rgba(INK, 0.9)};text-shadow:${SHADOW}`, n.el); s.textContent = o.sub; reg(s, o.sub, at, n, o); }
      n.slow = true; F.sfx(at, 'tone', 0.4);
      return n.el;
    };
    // T.caption({ big, text, sub, x, y, at, until, align, size }): one fact — a large figure, a line that says what it is, a small line for the fine print
    T.caption = (o = {}) => {
      const sc = cur, at = o.at ?? sc.at + 0.6, al = o.align ?? 'left', n = mkNode(sc, { s: [o.x ?? T.L(-780, -440), o.y ?? T.L(-230, -620)] }, at, o.until ?? null, `text-align:${al}`);
      n.ax = `translate(${al === 'left' ? '0' : al === 'right' ? '-100%' : '-50%'},-50%)`;
      el('div', `position:relative;width:${px(46)}px;height:${Math.max(1, Math.round(px(2)))}px;background:${rgba(INK, 0.8)};margin:${al === 'center' ? '0 auto' : al === 'right' ? '0 0 0 auto' : '0'} `, n.el);
      if (o.big) { const b = el('div', `position:relative;margin-top:${px(12)}px;font:500 ${px(o.size ?? 108)}px/1.05 ${FONT_SERIF};letter-spacing:.02em;color:${INK};text-shadow:${SHADOW}`, n.el); b.textContent = o.big; reg(b, o.big, at, n, o); }
      if (o.text) { const s = el('div', `position:relative;margin-top:${px(8)}px;font:500 ${px(o.textSize ?? 42)}px/1.35 ${FONT_SANS};letter-spacing:.06em;color:${INK};text-shadow:${SHADOW}`, n.el); s.textContent = o.text; reg(s, o.text, at, n, o); }
      if (o.sub) { const s = el('div', `position:relative;margin-top:${px(6)}px;font:400 ${px(o.subSize ?? 24)}px/1.4 ${FONT_SANS};letter-spacing:.1em;color:${rgba(INK, 0.78)};text-shadow:${SHADOW}`, n.el); s.textContent = o.sub; reg(s, o.sub, at, n, o); }
      F.info('box', at, o.until ?? F.duration, { group: 'tableau-caption-' + nodes.length }); F.sfx(at, 'tick', 0.3);
      return n.el;
    };
    // T.label(text, { to: [x, y] (a point in the photograph), dx, dy, sub, at, until, size }): a dot, a hairline and a few words
    T.label = (text, o = {}) => {
      const sc = cur, at = o.at ?? sc.at + 0.6, dx = o.dx ?? 90, dy = o.dy ?? -70, n = mkNode(sc, { w: o.to || [0, 0] }, at + 0.2, o.until ?? null, `text-align:${dx >= 0 ? 'left' : 'right'}`);
      n.off = [dx, dy]; n.ax = `translate(${dx >= 0 ? '0' : '-100%'},-50%)`;
      const s1 = el('div', `position:relative;font:500 ${px(o.size ?? 44)}px/1.3 ${FONT_SANS};letter-spacing:.08em;color:${INK};text-shadow:${SHADOW}`, n.el); s1.textContent = text; reg(s1, text, at + 0.2, n, o);
      if (o.sub) { const s2 = el('div', `position:relative;margin-top:${px(3)}px;font:400 ${px(o.subSize ?? 24)}px/1.35 ${FONT_SANS};letter-spacing:.1em;color:${rgba(INK, 0.8)};text-shadow:${SHADOW}`, n.el); s2.textContent = o.sub; reg(s2, o.sub, at + 0.2, n, o); }
      marks.push({ sc, at, until: o.until ?? null, anchor: n.anchor, off: n.off });
      F.info('annotate', at, o.until ?? F.duration, { group: 'tableau-label-' + nodes.length }); F.sfx(at, 'tick', 0.24);
      return n.el;
    };

    // ---------- Frame loop ----------
    F.blurBase(1);
    F.add((t) => {
      let si = 0; for (let i = 0; i < scenes.length; i++) if (t >= scenes[i].at - (scenes[i].trans === 'dissolve' ? scenes[i].dur / 2 : 0)) si = i;
      const sc = scenes[si], prev = scenes[si - 1], nx = scenes[si + 1];
      let fade = 0, cam, veil = 1, shown = sc;
      for (const s2 of [sc, nx]) if (s2 && (s2.trans === 'fade' || s2.trans === 'shutter') && s2.dur) fade = Math.max(fade, sm(1 - cl(Math.abs(t - s2.at) / (s2.dur / 2))) * (s2.trans === 'shutter' ? 1.6 : 1));
      fade = cl(fade);
      const dq = prev && sc.trans === 'dissolve' && sc.dur ? cl((t - (sc.at - sc.dur / 2)) / sc.dur) : 1;
      if (dq < 1) {
        renderScene(prev, t, tX, 0); cam = renderScene(sc, t, tY, 0);
        pass(pMix, null); bind(0, tX.tex); bind(1, tY.tex); gl.uniform1i(pMix.u('uX'), 0); gl.uniform1i(pMix.u('uY'), 1); gl.uniform1f(pMix.u('uMix'), sm(dq)); gl.drawArrays(gl.TRIANGLES, 0, 3);
        shown = dq < 0.5 ? prev : sc; cam = camAt(shown, t); veil = Math.abs(dq - 0.5) * 2;
      } else { cam = renderScene(sc, t, null, fade); veil = 1 - fade; }
      const u1 = px(1), toPx = (a) => (a.s ? { x: W0 / 2 + a.s[0] * u1, y: H0 / 2 + a.s[1] * u1 } : { x: W0 / 2 + (a.w[0] - cam.x) * cam.z * u1, y: H0 / 2 + (a.w[1] - cam.y) * cam.z * u1 });
      ox.clearRect(0, 0, W0, H0); ox.lineCap = 'round'; ox.strokeStyle = INK; ox.fillStyle = INK; ox.shadowColor = 'rgba(0,0,0,.7)'; ox.shadowBlur = px(5);
      for (const m of marks) {
        if (m.sc !== shown) continue; const end = m.until ?? sceneEnd(m.sc); if (t < m.at || t > end) continue;
        const a = Math.min(seg(t, m.at, m.at + 0.5), 1 - seg(t, end - 0.4, end)) * veil; if (a < 0.003) continue;
        const p0 = toPx(m.anchor), q = seg(t, m.at, m.at + 0.55), lx = p0.x + m.off[0] * u1 - Math.sign(m.off[0] || 1) * 12 * u1, ly = p0.y + m.off[1] * u1;
        ox.globalAlpha = a; ox.beginPath(); ox.arc(p0.x, p0.y, 4.5 * u1, 0, TAU); ox.fill(); ox.lineWidth = Math.max(1, 1.5 * u1); ox.beginPath(); ox.arc(p0.x, p0.y, 11 * u1 * lerp(1.6, 1, seg(t, m.at, m.at + 0.35)), 0, TAU); ox.stroke();
        const d = Math.hypot(lx - p0.x, ly - p0.y) || 1, sx = p0.x + ((lx - p0.x) / d) * 13 * u1, sy = p0.y + ((ly - p0.y) / d) * 13 * u1; ox.beginPath(); ox.moveTo(sx, sy); ox.lineTo(lerp(sx, lx, q), lerp(sy, ly, q)); ox.stroke();
      }
      ox.globalAlpha = 1; ox.shadowBlur = 0;
      for (const n of nodes) {
        const end = n.until ?? sceneEnd(n.sc);
        if (n.sc !== shown || t < n.at || t > end) { set(n.el, { opacity: 0 }); continue; }
        const p0 = toPx(n.anchor), fi = seg(t, n.at, n.at + (n.slow ? 1.3 : 0.55)), fo = 1 - seg(t, end - 0.4, end);
        set(n.el, { opacity: (fi * fo * veil).toFixed(3), left: `${(p0.x + n.off[0] * u1).toFixed(1)}px`, top: `${(p0.y + n.off[1] * u1 + lerp(px(10), 0, fi)).toFixed(1)}px`, transform: n.ax });
      }
    });
    F.prep(() => { for (const n of nodes) { const end = n.until ?? Math.min(sceneEnd(n.sc), F.duration); for (const tx of n.texts) tx.win[1] = end; } });

    // ---------- Captions: plain white subtitles, as on a film still ----------
    if (F.T && F.voiced && !F.caps && opt.captions !== false) {
      const co = opt.captions || {}, segs = window.EV.captionSegments(F.T, co.max ?? (PT ? 14 : 24)), size = px(co.size ?? (PT ? 44 : 40));
      const box = el('div', `left:0;right:0;top:${co.top ?? (PT ? H0 * 0.80 : H0 * 0.872)}px;text-align:center;z-index:880;pointer-events:none;display:none`, F.stage);
      const sp = el('span', `position:relative;display:inline-block;max-width:${W0 * 0.86}px;color:#fff;font:500 ${Math.round(size * 10) / 10}px/1.35 ${FONT_SANS};letter-spacing:.06em;text-shadow:0 0 ${Math.round(px(12))}px rgba(0,0,0,.9), 0 ${Math.max(1, Math.round(px(2)))}px ${Math.round(px(4))}px rgba(0,0,0,.95)`, box);
      F.add((t) => { const c = segs.find((x) => t >= x.start && t < x.end); set(box, { display: c ? '' : 'none' }); if (c && sp.textContent !== c.text) sp.textContent = c.text; });
      for (const c of segs) { F.appear(c.start); F.appear(c.end); }
      F.caps = segs;
    }

    F.addLint(() => {
      const out = [];
      for (const sc of scenes) {
        if (!sc.lights.length) out.push({ level: 'warn', t: sc.at, src: '', what: L10N('画面里没有光源', 'no light source'), msg: L10N(`「${sc.name}」没有一盏灯：这种风格里光必须来自画面里看得见的东西（一扇亮着的窗、一盏台灯、打开的冰箱、路灯）`, `"${sc.name}" has no light: in this style the light always comes from something you can see in the frame (a lit window, a table lamp, an open fridge, a streetlamp)`) });
        if (sc.lights.length > 14) out.push({ level: 'warn', t: sc.at, src: '', what: L10N('灯太多', 'too many lights'), msg: L10N(`「${sc.name}」有 ${sc.lights.length} 盏灯：夜晚是暗的，留两三处亮就够了`, `"${sc.name}" has ${sc.lights.length} lights: the night is dark — two or three bright places are enough`) });
      }
      return out;
    });
    return T;
  };
})();
