// impressionist.js: impressionist impasto oil painting (印象派油画), one of bb-video's visual styles (style notes in styles/impressionist/STYLE.md). Load after promo.js.
// One frame: thick, opaque hog-bristle oil brushstrokes laid onto primed woven linen canvas (never transparent watercolour washes).
// Every individual dab mixes two pigments on the brush, shows fine bristle grooves, and carries a subtle 3D impasto highlight + cast shadow.
// Shadows are painted in luminous cobalt blue and violet rather than black (broken colour / optical mixing). Strokes paint on live alla prima,
// water shimmers horizontally, fields sway, skies swirl, and light can shift continuously from dawn mist to golden sun to starry cobalt night.
// Every frame is a pure function of t (Canvas 2D, zero third-party animation libraries).
//
//   const I = PROMO.impressionist(F, { palette: 'sunrise' | 'meadow' | 'starry' | 'lilies', seed, weave: 1, captions })
//   World units: 1 unit = 1 px of a 1080-short-side frame at zoom 1. y grows downward; (0, 0) is the centre of the canvas.
//   SCENES   I.scene(name, { palette, at, dur, trans: 'knife' | 'fade' }) — switch to a new canvas with a palette-knife oil sweep
//   PAINT    I.sky · I.sun · I.water · I.hills · I.haystack · I.boat · I.cathedral · I.cypress · I.lily · I.stars · I.field · I.strokes
//   INFO     I.swatches (thick squeezed oil-paint daubs) · I.compare (side-by-side colour study cards) · I.bars (palette-knife impasto bars)
//   TYPE     I.title (gallery serif title) · I.plaque (museum exhibition caption plate)
//   CAMERA   I.cam(t, { x, y, z }) · I.L(landscape, portrait, square)
// Sounds the runtime emits (styles/impressionist/sound.js): dab, knife, brush, chime.
(function () {
  const P = window.PROMO;
  const L10N = (P && P.M) || ((zh, en) => (/^zh/i.test(document.documentElement.lang || '') ? zh : en));
  if (!P) throw new Error(L10N('impressionist.js 要在 promo.js 之后加载', 'impressionist.js must load after promo.js'));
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

  // ---------- Impressionist oil palettes (broken colour: warm light vs cobalt/violet shadow — never pure black!) ----------
  const PALS = {
    sunrise: {
      ground: '#cbbca4',
      sky: ['#5c768d', '#7b93a8', '#a6aeb8', '#d9b59a', '#eb9c6c'],
      water: ['#3c5870', '#506f87', '#6c879c', '#8e9ea8', '#c89b7e'],
      sun: '#ff5d2e', sunCore: '#ffcf5c', halo: '#f59858',
      dark: '#203248', shadow: '#354970', violet: '#5e5a85',
      warm: '#e88b4f', gold: '#f4c658', cream: '#f8edd8', green: '#4f7a68',
      ink: '#1d2738', plaque: '#f6efe2',
    },
    meadow: {
      ground: '#d4c3a3',
      sky: ['#3e7ec4', '#66a4dc', '#9bc6e8', '#d9e6ec', '#f6eccf'],
      water: ['#3469a6', '#4c88c4', '#75acd6'],
      sun: '#ffd84d', sunCore: '#fff6c4', halo: '#f7c552',
      dark: '#253558', shadow: '#3a4b8c', violet: '#64549c',
      warm: '#e66c38', gold: '#f2b830', cream: '#fcf3d9', green: '#5c8f3c',
      grass: ['#3e6e34', '#5c8f3c', '#88ad44', '#c2be4a', '#e8a838'],
      poppy: '#e03c2c',
      ink: '#1f2842', plaque: '#f7f0e1',
    },
    starry: {
      ground: '#26304a',
      sky: ['#14214d', '#1d3678', '#2954a3', '#3b79bd', '#6aa9c9'],
      water: ['#162654', '#223e7d', '#3461a3'],
      sun: '#ffcf38', sunCore: '#fff6b8', halo: '#f2b134',
      dark: '#111a36', shadow: '#1c2b59', violet: '#4b4585',
      warm: '#eb8f34', gold: '#f7d046', cream: '#faf0ca', green: '#29524c',
      ink: '#141c33', plaque: '#f4ecdc',
    },
    lilies: {
      ground: '#3b525c',
      sky: ['#385c75', '#4f7d8f', '#729e9c', '#9eb8a8'],
      water: ['#1e4359', '#2b5c6e', '#3c787e', '#598d88', '#6e6a9c'],
      sun: '#f7d774', sunCore: '#fff4c9', halo: '#f2b872',
      dark: '#193242', shadow: '#2d3f6b', violet: '#786aa8',
      warm: '#e87a8c', gold: '#f2c95e', cream: '#faf2e1', green: '#4f8a52',
      ink: '#1b2b38', plaque: '#f6efe2',
    },
  };

  P.impressionist = function impressionist(F, opt = {}) {
    const W0 = F.W, H0 = F.H, PT = F.portrait, SQ = W0 === H0, U = F.u;
    const seed0 = hashS(opt.seed ?? document.title ?? 'impressionist');
    const I = { opt, mix: mixHex, PALS };
    I.L = (l, p, s) => (SQ ? (s !== undefined ? s : l) : PT ? (p !== undefined ? p : l) : l);
    const FONT_SERIF = (opt.fonts && opt.fonts.serif) || '"Cormorant Garamond", "Playfair Display", "Noto Serif SC", Georgia, serif';
    const FONT_SANS = (opt.fonts && opt.fonts.sans) || '"Inter", "PingFang SC", sans-serif';

    const scenes = [];
    const camKeys = [];
    const domNodes = [];

    const mkScene = (name, o = {}) => {
      const palName = o.palette ?? opt.palette ?? 'sunrise';
      const pal = { ...(PALS[palName] || PALS.sunrise), ...(o.colors || {}) };
      const sc = {
        name,
        pal,
        at: o.at ?? 0,
        transDur: o.transDur ?? 0.85,
        trans: o.trans ?? 'knife',
        dabs: [],       // individual impasto brushstrokes
        overlays: [],   // custom painterly canvas callbacks (e.g. compare cards, labels)
        lightShift: o.lightShift ?? null, // optional { from, to, start, end }
        seed: mix32(seed0 ^ hashS(name) ^ (scenes.length * 997)),
        id: scenes.length,
      };
      scenes.push(sc);
      if (sc.id > 0) {
        F.transition(sc.at, sc.at + sc.transDur);
        F.live(sc.at, sc.at + sc.transDur);
        F.sfx(sc.at, 'knife', 0.55, { dur: sc.transDur, keep: true });
      }
      return sc;
    };

    let cur = mkScene(opt.name ?? 's0', { palette: opt.palette ?? 'sunrise', at: 0 });
    I.colors = cur.pal;

    I.scene = (name, o = {}) => {
      cur = mkScene(name, o);
      I.colors = cur.pal;
      return cur;
    };

    // ---------- add a textured hog-bristle impasto dab ----------
    const addDab = (sc, d) => {
      // d: { x, y, len, w, ang, c1, c2, z, at, dur, motion, amp, freq, phase, lift, shiftTo, shiftStart, shiftEnd }
      sc.dabs.push({
        x: d.x, y: d.y,
        len: d.len ?? 46,
        w: d.w ?? 16,
        ang: d.ang ?? 0,
        bend: d.bend ?? 0,
        c1: d.c1,
        c2: d.c2 ?? d.c1,
        z: d.z ?? 0,
        at: d.at ?? sc.at,
        dur: d.dur ?? 0.35,
        alpha: d.alpha ?? 0.96,
        motion: d.motion ?? null, // 'shimmer' | 'sway' | 'swirl' | 'breathe' | 'drift'
        amp: d.amp ?? 1,
        freq: d.freq ?? 1,
        phase: d.phase ?? rnd(sc.seed, sc.dabs.length),
        cx: d.cx ?? d.x,
        cy: d.cy ?? d.y,
        shiftTo: d.shiftTo ?? null,
        shiftStart: d.shiftStart ?? 0,
        shiftEnd: d.shiftEnd ?? 1,
        seed: mix32(sc.seed ^ (sc.dabs.length * 2654435761)),
        order: sc.dabs.length,
      });
    };

    // ---------- woven linen oil-canvas ground texture (cached per ground colour) ----------
    const weaveCache = new Map();
    const getWeavePat = (ctx, groundHex) => {
      if (weaveCache.has(groundHex)) return weaveCache.get(groundHex);
      const N = 256, c = document.createElement('canvas'); c.width = c.height = N;
      const x = c.getContext('2d'), R = rngOf(seed0 ^ hashS(groundHex));
      x.fillStyle = groundHex;
      x.fillRect(0, 0, N, N);
      // linen warp & weft threads
      for (let i = 0; i < N; i += 4) {
        const a1 = 0.035 + R() * 0.03, a2 = 0.03 + R() * 0.03;
        x.fillStyle = `rgba(255,248,235,${a1})`; x.fillRect(0, i, N, 1.5);
        x.fillStyle = `rgba(38,28,18,${a2})`; x.fillRect(0, i + 2, N, 1.2);
        x.fillStyle = `rgba(255,248,235,${a1 * 0.85})`; x.fillRect(i, 0, 1.5, N);
        x.fillStyle = `rgba(38,28,18,${a2 * 0.85})`; x.fillRect(i + 2, 0, 1.2, N);
      }
      // subtle warm gesso brush mottling
      for (let i = 0; i < 180; i++) {
        x.fillStyle = R() < 0.5 ? 'rgba(255,250,240,0.04)' : 'rgba(60,42,24,0.035)';
        x.beginPath(); x.ellipse(R() * N, R() * N, 8 + R() * 20, 3 + R() * 8, R() * TAU, 0, TAU); x.fill();
      }
      const pat = ctx.createPattern(c, 'repeat');
      weaveCache.set(groundHex, pat);
      return pat;
    };

    // ---------- render one sculptural hog-bristle impasto oil dab ----------
    const drawDab = (ctx, d, t, sc) => {
      if (t < d.at) return;
      const q = sm(cl((t - d.at) / Math.max(0.04, d.dur)));
      if (q <= 0.001) return;

      let x = d.x, y = d.y, ang = d.ang, len = d.len * lerp(0.25, 1, q), w = d.w * lerp(0.55, 1, q);
      // living brushstrokes (subtle, calm, deterministic pure function of t)
      if (d.motion === 'shimmer') {
        const ph = (t * 1.4 * d.freq + d.phase * TAU);
        x += Math.sin(ph) * 4.5 * d.amp;
        len *= 1 + Math.sin(ph * 1.3) * 0.08 * d.amp;
      } else if (d.motion === 'sway') {
        const ph = t * 1.1 * d.freq + d.phase * TAU;
        ang += Math.sin(ph) * 0.06 * d.amp;
        x += Math.sin(ph) * 3.0 * d.amp;
      } else if (d.motion === 'swirl') {
        const ph = t * 0.65 * d.freq + d.phase * TAU;
        x += Math.cos(ph) * 5 * d.amp;
        y += Math.sin(ph) * 3.5 * d.amp;
        ang += Math.sin(ph) * 0.05 * d.amp;
      } else if (d.motion === 'breathe') {
        const s = 1 + Math.sin(t * 1.5 * d.freq + d.phase * TAU) * 0.055 * d.amp;
        len *= s; w *= s;
      } else if (d.motion === 'drift') {
        x += (t - d.at) * 8 * d.amp;
      }

      // Dynamic Impressionist light shift (e.g. dawn → noon → sunset → starry night!)
      let c1 = d.c1, c2 = d.c2;
      if (d.shiftTo) {
        const sq = sm(cl((t - d.shiftStart) / Math.max(0.1, d.shiftEnd - d.shiftStart)));
        if (sq > 0) {
          c1 = mixHex(c1, d.shiftTo[0] || d.shiftTo, sq);
          c2 = mixHex(c2, d.shiftTo[1] || d.shiftTo[0] || d.shiftTo, sq);
        }
      }

      const hl = len * 0.5, hw = w * 0.5, bnd = d.bend;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.globalAlpha = d.alpha * cl(q * 1.35);

      // Helper for tapered organic bristle silhouette
      const traceBody = (ox = 0, oy = 0, sW = 1) => {
        const r = hw * sW;
        ctx.beginPath();
        ctx.moveTo(-hl + ox, oy + bnd * 0.25);
        ctx.quadraticCurveTo(ox, -r * 1.15 + oy + bnd, hl + ox, -r * 0.42 + oy);
        ctx.quadraticCurveTo(hl + r * 0.45 + ox, oy, hl + ox, r * 0.42 + oy);
        ctx.quadraticCurveTo(ox, r * 1.15 + oy + bnd, -hl + ox, oy + bnd * 0.25);
        ctx.closePath();
      };

      // 1. Subtle 3D impasto cast shadow on lower-right ridge (gives physical oil-paint thickness!)
      ctx.fillStyle = rgba(sc.pal.dark, 0.24);
      traceBody(2.2, 2.8, 0.98);
      ctx.fill();

      // 2. Main dual-pigment loaded brush body (wet-on-wet colour streak along stroke)
      if (c1 !== c2) {
        const g = ctx.createLinearGradient(-hl, -hw * 0.3, hl, hw * 0.3);
        g.addColorStop(0, c1);
        g.addColorStop(0.55, mixHex(c1, c2, 0.48));
        g.addColorStop(1, c2);
        ctx.fillStyle = g;
      } else {
        ctx.fillStyle = c1;
      }
      traceBody(0, 0, 1);
      ctx.fill();

      // 3. Hog-bristle pigment grooves & sunlit top-left impasto highlight ridge
      ctx.lineCap = 'round';
      const darkGroove = mixHex(c1, sc.pal.dark, 0.35);
      const lightRidge = mixHex(c2, '#fff8e6', 0.42);
      ctx.strokeStyle = rgba(darkGroove, 0.34);
      ctx.lineWidth = Math.max(1.2, w * 0.11);
      ctx.beginPath();
      ctx.moveTo(-hl * 0.72, hw * 0.28);
      ctx.quadraticCurveTo(0, hw * 0.22 + bnd * 0.7, hl * 0.78, hw * 0.16);
      ctx.stroke();

      ctx.strokeStyle = rgba(lightRidge, 0.36);
      ctx.lineWidth = Math.max(1.3, w * 0.14);
      ctx.beginPath();
      ctx.moveTo(-hl * 0.68, -hw * 0.34);
      ctx.quadraticCurveTo(0, -hw * 0.42 + bnd * 0.7, hl * 0.74, -hw * 0.22);
      ctx.stroke();

      ctx.restore();
    };

    // ---------- Painterly Scene Factories (build whole canvases out of rich impasto brushstrokes!) ----------

    // 1. Sky: sweeping Impressionist sky currents (or Van Gogh swirling vortices when swirl > 0!)
    I.sky = (o = {}) => {
      const sc = cur, R = rngOf(sc.seed ^ 0x111 ^ Math.round((o.y0 ?? -560) * 7));
      const y0 = o.y0 ?? -560, y1 = o.y1 ?? 120, x0 = o.x0 ?? -1000, x1 = o.x1 ?? 1000;
      const cols = o.colors ?? sc.pal.sky, shiftCols = o.shiftColors ?? null;
      const stepX = o.stepX ?? 58, stepY = o.stepY ?? 28, swirl = o.swirl ?? 0;
      const tA = o.at ?? sc.at, dur = o.dur ?? 1.6;
      const vortices = o.vortices ?? [[-320, -240, 260, 1], [260, -190, 240, -1]];

      for (let y = y0; y <= y1; y += stepY) {
        const fy = cl((y - y0) / Math.max(1, y1 - y0));
        const ci = fy * (cols.length - 1), i0 = Math.floor(ci), i1 = Math.min(cols.length - 1, i0 + 1), fr = ci - i0;
        const baseC = mixHex(cols[i0], cols[i1], fr);
        const shiftC = shiftCols ? (() => { const s2 = fy * (shiftCols.length - 1), a0 = Math.floor(s2), a1 = Math.min(shiftCols.length - 1, a0 + 1); return mixHex(shiftCols[a0], shiftCols[a1], s2 - a0); })() : null;

        for (let x = x0; x <= x1; x += stepX) {
          const px = x + (R() - 0.5) * stepX * 0.85, py = y + (R() - 0.5) * stepY * 0.85;
          let ang = (noise1(sc.seed + 13, px * 0.002 + py * 0.003) * 0.22);
          if (swirl > 0) {
            let vx = 1, vy = Math.sin(px * 0.005) * 0.3;
            for (const [cx, cy, rad, dir] of vortices) {
              const dx = px - cx, dy = py - cy, dist = Math.hypot(dx, dy) + 1;
              const pull = Math.exp(-(dist * dist) / (rad * rad * 1.4)) * swirl * 2.6;
              vx += (-dy / dist) * dir * pull;
              vy += (dx / dist) * dir * pull;
            }
            ang = Math.atan2(vy, vx);
          }
          // broken colour variation: slight warm/cool companion dab
          const alt = R() < 0.28 ? sc.pal.cream : R() < 0.5 ? cols[Math.max(0, i0 - 1)] : cols[i1];
          const c1 = mixHex(baseC, alt, R() * 0.28);
          const c2 = mixHex(baseC, cols[i1], 0.2 + R() * 0.3);
          const orderQ = cl((px - x0) / (x1 - x0) * 0.55 + fy * 0.3 + R() * 0.15);
          addDab(sc, {
            x: px, y: py,
            len: stepX * (1.28 + R() * 0.55),
            w: stepY * (0.95 + R() * 0.42),
            ang,
            bend: (R() - 0.5) * (swirl > 0 ? 11 : 4),
            c1, c2,
            z: o.z ?? -10,
            at: tA + orderQ * dur * 0.78,
            dur: 0.28 + R() * 0.22,
            motion: swirl > 0 ? 'swirl' : 'sway',
            amp: swirl > 0 ? 0.9 : 0.35,
            freq: 0.55 + R() * 0.45,
            shiftTo: shiftC ? [shiftC, mixHex(shiftC, sc.pal.cream, 0.15)] : null,
            shiftStart: o.shiftStart ?? 0,
            shiftEnd: o.shiftEnd ?? 1,
          });
        }
      }
      F.info('painting', tA, F.duration, { group: sc.name });
      F.live(tA, tA + dur);
      F.sfx(tA, 'brush', 0.24, { dur: Math.min(1.2, dur) });
    };

    // 2. Luminous Sun or Moon with lush overlapping glowing impasto halo dabs
    I.sun = (o = {}) => {
      const sc = cur, R = rngOf(sc.seed ^ 0x222 ^ Math.round((o.x ?? 0) * 13));
      const { x = 0, y = -180, r = 68 } = o;
      const core = o.core ?? sc.pal.sunCore, sunC = o.color ?? sc.pal.sun, halo = o.halo ?? sc.pal.halo;
      const tA = o.at ?? sc.at + 0.4, dur = o.dur ?? 1.1;
      // lush overlapping radial impasto glow (never thin separated rings!)
      const rings = o.rings ?? 4;
      for (let ri = rings; ri >= 1; ri--) {
        const rr = r * (0.82 + ri * 0.36), n = Math.round((TAU * rr) / 26);
        const col = mixHex(halo, sc.pal.sky[sc.pal.sky.length - 1], ((ri - 1) / rings) * 0.48);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + ri * 0.37 + (R() - 0.5) * 0.2;
          const rJit = rr + (R() - 0.5) * r * 0.24;
          addDab(sc, {
            x: x + Math.cos(a) * rJit, y: y + Math.sin(a) * rJit,
            len: 44 + R() * 24, w: 22 + R() * 10,
            ang: a + Math.PI / 2 + (R() - 0.5) * 0.2, bend: -5,
            c1: col, c2: mixHex(col, core, 0.38),
            z: (o.z ?? -5) - ri * 0.1,
            at: tA + (ri / (rings + 1)) * dur * 0.55 + R() * 0.15,
            dur: 0.32, alpha: 0.72 - ri * 0.11,
            motion: 'breathe', amp: 0.75, freq: 0.7 + R() * 0.4,
          });
        }
      }
      // glowing sun disk itself (thick glowing impasto spiral!)
      for (let i = 0; i < 34; i++) {
        const rad = Math.sqrt(i / 34) * r * 0.92, a = i * 2.39996;
        const c = mixHex(core, sunC, (rad / r) * 0.85);
        addDab(sc, {
          x: x + Math.cos(a) * rad, y: y + Math.sin(a) * rad,
          len: 32 + (1 - rad / r) * 20, w: 20 + R() * 7,
          ang: a + Math.PI / 2, bend: -3,
          c1: c, c2: mixHex(c, core, 0.38),
          z: (o.z ?? -4) + 0.2,
          at: tA + (i / 34) * dur * 0.55,
          dur: 0.26, motion: 'breathe', amp: 0.55,
        });
      }
      F.sfx(tA, 'dab', 0.32);
    };

    // 3. Shimmering Impressionist Water (horizontal broken-colour dabs + sparkling sun reflection column!)
    I.water = (o = {}) => {
      const sc = cur, R = rngOf(sc.seed ^ 0x333);
      const y0 = o.y0 ?? 60, y1 = o.y1 ?? 560, x0 = o.x0 ?? -1000, x1 = o.x1 ?? 1000;
      const cols = o.colors ?? sc.pal.water, sunX = o.sunX, sunC = o.sunColor ?? sc.pal.sun, sunCore = o.sunCore ?? sc.pal.sunCore;
      const tA = o.at ?? sc.at + 0.3, dur = o.dur ?? 1.6;
      const rows = o.rows ?? 22;
      for (let r = 0; r < rows; r++) {
        const fy = r / Math.max(1, rows - 1), y = lerp(y0, y1, fy);
        const stepX = lerp(46, 86, fy), wDab = lerp(13, 24, fy);
        const ci = fy * (cols.length - 1), i0 = Math.floor(ci), i1 = Math.min(cols.length - 1, i0 + 1);
        const baseC = mixHex(cols[i0], cols[i1], ci - i0);
        for (let x = x0; x <= x1; x += stepX) {
          const px = x + (R() - 0.5) * stepX * 0.7, py = y + (R() - 0.5) * 8;
          let c1 = mixHex(baseC, R() < 0.35 ? sc.pal.violet : cols[i1], R() * 0.32);
          let c2 = mixHex(baseC, sc.pal.cream, R() * 0.16);
          let z = (o.z ?? -4) + fy * 0.5;
          // shimmering broken-colour sun reflection column (signature Monet effect!)
          if (sunX !== undefined) {
            const spread = lerp(65, 220, fy);
            const dist = Math.abs(px - sunX);
            if (dist < spread && R() < (1 - dist / spread) * 0.85) {
              c1 = mixHex(sunC, sunCore, (1 - dist / spread) * 0.65);
              c2 = mixHex(sunCore, sc.pal.halo, R() * 0.45);
              z += 1.2;
            }
          }
          addDab(sc, {
            x: px, y: py,
            len: stepX * (1.18 + R() * 0.55), w: wDab * (0.85 + R() * 0.35),
            ang: (R() - 0.5) * 0.06, bend: (R() - 0.5) * 2.5,
            c1, c2, z,
            at: tA + (fy * 0.6 + ((px - x0) / (x1 - x0)) * 0.25 + R() * 0.15) * dur * 0.78,
            dur: 0.28,
            motion: 'shimmer', amp: lerp(0.55, 1.35, fy), freq: 0.8 + R() * 0.6,
          });
        }
      }
      F.live(tA, tA + dur);
    };

    // 4. Rolling Impressionist Hills / Sunlit Field (flowing diagonal dabs + optional poppy flowers!)
    I.hills = (o = {}) => {
      const sc = cur, R = rngOf(sc.seed ^ 0x444 ^ Math.round((o.y0 ?? 0) * 11));
      const y0 = o.y0 ?? 100, y1 = o.y1 ?? 560, x0 = o.x0 ?? -1000, x1 = o.x1 ?? 1000;
      const cols = o.colors ?? sc.pal.grass ?? [sc.pal.green, sc.pal.gold, sc.pal.warm];
      const crest = o.crest ?? ((x) => y0 + Math.sin(x * 0.0028 + 0.6) * 58 + Math.cos(x * 0.0014) * 32);
      const tA = o.at ?? sc.at + 0.3, dur = o.dur ?? 1.5;
      const rows = o.rows ?? 16;
      for (let r = 0; r < rows; r++) {
        const fy = r / Math.max(1, rows - 1);
        const stepX = lerp(42, 68, fy);
        for (let x = x0; x <= x1; x += stepX) {
          const topY = crest(x), py = lerp(topY, y1, fy) + (R() - 0.5) * 14;
          const px = x + (R() - 0.5) * stepX * 0.75;
          const slope = Math.atan2(crest(x + 20) - crest(x - 20), 40);
          const ci = Math.floor(R() * cols.length), ci2 = Math.min(cols.length - 1, ci + (R() < 0.5 ? 1 : 0));
          const c1 = cols[ci], c2 = mixHex(cols[ci2], sc.pal.cream, fy < 0.25 ? 0.2 : 0.05);
          addDab(sc, {
            x: px, y: py,
            len: stepX * (1.15 + R() * 0.45), w: lerp(15, 24, fy),
            ang: slope + (R() - 0.5) * 0.35, bend: (R() - 0.5) * 5,
            c1, c2, z: (o.z ?? -2) + fy * 0.6,
            at: tA + (fy * 0.5 + ((px - x0) / (x1 - x0)) * 0.35 + R() * 0.15) * dur * 0.78,
            dur: 0.28, motion: 'sway', amp: 0.75, freq: 0.7 + R() * 0.5,
          });
          // optional Impressionist poppy red accents scattered in sunlit grass!
          if (o.poppies && R() < o.poppies * (0.4 + fy * 0.9)) {
            addDab(sc, {
              x: px + (R() - 0.5) * 20, y: py - 6,
              len: 14 + R() * 10, w: 11 + R() * 6,
              ang: (R() - 0.5) * 0.6,
              c1: sc.pal.poppy || '#e03c2c', c2: sc.pal.warm,
              z: (o.z ?? -2) + fy * 0.6 + 0.4,
              at: tA + dur * 0.7 + R() * 0.25, dur: 0.2,
              motion: 'sway', amp: 1.1, freq: 0.9 + R() * 0.5,
            });
          }
        }
      }
      F.live(tA, tA + dur);
    };

    // 5. Iconic Monet Haystack (dense sculptural golden-amber mound + luminous COBALT BLUE & VIOLET cast shadow!)
    I.haystack = (o = {}) => {
      const sc = cur, R = rngOf(sc.seed ^ 0x555 ^ Math.round((o.x ?? 0) * 9));
      const { x = 0, y = 260, w = 320, h = 250 } = o;
      const tA = o.at ?? sc.at + 0.5, dur = o.dur ?? 1.5;
      const shiftStart = o.shiftStart ?? 1e9, shiftEnd = o.shiftEnd ?? 1e9;
      // 1) Long cast shadow on the ground — painted in LUMINOUS COBALT BLUE & VIOLET broken colour, NEVER black!
      const shDir = o.shadowDir ?? 1, shLen = w * 1.45;
      for (let i = 0; i < 95; i++) {
        const fx = R(), fy = R();
        const sx = x + shDir * (w * 0.14 + fx * shLen), sy = y + (fy - 0.32) * (h * 0.3) * (1 - fx * 0.52);
        const c1 = R() < 0.52 ? sc.pal.shadow : sc.pal.violet;
        const c2 = R() < 0.45 ? '#2d62b8' : '#6f54a8';
        addDab(sc, {
          x: sx, y: sy, len: 46 + R() * 30, w: 18 + R() * 9,
          ang: (R() - 0.5) * 0.14, bend: (R() - 0.5) * 3,
          c1, c2, z: (o.z ?? 1) - 0.4,
          at: tA + 0.3 + fx * dur * 0.5, dur: 0.28,
          shiftTo: o.lightShift ? ['#263278', '#5b3f96'] : null, shiftStart, shiftEnd,
        });
      }
      // 2) Solid impasto underpainting + rich layered straw dabs (zero background bleed-through!)
      for (let row = 0; row < 15; row++) {
        const fy = (row + 0.5) / 15;
        const halfW = fy < 0.52 ? lerp(18, w * 0.54, fy / 0.52) : lerp(w * 0.54, w * 0.46, (fy - 0.52) / 0.48);
        const colsN = Math.max(3, Math.round((halfW * 2) / 24));
        for (let ci = 0; ci < colsN; ci++) {
          const fx = colsN === 1 ? 0 : (ci / (colsN - 1)) * 2 - 1;
          const px = x + fx * halfW + (R() - 0.5) * 14, py = y - h + fy * h + (R() - 0.5) * 10;
          const sunlit = cl((-fx * shDir + 0.35) * 0.92);
          const warmC = R() < 0.45 ? sc.pal.gold : R() < 0.78 ? sc.pal.warm : sc.pal.cream;
          const coolC = R() < 0.5 ? sc.pal.shadow : sc.pal.violet;
          const c1 = mixHex(coolC, warmC, sunlit);
          const c2 = mixHex(c1, sunlit > 0.5 ? sc.pal.cream : '#4568a8', R() * 0.35);
          const ang = fy < 0.52 ? (fx < 0 ? -0.82 : 0.82) + (R() - 0.5) * 0.32 : (R() - 0.5) * 0.4 + Math.PI * 0.5;
          addDab(sc, {
            x: px, y: py, len: 38 + R() * 18, w: 19 + R() * 8,
            ang, bend: (R() - 0.5) * 4,
            c1, c2, z: (o.z ?? 1) + fy * 0.3 + (R() * 0.05),
            at: tA + (1 - fy) * dur * 0.5 + R() * 0.22, dur: 0.26,
            shiftTo: o.lightShift ? (sunlit > 0.5 ? ['#f76b3c', '#ffba49'] : ['#2d3878', '#5e4494']) : null,
            shiftStart, shiftEnd,
          });
        }
      }
      F.info('illustration', tA, F.duration, { group: sc.name });
      F.sfx(tA, 'dab', 0.26);
    };

    // 6. Misty Harbor Silhouette Boat (Impression, Sunrise!)
    I.boat = (o = {}) => {
      const sc = cur, R = rngOf(sc.seed ^ 0x666 ^ Math.round((o.x ?? 0) * 5));
      const { x = -180, y = 210, s = 1 } = o;
      const tA = o.at ?? sc.at + 0.8, dur = o.dur ?? 0.9, col = o.color ?? sc.pal.dark;
      // hull dabs
      for (let i = 0; i < 16; i++) {
        const fx = (i / 15) * 2 - 1;
        addDab(sc, {
          x: x + fx * 64 * s, y: y + (1 - fx * fx) * 14 * s,
          len: 30 * s, w: 13 * s, ang: -fx * 0.22,
          c1: col, c2: sc.pal.shadow, z: (o.z ?? 2),
          at: tA + (i / 16) * dur * 0.5, dur: 0.24, motion: 'shimmer', amp: 0.35,
        });
      }
      // oarsman silhouette
      for (let i = 0; i < 6; i++) {
        addDab(sc, {
          x: x - 6 * s + (R() - 0.5) * 8 * s, y: y - (10 + i * 11) * s,
          len: 20 * s, w: 12 * s, ang: Math.PI * 0.5 + (R() - 0.5) * 0.2,
          c1: col, c2: sc.pal.violet, z: (o.z ?? 2) + 0.1,
          at: tA + dur * 0.45 + i * 0.04, dur: 0.22, motion: 'shimmer', amp: 0.25,
        });
      }
      // oar & dark water ripples beneath boat
      addDab(sc, { x: x + 22 * s, y: y + 6 * s, len: 74 * s, w: 6 * s, ang: 0.55, c1: col, c2: sc.pal.shadow, z: (o.z ?? 2) + 0.15, at: tA + dur * 0.65, dur: 0.24 });
      for (let i = 0; i < 8; i++) {
        addDab(sc, {
          x: x + (R() - 0.5) * 90 * s, y: y + (24 + i * 10) * s,
          len: (52 - i * 4) * s, w: 10 * s, ang: 0,
          c1: sc.pal.shadow, c2: col, alpha: 0.72, z: (o.z ?? 2) - 0.2,
          at: tA + dur * 0.55 + i * 0.04, dur: 0.24, motion: 'shimmer', amp: 0.9,
        });
      }
    };

    // 7. Rouen Cathedral Facade (solid luminous impasto Gothic stonework shifting from gold to starry cobalt!)
    I.cathedral = (o = {}) => {
      const sc = cur, R = rngOf(sc.seed ^ 0x777);
      const { x = 0, y = 320, w = 380, h = 520 } = o;
      const tA = o.at ?? sc.at + 0.3, dur = o.dur ?? 1.8;
      const shiftStart = o.shiftStart ?? 1e9, shiftEnd = o.shiftEnd ?? 1e9;
      const inFacade = (px, py) => {
        const dx = (px - x) / (w * 0.5), fy = (y - py) / h;
        if (fy < 0 || fy > 1 || Math.abs(dx) > 1) return false;
        if (fy < 0.58) return true;
        if (dx < -0.32 && fy < 0.88 - Math.max(0, Math.abs(dx + 0.66) - 0.14) * 0.7) return true; // left Gothic tower
        if (dx > 0.32 && fy < 0.98 - Math.max(0, Math.abs(dx - 0.66) - 0.08) * 1.1) return true; // taller right spire
        if (Math.abs(dx) < 0.34 && fy < 0.78 - Math.abs(dx) * 0.62) return true; // central gable
        return false;
      };
      // Dense overlapping criss-cross masonry impasto dabs (solid stone mass, never sparse vertical stripes!)
      for (let py = y - h; py <= y; py += 16) {
        for (let px = x - w * 0.5; px <= x + w * 0.5; px += 18) {
          if (!inFacade(px, py)) continue;
          const dx = (px - x) / (w * 0.5), fy = (y - py) / h;
          const sunlit = cl((0.52 - dx * 0.52) + fy * 0.18);
          const inRose = Math.hypot(px - x, py - (y - h * 0.44)) < w * 0.13;
          const inPortal = Math.abs(px - x) < w * 0.16 && fy < 0.25 - Math.abs(dx) * 0.35;
          const inSideArch = Math.abs(Math.abs(dx) - 0.66) < 0.14 && fy < 0.18;
          const isOpening = inRose || inPortal || inSideArch;
          const cDawn = isOpening ? sc.pal.dark : mixHex(sc.pal.shadow, sc.pal.cream, sunlit * 0.85);
          const cGold = isOpening ? '#283268' : mixHex('#7c6099', '#ffd473', sunlit);
          const cNight = inRose ? '#ffd859' : isOpening ? '#111a3b' : mixHex('#233875', '#769ad6', sunlit * 0.78);
          addDab(sc, {
            x: px + (R() - 0.5) * 9, y: py + (R() - 0.5) * 9,
            len: 30 + R() * 14, w: 18 + R() * 6,
            ang: (R() < 0.65 ? Math.PI * 0.5 : 0) + (R() - 0.5) * 0.28,
            c1: o.startGold ? cGold : cDawn,
            c2: mixHex(o.startGold ? cGold : cDawn, sc.pal.warm, sunlit * 0.32),
            z: (o.z ?? 1) + (isOpening ? 0.6 : R() * 0.1),
            at: tA + fy * dur * 0.55 + R() * 0.22, dur: 0.28,
            shiftTo: o.lightShift ? [cNight, mixHex(cNight, '#ffd859', inRose ? 0.9 : 0.18)] : null,
            shiftStart, shiftEnd,
          });
        }
      }
      F.info('illustration', tA, F.duration, { group: sc.name });
      F.sfx(tA, 'brush', 0.28, { dur: 1.0 });
    };

    // 8. Van Gogh Swirling Stars (lush glowing overlapping impasto starbursts!)
    I.stars = (o = {}) => {
      const sc = cur, R = rngOf(sc.seed ^ 0x888);
      const list = o.list ?? [[-520, -290, 48], [-120, -320, 38], [320, -260, 56], [620, -320, 42]];
      const tA = o.at ?? sc.at + 0.5, dur = o.dur ?? 1.4;
      list.forEach(([sx, sy, sr], idx) => {
        const t0 = tA + (idx / list.length) * dur * 0.5;
        for (let ring = 3; ring >= 1; ring--) {
          const rr = sr * (0.42 + ring * 0.34), n = Math.round((TAU * rr) / 18);
          for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU + ring * 0.4 + (R() - 0.5) * 0.2;
            const rJ = rr + (R() - 0.5) * 8;
            addDab(sc, {
              x: sx + Math.cos(a) * rJ, y: sy + Math.sin(a) * rJ,
              len: 26 + R() * 14, w: 14 + R() * 6, ang: a + Math.PI / 2, bend: -3,
              c1: ring === 1 ? sc.pal.gold : ring === 2 ? '#e3c768' : '#5e9cc4', c2: sc.pal.cream,
              z: (o.z ?? 3) - ring * 0.05, at: t0 + ring * 0.09 + (i / n) * 0.18, dur: 0.25,
              alpha: ring === 1 ? 0.94 : ring === 2 ? 0.76 : 0.55, motion: 'breathe', amp: 0.95, freq: 0.8 + idx * 0.15,
            });
          }
        }
        addDab(sc, { x: sx, y: sy, len: sr * 0.78, w: sr * 0.68, ang: 0.4, c1: sc.pal.sunCore, c2: sc.pal.gold, z: (o.z ?? 3) + 0.2, at: t0, dur: 0.22, motion: 'breathe', amp: 0.85 });
      });
      F.sfx(tA, 'chime', 0.32);
    };

    // 9. Van Gogh Flame Cypress Tree
    I.cypress = (o = {}) => {
      const sc = cur, R = rngOf(sc.seed ^ 0x999);
      const { x = -640, y = 480, w = 130, h = 680 } = o;
      const tA = o.at ?? sc.at + 0.4, dur = o.dur ?? 1.2;
      for (let i = 0; i < 85; i++) {
        const fy = i / 85, halfW = w * 0.5 * Math.sin(Math.pow(fy, 0.72) * Math.PI) * (1 - fy * 0.25) + 10;
        const swayX = Math.sin(fy * 5.2) * 18;
        const px = x + swayX + (R() * 2 - 1) * halfW, py = y - fy * h;
        const c1 = R() < 0.55 ? sc.pal.dark : R() < 0.82 ? '#1e4244' : '#3a4a38';
        addDab(sc, {
          x: px, y: py, len: 42 + R() * 26, w: 14 + R() * 7,
          ang: -Math.PI * 0.5 + Math.cos(fy * 5.2) * 0.28 + (R() - 0.5) * 0.25, bend: (R() - 0.5) * 9,
          c1, c2: mixHex(c1, sc.pal.shadow, 0.35), z: (o.z ?? 4),
          at: tA + fy * dur * 0.7, dur: 0.26, motion: 'sway', amp: 0.6 * fy,
        });
      }
    };

    // ---------- Painterly Information Components ----------

    // A. Thick Squeezed Oil-Paint Swatches (e.g. showing the 1841 synthetic pigments!)
    I.swatches = (o = {}) => {
      const sc = cur, R = rngOf(sc.seed ^ 0xaaa);
      const { x = 0, y = 40, w = 1120, items = [], at: tA = sc.at + 0.4, dur = 1.6 } = o;
      const n = items.length, slot = w / Math.max(1, n);
      items.forEach((it, idx) => {
        const [label, col, sub] = it, sx = x - w / 2 + slot * (idx + 0.5);
        const itemAt = tA + (idx / Math.max(1, n)) * dur * 0.75;
        // sculptural cluster of thick impasto oil dabs squeezed out of a paint tube!
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * TAU, rr = (k % 4) * 16;
          addDab(sc, {
            x: sx + Math.cos(a) * rr * 1.35, y: y - 16 + Math.sin(a) * rr * 0.92,
            len: 68 + R() * 28, w: 28 + R() * 12,
            ang: -0.32 + (R() - 0.5) * 0.55, bend: (R() - 0.5) * 8,
            c1: col, c2: mixHex(col, '#fff6df', 0.24 + R() * 0.22),
            z: (o.z ?? 5) + k * 0.01, at: itemAt + k * 0.018, dur: 0.26,
          });
        }
        F.sfx(itemAt, 'dab', 0.32);
        // crisp museum linen plaque underneath each daub for 100% contrast over sunlit grass
        if (label) I.plaque(label, { x: sx, y: y + 92, size: o.labelSize ?? 26, sub, at: itemAt + 0.18, until: o.until });
      });
      F.info('chart', tA, F.duration, { group: sc.name });
    };

    // B. Palette-Knife Impasto Bars (data told in thick vertical oil paint smears!)
    I.bars = (o = {}) => {
      const sc = cur, R = rngOf(sc.seed ^ 0xbbb);
      const { x = 0, y = 40, w = 780, h = 260, items = [], at: tA = sc.at + 0.4, dur = 1.6 } = o;
      const maxV = o.max ?? Math.max(...items.map((it) => it[1]), 1);
      const n = items.length, slot = w / Math.max(1, n), yBase = y + h * 0.5;
      // painted horizon baseline
      for (let bx = x - w * 0.52; bx <= x + w * 0.52; bx += 48) {
        addDab(sc, { x: bx, y: yBase + 6, len: 64, w: 11, ang: 0, c1: sc.pal.cream, c2: sc.pal.gold, z: 5, at: tA, dur: 0.25 });
      }
      items.forEach((it, idx) => {
        const [label, val, col, disp] = it, bx = x - w / 2 + slot * (idx + 0.5);
        const bh = Math.max(46, (val / maxV) * (h - 20)), itemAt = tA + 0.2 + (idx / Math.max(1, n)) * dur * 0.65;
        const layers = Math.max(5, Math.round(bh / 18));
        for (let k = 0; k < layers; k++) {
          const py = yBase - (k + 0.5) * (bh / layers);
          for (const dx of [-30, -10, 10, 30]) {
            addDab(sc, {
              x: bx + dx + (R() - 0.5) * 6, y: py,
              len: 42 + R() * 14, w: 26 + R() * 6,
              ang: -Math.PI * 0.5 + (R() - 0.5) * 0.12,
              c1: col, c2: mixHex(col, sc.pal.cream, (k / layers) * 0.35),
              z: 5.5 + k * 0.02, at: itemAt + (k / layers) * 0.42, dur: 0.24,
            });
          }
        }
        F.sfx(itemAt, 'dab', 0.3);
        I.title(disp ?? String(val), { x: bx, y: yBase - bh - 46, size: 48, color: sc.pal.cream, at: itemAt + 0.35, until: o.until });
        I.plaque(label, { x: bx, y: yBase + 54, size: 24, at: itemAt + 0.25, until: o.until });
      });
      F.info('chart', tA, F.duration, { group: sc.name });
    };

    // C. Side-by-side Painterly Colour Study Cards (e.g. Studio Black Shadow vs Sunlight Blue+Violet Shadow!)
    I.compare = (o = {}) => {
      const sc = cur, R = rngOf(sc.seed ^ 0xccc);
      const { x = 0, y = 40, gap = 420, left, right, at: tA = sc.at + 0.4, dur = 1.4 } = o;
      [left, right].forEach((side, idx) => {
        if (!side) return;
        const sx = x + (idx === 0 ? -gap * 0.5 : gap * 0.5), sAt = tA + idx * dur * 0.45;
        // painted card backdrop
        const cols = Array.isArray(side.swatch) ? side.swatch : [side.swatch];
        for (let py = y - 96; py <= y + 66; py += 22) {
          for (let px = sx - 148; px <= sx + 148; px += 42) {
            const c1 = cols[Math.floor(R() * cols.length)], c2 = cols[Math.floor(R() * cols.length)];
            addDab(sc, {
              x: px + (R() - 0.5) * 12, y: py + (R() - 0.5) * 9,
              len: 64 + R() * 18, w: 30 + R() * 8, ang: -0.16 + (R() - 0.5) * 0.28,
              c1, c2, z: 5, at: sAt + ((px - (sx - 148)) / 296) * 0.45 + R() * 0.1, dur: 0.28,
            });
          }
        }
        F.sfx(sAt, 'brush', 0.26, { dur: 0.4 });
        I.plaque(side.title, { x: sx, y: y - 146, size: 26, at: sAt + 0.1, until: o.until });
        if (side.note) I.plaque(side.note, { x: sx, y: y + 122, size: 23, at: sAt + 0.35, until: o.until });
      });
      F.info('compare', tA, F.duration, { group: sc.name });
    };

    // ---------- Museum Gallery Typography (DOM overlay registered with F.fact; inner elements use position:relative so translate(-50%,-50%) centers accurately!) ----------
    I.title = (text, o = {}) => {
      const sc = cur, str = String(text);
      const tA = o.at ?? sc.at + 0.3, until = o.until ?? null, scId = sc.id;
      const size = F.px(o.size ?? 68), subSize = F.px(o.subSize ?? 28);
      const col = o.color ?? sc.pal.cream;
      const wrap = el('div', `left:0;top:0;transform:translate(-50%,-50%);text-align:${o.align ?? 'center'};z-index:20;pointer-events:none;opacity:0;white-space:nowrap`, F.stage);
      const h = el('div', `position:relative;font:700 ${Math.round(size)}px/1.15 ${FONT_SERIF};color:${col};letter-spacing:.04em;text-shadow:0 ${Math.round(F.px(4))}px ${Math.round(F.px(22))}px rgba(12,18,32,0.88), 0 2px 4px rgba(12,18,32,0.92)`, wrap);
      h.textContent = str;
      if (o.sub) {
        const s = el('div', `position:relative;margin-top:${Math.round(F.px(8))}px;font:500 ${Math.round(subSize)}px/1.3 ${FONT_SERIF};font-style:italic;color:${rgba(col, 0.94)};letter-spacing:.05em;text-shadow:0 ${Math.round(F.px(3))}px ${Math.round(F.px(16))}px rgba(12,18,32,0.88), 0 1px 3px rgba(12,18,32,0.9)`, wrap);
        s.textContent = o.sub;
        F.fact(o.sub, undefined);
      }
      if (o.fact !== false && !o.noFact) F.fact(str, undefined);
      domNodes.push({ el: wrap, x: o.x ?? 0, y: o.y ?? -320, at: tA, until, scId });
      F.appear(tA);
      return wrap;
    };

    // Subtle Musée d'Orsay exhibition plaque (warm cream linen plate + thin antique gold border)
    I.plaque = (text, o = {}) => {
      const sc = cur, str = String(text), tA = o.at ?? sc.at + 0.4, until = o.until ?? null, scId = sc.id;
      const size = F.px(o.size ?? 26);
      const wrap = el('div', `left:0;top:0;transform:translate(-50%,-50%);z-index:22;pointer-events:none;opacity:0;padding:${Math.round(F.px(10))}px ${Math.round(F.px(24))}px;background:${rgba(sc.pal.plaque, 0.93)};border:${Math.max(1, Math.round(F.px(1.5)))}px solid rgba(168,142,92,0.8);box-shadow:0 ${Math.round(F.px(8))}px ${Math.round(F.px(24))}px rgba(14,20,34,0.34);text-align:center;white-space:nowrap`, F.stage);
      const h = el('div', `position:relative;font:600 ${Math.round(size)}px/1.25 ${FONT_SERIF};color:${sc.pal.ink};letter-spacing:.05em`, wrap);
      h.textContent = str;
      if (o.sub) {
        const s = el('div', `position:relative;margin-top:${Math.round(F.px(3))}px;font:400 ${Math.round(size * 0.78)}px/1.25 ${FONT_SERIF};font-style:italic;color:${rgba(sc.pal.ink, 0.76)}`, wrap);
        s.textContent = o.sub;
        F.fact(o.sub, undefined);
      }
      if (o.fact !== false && !o.noFact) F.fact(str, undefined);
      domNodes.push({ el: wrap, x: o.x ?? 0, y: o.y ?? 300, at: tA, until, scId });
      F.appear(tA);
      return wrap;
    };

    // ---------- Camera ----------
    I.cam = (t, v) => { camKeys.push({ t, v }); };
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
    I.camAt = camAt;

    // ---------- Canvas Render Pipeline ----------
    const main = el('canvas', `left:0;top:0;width:${W0}px;height:${H0}px;z-index:1;pointer-events:none`, F.stage);
    main.width = W0; main.height = H0; main.dataset.motion = 'skip';
    const mx = main.getContext('2d');
    const prevCanvas = document.createElement('canvas'); prevCanvas.width = W0; prevCanvas.height = H0;
    const pxCtx = prevCanvas.getContext('2d');
    F.blurBase(1);

    const renderScene = (ctx, sc, t, cam) => {
      const k2 = cam.z * U, tx = W0 / 2 - cam.x * k2, ty = H0 / 2 - cam.y * k2;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = getWeavePat(ctx, sc.pal.ground);
      ctx.fillRect(0, 0, W0, H0);
      ctx.setTransform(k2, 0, 0, k2, tx, ty);
      if (!sc._sorted) {
        sc.dabs.sort((a, b) => a.z - b.z || a.order - b.order);
        sc._sorted = true;
      }
      for (const d of sc.dabs) drawDab(ctx, d, t, sc);
      // subtle warm gallery lighting vignette & canvas frame edge
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const vg = ctx.createRadialGradient(W0 * 0.5, H0 * 0.46, Math.min(W0, H0) * 0.34, W0 * 0.5, H0 * 0.5, Math.max(W0, H0) * 0.72);
      vg.addColorStop(0, 'rgba(255,248,230,0.03)');
      vg.addColorStop(1, 'rgba(18,22,36,0.28)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W0, H0);
    };

    F.add((t) => {
      const cam = camAt(t), k2 = cam.z * U, tx = W0 / 2 - cam.x * k2, ty = H0 / 2 - cam.y * k2;
      // find active scene & transition
      let si = 0;
      for (let i = 0; i < scenes.length; i++) if (t >= scenes[i].at) si = i;
      const sc = scenes[si], prevSc = si > 0 ? scenes[si - 1] : null;
      const inTrans = prevSc && t < sc.at + sc.transDur;

      if (inTrans) {
        const q = sm(cl((t - sc.at) / Math.max(0.05, sc.transDur)));
        // draw previous canvas first
        renderScene(mx, prevSc, t, cam);
        // draw incoming canvas onto offscreen, reveal with broad diagonal palette-knife oil sweep!
        renderScene(pxCtx, sc, t, cam);
        mx.save();
        mx.setTransform(1, 0, 0, 1, 0, 0);
        mx.beginPath();
        const front = lerp(-W0 * 0.25, W0 * 1.25, q);
        mx.moveTo(-40, -40);
        for (let y = -40; y <= H0 + 40; y += 24) {
          const wob = noise1(sc.seed + 55, y * 0.015) * F.px(44);
          mx.lineTo(front - (y / H0) * W0 * 0.18 + wob, y);
        }
        mx.lineTo(-40, H0 + 40);
        mx.closePath();
        mx.clip();
        mx.drawImage(prevCanvas, 0, 0);
        mx.restore();
        // thick impasto gold-cream palette-knife rim along the sweep edge
        mx.save();
        mx.setTransform(1, 0, 0, 1, 0, 0);
        mx.strokeStyle = rgba(sc.pal.cream, 0.45 * Math.sin(q * Math.PI));
        mx.lineWidth = F.px(18);
        mx.lineCap = 'round';
        mx.beginPath();
        for (let y = -40; y <= H0 + 40; y += 24) {
          const wob = noise1(sc.seed + 55, y * 0.015) * F.px(44);
          const xx = front - (y / H0) * W0 * 0.18 + wob;
          if (y === -40) mx.moveTo(xx, y); else mx.lineTo(xx, y);
        }
        mx.stroke();
        mx.restore();
      } else {
        renderScene(mx, sc, t, cam);
      }

      // Update gallery typography DOM positions & fade
      for (const n of domNodes) {
        const nextSc = scenes[n.scId + 1];
        const endT = n.until ?? (nextSc ? nextSc.at + 0.15 : F.duration + 1);
        const vis = t >= n.at && t <= endT;
        if (!vis) { set(n.el, { opacity: 0 }); continue; }
        const fi = sm(cl((t - n.at) / 0.45)), fo = sm(cl((endT - t) / 0.35));
        const sx = n.x * k2 + tx, sy = n.y * k2 + ty + lerp(F.px(12), 0, fi);
        set(n.el, { opacity: fi * fo, left: `${sx}px`, top: `${sy}px` });
      }
    });

    // ---------- Captions (warm museum cream with soft dark oil halo) ----------
    if (F.T && F.voiced && !F.caps && opt.captions !== false) {
      const co = opt.captions || {};
      const segs = window.EV.captionSegments(F.T, co.max ?? (PT ? 13 : 24));
      const size = F.px(co.size ?? (PT ? 42 : 38));
      const top = co.top ?? (PT ? H0 * 0.80 : H0 * 0.875);
      const box = el('div', `left:0;right:0;top:${top}px;text-align:center;z-index:880;pointer-events:none;display:none`, F.stage);
      const sp = el('span', `position:relative;display:inline-block;max-width:${W0 * 0.86}px;color:#faf3e3;font:600 ${Math.round(size * 10) / 10}px/1.35 ${FONT_SANS};letter-spacing:.02em;paint-order:stroke fill;-webkit-text-stroke:${Math.round(F.px(9))}px rgba(18,24,42,0.88);text-shadow:0 2px 14px rgba(12,18,32,0.75)`, box);
      F.add((t) => { const c = segs.find((x) => t >= x.start && t < x.end); set(box, { display: c ? '' : 'none' }); if (c && sp.textContent !== c.text) sp.textContent = c.text; });
      for (const c of segs) { F.appear(c.start); F.appear(c.end); }
      F.caps = segs;
    }

    F.addLint(() => {
      const out = [];
      const totalDabs = scenes.reduce((s, sc) => s + sc.dabs.length, 0);
      if (!totalDabs) out.push({ level: 'error', t: 0, src: '', what: L10N('没有油画笔触', 'no oil brushstrokes'), msg: L10N('画布上没有笔触：用 I.sky / I.water / I.hills / I.haystack 等组件作画', 'No brushstrokes on the canvas: paint with I.sky / I.water / I.hills / I.haystack etc.') });
      return out;
    });

    return I;
  };
})();
