// marker.js: hand-drawn marker whiteboard (马克笔白板), one of bb-video's visual styles (style notes in styles/marker/STYLE.md). Load after promo.js.
// One frame: a bright glossy dry-erase whiteboard where an illustrated right hand holding a chunky dry-erase marker draws bold black outlines,
// colours shapes in with fast diagonal felt-tip hatch strokes (multiply layering), swipes translucent highlighters, writes text in real stroke order,
// pins cards with coloured magnets, and sweeps scenes away with a felt whiteboard eraser that leaves faint ghosting streaks.
// Every frame is a pure function of t (Canvas 2D, zero third-party animation libraries).
//
//   const M = PROMO.marker(F, { palette: 'classic' | 'vivid' | 'studio', seed, wobble: 1, hand: true, rail: true, ghost: 1, penSoft: 0.055, captions })
//   World units: 1 unit = 1 px of a 1080-short-side frame at zoom 1. y grows downward; (0, 0) is the centre of the board.
//   COLOURS  ink (black) · red · blue · green · orange · yellow · purple · teal · pink · gray
//            highlighters: hlYellow · hlPink · hlCyan · hlGreen
//   PARTS    const p = M.part({ name, in: group, z, lw, ink, board })
//            p.shape(pts, { fill, hatch: true, hatchAngle, hatchStep, hatchW, hatchAlpha, lw, ink, smooth, fillFirst })
//            p.line(pts, { lw, ink, smooth, dashed }) · p.rect · p.roundRect · p.circle · p.ellipse · p.arc · p.arrow · p.star · p.heart · p.cloud · p.bubble · p.check · p.cross
//   DOODLES  M.person · M.bulb · M.brain · M.clock · M.coffee · M.bolt · M.phone · M.book · M.gear · M.arrow · M.ring · M.underline · M.highlight · M.bars · M.box · M.magnet · M.photo
//   TEXT     M.write(text, { x, y, size, align, wrap, ink, lw, in, board }) — real stroke-order CJK (hanzi-writer-data) + single-stroke Latin/digits
//   TIME     M.group(name, fn) · M.draw(target, { at, until, line, dur, order: 'given' | 'near', zoom, pad, follow })
//            M.wipe(at, { dur, board, dir, ghost }) — felt eraser sweeps prior board away in brisk S-strokes, leaving faint ghosting
//   CAMERA   M.cam(t, { x, y, z, hold }) · M.move(a, b, view) · M.L(landscape, portrait, square) · M.camAt(t) · M.toScreen(x, y, t)
// Sounds the runtime emits (styles/marker/sound.js): squeak, hatch, cap, erase, tap, pop.
(function () {
  const P = window.PROMO;
  const L10N = (P && P.M) || ((zh, en) => (/^zh/i.test(document.documentElement.lang || '') ? zh : en));
  if (!P) throw new Error(L10N('marker.js 要在 promo.js 之后加载', 'marker.js must load after promo.js'));
  const { el, set } = P;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, q) => a + (b - a) * q;
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const sm = (q) => { q = cl(q); return q * q * (3 - 2 * q); };
  const hex = (h) => { const s = String(h).replace('#', ''); return s.length === 3 ? s.split('').map((c) => parseInt(c + c, 16)) : [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)); };
  const toHex = (v) => '#' + v.map((x) => Math.round(cl(x, 0, 255)).toString(16).padStart(2, '0')).join('');
  const mixHex = (a, b, q) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => lerp(v, y[i], q))); };
  const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
  const hashS = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const mix32 = (x) => { x = Math.imul(x ^ (x >>> 16), 0x7feb352d); x = Math.imul(x ^ (x >>> 15), 0x846ca68b); return (x ^ (x >>> 16)) >>> 0; };
  const rnd = (seed, i) => mix32((seed ^ Math.imul(i | 0, 0x9e3779b1)) >>> 0) / 4294967296;
  const rngOf = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const noise1 = (seed, x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(rnd(seed, i), rnd(seed, i + 1), u) * 2 - 1; };

  // ---------- palettes: dry-erase whiteboard markers ----------
  const PALS = {
    classic: {
      board: '#f7f9fb', boardEdge: '#eaEEF3', ink: '#181c22',
      red: '#e53935', blue: '#1e66e8', green: '#1ea355', orange: '#f47b1f',
      yellow: '#f6c324', purple: '#7e47c8', teal: '#0d99a6', pink: '#e8488a', gray: '#737d8c',
      hlYellow: '#fff04d', hlPink: '#ff9ec8', hlCyan: '#7ce8ff', hlGreen: '#9ff27e',
      skin: '#f2c6a0', skinShade: '#d99e72', cuff: '#2a3548', barrel: '#f3f5f8',
    },
    vivid: {
      board: '#fafbfc', boardEdge: '#edf1f6', ink: '#12151a',
      red: '#ff334b', blue: '#146ef5', green: '#00b368', orange: '#ff6f0f',
      yellow: '#ffd014', purple: '#8b46ff', teal: '#00a8b5', pink: '#ff4da6', gray: '#687382',
      hlYellow: '#fff44f', hlPink: '#ff8ec7', hlCyan: '#6beeff', hlGreen: '#8cf57a',
      skin: '#f0c29b', skinShade: '#d6996c', cuff: '#1f2937', barrel: '#ffffff',
    },
    studio: {
      board: '#f6f7f9', boardEdge: '#e6e9ef', ink: '#1d2128',
      red: '#d63b38', blue: '#255cc4', green: '#268c54', orange: '#de7324',
      yellow: '#e6b422', purple: '#6f42b8', teal: '#16858f', pink: '#d44c80', gray: '#767f8c',
      hlYellow: '#ffe95c', hlPink: '#ffa8cf', hlCyan: '#8ae4f5', hlGreen: '#a8eb8c',
      skin: '#edc09a', skinShade: '#cf9569', cuff: '#334155', barrel: '#f4f6f9',
    },
  };

  // ---------- geometry ----------
  const catmull = (pts, closed, seg = 8) => {
    if (pts.length < 3) return pts.map((p) => [...p]);
    const out = [], n = pts.length, g = (i) => (closed ? pts[(i + n) % n] : pts[cl(i, 0, n - 1)]), m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
      }
    }
    if (!closed) out.push([...pts[n - 1]]);
    return out;
  };
  const ell = (x, y, rx, ry, a0 = 0, sweep = TAU, n) => {
    const N = n ?? Math.max(12, Math.ceil((Math.abs(sweep) * Math.max(rx, ry)) / 8));
    return Array.from({ length: N + 1 }, (_, i) => { const a = a0 + (sweep * i) / N; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
  };
  const roundRectPts = (cx, cy, w, h, r) => {
    r = Math.min(r, w / 2, h / 2);
    const l = cx - w / 2, t = cy - h / 2, ri = cx + w / 2, b = cy + h / 2;
    return [
      ...ell(ri - r, t + r, r, r, -Math.PI / 2, Math.PI / 2, 6),
      ...ell(ri - r, b - r, r, r, 0, Math.PI / 2, 6),
      ...ell(l + r, b - r, r, r, Math.PI / 2, Math.PI / 2, 6),
      ...ell(l + r, t + r, r, r, Math.PI, Math.PI / 2, 6),
    ];
  };
  const plen = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
  const bboxOf = (pts) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } return { x0, y0, x1, y1 }; };
  const at = (pts, s) => { let acc = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + d >= s) { const q = d ? (s - acc) / d : 0; return [lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q)]; } acc += d; } return [...pts[pts.length - 1]]; };

  // Build diagonal back-and-forth marker hatching polyline clipped inside a closed polygon
  const hatchPoly = (poly, angleDeg = -34, step = 12, sd = 1) => {
    const a = angleDeg * DEG, ca = Math.cos(a), sa = Math.sin(a);
    // rotate polygon into hatch space where scanlines are horizontal
    const rot = poly.map(([x, y]) => [x * ca + y * sa, -x * sa + y * ca]);
    let y0 = 1e9, y1 = -1e9;
    for (const p of rot) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    const segs = [];
    let row = 0;
    for (let y = y0 + step * 0.45; y < y1 - step * 0.25; y += step, row++) {
      const xs = [];
      for (let i = 0, j = rot.length - 1; i < rot.length; j = i++) {
        const p1 = rot[j], p2 = rot[i];
        if ((p1[1] <= y && p2[1] > y) || (p2[1] <= y && p1[1] > y)) {
          xs.push(p1[0] + ((y - p1[1]) * (p2[0] - p1[0])) / (p2[1] - p1[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const pad = 1.5;
        let xa = xs[k] + pad, xb = xs[k + 1] - pad;
        if (xb - xa < 2) continue;
        // slight organic overshoot variation like fast marker colouring
        xa -= (rnd(sd, row * 17 + k) - 0.35) * 3;
        xb += (rnd(sd, row * 17 + k + 5) - 0.35) * 3;
        const pA = [xa * ca - y * sa, xa * sa + y * ca];
        const pB = [xb * ca - y * sa, xb * sa + y * ca];
        segs.push({ a: pA, b: pB, row });
      }
    }
    if (!segs.length) return [];
    // Join into continuous zigzag strokes when adjacent rows are close (real back-and-forth marker fill)
    const strokes = [];
    let cur = [];
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i], rev = i % 2 === 1;
      const p0 = rev ? s.b : s.a, p1 = rev ? s.a : s.b;
      if (cur.length) {
        const last = cur[cur.length - 1];
        if (Math.hypot(p0[0] - last[0], p0[1] - last[1]) > step * 4.2) {
          strokes.push(cur);
          cur = [p0, p1];
        } else {
          cur.push(p0, p1);
        }
      } else cur = [p0, p1];
    }
    if (cur.length >= 2) strokes.push(cur);
    return strokes;
  };

  // ---------- single-stroke Latin/digits + CJK Make Me a Hanzi stroke order ----------
  const G = (s) => s.split('|').map((g) => { const c = g[0] === '~'; const v = (c ? g.slice(1) : g).trim().split(/\s+/).map((p) => p.split(',').map(Number)); return c ? catmull(v, false, 6) : v; });
  const GL = {
    0: '~.31,0 .08,.17 .03,.5 .08,.84 .31,1 .54,.84 .59,.5 .54,.16 .31,0', 1: '.12,.2 .34,0 .34,1', 2: '~.05,.24 .18,.04 .34,0 .52,.1 .55,.3 .42,.52 .05,1|.05,1 .6,1', 3: '~.06,.12 .28,0 .5,.08 .52,.28 .3,.46|~.3,.46 .56,.6 .56,.84 .32,1 .04,.9', 4: '.46,1 .46,0 .02,.68 .62,.68',
    5: '.55,0 .12,0 .07,.44|~.07,.44 .3,.37 .55,.5 .58,.74 .4,.97 .18,.98 .03,.87', 6: '~.52,.05 .33,0 .12,.15 .04,.5 .08,.85 .3,1 .52,.9 .57,.66 .42,.46 .2,.47 .06,.62', 7: '.02,0 .6,0 .24,1', 8: '~.31,.47 .1,.36 .08,.14 .31,0 .54,.14 .52,.36 .31,.47 .06,.62 .06,.86 .31,1 .56,.86 .56,.62 .31,.47', 9: '~.56,.36 .4,.52 .16,.5 .04,.3 .15,.05 .36,0 .56,.15 .58,.45 .5,.78 .3,1 .1,.95',
    '.': '~.08,.9 .12,.94 .08,.96 .06,.92', ',': '.12,.84 .05,1.06', "'": '.12,.04 .08,.26', '’': '.12,.04 .08,.26', '"': '.08,.04 .06,.24|.22,.04 .2,.24',
    ':': '~.1,.3 .14,.34 .1,.36 .08,.32|~.1,.84 .14,.88 .1,.9 .08,.86', '%': '.66,0 .08,1|~.16,.04 .05,.17 .16,.3 .27,.17 .16,.04|~.58,.7 .47,.83 .58,.96 .69,.83 .58,.7',
    '+': '.3,.24 .3,.8|.03,.52 .57,.52', '-': '.06,.54 .44,.54', '–': '.04,.54 .56,.54', '—': '.02,.54 .72,.54', '=': '.04,.4 .56,.4|.04,.66 .56,.66', '/': '.44,0 .04,1', '×': '.08,.32 .5,.82|.5,.32 .08,.82', '→': '.02,.52 .7,.52|.5,.32 .7,.52 .5,.72',
    '¥': '.05,0 .3,.5 .55,0|.3,.5 .3,1|.08,.56 .52,.56|.08,.74 .52,.74', '$': '~.5,.16 .3,.08 .1,.2 .14,.4 .3,.5 .48,.62 .5,.82 .3,.92 .08,.84|.3,0 .3,1', '!': '.12,0 .12,.66|~.1,.9 .14,.94 .1,.96 .08,.92', '?': '~.05,.2 .2,.02 .42,.04 .5,.22 .34,.44 .26,.62|~.25,.9 .29,.94 .25,.96 .23,.92', '(': '~.2,0 .06,.5 .2,1', ')': '~.04,0 .18,.5 .04,1', '&': '~.56,.96 .14,.44 .12,.16 .28,.02 .42,.16 .34,.38 .06,.66 .12,.92 .34,1 .58,.74',
    A: '.02,1 .32,0 .62,1|.14,.64 .5,.64', B: '.06,1 .06,0|~.06,0 .4,.02 .5,.24 .38,.46 .06,.48|~.06,.48 .44,.5 .56,.74 .4,.98 .06,1', C: '~.58,.16 .36,0 .12,.14 .03,.5 .12,.86 .36,1 .58,.84', D: '.06,1 .06,0|~.06,0 .4,.06 .58,.5 .4,.94 .06,1', E: '.54,0 .06,0 .06,1 .54,1|.06,.48 .46,.48', F: '.54,0 .06,0 .06,1|.06,.48 .46,.48', G: '~.58,.16 .36,0 .12,.14 .03,.5 .12,.86 .36,1 .58,.84 .58,.56|.58,.56 .36,.56', H: '.06,0 .06,1|.58,0 .58,1|.06,.5 .58,.5', I: '.14,0 .14,1', J: '~.44,0 .44,.74 .3,1 .1,.94 .03,.78', K: '.06,0 .06,1|.54,0 .06,.56 .58,1', L: '.06,0 .06,1 .5,1', M: '.04,1 .1,0 .38,.72 .66,0 .72,1', N: '.06,1 .06,0 .58,1 .58,0', O: '~.32,0 .08,.16 .02,.5 .08,.84 .32,1 .56,.84 .62,.5 .56,.16 .32,0', P: '.06,1 .06,0|~.06,0 .42,.03 .54,.26 .42,.5 .06,.54', Q: '~.32,0 .08,.16 .02,.5 .08,.84 .32,1 .56,.84 .62,.5 .56,.16 .32,0|.4,.76 .64,1.02', R: '.06,1 .06,0|~.06,0 .42,.03 .52,.26 .4,.48 .06,.52|.3,.52 .58,1', S: '~.54,.14 .32,0 .1,.12 .12,.34 .32,.48 .52,.62 .54,.86 .32,1 .06,.88', T: '.02,0 .62,0|.32,0 .32,1', U: '~.06,0 .06,.7 .18,.94 .34,1 .5,.94 .6,.7 .6,0', V: '.02,0 .32,1 .62,0', W: '.02,0 .2,1 .38,.3 .56,1 .74,0', X: '.04,0 .58,1|.58,0 .04,1', Y: '.02,0 .32,.5 .62,0|.32,.5 .32,1', Z: '.04,0 .58,0 .04,1 .6,1',
    a: '~.48,.42 .28,.32 .08,.46 .06,.8 .26,1 .48,.82|.48,.34 .5,1', b: '.06,0 .06,1|~.06,.5 .26,.32 .46,.44 .5,.72 .4,.94 .22,1 .06,.86', c: '~.46,.44 .28,.32 .08,.46 .06,.8 .26,1 .46,.88', d: '.48,0 .48,1|~.48,.5 .28,.32 .08,.46 .06,.8 .26,1 .48,.84', e: '.06,.66 .48,.64|~.48,.64 .42,.4 .26,.32 .08,.46 .06,.8 .26,1 .46,.9', f: '~.38,.02 .22,.04 .18,.3 .18,1|.04,.36 .34,.36', g: '~.48,.42 .28,.32 .08,.46 .06,.76 .26,.92 .48,.78|~.48,.34 .48,1 .36,1.22 .16,1.22 .06,1.12', h: '.06,0 .06,1|~.06,.5 .24,.32 .44,.42 .46,.7 .46,1', i: '.12,.36 .12,1|~.11,.1 .14,.13 .11,.15 .1,.12', j: '~.2,.36 .2,1.04 .1,1.2 0,1.16|~.19,.1 .22,.13 .19,.15 .18,.12', k: '.06,0 .06,1|.42,.36 .06,.7 .46,1', l: '.12,0 .12,1', m: '.05,.36 .05,1|~.05,.5 .2,.32 .34,.44 .35,1|~.35,.5 .5,.32 .64,.44 .65,1', n: '.06,.36 .06,1|~.06,.5 .24,.32 .44,.42 .46,.7 .46,1', o: '~.27,.32 .08,.44 .05,.7 .12,.92 .27,1 .44,.92 .5,.68 .44,.42 .27,.32', p: '.06,.34 .06,1.24|~.06,.5 .26,.32 .46,.44 .5,.72 .4,.94 .22,1 .06,.86', q: '.48,.34 .48,1.24|~.48,.5 .28,.32 .08,.46 .06,.8 .26,1 .48,.84', r: '.06,.36 .06,1|~.06,.56 .18,.38 .34,.34', s: '~.42,.4 .24,.32 .08,.42 .12,.58 .28,.66 .44,.76 .42,.94 .22,1 .04,.92', t: '~.18,.08 .18,.8 .26,1 .4,.96|.04,.36 .36,.36', u: '~.06,.36 .06,.8 .2,1 .46,.86|.46,.36 .46,1', v: '.04,.36 .26,1 .48,.36', w: '.03,.36 .17,1 .32,.5 .47,1 .62,.36', x: '.06,.36 .46,1|.46,.36 .06,1', y: '.04,.36 .26,.96|.48,.36 .2,1.24', z: '.06,.36 .46,.36 .06,1 .48,1',
  };
  const ADV = { '.': 0.24, ',': 0.24, "'": 0.22, '’': 0.22, '"': 0.34, ':': 0.26, '%': 0.82, '+': 0.64, '-': 0.52, '–': 0.62, '—': 0.78, '=': 0.64, '/': 0.5, '×': 0.62, '→': 0.8, ' ': 0.38, '!': 0.26, '?': 0.58, '(': 0.3, ')': 0.3, '&': 0.68, f: 0.4, i: 0.24, j: 0.28, l: 0.24, m: 0.76, r: 0.42, s: 0.5, t: 0.44, w: 0.72, I: 0.28, M: 0.82, W: 0.84 };
  const glyphOf = (c) => { const g = GL[c]; if (!g) return null; return typeof g === 'string' ? (GL[c] = G(g)) : g; };
  const isCJK = (c) => /[\u3400-\u9fff]/.test(c);
  const CJKP = /[\u3000-\u303f\uff00-\uffef]/;
  const STROKES = new Map();
  const loadStrokes = (ch) => {
    if (STROKES.has(ch)) return STROKES.get(ch).p;
    const ent = { data: null };
    ent.p = (async () => {
      for (const base of ['https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/', 'https://unpkg.com/hanzi-writer-data@2.0.1/']) {
        try {
          const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
          const r = await fetch(base + encodeURIComponent(ch) + '.json', { signal: ctl.signal });
          clearTimeout(tm);
          if (!r.ok) continue;
          const j = await r.json();
          ent.data = j.medians;
          return;
        } catch (e) { /* try next mirror */ }
      }
    })();
    STROKES.set(ch, ent);
    return ent.p;
  };

  P.marker = function marker(F, opt = {}) {
    const W0 = F.W, H0 = F.H, PT = F.portrait, SQ = W0 === H0, U = F.u;
    const C = { ...(PALS[opt.palette] || PALS.classic), ...(opt.colors || {}) };
    const seed0 = hashS(opt.seed ?? document.title ?? 'marker');
    const WOB = opt.wobble ?? 1, FPS = 30;
    const colOf = (c) => (!c ? C.ink : C[c] || c);
    const M = { colors: C, opt, mix: mixHex, col: colOf };
    M.L = (l, p, s) => (SQ ? (s !== undefined ? s : l) : PT ? (p !== undefined ? p : l) : l);

    const parts = [], jobs = [], wipes = [], photos = [], texts = [], pendingChars = new Set(), lintNotes = [];
    const groups = new Map();
    let curGroup = null, curBoard = 0, seq = 0;

    // ---------- part builder ----------
    M.part = (o = {}) => {
      const p = {
        name: o.name ?? `part${parts.length}`,
        group: o.in ?? curGroup,
        board: o.board ?? curBoard,
        z: o.z ?? 0,
        lw: o.lw ?? 6.2,
        ink: colOf(o.ink ?? 'ink'),
        items: [],
        id: parts.length,
        seed: mix32(seed0 ^ hashS(o.name ?? '') ^ (parts.length * 1013)),
        _box: null,
      };
      const addStroke = (pts, a = {}) => {
        const it = {
          part: p, pts,
          closed: !!a.closed,
          lw: a.lw ?? p.lw,
          ink: colOf(a.ink ?? p.ink),
          kind: a.kind ?? 'ink', // 'ink' | 'hatch' | 'hl' | 'dot'
          alpha: a.alpha ?? (a.kind === 'hl' ? 0.52 : a.kind === 'hatch' ? 0.62 : 0.91),
          blend: a.blend ?? 'multiply',
          clipPoly: a.clipPoly ?? null,
          chisel: a.chisel ?? (a.kind === 'hl' ? 0.5 : a.kind === 'hatch' ? 0.2 : 0.12),
          dashed: a.dashed ?? false,
          letter: !!a.letter,
          order: p.z * 1e6 + ++seq,
          id: p.items.length,
        };
        p.items.push(it);
        return it;
      };
      // Closed shape: smooth bold dry-erase outline + broad overlapping chisel-tip alcohol marker colouring!
      p.shape = (pts, a = {}) => {
        const poly = a.smooth ? catmull(pts, true, a.seg ?? 8) : pts;
        const closedPts = poly.length > 2 && Math.hypot(poly[0][0] - poly[poly.length - 1][0], poly[0][1] - poly[poly.length - 1][1]) > 0.5 ? [...poly, poly[0]] : poly;
        const doFill = a.fill != null && a.fill !== false && a.fill !== 'none';
        const hatchColor = doFill ? colOf(a.fill) : null;
        const pushHatch = () => {
          if (!doFill) return;
          if (a.hatch === false) {
            p.items.push({ part: p, pts: poly, closed: true, fillSolid: hatchColor, alpha: a.fillAlpha ?? 0.92, blend: a.blend ?? 'multiply', kind: 'solid', lw: 0, ink: hatchColor, order: p.z * 1e6 + ++seq, id: p.items.length });
            return;
          }
          // Broad chisel-tip marker sweeps: wider strokes with slight overlap so adjacent passes create smooth translucent alcohol-marker bands, never dry crayon!
          const hw = a.hatchW ?? Math.max(18, (a.lw ?? p.lw) * 3.2);
          const step = a.hatchStep ?? hw * 0.82;
          const ang = a.hatchAngle ?? (-32 + (rnd(p.seed, p.items.length + 7) - 0.5) * 10);
          const hStrokes = hatchPoly(poly, ang, step, mix32(p.seed + p.items.length * 37));
          for (const hs of hStrokes) {
            addStroke(hs, {
              ink: hatchColor, lw: hw, kind: 'hatch',
              alpha: a.hatchAlpha ?? 0.56, blend: 'multiply',
              clipPoly: poly, chisel: 0.2,
            });
          }
        };
        const pushOutline = () => {
          if (a.stroke === false) return;
          addStroke(closedPts, { closed: true, lw: a.lw ?? p.lw, ink: a.ink ?? p.ink, kind: 'ink', dashed: a.dashed });
        };
        if (a.fillFirst) { pushHatch(); pushOutline(); }
        else { pushOutline(); pushHatch(); }
        return p;
      };
      p.line = (pts, a = {}) => {
        const q = a.smooth ? catmull(pts, false, a.seg ?? 8) : pts;
        addStroke(q, { closed: false, lw: a.lw ?? p.lw, ink: a.ink ?? p.ink, kind: a.kind ?? 'ink', alpha: a.alpha, blend: a.blend, chisel: a.chisel, dashed: a.dashed });
        return p;
      };
      p.rect = (cx, cy, w, h, a = {}) => p.shape([[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]], a);
      p.roundRect = (cx, cy, w, h, r = 16, a = {}) => p.shape(roundRectPts(cx, cy, w, h, r), a);
      p.circle = (x, y, r, a = {}) => p.shape(ell(x, y, r, r), a);
      p.ellipse = (x, y, rx, ry, a = {}) => p.shape(ell(x, y, rx, ry), a);
      p.arc = (x, y, r, a0, a1, a = {}) => p.line(ell(x, y, r, a.ry ?? r, a0, a1 - a0), a);
      p.arrow = (x0, y0, x1, y1, a = {}) => {
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
        const bend = a.curve ?? 0, nx = -dy / L, ny = dx / L;
        const shaft = bend ? catmull([[x0, y0], [mx + nx * bend, my + ny * bend], [x1, y1]], false, 10) : [[x0, y0], [x1, y1]];
        p.line(shaft, { lw: a.lw ?? p.lw, ink: a.ink ?? p.ink, dashed: a.dashed });
        const bPrev = shaft[Math.max(0, shaft.length - 2)], ang = Math.atan2(y1 - bPrev[1], x1 - bPrev[0]);
        const hs = a.head ?? Math.min(28, Math.max(15, L * 0.14));
        const pL = [x1 - Math.cos(ang - 0.52) * hs, y1 - Math.sin(ang - 0.52) * hs];
        const pR = [x1 - Math.cos(ang + 0.52) * hs, y1 - Math.sin(ang + 0.52) * hs];
        p.line([pL, [x1, y1], pR], { lw: a.lw ?? p.lw, ink: a.ink ?? p.ink });
        return p;
      };
      p.star = (x, y, r, a = {}) => {
        const pts = [], n = a.points ?? 5, r2 = r * (a.inner ?? 0.44);
        for (let i = 0; i < n * 2; i++) { const ag = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? r2 : r; pts.push([x + Math.cos(ag) * rr, y + Math.sin(ag) * rr]); }
        return p.shape(pts, a);
      };
      p.heart = (x, y, r, a = {}) => {
        const pts = [];
        for (let i = 0; i < 28; i++) { const t = (i / 28) * TAU; const hx = 16 * Math.sin(t) ** 3; const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); pts.push([x + (hx / 16) * r, y + (hy / 16) * r]); }
        return p.shape(pts, a);
      };
      p.cloud = (x, y, w, h, a = {}) => {
        const pts = [], bumps = a.bumps ?? 7;
        for (let i = 0; i < bumps * 2; i++) {
          const ag = (i / (bumps * 2)) * TAU, rr = i % 2 === 0 ? 1.0 : 0.82;
          pts.push([x + Math.cos(ag) * (w / 2) * rr, y + Math.sin(ag) * (h / 2) * rr]);
        }
        return p.shape(pts, { smooth: true, seg: 5, ...a });
      };
      p.check = (x, y, s = 26, a = {}) => p.line([[x - s * 0.5, y + s * 0.05], [x - s * 0.1, y + s * 0.48], [x + s * 0.62, y - s * 0.46]], { lw: a.lw ?? 7.5, ink: a.ink ?? 'green', ...a });
      p.cross = (x, y, s = 24, a = {}) => { p.line([[x - s * 0.45, y - s * 0.45], [x + s * 0.45, y + s * 0.45]], { lw: a.lw ?? 7.5, ink: a.ink ?? 'red', ...a }); p.line([[x + s * 0.45, y - s * 0.45], [x - s * 0.45, y + s * 0.45]], { lw: a.lw ?? 7.5, ink: a.ink ?? 'red', ...a }); return p; };
      p.box = () => {
        const pts = p.items.flatMap((it) => it.pts);
        return pts.length ? bboxOf(pts) : (p._estBox || { x0: 0, y0: 0, x1: 0, y1: 0 });
      };
      parts.push(p);
      if (p.group != null) { if (!groups.has(p.group)) groups.set(p.group, []); groups.get(p.group).push(p); }
      return p;
    };

    M.group = (name, fn) => { const prev = curGroup; curGroup = name; if (!groups.has(name)) groups.set(name, []); const r = fn ? fn() : undefined; curGroup = prev; return r; };
    M.partsOf = (target) => {
      const list = Array.isArray(target) ? target : [target], out = [];
      for (const x of list) {
        if (typeof x === 'string') { if (!groups.has(x)) throw new Error(L10N(`没有这个组：${x}`, `No such group: ${x}`)); out.push(...groups.get(x)); }
        else if (x && x.items) out.push(x);
        else if (x && x.parts) out.push(...M.partsOf(x.parts));
      }
      return out;
    };
    M.boxOf = (target) => {
      const ps = M.partsOf(target);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, any = false;
      for (const p of ps) {
        const b = p.box();
        if (b && (b.x1 > b.x0 || b.y1 > b.y0)) {
          x0 = Math.min(x0, b.x0); y0 = Math.min(y0, b.y0);
          x1 = Math.max(x1, b.x1); y1 = Math.max(y1, b.y1);
          any = true;
        }
      }
      return any ? { x0, y0, x1, y1 } : { x0: 0, y0: 0, x1: 0, y1: 0 };
    };

    // ---------- expressive marker doodle library ----------
    // Charming YouTube-whiteboard character: round head, expressive face, marker-hatched shirt, lively pose
    M.person = (o = {}) => {
      const p = M.part({ name: o.name ?? 'person', in: o.in, z: o.z, lw: o.lw ?? 6.2 });
      const x = o.x ?? 0, y = o.y ?? 0, h = o.h ?? 220, f = o.face ?? 1;
      const shirt = o.shirt ?? 'blue', mood = o.mood ?? 'smile', pose = o.pose ?? 'stand';
      const hr = h * 0.19, hy = y - h + hr, ny = hy + hr, ty = y - h * 0.34;
      const bw = h * 0.22;
      // head (white enamel inside, bold black outline)
      p.circle(x, hy, hr, { lw: 6.4 });
      // simple expressive hair tuft
      if (o.hair !== false) {
        p.line([[x - hr * 0.55, hy - hr * 0.78], [x - hr * 0.15, hy - hr * 1.18], [x + hr * 0.12, hy - hr * 0.88], [x + hr * 0.48, hy - hr * 1.12], [x + hr * 0.65, hy - hr * 0.65]], { lw: 5.5, smooth: true });
      }
      // glasses optional
      if (o.glasses) {
        p.circle(x + (f * 0.12 - 0.34) * hr, hy - hr * 0.04, hr * 0.24, { lw: 3.6 });
        p.circle(x + (f * 0.12 + 0.34) * hr, hy - hr * 0.04, hr * 0.24, { lw: 3.6 });
        p.line([[x + (f * 0.12 - 0.1) * hr, hy - hr * 0.04], [x + (f * 0.12 + 0.1) * hr, hy - hr * 0.04]], { lw: 3.6 });
      }
      // eyes
      const exL = x + (f * 0.14 - 0.32) * hr, exR = x + (f * 0.14 + 0.32) * hr, ey = hy - hr * 0.04;
      if (mood === 'happy') {
        p.arc(exL, ey + 2, hr * 0.15, Math.PI, TAU, { lw: 4.5 });
        p.arc(exR, ey + 2, hr * 0.15, Math.PI, TAU, { lw: 4.5 });
      } else if (mood === 'tired') {
        p.line([[exL - 7, ey], [exL + 7, ey + 2]], { lw: 4.5 });
        p.line([[exR - 7, ey + 2], [exR + 7, ey]], { lw: 4.5 });
      } else {
        p.circle(exL, ey, Math.max(3.2, hr * 0.09), { fill: 'ink', hatch: false, stroke: false });
        p.circle(exR, ey, Math.max(3.2, hr * 0.09), { fill: 'ink', hatch: false, stroke: false });
      }
      // eyebrows & mouth
      if (mood === 'think') {
        p.line([[exL - 9, ey - 13], [exL + 8, ey - 15]], { lw: 3.8 });
        p.line([[exR - 8, ey - 18], [exR + 10, ey - 12]], { lw: 3.8 });
        p.line([[x + f * hr * 0.04 - 10, hy + hr * 0.38], [x + f * hr * 0.04 + 10, hy + hr * 0.34]], { lw: 4.2 });
      } else if (mood === 'shock') {
        p.line([[exL - 9, ey - 16], [exL + 8, ey - 19]], { lw: 3.8 });
        p.line([[exR - 8, ey - 19], [exR + 9, ey - 16]], { lw: 3.8 });
        p.ellipse(x + f * hr * 0.12, hy + hr * 0.42, hr * 0.16, hr * 0.2, { lw: 4.5, fill: 'red', hatch: false });
      } else if (mood === 'tired') {
        p.arc(x + f * hr * 0.1, hy + hr * 0.52, hr * 0.22, Math.PI + 0.35, TAU - 0.35, { lw: 4.4 });
      } else {
        p.arc(x + f * hr * 0.12, hy + hr * 0.22, hr * 0.28, 0.25, Math.PI - 0.25, { lw: 4.8 });
      }
      // torso (clean sweater/shirt silhouette filled with broad chisel-tip alcohol marker!)
      p.shape([
        [x - bw * 0.62, ny + 4],
        [x + bw * 0.62, ny + 4],
        [x + bw * 0.82, ty],
        [x - bw * 0.82, ty],
      ], { smooth: true, seg: 4, fill: shirt, lw: 6.2 });
      // neck & collar V
      p.line([[x - bw * 0.22, ny + 4], [x, ny + 18], [x + bw * 0.22, ny + 4]], { lw: 4 });
      // sweatdrop when tired
      if (mood === 'tired') {
        const sx = x + hr * 0.86, sy = hy - hr * 0.45;
        p.shape([[sx, sy - 14], [sx + 8, sy + 4], [sx, sy + 12], [sx - 8, sy + 4]], { smooth: true, fill: 'teal', hatch: false, lw: 3.2, ink: 'blue' });
      }
      // arms
      const sy = ny + h * 0.1;
      const shL = [x - bw * 0.68, sy], shR = [x + bw * 0.68, sy], al = h * 0.29;
      if (pose === 'point') {
        const dir = f >= 0 ? 1 : -1;
        const act = dir > 0 ? shR : shL, rest = dir > 0 ? shL : shR;
        p.line([act, [act[0] + dir * al * 0.55, act[1] - al * 0.22], [act[0] + dir * al * 1.15, act[1] - al * 0.34]], { lw: 6, smooth: true });
        p.line([rest, [rest[0] - dir * al * 0.25, rest[1] + al * 0.5], [rest[0] - dir * al * 0.05, rest[1] + al * 0.85]], { lw: 6, smooth: true });
      } else if (pose === 'raise' || pose === 'wave') {
        p.line([shL, [shL[0] - al * 0.48, shL[1] - al * 0.32], [shL[0] - al * 0.72, shL[1] - al * 0.88]], { lw: 6, smooth: true });
        p.line([shR, [shR[0] + al * 0.48, shR[1] - al * 0.32], [shR[0] + al * 0.72, shR[1] - al * 0.88]], { lw: 6, smooth: true });
      } else if (pose === 'think') {
        p.line([shL, [shL[0] - al * 0.26, shL[1] + al * 0.48], [shL[0] + al * 0.02, shL[1] + al * 0.82]], { lw: 6, smooth: true });
        p.line([shR, [shR[0] + al * 0.42, shR[1] + al * 0.18], [x + hr * 0.42, hy + hr * 0.74]], { lw: 6, smooth: true });
      } else {
        p.line([shL, [shL[0] - al * 0.3, shL[1] + al * 0.45], [shL[0] - al * 0.2, shL[1] + al * 0.88]], { lw: 6, smooth: true });
        p.line([shR, [shR[0] + al * 0.3, shR[1] + al * 0.45], [shR[0] + al * 0.2, shR[1] + al * 0.88]], { lw: 6, smooth: true });
      }
      // legs & simple shoes
      const lx = bw * 0.36;
      p.line([[x - lx, ty], [x - lx * 1.18, y - 6], [x - lx * 1.18 + f * 20, y - 4]], { lw: 6.4 });
      p.line([[x + lx, ty], [x + lx * 1.18, y - 6], [x + lx * 1.18 + f * 20, y - 4]], { lw: 6.4 });
      return p;
    };

    M.bulb = (o = {}) => {
      const p = M.part({ name: o.name ?? 'bulb', in: o.in, z: o.z, lw: o.lw ?? 5.8 });
      const { x = 0, y = 0, r = 46 } = o, fill = o.fill ?? 'yellow';
      const pts = [
        ...ell(x, y - r * 0.15, r * 0.88, r * 0.88, Math.PI * 0.72, Math.PI * 1.56, 20),
        [x + r * 0.44, y + r * 0.75], [x - r * 0.44, y + r * 0.75],
      ];
      p.shape(pts, { fill });
      p.rect(x, y + r * 0.94, r * 0.74, r * 0.34, { fill: 'gray', hatchW: 12, hatchStep: 9, lw: 5 });
      p.line([[x - r * 0.2, y + r * 0.65], [x - r * 0.14, y + r * 0.05], [x, y + r * 0.2], [x + r * 0.14, y + r * 0.05], [x + r * 0.2, y + r * 0.65]], { lw: 3.6 });
      if (o.rays !== false) {
        for (let i = 0; i < 7; i++) {
          const ag = -Math.PI * 1.08 + (i / 6) * Math.PI * 1.16;
          p.line([[x + Math.cos(ag) * r * 1.12, y - r * 0.15 + Math.sin(ag) * r * 1.12], [x + Math.cos(ag) * r * 1.48, y - r * 0.15 + Math.sin(ag) * r * 1.48]], { lw: 5.5, ink: o.rayInk ?? 'orange' });
        }
      }
      return p;
    };

    M.brain = (o = {}) => {
      const p = M.part({ name: o.name ?? 'brain', in: o.in, z: o.z, lw: o.lw ?? 5.8 });
      const { x = 0, y = 0, r = 56 } = o, fill = o.fill ?? 'pink';
      const lobes = [
        [x - r * 0.95, y + r * 0.15], [x - r * 1.0, y - r * 0.35], [x - r * 0.55, y - r * 0.78],
        [x, y - r * 0.82], [x + r * 0.55, y - r * 0.78], [x + r * 1.0, y - r * 0.35],
        [x + r * 0.95, y + r * 0.15], [x + r * 0.62, y + r * 0.62], [x, y + r * 0.52], [x - r * 0.62, y + r * 0.62],
      ];
      p.shape(lobes, { smooth: true, seg: 6, fill });
      p.line([[x, y - r * 0.72], [x - r * 0.06, y - r * 0.15], [x + r * 0.05, y + r * 0.45]], { lw: 4.2, smooth: true });
      p.arc(x - r * 0.46, y - r * 0.15, r * 0.28, -0.4, 2.5, { lw: 3.8 });
      p.arc(x + r * 0.46, y - r * 0.1, r * 0.28, 0.8, 3.6, { lw: 3.8 });
      return p;
    };

    M.clock = (o = {}) => {
      const p = M.part({ name: o.name ?? 'clock', in: o.in, z: o.z, lw: o.lw ?? 6 });
      const { x = 0, y = 0, r = 54, hour = 10, min = 10 } = o;
      p.circle(x, y, r, { fill: o.fill ?? null });
      for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; p.line([[x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.76], [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92]], { lw: 4.5 }); }
      const ha = ((hour % 12) / 12 + min / 720) * TAU - Math.PI / 2, ma = (min / 60) * TAU - Math.PI / 2;
      p.line([[x, y], [x + Math.cos(ha) * r * 0.48, y + Math.sin(ha) * r * 0.48]], { lw: 6.5, ink: o.handInk ?? 'ink' });
      p.line([[x, y], [x + Math.cos(ma) * r * 0.72, y + Math.sin(ma) * r * 0.72]], { lw: 5, ink: o.minInk ?? 'red' });
      p.circle(x, y, 5, { fill: 'ink', hatch: false, stroke: false });
      return p;
    };

    M.coffee = (o = {}) => {
      const p = M.part({ name: o.name ?? 'coffee', in: o.in, z: o.z, lw: o.lw ?? 5.8 });
      const { x = 0, y = 0, s = 1 } = o, w = 80 * s, h = 86 * s;
      p.roundRect(x, y, w, h, 14 * s, { fill: o.fill ?? 'orange' });
      p.arc(x + w / 2, y - h * 0.04, 22 * s, -Math.PI * 0.46, Math.PI * 0.46, { lw: 6.5 });
      for (const dx of [-16 * s, 0, 16 * s]) {
        p.line([[x + dx, y - h / 2 - 12 * s], [x + dx - 7 * s, y - h / 2 - 30 * s], [x + dx + 6 * s, y - h / 2 - 48 * s]], { lw: 4.2, smooth: true, ink: 'gray' });
      }
      return p;
    };

    M.bolt = (o = {}) => {
      const p = M.part({ name: o.name ?? 'bolt', in: o.in, z: o.z, lw: o.lw ?? 5.5 });
      const { x = 0, y = 0, s = 1 } = o;
      const pts = [[10, -56], [-26, 4], [2, 4], [-14, 56], [30, -8], [2, -8]].map(([dx, dy]) => [x + dx * s, y + dy * s]);
      p.shape(pts, { fill: o.fill ?? 'yellow', hatchW: 16, hatchStep: 12 });
      return p;
    };

    M.phone = (o = {}) => {
      const p = M.part({ name: o.name ?? 'phone', in: o.in, z: o.z, lw: o.lw ?? 5.8 });
      const { x = 0, y = 0, w = 88, h = 152 } = o;
      p.roundRect(x, y, w, h, 16, { fill: o.fill ?? 'blue' });
      p.rect(x, y - 4, w - 18, h - 40, { fill: null, lw: 4 });
      p.line([[x - 14, y - h / 2 + 12], [x + 14, y - h / 2 + 12]], { lw: 4 });
      p.circle(x, y + h / 2 - 12, 5, { lw: 3.5 });
      return p;
    };

    M.arrow = (o = {}) => {
      const p = M.part({ name: o.name ?? 'arrow', in: o.in, z: o.z, lw: o.lw ?? 6.5, ink: o.ink ?? 'red' });
      const [x0, y0] = o.from, [x1, y1] = o.to;
      p.arrow(x0, y0, x1, y1, { curve: o.curve ?? 0, head: o.head, dashed: o.dashed });
      return p;
    };

    // Signature marker moves: red-pen circle, underline, translucent highlighter swipe
    M.ring = (target, o = {}) => {
      const b = target && target.x0 !== undefined ? target : M.boxOf(target);
      const pad = o.pad ?? 22, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
      const rx = (b.x1 - b.x0) / 2 + pad, ry = (b.y1 - b.y0) / 2 + pad;
      const p = M.part({ name: o.name ?? 'ring', in: o.in, z: (o.z ?? 1) + 0.2, lw: o.lw ?? 6.5, ink: o.ink ?? 'red' });
      const sweep = TAU * (o.loops ?? 1.08), a0 = -Math.PI * 0.65;
      p.line(ell(cx, cy, rx, ry, a0, sweep, 40), { lw: o.lw ?? 6.5, ink: o.ink ?? 'red' });
      return p;
    };

    M.underline = (target, o = {}) => {
      const b = target && target.x0 !== undefined ? target : M.boxOf(target);
      const pad = o.pad ?? 8, y = b.y1 + (o.gap ?? 10);
      const p = M.part({ name: o.name ?? 'underline', in: o.in, z: (o.z ?? 1) + 0.1, lw: o.lw ?? 6.5, ink: o.ink ?? 'red' });
      p.line([[b.x0 - pad, y + 2], [(b.x0 + b.x1) / 2, y - 3], [b.x1 + pad, y + 1]], { smooth: true });
      if (o.double) p.line([[b.x0 - pad + 6, y + 14], [(b.x0 + b.x1) / 2, y + 10], [b.x1 + pad - 4, y + 13]], { smooth: true });
      return p;
    };

    M.highlight = (target, o = {}) => {
      const b = target && target.x0 !== undefined ? target : M.boxOf(target);
      const pad = o.pad ?? 12, cy = (b.y0 + b.y1) / 2, hh = Math.max(24, (b.y1 - b.y0) * (o.scale ?? 0.92));
      const p = M.part({ name: o.name ?? 'highlight', in: o.in, z: (o.z ?? -0.5), lw: hh, ink: o.color ?? 'hlYellow' });
      p.line([[b.x0 - pad, cy + 2], [b.x1 + pad, cy - 1]], { lw: hh, ink: o.color ?? 'hlYellow', kind: 'hl', alpha: o.alpha ?? 0.58, blend: 'multiply', chisel: 0.55 });
      return p;
    };

    // Marker-drawn card pinned with a colourful round whiteboard magnet
    M.box = (o = {}) => {
      const { x = 0, y = 0, w = 360, h = 210 } = o;
      const ps = [];
      const card = M.part({ name: (o.name ?? 'box') + '-frame', in: o.in, z: o.z ?? 0, lw: o.lw ?? 6 });
      card.roundRect(x, y, w, h, o.r ?? 18, { fill: o.fill ?? null, hatchW: 26, hatchStep: 19, hatchAlpha: 0.28, ink: o.ink ?? 'ink' });
      ps.push(card);
      if (o.magnet) {
        const mc = o.magnet === true ? 'red' : o.magnet;
        const mag = M.part({ name: (o.name ?? 'box') + '-magnet', in: o.in, z: (o.z ?? 0) + 0.5, lw: 4 });
        mag.circle(x, y - h / 2 - 2, 16, { fill: mc, hatch: false, fillAlpha: 0.95, blend: 'source-over', lw: 3.5 });
        ps.push(mag);
      }
      if (o.title) {
        ps.push(M.write(o.title, { x, y: o.body ? y - h * 0.24 : y, size: o.titleSize ?? 42, ink: o.titleInk ?? 'ink', in: o.in, z: (o.z ?? 0) + 0.2 }));
      }
      if (o.body) {
        ps.push(M.write(o.body, { x, y: y + h * 0.16, size: o.bodySize ?? 32, ink: o.bodyInk ?? 'ink', wrap: w - 48, in: o.in, z: (o.z ?? 0) + 0.2 }));
      }
      return { parts: ps, box: { x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 } };
    };

    // Marker-drawn bar chart (axes + coloured hatched bars + handwritten labels & values)
    M.bars = (o = {}) => {
      const { x = 0, y = 0, w = 660, h = 300, items = [], unit = '' } = o;
      const ps = [], maxV = o.max ?? Math.max(...items.map((it) => it[1]), 1);
      const x0 = x - w / 2, y0 = y + h / 2, topY = y - h / 2;
      const axes = M.part({ name: (o.name ?? 'bars') + '-axes', in: o.in, z: o.z ?? 0, lw: 6.2 });
      axes.arrow(x0, y0 + 8, x0, topY - 20, { head: 18 });
      axes.arrow(x0 - 8, y0, x + w / 2 + 24, y0, { head: 18 });
      ps.push(axes);
      const n = items.length, slot = w / Math.max(1, n), bw = Math.min(110, slot * 0.56);
      const defCols = ['blue', 'orange', 'green', 'red', 'purple', 'teal'];
      items.forEach((it, i) => {
        const [label, val, col] = it, bx = x0 + slot * (i + 0.5), bh = Math.max(18, (val / maxV) * (h - 36));
        const bp = M.part({ name: `${o.name ?? 'bars'}-b${i}`, in: o.in, z: o.z ?? 0, lw: 5.8 });
        bp.rect(bx, y0 - bh / 2, bw, bh, { fill: col ?? defCols[i % defCols.length], hatchW: 22, hatchStep: 16, hatchAlpha: 0.56 });
        ps.push(bp);
        ps.push(M.write(`${val}${unit}`, { x: bx, y: y0 - bh - 32, size: o.valSize ?? 36, ink: col ?? defCols[i % defCols.length], in: o.in, z: (o.z ?? 0) + 0.2 }));
        ps.push(M.write(label, { x: bx, y: y0 + 38, size: o.labelSize ?? 32, ink: 'ink', in: o.in, z: (o.z ?? 0) + 0.2 }));
      });
      return { parts: ps, box: { x0, y0: topY - 40, x1: x + w / 2, y1: y0 + 64 } };
    };

    // Real photo / screenshot pinned on the whiteboard with a magnet
    M.photo = (src, o = {}) => {
      const img = new Image(); img.src = src;
      const ent = { img, x: o.x ?? 0, y: o.y ?? 0, w: o.w ?? 360, h: o.h ?? 240, rot: (o.rot ?? -2) * DEG, at: o.at ?? 0, dur: o.dur ?? 0.35, board: o.board ?? curBoard, magnet: colOf(o.magnet ?? 'red') };
      photos.push(ent);
      F.sfx(ent.at, 'tap', 0.45);
      return ent;
    };

    // ---------- handwriting: real stroke-order CJK + single-stroke Latin/digits ----------
    const advChar = (c) => (isCJK(c) ? 1.04 : CJKP.test(c) ? 0.62 : (ADV[c] ?? (/[A-Z]/.test(c) ? 0.74 : /[a-z]/.test(c) ? 0.6 : 0.7)));
    const measureTextLines = (str, size, wrap = Infinity, lhMul = 1.32) => {
      const chars = [...str], lines = [[]]; let cw = 0;
      for (const c of chars) {
        if (c === '\n') { lines.push([]); cw = 0; continue; }
        const a = advChar(c) * size;
        if (cw + a > wrap && lines[lines.length - 1].length) { lines.push([]); cw = 0; }
        lines[lines.length - 1].push(c); cw += a;
      }
      const lw2 = lines.map((L) => L.reduce((s, c) => s + advChar(c) * size, 0));
      const lh = size * lhMul, H2 = lines.length * lh, maxW = Math.max(0, ...lw2);
      return { lines, lw2, lh, H2, maxW };
    };

    M.write = (text, o = {}) => {
      const str = String(text), size = o.size ?? 52;
      const p = o.part ?? M.part({ name: o.name ?? `text:${str.slice(0, 10)}`, in: o.in, z: o.z ?? 0.5, lw: o.lw ?? Math.max(4.8, size * 0.116), ink: o.ink ?? 'ink', board: o.board });
      for (const c of str) if (isCJK(c)) pendingChars.add(c);
      // Pre-compute deterministic bounding box synchronously so M.highlight / M.underline / M.ring work immediately!
      const { maxW, H2 } = measureTextLines(str, size, o.wrap ?? Infinity, o.lh ?? 1.32);
      const align = o.align ?? 'center', ox = o.x ?? 0, oy = o.y ?? 0;
      const x0 = ox - (align === 'left' ? 0 : align === 'right' ? maxW : maxW / 2);
      p._estBox = { x0, y0: oy - H2 / 2, x1: x0 + maxW, y1: oy + H2 / 2 };
      const T = { p, str, o, size, order0: seq };
      seq += [...str].length * 36 + 6;
      if (o.fact !== false && !o.noFact) F.fact(str, undefined);
      texts.push(T);
      p.text = T;
      return p;
    };

    const layText = (T) => {
      const { p, str, o, size } = T, align = o.align ?? 'center';
      const lw = o.lw ?? Math.max(4.8, size * 0.116);
      const { lines, lw2, lh, H2 } = measureTextLines(str, size, o.wrap ?? Infinity, o.lh ?? 1.32);
      let sSeq = T.order0;
      const mk = (pts) => p.items.push({ part: p, pts, closed: false, lw, ink: p.ink, kind: 'ink', alpha: 0.91, blend: 'multiply', chisel: 0.12, letter: true, order: p.z * 1e6 + ++sSeq, id: p.items.length });
      T.missing = [];
      lines.forEach((L, li) => {
        let cx = (o.x ?? 0) - (align === 'left' ? 0 : align === 'right' ? lw2[li] : lw2[li] / 2);
        const cyTop = (o.y ?? 0) - H2 / 2 + li * lh + (lh - size) / 2;
        for (const c of L) {
          const a = advChar(c) * size, jx = (rnd(seed0, sSeq) - 0.5) * size * 0.025, jy = (rnd(seed0, sSeq + 9) - 0.5) * size * 0.035;
          if (isCJK(c)) {
            const d = STROKES.get(c) && STROKES.get(c).data;
            if (!d) T.missing.push(c);
            else for (const m of d) {
              const pts = m.map((q) => [cx + jx + (q[0] / 1024) * size, cyTop + jy + ((900 - q[1]) / 1024) * size]);
              mk(pts.length > 2 ? catmull(pts, false, 6) : pts);
            }
          } else if (CJKP.test(c)) {
            if (/[：；]/.test(c)) { mk(ell(cx + size * 0.22, cyTop + size * 0.34, size * 0.04, size * 0.04, 0, TAU, 6)); mk(ell(cx + size * 0.22, cyTop + size * 0.74, size * 0.04, size * 0.04, 0, TAU, 6)); }
            else if (/[，。、]/.test(c)) mk(ell(cx + size * 0.16, cyTop + size * 0.82, size * 0.045, size * 0.045, 0, TAU, 6));
            else if (/[？]/.test(c)) { for (const s of glyphOf('?')) mk(s.map((q) => [cx + q[0] * size, cyTop + q[1] * size * 0.92 + size * 0.04])); }
            else if (/[！]/.test(c)) { for (const s of glyphOf('!')) mk(s.map((q) => [cx + size * 0.16 + q[0] * size, cyTop + q[1] * size * 0.92 + size * 0.04])); }
            else if (/[“”「」]/.test(c)) { mk([[cx + size * 0.18, cyTop + size * 0.12], [cx + size * 0.14, cyTop + size * 0.3]]); mk([[cx + size * 0.32, cyTop + size * 0.12], [cx + size * 0.28, cyTop + size * 0.3]]); }
          } else {
            const g = glyphOf(c);
            if (g) for (const s of g) mk(s.map((q) => [cx + jx + q[0] * size, cyTop + jy + q[1] * size * 0.92 + size * 0.04]));
            else if (c !== ' ') T.missing.push(c);
          }
          cx += a;
        }
      });
      if (T.missing.length) lintNotes.push({ t: o.at ?? 0, what: L10N('字没有笔画数据', 'no stroke data'), msg: L10N(`"${str}" 里的 ${[...new Set(T.missing)].join(' ')} 查不到笔画`, `No stroke data for ${[...new Set(T.missing)].join(' ')} in "${str}"`) });
    };

    // ---------- timeline jobs & whiteboard eraser wipes ----------
    M.draw = (target, o = {}) => {
      let a = o.at, b = o.until;
      if (o.line && F.T) { a ??= F.T.start(o.line); b ??= F.T.end(o.line); }
      if (a === undefined) throw new Error(L10N('M.draw 要给 at 或 line', 'M.draw needs at or line'));
      b ??= a + (o.dur ?? 1.4);
      const job = { target, parts: M.partsOf(target), a, b, o, runs: [], board: curBoard };
      jobs.push(job);
      F.info(o.kind ?? 'illustration', a, F.duration, { group: `board${curBoard}` });
      return job;
    };

    M.wipe = (atT, o = {}) => {
      const w = { at: atT, dur: o.dur ?? 0.95, board: curBoard, dir: o.dir ?? 1, ghost: o.ghost ?? (opt.ghost ?? 1) };
      wipes.push(w);
      curBoard++;
      F.transition(w.at, w.at + w.dur);
      F.live(w.at, w.at + w.dur);
      F.sfx(w.at, 'erase', 0.65, { dur: w.dur, keep: true });
      return w;
    };

    // ---------- camera ----------
    const camKeys = [];
    M.cam = (t, v) => { camKeys.push({ t, v }); };
    const camAt = (t) => {
      if (!camKeys.length) return { x: 0, y: 0, z: 1 };
      if (t <= camKeys[0].t) return { x: camKeys[0].v.x ?? 0, y: camKeys[0].v.y ?? 0, z: camKeys[0].v.z ?? 1 };
      for (let i = 0; i < camKeys.length - 1; i++) {
        const a = camKeys[i], b = camKeys[i + 1];
        if (t >= a.t && t <= b.t) {
          const q = sm((t - a.t) / Math.max(1e-4, b.t - a.t));
          return { x: lerp(a.v.x ?? 0, b.v.x ?? 0, q), y: lerp(a.v.y ?? 0, b.v.y ?? 0, q), z: Math.exp(lerp(Math.log(a.v.z ?? 1), Math.log(b.v.z ?? 1), q)) };
        }
      }
      const last = camKeys[camKeys.length - 1].v;
      return { x: last.x ?? 0, y: last.y ?? 0, z: last.z ?? 1 };
    };
    M.camAt = camAt;
    M.toScreen = (x, y, t) => { const c = camAt(t), k = c.z * U; return [(x - c.x) * k + W0 / 2, (y - c.y) * k + H0 / 2]; };

    // ---------- stroke preparation: smooth liquid dry-erase whiteboard marker (zero chalk/crayon breaks) ----------
    const prepItem = (it) => {
      if (it._st !== undefined) return it._st;
      if (it.fillSolid) return (it._st = null);
      const seg = it.pts;
      if (!seg || seg.length < 2) return (it._st = null);
      const L = plen(seg);
      if (L < 0.5) return (it._st = null);
      const sd = mix32(it.part.seed ^ (it.id * 2654435761));
      // Smooth low-frequency organic wobble (like a steady hand on slick enamel, never jittery crayon)
      const step = it.letter ? Math.max(3, Math.min(7, L / 6)) : it.kind === 'hatch' ? 14 : L < 40 ? 5 : 10;
      const N = Math.max(2, Math.ceil(L / step) + 1);
      const amp = it.letter ? Math.min(0.42, L * 0.012) * WOB : it.kind === 'hl' ? 0.55 * WOB : it.kind === 'hatch' ? 0.7 * WOB : Math.min(1.1, 0.25 + L * 0.0025) * WOB;
      const fq = 65 + rnd(sd, 3) * 90;
      const pts = [];
      for (let i = 0; i < N; i++) {
        const s = (i / (N - 1)) * L;
        const q = at(seg, s), q1 = at(seg, Math.max(0, s - 1)), q2 = at(seg, Math.min(L, s + 1));
        const d = Math.hypot(q2[0] - q1[0], q2[1] - q1[1]) || 1, nx = -(q2[1] - q1[1]) / d, ny = (q2[0] - q1[0]) / d;
        const wb = noise1(sd, s / fq) * amp;
        pts.push([q[0] + nx * wb, q[1] + ny * wb]);
      }
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const totalL = cum[cum.length - 1] || 1;
      return (it._st = { pts, cum, L: totalL, lw: it.lw, it, sd });
    };

    // Smooth quadratic-interpolated Path2D for clean native Canvas2D ctx.stroke() (never self-intersects or punches white holes!)
    const strokePath = (st, i0, i1, tip) => {
      const path = new Path2D();
      const { pts } = st;
      if (i1 < i0) return path;
      path.moveTo(pts[i0][0], pts[i0][1]);
      if (i1 === i0) {
        if (tip) path.lineTo(tip[0], tip[1]);
        return path;
      }
      for (let i = i0 + 1; i < i1; i++) {
        const mx2 = (pts[i][0] + pts[i + 1][0]) * 0.5, my2 = (pts[i][1] + pts[i + 1][1]) * 0.5;
        path.quadraticCurveTo(pts[i][0], pts[i][1], mx2, my2);
      }
      path.lineTo(pts[i1][0], pts[i1][1]);
      if (tip) path.lineTo(tip[0], tip[1]);
      return path;
    };

    // ---------- schedule runs & hand trajectory ----------
    let allRuns = [], penTab = null;
    const PEN_HZ = 120;

    const finalize = () => {
      jobs.sort((a, b) => a.a - b.a);
      allRuns = [];
      let cursor = null, lastInk = C.ink;
      const seen = new Set();
      for (const job of jobs) {
        const jobRuns = [];
        for (const p of job.parts) {
          if (seen.has(p)) continue;
          seen.add(p);
          for (const it of p.items) {
            if (it.fillSolid) {
              const b = bboxOf(it.pts), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
              jobRuns.push({ solid: true, it, cx, cy, L: 25, board: p.board, job });
              continue;
            }
            const st = prepItem(it);
            if (!st) continue;
            jobRuns.push({ st, it, L: st.L, board: p.board, job });
          }
        }
        let nat = 0, prev = cursor;
        for (const r of jobRuns) {
          const pStart = r.solid ? [r.cx, r.cy] : r.st.pts[0];
          const pEnd = r.solid ? [r.cx, r.cy] : r.st.pts[r.st.pts.length - 1];
          // hatching runs noticeably faster than careful outlining/writing!
          r.nat = r.solid ? 0.06 : r.it.kind === 'hatch' ? (0.015 + 0.0022 * Math.pow(r.L, 0.78)) : r.it.letter ? (0.018 + 0.0068 * Math.pow(r.L, 0.78)) : (0.02 + 0.0055 * Math.pow(r.L, 0.76));
          const colorSwitch = r.it.ink !== lastInk ? 0.08 : 0;
          r.trv = (prev ? Math.min(0.28, 0.014 + 0.00055 * Math.hypot(pStart[0] - prev[0], pStart[1] - prev[1])) : 0.05) + colorSwitch;
          nat += r.nat + r.trv;
          prev = pEnd;
          lastInk = r.it.ink;
        }
        const win = Math.max(0.08, job.b - job.a), scale = win / Math.max(1e-3, nat);
        let t = job.a;
        for (const r of jobRuns) {
          r.ta = t + r.trv * scale;
          r.tb = r.ta + r.nat * scale;
          t = r.tb;
          if (!r.solid) {
            r._fullPath = strokePath(r.st, 0, r.st.pts.length - 1);
            if (r.it.clipPoly) {
              const cp = new Path2D();
              cp.moveTo(r.it.clipPoly[0][0], r.it.clipPoly[0][1]);
              for (let k = 1; k < r.it.clipPoly.length; k++) cp.lineTo(r.it.clipPoly[k][0], r.it.clipPoly[k][1]);
              cp.closePath();
              r._clipPath = cp;
            }
          } else {
            const sp = new Path2D();
            sp.moveTo(r.it.pts[0][0], r.it.pts[0][1]);
            for (let k = 1; k < r.it.pts.length; k++) sp.lineTo(r.it.pts[k][0], r.it.pts[k][1]);
            sp.closePath();
            r._solidPath = sp;
          }
          cursor = r.solid ? [r.cx, r.cy] : r.st.pts[r.st.pts.length - 1];
        }
        job.end = t;
        job.runs = jobRuns;
        allRuns.push(...jobRuns);
        if (jobRuns.length) F.live(job.a, Math.max(job.b, job.end));
      }
      allRuns.sort((a, b) => a.ta - b.ta);

      // sound events: marker squeak / fast hatch / cap swap
      let lastSfx = -9, prevColor = null;
      for (const r of allRuns) {
        if (prevColor && r.it.ink !== prevColor && r.ta - lastSfx > 0.25) {
          F.sfx(Math.max(0, r.ta - 0.08), 'cap', 0.26);
        }
        prevColor = r.it.ink;
        if (r.ta - lastSfx >= (r.it.kind === 'hatch' ? 0.26 : 0.38)) {
          const kind = r.it.kind === 'hatch' ? 'hatch' : 'squeak';
          F.sfx(r.ta, kind, r.it.kind === 'hatch' ? 0.22 : 0.18, { dur: cl(r.tb - r.ta, 0.1, 0.45) });
          lastSfx = r.ta;
        }
      }

      // build smoothed hand trajectory
      buildPenTable();
    };

    const rawTipAt = (t) => {
      if (!allRuns.length) return null;
      // find active or surrounding run
      let lo = 0, hi = allRuns.length;
      while (lo < hi) { const m = (lo + hi) >> 1; if (allRuns[m].tb <= t) lo = m + 1; else hi = m; }
      if (lo < allRuns.length && t >= allRuns[lo].ta) {
        const r = allRuns[lo], q = cl((t - r.ta) / Math.max(1e-4, r.tb - r.ta));
        if (r.solid) return { x: r.cx, y: r.cy, down: true, ink: r.it.ink, kind: r.it.kind, run: r, q };
        const s = q * r.st.L; let k = 0; while (k < r.st.pts.length - 1 && r.st.cum[k + 1] < s) k++;
        const a = r.st.pts[k], b = r.st.pts[Math.min(k + 1, r.st.pts.length - 1)], d = r.st.cum[Math.min(k + 1, r.st.pts.length - 1)] - r.st.cum[k], u = d ? (s - r.st.cum[k]) / d : 0;
        return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), down: true, ink: r.it.ink, kind: r.it.kind, run: r, k, w: r.st.lw / 2, q };
      }
      const prev = allRuns[lo - 1], next = allRuns[lo];
      if (!prev && next) {
        const p0 = next.solid ? [next.cx, next.cy] : next.st.pts[0];
        return { x: p0[0], y: p0[1], down: false, before: true, q: next.ta - t, ink: next.it.ink, kind: next.it.kind };
      }
      if (!next) {
        const p1 = prev.solid ? [prev.cx, prev.cy] : prev.st.pts[prev.st.pts.length - 1];
        return { x: p1[0], y: p1[1], down: false, after: true, q: t - prev.tb, ink: prev.it.ink, kind: prev.it.kind };
      }
      const e = prev.solid ? [prev.cx, prev.cy] : prev.st.pts[prev.st.pts.length - 1];
      const s = next.solid ? [next.cx, next.cy] : next.st.pts[0];
      const gap = next.ta - prev.tb;
      // if there is a long pause (>0.55s) between jobs, the hand pulls slightly out of the way so the viewer can admire the drawing
      if (gap > 0.55) {
        const leaveEnd = prev.tb + 0.28, enterStart = next.ta - 0.28;
        if (t < leaveEnd) {
          const u = sm((t - prev.tb) / 0.28);
          return { x: e[0], y: e[1], down: false, rest: u, ink: prev.it.ink, kind: prev.it.kind, lift: 0.35 + u * 0.65 };
        }
        if (t > enterStart) {
          const u = sm((next.ta - t) / 0.28);
          return { x: s[0], y: s[1], down: false, rest: u, ink: next.it.ink, kind: next.it.kind, lift: 0.35 + u * 0.65 };
        }
        return { x: s[0], y: s[1], down: false, rest: 1, ink: next.it.ink, kind: next.it.kind, lift: 1 };
      }
      const q = sm(cl((t - prev.tb) / Math.max(1e-4, gap)));
      return { x: lerp(e[0], s[0], q), y: lerp(e[1], s[1], q), down: false, lift: Math.sin(q * Math.PI) * 0.75, ink: q < 0.5 ? prev.it.ink : next.it.ink, kind: q < 0.5 ? prev.it.kind : next.it.kind };
    };

    const gauss = (arr, sigma) => {
      if (sigma < 0.5) return arr.slice();
      const r = Math.ceil(sigma * 3), ker = []; let s = 0;
      for (let i = -r; i <= r; i++) { const v = Math.exp(-(i * i) / (2 * sigma * sigma)); ker.push(v); s += v; }
      const out = new Array(arr.length);
      for (let i = 0; i < arr.length; i++) { let v = 0; for (let k = -r; k <= r; k++) v += arr[cl(i + k, 0, arr.length - 1)] * ker[k + r]; out[i] = v / s; }
      return out;
    };

    const buildPenTable = () => {
      penTab = null;
      const soft = opt.penSoft ?? 0.055;
      if (!allRuns.length || !soft) return;
      const t0 = Math.max(0, allRuns[0].ta - 0.6), t1 = allRuns[allRuns.length - 1].tb + 0.6;
      const N = Math.ceil((t1 - t0) * PEN_HZ) + 1;
      const x = new Array(N), y = new Array(N), lf = new Array(N);
      for (let i = 0; i < N; i++) {
        const tip = rawTipAt(t0 + i / PEN_HZ);
        x[i] = tip.x; y[i] = tip.y; lf[i] = tip.down ? 0 : (tip.lift ?? 0.5);
      }
      penTab = { t0, N, x: gauss(x, soft * PEN_HZ), y: gauss(y, soft * PEN_HZ), lift: gauss(lf, 0.05 * PEN_HZ) };
    };

    const penAt = (t) => {
      const tip = rawTipAt(t);
      if (!tip) return null;
      if (!penTab) return { ...tip, ix: tip.x, iy: tip.y };
      const f = cl((t - penTab.t0) * PEN_HZ, 0, penTab.N - 1.001), i = Math.floor(f), u = f - i;
      return { ...tip, ix: tip.x, iy: tip.y, x: lerp(penTab.x[i], penTab.x[i + 1], u), y: lerp(penTab.y[i], penTab.y[i + 1], u), lift: tip.rest ? tip.lift : lerp(penTab.lift[i], penTab.lift[i + 1], u) };
    };

    // ---------- whiteboard enamel background ----------
    let boardBg = null;
    const buildBoardBg = () => {
      const c = document.createElement('canvas'); c.width = W0; c.height = H0;
      const ctx = c.getContext('2d'), R = rngOf(seed0 ^ 0x42b);
      // glossy cool-white enamel base with gentle overhead softbox falloff
      const g = ctx.createRadialGradient(W0 * 0.44, H0 * 0.28, W0 * 0.05, W0 * 0.5, H0 * 0.5, Math.max(W0, H0) * 0.78);
      g.addColorStop(0, '#fcfdfe');
      g.addColorStop(0.55, C.board);
      g.addColorStop(1, C.boardEdge);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W0, H0);
      // subtle diagonal enamel specular sheen
      const sheen = ctx.createLinearGradient(W0 * 0.1, 0, W0 * 0.72, H0 * 0.9);
      sheen.addColorStop(0, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.42, 'rgba(255,255,255,0.22)');
      sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, W0, H0);
      // very subtle wiped dry-erase smudge bands (makes the board feel physical, never sterile)
      if ((opt.ghost ?? 1) > 0) {
        ctx.save();
        for (let i = 0; i < 6; i++) {
          const sx = R() * W0, sy = R() * H0, rx = W0 * (0.14 + R() * 0.2), ry = H0 * (0.04 + R() * 0.08);
          const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, rx);
          sg.addColorStop(0, `rgba(90,104,124,${0.016 * (opt.ghost ?? 1)})`);
          sg.addColorStop(1, 'rgba(90,104,124,0)');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, (R() - 0.5) * 0.5, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }
      // optional slim anodized aluminum bottom rail / marker tray
      if (opt.rail !== false && !PT) {
        const rh = F.px(14), ry = H0 - rh;
        const rg = ctx.createLinearGradient(0, ry, 0, H0);
        rg.addColorStop(0, '#d2d8e0'); rg.addColorStop(0.35, '#eef2f6'); rg.addColorStop(0.85, '#b8c0cc'); rg.addColorStop(1, '#9ca5b3');
        ctx.fillStyle = rg;
        ctx.fillRect(0, ry, W0, rh);
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        ctx.fillRect(0, ry - F.px(2), W0, F.px(2));
      }
      return c;
    };

    // ---------- the star visual: illustrated right hand gripping a chunky dry-erase marker ----------
    const drawHandMarker = (ctx, sx, sy, t, lift, inkHex, isHighlighter) => {
      if (opt.hand === false) return;
      const sc = F.px(opt.handScale ?? 1.0);
      const a = ((opt.penAngle ?? 36) + noise1(seed0 + 47, t * 0.7) * 2.2 + (lift || 0) * 3.5) * DEG;
      const shX = (10 + (lift || 0) * 26) * sc, shY = (14 + (lift || 0) * 32) * sc;
      const capColor = inkHex || C.ink;

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, sx, sy);

      // helper to draw the silhouette for soft board shadow
      const drawShadowSil = (c) => {
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(28 * sc, -13 * sc);
        c.lineTo(210 * sc, -16 * sc);
        c.lineTo(222 * sc, -32 * sc);
        c.quadraticCurveTo(285 * sc, -58 * sc, 360 * sc, -25 * sc);
        c.lineTo(540 * sc, 42 * sc);
        c.lineTo(485 * sc, 180 * sc);
        c.lineTo(260 * sc, 118 * sc);
        c.quadraticCurveTo(165 * sc, 108 * sc, 102 * sc, 72 * sc);
        c.quadraticCurveTo(56 * sc, 48 * sc, 44 * sc, 18 * sc);
        c.closePath();
      };

      // 1. Soft enamel drop shadow (moves away & softens as hand lifts)
      ctx.save();
      ctx.translate(shX, shY);
      ctx.rotate(a + 0.02);
      ctx.shadowColor = `rgba(22,30,44,${0.26 - (lift || 0) * 0.08})`;
      ctx.shadowBlur = (16 + (lift || 0) * 18) * sc;
      ctx.fillStyle = `rgba(22,30,44,${0.18 - (lift || 0) * 0.05})`;
      drawShadowSil(ctx);
      ctx.fill();
      ctx.restore();

      ctx.rotate(a);

      // 2. Back palm / pinky / ring fingers curled underneath the barrel
      const skinDark = mixHex(C.skinShade, '#8c5a3c', 0.22);
      ctx.fillStyle = skinDark;
      ctx.strokeStyle = '#3b2820';
      ctx.lineWidth = 2.6 * sc;
      ctx.lineJoin = 'round';
      // middle/ring/pinky stacked under barrel
      for (const [fx, fy, fw, fh] of [[78, 22, 48, 26], [116, 40, 52, 26], [152, 54, 46, 24]]) {
        ctx.beginPath();
        ctx.ellipse(fx * sc, fy * sc, fw * sc * 0.55, fh * sc * 0.55, 0.25, 0, TAU);
        ctx.fill(); ctx.stroke();
      }

      // 3. Chunky dry-erase marker barrel — clearly visible sticking out forward and past the thumb/index web!
      const bw = (isHighlighter ? 36 : 30) * sc, bl = 278 * sc, nibL = 18 * sc, coneL = 54 * sc;
      // felt nib touching (0, 0)
      ctx.fillStyle = capColor;
      ctx.beginPath();
      if (isHighlighter) {
        ctx.moveTo(0, -6 * sc); ctx.lineTo(nibL, -10 * sc); ctx.lineTo(nibL, 10 * sc); ctx.lineTo(0, 8 * sc);
      } else {
        ctx.moveTo(0, 0); ctx.lineTo(nibL, -7 * sc); ctx.lineTo(nibL, 7 * sc);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.5 * sc; ctx.stroke();

      // tapered plastic collar (colour-coded!)
      const colG = ctx.createLinearGradient(0, -bw / 2, 0, bw / 2);
      colG.addColorStop(0, mixHex(capColor, '#ffffff', 0.3));
      colG.addColorStop(0.45, capColor);
      colG.addColorStop(1, mixHex(capColor, '#000000', 0.35));
      ctx.fillStyle = colG;
      ctx.beginPath();
      ctx.moveTo(nibL, -7.2 * sc); ctx.lineTo(coneL, -bw * 0.49); ctx.lineTo(coneL, bw * 0.49); ctx.lineTo(nibL, 7.2 * sc);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#242933'; ctx.lineWidth = 2.4 * sc; ctx.stroke();

      // white cylindrical dry-erase barrel with glossy specular highlight
      const barG = ctx.createLinearGradient(0, -bw / 2, 0, bw / 2);
      barG.addColorStop(0, '#ffffff');
      barG.addColorStop(0.24, C.barrel);
      barG.addColorStop(0.76, '#d9dfe8');
      barG.addColorStop(1, '#aeb7c4');
      ctx.fillStyle = barG;
      ctx.beginPath();
      ctx.roundRect(coneL - 2 * sc, -bw / 2, bl - coneL, bw, 6 * sc);
      ctx.fill(); ctx.stroke();

      // bold coloured dry-erase label band + rear colour cap sticking out behind the hand!
      ctx.fillStyle = capColor;
      ctx.fillRect(coneL + 16 * sc, -bw * 0.32, 128 * sc, bw * 0.28);
      ctx.fillStyle = colG;
      ctx.beginPath();
      ctx.roundRect(bl - 30 * sc, -bw / 2, 34 * sc, bw, [0, 9 * sc, 9 * sc, 0]);
      ctx.fill(); ctx.stroke();
      // glossy barrel streak
      ctx.strokeStyle = 'rgba(255,255,255,0.78)'; ctx.lineWidth = 3.2 * sc;
      ctx.beginPath(); ctx.moveTo(coneL + 8 * sc, -bw * 0.28); ctx.lineTo(bl - 34 * sc, -bw * 0.28); ctx.stroke();

      // 4. Hand: wrist / back of hand / thumb & index finger gripping the marker
      const handG = ctx.createLinearGradient(110 * sc, -70 * sc, 280 * sc, 110 * sc);
      handG.addColorStop(0, mixHex(C.skin, '#ffffff', 0.14));
      handG.addColorStop(0.55, C.skin);
      handG.addColorStop(1, C.skinShade);

      // palm & wrist positioned slightly below/right so the rear of the white marker + coloured cap stays visibly peeking out above the thumb web!
      ctx.fillStyle = handG;
      ctx.strokeStyle = '#3b2820';
      ctx.lineWidth = 2.8 * sc;
      ctx.beginPath();
      ctx.moveTo(132 * sc, -12 * sc);
      ctx.quadraticCurveTo(192 * sc, -32 * sc, 272 * sc, -6 * sc);
      ctx.lineTo(420 * sc, 56 * sc);
      ctx.lineTo(368 * sc, 174 * sc);
      ctx.lineTo(234 * sc, 118 * sc);
      ctx.quadraticCurveTo(158 * sc, 98 * sc, 116 * sc, 52 * sc);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // sleeve cuff at the wrist (crisp YouTube whiteboard presenter polish)
      const cuffG = ctx.createLinearGradient(340 * sc, 10 * sc, 420 * sc, 200 * sc);
      cuffG.addColorStop(0, mixHex(C.cuff, '#ffffff', 0.16));
      cuffG.addColorStop(0.5, C.cuff);
      cuffG.addColorStop(1, mixHex(C.cuff, '#000000', 0.35));
      ctx.fillStyle = cuffG;
      ctx.beginPath();
      ctx.moveTo(366 * sc, 28 * sc);
      ctx.lineTo(548 * sc, 94 * sc);
      ctx.lineTo(488 * sc, 236 * sc);
      ctx.lineTo(318 * sc, 168 * sc);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 4 * sc;
      ctx.beginPath(); ctx.moveTo(362 * sc, 34 * sc); ctx.lineTo(322 * sc, 162 * sc); ctx.stroke();

      // index finger arched over the top of the marker collar/barrel
      ctx.fillStyle = handG;
      ctx.strokeStyle = '#3b2820'; ctx.lineWidth = 2.6 * sc;
      ctx.beginPath();
      ctx.moveTo(166 * sc, -18 * sc);
      ctx.quadraticCurveTo(116 * sc, -42 * sc, 68 * sc, -18 * sc);
      ctx.quadraticCurveTo(54 * sc, -8 * sc, 62 * sc, 4 * sc);
      ctx.quadraticCurveTo(78 * sc, 10 * sc, 120 * sc, -8 * sc);
      ctx.quadraticCurveTo(148 * sc, -12 * sc, 174 * sc, 0 * sc);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,244,236,0.75)';
      ctx.beginPath(); ctx.ellipse(66 * sc, -8 * sc, 7 * sc, 4.5 * sc, -0.4, 0, TAU); ctx.fill();

      // thumb wrapping smoothly across the near side of the barrel
      ctx.fillStyle = handG;
      ctx.beginPath();
      ctx.moveTo(154 * sc, 52 * sc);
      ctx.quadraticCurveTo(104 * sc, 38 * sc, 72 * sc, 14 * sc);
      ctx.quadraticCurveTo(58 * sc, 2 * sc, 70 * sc, -7 * sc);
      ctx.quadraticCurveTo(88 * sc, -11 * sc, 126 * sc, 10 * sc);
      ctx.quadraticCurveTo(160 * sc, 24 * sc, 192 * sc, 32 * sc);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,244,236,0.72)';
      ctx.beginPath(); ctx.ellipse(73 * sc, 2 * sc, 7.5 * sc, 4.6 * sc, 0.45, 0, TAU); ctx.fill();

      ctx.restore();
    };

    // ---------- physical felt whiteboard eraser (sweeps across the board in S-strokes) ----------
    const eraserPosAt = (w, q) => {
      // 3 crisp diagonal S-sweeps across the entire frame
      const passes = 3, pIdx = Math.min(passes - 1, Math.floor(q * passes)), lp = (q * passes) - pIdx;
      const dir = (pIdx % 2 === 0 ? 1 : -1) * w.dir;
      const x = dir > 0 ? lerp(-W0 * 0.12, W0 * 1.12, sm(lp)) : lerp(W0 * 1.12, -W0 * 0.12, sm(lp));
      const y = lerp(H0 * 0.18, H0 * 0.84, (pIdx + lp * 0.65) / passes);
      return { x, y, ang: (dir > 0 ? -12 : 12) * DEG };
    };

    const drawEraser = (ctx, ex, ey, ang) => {
      const sc = F.px(1.0), ew = 190 * sc, eh = 92 * sc;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, ex, ey);
      // shadow on board
      ctx.save();
      ctx.translate(14 * sc, 18 * sc);
      ctx.rotate(ang);
      ctx.shadowColor = 'rgba(20,28,40,0.28)';
      ctx.shadowBlur = 20 * sc;
      ctx.fillStyle = 'rgba(20,28,40,0.22)';
      ctx.beginPath(); ctx.roundRect(-ew / 2, -eh / 2, ew, eh, 16 * sc); ctx.fill();
      ctx.restore();

      ctx.rotate(ang);
      // dark grey felt pad rim visible underneath
      ctx.fillStyle = '#474f5c';
      ctx.strokeStyle = '#1f242c'; ctx.lineWidth = 2.8 * sc;
      ctx.beginPath(); ctx.roundRect(-ew / 2 - 3 * sc, -eh / 2 + 8 * sc, ew + 6 * sc, eh, 14 * sc); ctx.fill(); ctx.stroke();
      // ergonomic blue/slate plastic grip top
      const eg = ctx.createLinearGradient(0, -eh / 2, 0, eh / 2);
      eg.addColorStop(0, '#3a82f6'); eg.addColorStop(0.5, '#1d5cd6'); eg.addColorStop(1, '#1443a3');
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.roundRect(-ew / 2, -eh / 2, ew, eh * 0.88, 16 * sc); ctx.fill(); ctx.stroke();
      // grip ridges
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3 * sc;
      for (const dx of [-36, -12, 12, 36]) {
        ctx.beginPath(); ctx.moveTo(dx * sc, -eh * 0.24); ctx.lineTo(dx * sc, eh * 0.16); ctx.stroke();
      }
      // hand gripping the eraser top from bottom-right
      const handG = ctx.createLinearGradient(-20 * sc, -20 * sc, 180 * sc, 150 * sc);
      handG.addColorStop(0, mixHex(C.skin, '#ffffff', 0.14));
      handG.addColorStop(0.55, C.skin);
      handG.addColorStop(1, C.skinShade);
      ctx.fillStyle = handG;
      ctx.strokeStyle = '#3b2820'; ctx.lineWidth = 2.6 * sc;
      // four fingers gripping over top of eraser
      for (const [fx, fy] of [[-46, -24], [-18, -28], [10, -24], [38, -16]]) {
        ctx.beginPath(); ctx.roundRect((fx - 12) * sc, (fy - 14) * sc, 24 * sc, 46 * sc, 11 * sc); ctx.fill(); ctx.stroke();
      }
      // palm & wrist cuff
      ctx.beginPath();
      ctx.moveTo(-48 * sc, 6 * sc); ctx.quadraticCurveTo(15 * sc, -14 * sc, 76 * sc, 14 * sc);
      ctx.lineTo(240 * sc, 140 * sc); ctx.lineTo(154 * sc, 232 * sc);
      ctx.lineTo(12 * sc, 94 * sc); ctx.quadraticCurveTo(-36 * sc, 64 * sc, -48 * sc, 6 * sc);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.cuff;
      ctx.beginPath();
      ctx.moveTo(170 * sc, 88 * sc); ctx.lineTo(320 * sc, 200 * sc);
      ctx.lineTo(230 * sc, 296 * sc); ctx.lineTo(100 * sc, 182 * sc);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    };

    // ---------- render smooth wet liquid dry-erase marker strokes ----------
    const paintRun = (ctx, r, t) => {
      if (t < r.ta) return;
      ctx.save();
      ctx.globalCompositeOperation = r.it.blend || 'multiply';
      ctx.globalAlpha = r.it.alpha;
      if (r.solid) {
        const q = sm(cl((t - r.ta) / Math.max(1e-4, r.tb - r.ta)));
        ctx.globalAlpha = r.it.alpha * q;
        ctx.fillStyle = r.it.ink;
        ctx.fill(r._solidPath);
        ctx.restore();
        return;
      }
      if (r._clipPath) ctx.clip(r._clipPath);
      ctx.strokeStyle = r.it.ink;
      ctx.lineWidth = r.st.lw;
      ctx.lineCap = r.it.kind === 'hl' ? 'butt' : 'round';
      ctx.lineJoin = 'round';
      if (r.it.dashed) ctx.setLineDash([r.st.lw * 2.4, r.st.lw * 1.8]);
      let endPt = null;
      if (t >= r.tb) {
        ctx.stroke(r._fullPath);
        endPt = r.st.pts[r.st.pts.length - 1];
      } else {
        const q = cl((t - r.ta) / Math.max(1e-4, r.tb - r.ta));
        const s = q * r.st.L; let k = 0;
        while (k < r.st.pts.length - 1 && r.st.cum[k + 1] < s) k++;
        const a = r.st.pts[k], b = r.st.pts[Math.min(k + 1, r.st.pts.length - 1)];
        const d = r.st.cum[Math.min(k + 1, r.st.pts.length - 1)] - r.st.cum[k], u = d ? (s - r.st.cum[k]) / d : 0;
        endPt = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
        ctx.stroke(strokePath(r.st, 0, k, endPt));
      }
      // Subtle liquid alcohol-ink pooling at start & resting tip (authentic Expo whiteboard marker tell, never chalky!)
      if (r.it.kind === 'ink' && !r.it.dashed && r.st.lw >= 3.8) {
        ctx.fillStyle = r.it.ink;
        ctx.globalAlpha = 0.14;
        const p0 = r.st.pts[0], rad = r.st.lw * 0.46;
        ctx.beginPath(); ctx.arc(p0[0], p0[1], rad, 0, TAU); ctx.fill();
        if (t >= r.tb && endPt) {
          ctx.beginPath(); ctx.arc(endPt[0], endPt[1], rad, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
    };

    // ---------- main canvas & offscreen board layer (for physical eraser masking) ----------
    const main = el('canvas', `left:0;top:0;width:${W0}px;height:${H0}px;z-index:1;pointer-events:none`, F.stage);
    main.width = W0; main.height = H0; main.dataset.motion = 'skip';
    const mx = main.getContext('2d');
    const boardLayer = document.createElement('canvas'); boardLayer.width = W0; boardLayer.height = H0;
    const bx = boardLayer.getContext('2d');
    F.blurBase(1); // sharp hand & marker strokes without double-vision ghosting

    F.add((t) => {
      boardBg ??= buildBoardBg();
      mx.setTransform(1, 0, 0, 1, 0, 0);
      mx.drawImage(boardBg, 0, 0);

      const cam = camAt(t), k2 = cam.z * U, tx = W0 / 2 - cam.x * k2, ty = H0 / 2 - cam.y * k2;

      // Determine active board & whether a wipe is happening right now
      let activeBoard = 0, activeWipe = null;
      for (const w of wipes) {
        if (t >= w.at + w.dur) activeBoard = w.board + 1;
        else if (t >= w.at) { activeBoard = w.board; activeWipe = w; break; }
      }

      // Draw faint ghosting of the most recently wiped board (authentic dry-erase residue!)
      const lastWiped = wipes.filter((w) => t >= w.at + w.dur).pop();
      if (lastWiped && lastWiped.ghost > 0) {
        const age = t - (lastWiped.at + lastWiped.dur), gAlpha = 0.042 * lastWiped.ghost * cl(1 - age / 14, 0.25, 1);
        bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, W0, H0);
        bx.setTransform(k2, 0, 0, k2, tx, ty);
        for (const r of allRuns) if (r.board === lastWiped.board) paintRun(bx, r, lastWiped.at);
        mx.save(); mx.globalAlpha = gAlpha; mx.filter = `blur(${F.px(1.6)}px)`; mx.drawImage(boardLayer, 0, 0); mx.restore();
      }

      // Render current board's photos + marker strokes onto offscreen layer (so eraser can physically mask it!)
      bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, W0, H0);
      bx.setTransform(k2, 0, 0, k2, tx, ty);

      for (const ph of photos) {
        if (ph.board !== activeBoard || t < ph.at || !ph.img.complete || !ph.img.naturalWidth) continue;
        const q = sm(cl((t - ph.at) / ph.dur)), sc = lerp(1.08, 1, q);
        bx.save(); bx.translate(ph.x, ph.y); bx.rotate(ph.rot); bx.scale(sc, sc); bx.globalAlpha = q;
        bx.shadowColor = 'rgba(0,0,0,0.18)'; bx.shadowBlur = 14; bx.shadowOffsetY = 6;
        bx.fillStyle = '#ffffff'; bx.fillRect(-ph.w / 2 - 8, -ph.h / 2 - 8, ph.w + 16, ph.h + 16);
        bx.shadowColor = 'transparent';
        bx.drawImage(ph.img, -ph.w / 2, -ph.h / 2, ph.w, ph.h);
        // round whiteboard magnet at top centre
        bx.fillStyle = ph.magnet; bx.strokeStyle = '#1f242c'; bx.lineWidth = 3;
        bx.beginPath(); bx.arc(0, -ph.h / 2 - 4, 15, 0, TAU); bx.fill(); bx.stroke();
        bx.fillStyle = 'rgba(255,255,255,0.45)'; bx.beginPath(); bx.arc(-4, -ph.h / 2 - 8, 5, 0, TAU); bx.fill();
        bx.restore();
      }

      for (const r of allRuns) {
        if (r.board !== activeBoard) continue;
        if (r.ta > t) break;
        paintRun(bx, r, t);
      }

      // If eraser is wiping right now, carve out the swept path using destination-out!
      let erPos = null;
      if (activeWipe) {
        const q = cl((t - activeWipe.at) / activeWipe.dur);
        const steps = 42, curStep = Math.floor(q * steps);
        bx.save();
        bx.setTransform(1, 0, 0, 1, 0, 0);
        bx.globalCompositeOperation = 'destination-out';
        bx.lineCap = 'round'; bx.lineJoin = 'round';
        bx.lineWidth = H0 * 0.44;
        bx.strokeStyle = 'rgba(0,0,0,0.97)';
        bx.beginPath();
        for (let i = 0; i <= curStep; i++) {
          const p = eraserPosAt(activeWipe, (i / steps));
          if (i === 0) bx.moveTo(p.x, p.y); else bx.lineTo(p.x, p.y);
        }
        erPos = eraserPosAt(activeWipe, q);
        bx.lineTo(erPos.x, erPos.y);
        bx.stroke();
        bx.restore();
      }

      mx.setTransform(1, 0, 0, 1, 0, 0);
      mx.drawImage(boardLayer, 0, 0);

      // Hand/pen & physical eraser are OFF by default (opt-in with hand: true)
      const showHand = opt.hand === true;
      if (erPos) {
        if (showHand) drawEraser(mx, erPos.x, erPos.y, erPos.ang);
        else {
          // Subtle soft dry-erase cloth sheen along the wiping front (clean, physical, no floating hand!)
          mx.save();
          const wg = mx.createRadialGradient(erPos.x, erPos.y, F.px(10), erPos.x, erPos.y, F.px(190));
          wg.addColorStop(0, 'rgba(255,255,255,0.52)');
          wg.addColorStop(0.6, 'rgba(232,238,245,0.22)');
          wg.addColorStop(1, 'rgba(232,238,245,0)');
          mx.fillStyle = wg;
          mx.beginPath(); mx.arc(erPos.x, erPos.y, F.px(190), 0, TAU); mx.fill();
          mx.restore();
        }
      } else if (showHand) {
        const tip = penAt(t);
        if (tip) {
          const sx = (tip.x - cam.x) * k2 + W0 / 2, sy = (tip.y - cam.y) * k2 + H0 / 2;
          let px = sx, py = sy, lift = tip.lift ?? 0, vis = true;
          if (tip.before) {
            const q = sm(1 - tip.q / 0.7);
            if (tip.q > 0.7) vis = false;
            px = lerp(W0 * 1.15, sx, q); py = lerp(H0 * 1.18, sy, q); lift = 1 - q * 0.7;
          } else if (tip.after) {
            const q = sm(cl(tip.q / 0.75));
            px = lerp(sx, W0 * 1.18, q); py = lerp(sy, H0 * 1.22, q); lift = 0.3 + q * 0.7;
            if (q >= 1) vis = false;
          } else if (tip.rest) {
            px = lerp(sx, Math.min(W0 * 1.16, sx + W0 * 0.28), tip.rest);
            py = lerp(sy, Math.min(H0 * 1.18, sy + H0 * 0.32), tip.rest);
            if (tip.rest >= 0.99) vis = false;
          }
          if (vis) drawHandMarker(mx, px, py, t, lift, tip.ink, tip.kind === 'hl');
        }
      }
    });

    // ---------- captions (clean dark marker-friendly captions with enamel halo) ----------
    if (F.T && F.voiced && !F.caps && opt.captions !== false) {
      const co = opt.captions || {};
      const segs = window.EV.captionSegments(F.T, co.max ?? (PT ? 13 : 22));
      const size = F.px(co.size ?? (PT ? 44 : 40));
      const top = co.top ?? (PT ? H0 * 0.80 : H0 * 0.875);
      const box = el('div', `left:0;right:0;top:${top}px;text-align:center;z-index:880;pointer-events:none;display:none`, F.stage);
      const sp = el('span', `position:relative;display:inline-block;max-width:${W0 * 0.86}px;color:${C.ink};font:700 ${Math.round(size * 10) / 10}px/1.35 ${F.theme.fonts.sans};letter-spacing:.03em;paint-order:stroke fill;-webkit-text-stroke:${Math.round(F.px(10))}px ${C.board}`, box);
      F.add((t) => { const c = segs.find((x) => t >= x.start && t < x.end); set(box, { display: c ? '' : 'none' }); if (c && sp.textContent !== c.text) sp.textContent = c.text; });
      for (const c of segs) { F.appear(c.start); F.appear(c.end); }
      F.caps = segs;
    }

    // ---------- prep & lint ----------
    F.prep(async () => {
      await Promise.all([...pendingChars].map(loadStrokes));
      for (const T of texts) layText(T);
      finalize();
    });

    F.addLint(() => {
      const out = lintNotes.map((x) => ({ level: 'warn', t: x.t, src: '', what: x.what, msg: x.msg }));
      if (!allRuns.length) {
        out.push({ level: 'error', t: 0, src: '', what: L10N('没有画面', 'nothing drawn'), msg: L10N('马克笔什么也没画：用 M.draw(组, { line | at }) 安排绘制时间', 'The marker drew nothing: schedule parts with M.draw(group, { line | at })') });
        return out;
      }
      // check pen out of frame
      let outS = [], tot = 0;
      for (let t = allRuns[0].ta; t <= allRuns[allRuns.length - 1].tb; t += 1 / 12) {
        const tip = rawTipAt(t);
        if (!tip || !tip.down) continue;
        const [sx, sy] = M.toScreen(tip.x, tip.y, t);
        if (sx < 0 || sx > W0 || sy < 0 || sy > H0) {
          tot += 1 / 12;
          if (!outS.length || t - outS[outS.length - 1] > 1) outS.push(t);
        }
      }
      if (outS.length) out.push({ level: 'warn', t: outS[0], src: '', what: L10N('笔出了画面', 'marker out of frame'), msg: L10N(`笔尖有 ${tot.toFixed(1)} 秒在画面外（从 ${outS[0].toFixed(1)} 秒起）`, `Marker tip is off-frame for ${tot.toFixed(1)} s (from ${outS[0].toFixed(1)} s)`) });
      return out;
    });

    return M;
  };
})();
