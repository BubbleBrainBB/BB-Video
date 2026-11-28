// popup.js: Studio-photographed 3D pop-up paper craft diorama (立体书纸雕世界), one of bb-video's visual styles (styles/popup/STYLE.md).
// Load after promo.js; page needs a three@0.170.0 import map. Zero external images or 3D models.
//
// Material & lens architecture inspired by real photographed pop-up models (incorporating MIT-licensed craft methods
// from xikhar/papercraft):
//   - Dead-matte Lambert paper BRDF: soft wrap terminator, coloured shadow leak (amber day / violet dusk / navy night),
//     back-lit thin-paper translucency, shared fibrous cardstock normal map, and per-sheet tone variation.
//   - Contact-hardening PCSS soft shadows (Vogel blocker search + variable penumbra) with texel-snapped moving shadow box.
//   - Real cardstock thickness with darkened kraft core, layered paper collage prints (lit lip + warm drop shadow per layer),
//     lit-side-only cut edge (no sticker halo), baked base contact darkening, true box-fold & slotted-cross pop-up hinges,
//     damped paper-flap overshoot & quiver (no scale pop), and gentle wind sway.
//   - Depth + screen-height tilt-shift macro lens (PaperPost): golden-angle scatter-as-gather bokeh with highlight boost,
//     warm-tinted contact AO, thin silhouette depth line, key-side light falloff, ACES grade, muted paper-green pull,
//     display-space far haze, warm vignette, and deterministic print grain.
//   - 4 measured lighting moods: 'day' | 'golden' | 'dusk' | 'night' (key + frontal fill + hemisphere + decay=1 lamps).
//   - Living paper world: W.birds, W.smoke, W.fireflies.
(function () {
  const P = window.PROMO;
  const L10N = (P && P.M) || ((zh, en) => (/^zh/i.test(document.documentElement.lang || '') ? zh : en));
  if (!P) throw new Error(L10N('popup.js 要在 promo.js 之后加载', 'popup.js must load after promo.js'));
  const { el, set } = P;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, q) => a + (b - a) * q;
  const TAU = Math.PI * 2;
  const sm = (q) => { q = cl(q); return q * q * (3 - 2 * q); };
  const sm5 = (q) => { q = cl(q); return q * q * q * (q * (q * 6 - 15) + 10); };
  const hashS = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rngOf = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // Pure-function paper flap spring: fast rise (~0.32s) -> ~11% overshoot -> 2-3 damped paper quivers -> still by ~1.0s!
  function flapCurve(dt, dur = 0.55) {
    if (dt <= 0) return 0;
    const u = dt / Math.max(0.15, dur);
    if (u >= 2.2) return 1;
    if (u < 0.55) {
      const q = u / 0.55;
      return q * q * (2.6 - 1.6 * q); // fast crisp snap up to ~1.0
    }
    const qt = (u - 0.55) * 1.15;
    return 1 + Math.sin(qt * Math.PI * 3.2) * 0.125 * Math.exp(-qt * 3.4);
  }

  // Colour helpers for canvas layered prints & darkened kraft side cores
  function hexToRgb(hex) {
    const n = parseInt(String(hex).replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHex(r, g, b) {
    const c = (v) => cl(Math.round(v), 0, 255).toString(16).padStart(2, '0');
    return '#' + c(r) + c(g) + c(b);
  }
  function mixHex(a, b, t) {
    const A = hexToRgb(a), B = hexToRgb(b);
    return rgbToHex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t));
  }
  function shadeHex(hex, amt) {
    const [r, g, b] = hexToRgb(hex);
    return amt >= 0
      ? rgbToHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt)
      : rgbToHex(r * (1 + amt), g * (1 + amt), b * (1 + amt));
  }
  function edgeColorFor(hex) {
    const [r, g, b] = hexToRgb(hex);
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    return lum < 0.42 ? mixHex(shadeHex(hex, -0.5), '#f4e6c8', 0.07) : mixHex(shadeHex(hex, -0.45), '#f4e6c8', 0.11);
  }

  // 4 Measured Lighting Moods (clear day, golden hour with cool fill, violet dusk, luminous blue moonlight night)
  const MOODS = {
    day: {
      bg: '#efe5ce',
      key: '#ffdcb2', keyI: 2.65, keyDir: [-0.72, 0.92, 0.56],
      fill: '#f2dcc2', fillI: 0.78, fillDir: [0.42, 0.48, 0.95],
      hemiSky: '#fff1db', hemiGnd: '#b89e7c', hemiI: 0.48,
      leak: '#a0602c', wrap: 0.30, trans: 0.28, transTint: '#ffb070',
      lights: 0.0, glow: 0.16,
      exposure: 0.90, contrast: 1.14, sat: 0.98, tint: [1.02, 0.99, 0.97],
      greenDesat: 0.20, shadowTint: '#3a200c', shadowLift: 0.028, aoTint: '#5a3214',
      haze: '#e5d4b2', hazeStart: 38, hazeEnd: 105, hazeAmt: 0.26,
      vig: 0.04, vigCol: '#2a170b',
    },
    golden: {
      bg: '#e6c59c',
      key: '#ffc68c', keyI: 2.85, keyDir: [-0.88, 0.50, 0.54],
      fill: '#b9bcd8', fillI: 0.78, fillDir: [0.45, 0.52, 0.95],
      hemiSky: '#ffe4c4', hemiGnd: '#8a7a70', hemiI: 0.44,
      leak: '#8f5034', wrap: 0.31, trans: 0.32, transTint: '#ffaa62',
      lights: 0.32, glow: 0.55,
      exposure: 0.92, contrast: 1.14, sat: 1.00, tint: [1.02, 0.99, 0.98],
      greenDesat: 0.20, shadowTint: '#3c2112', shadowLift: 0.030, aoTint: '#5b311a',
      haze: '#e4be8b', hazeStart: 34, hazeEnd: 95, hazeAmt: 0.32,
      vig: 0.07, vigCol: '#261414',
    },
    dusk: {
      bg: '#8a789c',
      key: '#ffb086', keyI: 2.35, keyDir: [-0.90, 0.44, 0.50],
      fill: '#7568ad', fillI: 1.05, fillDir: [0.45, 0.50, 0.95],
      hemiSky: '#a898d0', hemiGnd: '#544672', hemiI: 0.78,
      leak: '#6a4a8a', wrap: 0.34, trans: 0.22, transTint: '#f59c76',
      lights: 0.72, glow: 1.25,
      exposure: 1.00, contrast: 1.13, sat: 0.98, tint: [1.02, 0.97, 1.01],
      greenDesat: 0.16, shadowTint: '#1e2050', shadowLift: 0.036, aoTint: '#2b2452',
      haze: '#9f7b9c', hazeStart: 28, hazeEnd: 88, hazeAmt: 0.36,
      vig: 0.11, vigCol: '#1a1430',
    },
    night: {
      bg: '#162244',
      key: '#c4d4ff', keyI: 1.48, keyDir: [-0.62, 0.92, 0.52],
      fill: '#748cd0', fillI: 0.68, fillDir: [0.42, 0.48, 0.95],
      hemiSky: '#4260b8', hemiGnd: '#202640', hemiI: 0.78,
      leak: '#26368a', wrap: 0.40, trans: 0.10, transTint: '#7a96d8',
      lights: 1.0, glow: 1.65,
      exposure: 0.98, contrast: 1.12, sat: 1.08, tint: [0.98, 0.99, 1.03],
      greenDesat: 0.10, shadowTint: '#141c48', shadowLift: 0.042, aoTint: '#161e4a',
      haze: '#101d48', hazeStart: 26, hazeEnd: 92, hazeAmt: 0.48,
      vig: 0.12, vigCol: '#0a0c24',
    },
  };

  // ---------- Procedural Cardstock Fibre Sheet + Normal Map ----------
  function makePaperStock(THREE, seed) {
    const size = 512;
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const R = rngOf(seed ^ 0x55a1);
    ctx.fillStyle = '#f8f2e4';
    ctx.fillRect(0, 0, size, size);
    // Soft low-frequency paper pulp mottle (subtle cloud)
    for (let i = 0; i < 160; i++) {
      const x = R() * size, y = R() * size, rad = 18 + R() * 44;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      const dark = R() < 0.5;
      g.addColorStop(0, dark ? 'rgba(138,112,78,0.045)' : 'rgba(255,253,246,0.06)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // Fine paper tooth & short straight-ish fibres (wrapped seamlessly)
    for (let i = 0; i < 3200; i++) {
      const x = R() * size, y = R() * size;
      ctx.fillStyle = R() < 0.55 ? 'rgba(126,100,68,0.055)' : 'rgba(255,252,244,0.08)';
      ctx.fillRect(x, y, 1 + R() * 2.4, 1 + R() * 1.8);
    }
    ctx.lineWidth = 0.85;
    for (let i = 0; i < 340; i++) {
      const x = R() * size, y = R() * size, a = R() * TAU, len = 4 + R() * 9;
      ctx.strokeStyle = R() < 0.5 ? 'rgba(120,94,64,0.06)' : 'rgba(255,252,244,0.09)';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke();
    }
    // Derive Sobel normal map from paper height so grazing light catches subtle cardstock tooth
    const src = ctx.getImageData(0, 0, size, size).data;
    const nc = document.createElement('canvas'); nc.width = size; nc.height = size;
    const nctx = nc.getContext('2d');
    const nd = nctx.createImageData(size, size);
    const L = (x, y) => {
      const ix = ((x % size) + size) % size, iy = ((y % size) + size) % size;
      const o = (iy * size + ix) * 4;
      return (src[o] * 0.3 + src[o + 1] * 0.59 + src[o + 2] * 0.11) / 255;
    };
    const str = 2.6;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (L(x + 1, y) - L(x - 1, y)) * str;
        const dy = (L(x, y + 1) - L(x, y - 1)) * str;
        const inv = 1 / Math.hypot(dx, dy, 1);
        const o = (y * size + x) * 4;
        nd.data[o] = Math.round((-dx * inv * 0.5 + 0.5) * 255);
        nd.data[o + 1] = Math.round((-dy * inv * 0.5 + 0.5) * 255);
        nd.data[o + 2] = Math.round((inv * 0.5 + 0.5) * 255);
        nd.data[o + 3] = 255;
      }
    }
    nctx.putImageData(nd, 0, 0);

    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 4;
    const normalMap = new THREE.CanvasTexture(nc);
    normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping; normalMap.anisotropy = 4;
    return { sheet: c, map, normalMap };
  }

  // Multiply quiet cardstock fibre into any painted canvas while preserving exact cutout alpha
  function applyCardstockTooth(ctx, w, h, sheet, alpha = 0.52, contactAmt = 0) {
    const snap = document.createElement('canvas'); snap.width = w; snap.height = h;
    snap.getContext('2d').drawImage(ctx.canvas, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = alpha;
    const pat = ctx.createPattern(sheet, 'repeat');
    if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, w, h); }
    ctx.restore();
    if (contactAmt > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      const gr = ctx.createLinearGradient(0, h, 0, h * 0.80);
      gr.addColorStop(0, `rgba(54,30,14,${contactAmt})`);
      gr.addColorStop(1, 'rgba(54,30,14,0)');
      ctx.fillStyle = gr; ctx.fillRect(0, h * 0.78, w, h * 0.24);
      ctx.restore();
    }
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(snap, 0, 0);
    ctx.restore();
  }

  // Printed cut-edge rim: thin dark warm-brown silhouette line + pale cream highlight ONLY on the lit upper-left edge!
  // Never an even white sticker halo all around, and skips bottom fold crease!
  function applyCutEdge(ctx, w, h, baseCol, skipBottom = true) {
    const blank = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const sil = blank(); sil.getContext('2d').drawImage(ctx.canvas, 0, 0);
    const inner = blank(), ix = inner.getContext('2d');
    ix.drawImage(sil, 0, 0);
    ix.globalCompositeOperation = 'destination-in';
    const dpx = 2.6;
    for (let i = 0; i < 12; i++) ix.drawImage(sil, Math.cos((i / 12) * TAU) * dpx, Math.sin((i / 12) * TAU) * dpx);
    const band = (cutFn, col) => {
      const c = blank(), x = c.getContext('2d');
      cutFn(x); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h);
      return c;
    };
    const litCol = mixHex(baseCol, '#fff4dc', 0.74);
    const darkCol = mixHex(shadeHex(baseCol, -0.58), '#342010', 0.55);
    const lit = band((x) => { x.drawImage(inner, 0, 0); x.globalCompositeOperation = 'destination-out'; x.drawImage(inner, 3.0, 4.2); }, litCol);
    const dark = band((x) => { x.drawImage(sil, 0, 0); x.globalCompositeOperation = 'destination-out'; x.drawImage(inner, 0, 0); }, darkCol);
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    if (skipBottom) { ctx.beginPath(); ctx.rect(0, 0, w, h - 5); ctx.clip(); }
    ctx.globalAlpha = 0.62; ctx.drawImage(lit, 0, 0);
    ctx.globalAlpha = 0.86; ctx.drawImage(dark, 0, 0);
    ctx.restore();
  }

  // Helper: draw one layered paper collage shape with soft warm drop shadow + subtle lit lip!
  function drawPaperLayer(ctx, pathFn, fillCol, { shadow = 4.5, lip = true, outline = null } = {}) {
    ctx.save();
    ctx.shadowColor = 'rgba(54,30,12,0.34)';
    ctx.shadowBlur = shadow * 1.4;
    ctx.shadowOffsetX = shadow * 0.55;
    ctx.shadowOffsetY = shadow * 0.85;
    ctx.fillStyle = fillCol;
    pathFn(); ctx.fill();
    ctx.restore();
    if (lip) {
      ctx.save();
      pathFn(); ctx.clip();
      ctx.strokeStyle = mixHex(fillCol, '#fff4dc', 0.58);
      ctx.lineWidth = 2.6;
      ctx.translate(1.4, 1.8);
      pathFn(); ctx.stroke();
      ctx.restore();
    }
    if (outline) {
      ctx.save();
      ctx.strokeStyle = outline; ctx.lineWidth = 2.2;
      pathFn(); ctx.stroke();
      ctx.restore();
    }
  }

  function mkTex(THREE, w, h, drawFn, repeat = false) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  // ---------- Procedural Layered Folk-Art Paper CanvasTextures ----------
  function makeBlueprintTex(THREE, seed, stock) {
    return mkTex(THREE, 1024, 1024, (ctx, w, h) => {
      const R = rngOf(seed ^ 0x101);
      ctx.fillStyle = '#f2e8d2'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(122,92,62,0.26)'; ctx.lineWidth = 1.4;
      for (let x = 0; x <= w; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y <= h; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(104,76,48,0.48)'; ctx.lineWidth = 1.9;
      for (let i = 0; i < 42; i++) {
        const cx = R() * w, cy = R() * h, kind = i % 4;
        if (kind === 0) {
          const bw = 44 + R() * 34, bh = 38 + R() * 28;
          ctx.strokeRect(cx, cy, bw, bh);
          ctx.beginPath(); ctx.moveTo(cx - 4, cy); ctx.lineTo(cx + bw / 2, cy - bh * 0.55); ctx.lineTo(cx + bw + 4, cy); ctx.stroke();
          ctx.strokeRect(cx + bw * 0.22, cy + bh * 0.25, bw * 0.22, bh * 0.3);
          ctx.strokeRect(cx + bw * 0.58, cy + bh * 0.25, bw * 0.22, bh * 0.3);
        } else if (kind === 1) {
          const rr = 30 + R() * 48;
          ctx.beginPath(); ctx.arc(cx, cy, rr, Math.PI, TAU); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, rr * 0.65, Math.PI, TAU); ctx.stroke();
        } else if (kind === 2) {
          ctx.save(); ctx.setLineDash([6, 4]);
          ctx.beginPath(); ctx.arc(cx, cy, 24 + R() * 34, 0, TAU); ctx.stroke();
          ctx.restore();
        } else {
          const s = 18 + R() * 22;
          ctx.beginPath(); ctx.moveTo(cx, cy - s); ctx.lineTo(cx - s * 0.55, cy + s * 0.4); ctx.lineTo(cx + s * 0.55, cy + s * 0.4); ctx.closePath(); ctx.stroke();
        }
      }
      applyCardstockTooth(ctx, w, h, stock.sheet, 0.42, 0);
    }, true);
  }

  function makeTileTex(THREE, kind, seed, stock) {
    return mkTex(THREE, 256, 256, (ctx, w, h) => {
      const R = rngOf(seed ^ hashS(kind));
      if (kind === 'grass' || kind === 'grass2') {
        // Slightly calmer, lighter paper-meadow greens so standing pieces carry the colour!
        ctx.fillStyle = kind === 'grass' ? '#a4c468' : '#94b659';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 24; i++) {
          const px = R() * w, py = R() * h, pr = 12 + R() * 22;
          ctx.fillStyle = R() < 0.5 ? 'rgba(244,238,200,0.16)' : 'rgba(62,92,34,0.11)';
          ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fill();
        }
        // little layered paper grass tufts & tiny meadow blossoms
        ctx.strokeStyle = 'rgba(54,84,28,0.52)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        for (let i = 0; i < 7; i++) {
          const x = 24 + R() * 208, y = 28 + R() * 204;
          ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x - 10, y - 12); ctx.moveTo(x, y); ctx.lineTo(x, y - 15); ctx.moveTo(x + 6, y); ctx.lineTo(x + 10, y - 12); ctx.stroke();
          if (i < 2) {
            ctx.fillStyle = i === 0 ? '#fff2c4' : '#f2c852';
            ctx.beginPath(); ctx.arc(x + 10, y - 6, 3.8, 0, TAU); ctx.fill();
          }
        }
      } else if (kind === 'cobble') {
        ctx.fillStyle = '#e3dac4'; ctx.fillRect(0, 0, w, h);
        for (let y = 6; y < h; y += 36) {
          for (let x = (y % 72 === 6 ? 4 : -20); x < w; x += 48) {
            const c = R() < 0.35 ? '#d8ccb2' : R() < 0.7 ? '#ece3ce' : '#cfc0a6';
            drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.roundRect(x + 3, y + 3, 40, 28, 6); }, c, { shadow: 2.2, lip: true, outline: 'rgba(84,64,44,0.38)' });
          }
        }
      } else if (kind === 'water') {
        // Printed paper teal water (stepped tones + cream paper ripple dashes, authored a step bluer to survive warm grade!)
        ctx.fillStyle = '#258796'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(20,96,112,0.34)';
        for (let i = 0; i < 4; i++) {
          ctx.beginPath(); ctx.ellipse(R() * w, R() * h, 50 + R() * 40, 18 + R() * 14, 0, 0, TAU); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(244,242,226,0.58)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        for (let i = 0; i < 7; i++) {
          const x = 18 + R() * 170, y = 24 + R() * 208;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 18, y - 9, x + 36, y); ctx.stroke();
        }
      } else if (kind === 'sand' || kind === 'sand2') {
        // Warm paper desert sand with delicate cut-paper wind ripples (pale enough so colourful bazaar/caravan pop!)
        ctx.fillStyle = kind === 'sand' ? '#e7cc98' : '#dcbe84';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 16; i++) {
          ctx.fillStyle = R() < 0.5 ? 'rgba(255,248,224,0.18)' : 'rgba(154,104,52,0.10)';
          ctx.beginPath(); ctx.ellipse(R() * w, R() * h, 26 + R() * 34, 10 + R() * 14, 0.2, 0, TAU); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(148,98,46,0.34)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        for (let y = 28; y < h; y += 38) {
          ctx.beginPath();
          ctx.moveTo(14, y);
          ctx.bezierCurveTo(w * 0.35, y - 12, w * 0.65, y + 12, w - 14, y);
          ctx.stroke();
        }
      } else if (kind === 'stone') {
        ctx.fillStyle = '#e4cfa8'; ctx.fillRect(0, 0, w, h);
        for (let y = 8; y < h; y += 44) {
          for (let x = (y % 88 === 8 ? 6 : -18); x < w; x += 56) {
            const c = R() < 0.4 ? '#d9be92' : R() < 0.75 ? '#ebd9b6' : '#cfb082';
            drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.roundRect(x + 3, y + 3, 48, 36, 5); }, c, { shadow: 2.2, lip: true, outline: 'rgba(104,70,38,0.38)' });
          }
        }
      }
      // Subtle dark-sepia tile fold groove + lit top-left bevel
      ctx.strokeStyle = 'rgba(255,248,228,0.35)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(3, h - 3); ctx.lineTo(3, 3); ctx.lineTo(w - 3, 3); ctx.stroke();
      ctx.strokeStyle = 'rgba(66,46,28,0.44)'; ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      applyCardstockTooth(ctx, w, h, stock.sheet, 0.42, 0);
    });
  }

  function makeWallTex(THREE, baseColor, trimColor, windows, isEmissive, stock) {
    return mkTex(THREE, 256, 256, (ctx, w, h) => {
      if (isEmissive) { ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, w, h); }
      else {
        ctx.fillStyle = baseColor; ctx.fillRect(0, 0, w, h);
        // Layered paper timber trim & ornamental folk diamond frieze
        drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.rect(12, 12, w - 24, 24); }, shadeHex(baseColor, -0.14), { shadow: 2.5, lip: true });
        ctx.fillStyle = trimColor;
        for (let x = 28; x < w - 20; x += 28) {
          ctx.beginPath(); ctx.moveTo(x, 16); ctx.lineTo(x + 7, 24); ctx.lineTo(x, 32); ctx.lineTo(x - 7, 24); ctx.closePath(); ctx.fill();
        }
        // Subtle horizontal siding / masonry grooves
        ctx.strokeStyle = 'rgba(54,32,16,0.14)'; ctx.lineWidth = 2;
        for (let y = 52; y < h; y += 28) { ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(w - 10, y); ctx.stroke(); }
        ctx.strokeStyle = '#362113'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, w - 6, h - 6);
      }
      const cols = windows.cols ?? 2, rows = windows.rows ?? 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wx = lerp(w * 0.27, w * 0.73, cols === 1 ? 0.5 : c / (cols - 1));
          const wy = lerp(h * 0.36, h * 0.72, rows === 1 ? 0.5 : r / (rows - 1));
          const ww = w * (cols === 1 ? 0.30 : 0.22), wh = h * (rows === 1 ? 0.32 : 0.22);
          if (isEmissive) {
            ctx.fillStyle = '#ffc85c';
            ctx.beginPath(); ctx.roundRect(wx - ww / 2 + 5, wy - wh / 2 + 5, ww - 10, wh - 10, 4); ctx.fill();
          } else {
            // Layered paper window frame + warm pane + sill
            drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.roundRect(wx - ww / 2 - 4, wy - wh / 2 - 4, ww + 8, wh + 8, 5); }, trimColor, { shadow: 3.5, lip: true, outline: '#342012' });
            ctx.fillStyle = '#ffe9a8'; ctx.fillRect(wx - ww / 2 + 2, wy - wh / 2 + 2, ww - 4, wh - 4);
            ctx.strokeStyle = '#342012'; ctx.lineWidth = 3;
            ctx.strokeRect(wx - ww / 2 + 2, wy - wh / 2 + 2, ww - 4, wh - 4);
            ctx.beginPath(); ctx.moveTo(wx, wy - wh / 2 + 2); ctx.lineTo(wx, wy + wh / 2 - 2); ctx.moveTo(wx - ww / 2 + 2, wy); ctx.lineTo(wx + ww / 2 - 2, wy); ctx.stroke();
          }
        }
      }
      if (!isEmissive && windows.door) {
        drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.roundRect(w * 0.37, h * 0.62, w * 0.26, h * 0.36, [14, 14, 0, 0]); }, '#6e3c24', { shadow: 3.5, lip: true, outline: '#342012' });
      }
      if (!isEmissive && windows.barnX) {
        drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.rect(w * 0.22, h * 0.40, w * 0.56, h * 0.56); }, '#9e281f', { shadow: 4, lip: false, outline: '#fff2d2' });
        ctx.strokeStyle = '#fff4da'; ctx.lineWidth = 10; ctx.lineCap = 'round';
        ctx.strokeRect(w * 0.23, h * 0.41, w * 0.54, h * 0.54);
        ctx.beginPath(); ctx.moveTo(w * 0.24, h * 0.42); ctx.lineTo(w * 0.76, h * 0.94); ctx.moveTo(w * 0.76, h * 0.42); ctx.lineTo(w * 0.24, h * 0.94); ctx.stroke();
      }
      if (!isEmissive) applyCardstockTooth(ctx, w, h, stock.sheet, 0.48, 0.16);
    });
  }

  function makeRoofTex(THREE, col, stock) {
    const t = mkTex(THREE, 256, 256, (ctx, w, h) => {
      ctx.fillStyle = shadeHex(col, -0.06); ctx.fillRect(0, 0, w, h);
      // Layered scalloped paper shingle rows casting soft shadows on the row underneath!
      for (let row = 0, y = 12; y < h + 28; row++, y += 28) {
        const rowCol = row % 2 === 0 ? col : shadeHex(col, -0.08);
        drawPaperLayer(ctx, () => {
          ctx.beginPath();
          ctx.moveTo(-20, y - 24);
          ctx.lineTo(w + 20, y - 24);
          ctx.lineTo(w + 20, y);
          for (let x = w + 16; x >= -24; x -= 32) {
            ctx.arc(x - ((row & 1) ? 16 : 0), y, 16, 0, Math.PI, false);
          }
          ctx.closePath();
        }, rowCol, { shadow: 3.2, lip: true, outline: 'rgba(46,26,14,0.52)' });
      }
      applyCardstockTooth(ctx, w, h, stock.sheet, 0.48, 0);
    }, true);
    t.repeat.set(0.38, 0.38);
    return t;
  }

  // Layered paper collage cutout tree texture (NO sticker white halo — real dark cut edge + lit-side cream highlight!)
  function makeTreeTex(THREE, kind, stock) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 320;
    const ctx = c.getContext('2d');
    const w = 256, h = 320;
    ctx.clearRect(0, 0, w, h);
    let baseCol = '#356a41';
    if (kind === 'pine') {
      baseCol = '#316840';
      // Trunk layer
      drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.roundRect(w * 0.42, 248, w * 0.16, 68, 4); }, '#6f4528', { shadow: 3, lip: true });
      // 3 overlapping cut-paper pine tiers casting warm shadows onto the tier below!
      const tiers = [
        [268, 184, 0.90, '#2a5a37'],
        [204, 114, 0.78, '#346d43'],
        [136, 26, 0.62, '#417e4d'],
      ];
      for (const [yb, yt, span, col] of tiers) {
        drawPaperLayer(ctx, () => {
          ctx.beginPath();
          ctx.moveTo(w * 0.5, yt);
          ctx.lineTo(w * (0.5 + span * 0.48), yb);
          ctx.quadraticCurveTo(w * 0.5, yb + 10, w * (0.5 - span * 0.48), yb);
          ctx.closePath();
        }, col, { shadow: 5.5, lip: true });
      }
      // Chunky folk-art layered paper ornaments / pinecones (high contrast against pine green)
      for (const [fx, fy, col] of [[0.5, 92, '#f5cc54'], [0.39, 166, '#f6ecd4'], [0.61, 168, '#d94c38'], [0.32, 238, '#f5cc54'], [0.5, 232, '#f6ecd4'], [0.68, 240, '#d94c38']]) {
        drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.arc(w * fx, fy, 10, 0, TAU); }, col, { shadow: 2.5, lip: true, outline: '#362113' });
      }
    } else if (kind === 'palm') {
      baseCol = '#3b7b44';
      // Segmented curved paper date-palm trunk
      drawPaperLayer(ctx, () => {
        ctx.beginPath();
        ctx.moveTo(w * 0.43, 316); ctx.quadraticCurveTo(w * 0.48, 200, w * 0.47, 118);
        ctx.lineTo(w * 0.56, 118); ctx.quadraticCurveTo(w * 0.59, 200, w * 0.57, 316);
        ctx.closePath();
      }, '#8d5a34', { shadow: 3.5, lip: true, outline: '#3c2414' });
      // Hanging golden date clusters
      for (const [dx, dy] of [[0.44, 132], [0.56, 134]]) {
        drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.arc(w * dx, dy, 12, 0, TAU); }, '#e5a432', { shadow: 2.5, lip: true, outline: '#3c2414' });
      }
      // 6 sweeping chunky cut-paper palm fronds arching outward!
      const fronds = [
        [-1.0, 0.25, '#2d6237'], [1.0, 0.25, '#2d6237'],
        [-0.92, -0.35, '#3b7b44'], [0.92, -0.35, '#3b7b44'],
        [-0.55, -0.82, '#4f914e'], [0.55, -0.82, '#4f914e'],
      ];
      for (const [fx, fy, col] of fronds) {
        drawPaperLayer(ctx, () => {
          ctx.beginPath();
          ctx.moveTo(w * 0.5, 112);
          ctx.quadraticCurveTo(w * (0.5 + fx * 0.28), 112 + fy * 78 - 32, w * (0.5 + fx * 0.45), 112 + fy * 86 + 18);
          ctx.quadraticCurveTo(w * (0.5 + fx * 0.22), 112 + fy * 46 + 12, w * 0.5, 124);
          ctx.closePath();
        }, col, { shadow: 4.0, lip: true, outline: '#28452a' });
      }
    } else if (kind === 'cypress') {
      baseCol = '#2f6140';
      drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.roundRect(w * 0.44, 256, w * 0.12, 60, 4); }, '#6e4326', { shadow: 2.5, lip: true });
      drawPaperLayer(ctx, () => {
        ctx.beginPath();
        ctx.moveTo(w * 0.5, 20);
        ctx.bezierCurveTo(w * 0.72, 90, w * 0.74, 224, w * 0.5, 270);
        ctx.bezierCurveTo(w * 0.26, 224, w * 0.28, 90, w * 0.5, 20);
        ctx.closePath();
      }, '#2c5b3b', { shadow: 5, lip: true });
      drawPaperLayer(ctx, () => {
        ctx.beginPath();
        ctx.moveTo(w * 0.5, 44);
        ctx.bezierCurveTo(w * 0.65, 110, w * 0.66, 210, w * 0.5, 248);
        ctx.bezierCurveTo(w * 0.34, 210, w * 0.35, 110, w * 0.5, 44);
        ctx.closePath();
      }, '#3a754b', { shadow: 3.5, lip: true });
    } else {
      baseCol = kind === 'autumn' ? '#cf6e28' : kind === 'blossom' ? '#427c48' : '#52873e';
      const midCol = shadeHex(baseCol, 0.14), darkCol = shadeHex(baseCol, -0.14);
      const dots = kind === 'autumn' ? ['#f5cc54', '#c93828'] : kind === 'blossom' ? ['#f7d2dc', '#faf3e0'] : ['#f5cc54', '#dc543a'];
      drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.roundRect(w * 0.42, 188, w * 0.16, 128, 5); }, '#704426', { shadow: 3, lip: true });
      // Multi-lobe chunky cut-paper crown (back dark lobe -> main crown -> upper lit leaf rosette!)
      drawPaperLayer(ctx, () => {
        ctx.beginPath();
        ctx.arc(w * 0.5, 134, 84, 0, TAU);
        ctx.arc(w * 0.30, 152, 44, 0, TAU);
        ctx.arc(w * 0.70, 150, 44, 0, TAU);
      }, darkCol, { shadow: 5, lip: false });
      drawPaperLayer(ctx, () => {
        ctx.beginPath();
        ctx.arc(w * 0.48, 124, 70, 0, TAU);
        ctx.arc(w * 0.66, 134, 42, 0, TAU);
        ctx.arc(w * 0.32, 134, 40, 0, TAU);
      }, baseCol, { shadow: 4.5, lip: true });
      drawPaperLayer(ctx, () => {
        ctx.beginPath(); ctx.arc(w * 0.46, 108, 44, 0, TAU);
      }, midCol, { shadow: 3.5, lip: true });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU, r = i % 2 === 0 ? 50 : 28;
        drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.arc(w * 0.5 + Math.cos(a) * r, 128 + Math.sin(a) * r, 10.5, 0, TAU); }, dots[i % dots.length], { shadow: 2.5, lip: true, outline: '#362113' });
      }
    }
    applyCutEdge(ctx, w, h, baseCol, true);
    applyCardstockTooth(ctx, w, h, stock.sheet, 0.52, 0.22);
    const frontTex = new THREE.CanvasTexture(c);
    frontTex.colorSpace = THREE.SRGBColorSpace; frontTex.anisotropy = 4;

    // Darkened kraft core silhouette texture for real slab thickness!
    const cc = document.createElement('canvas'); cc.width = w; cc.height = h;
    const cctx = cc.getContext('2d');
    cctx.drawImage(c, 0, 0);
    cctx.globalCompositeOperation = 'source-in';
    cctx.fillStyle = edgeColorFor(baseCol); cctx.fillRect(0, 0, w, h);
    const coreTex = new THREE.CanvasTexture(cc);
    coreTex.colorSpace = THREE.SRGBColorSpace; coreTex.anisotropy = 4;
    return { frontTex, coreTex, baseCol };
  }

  function makeHillTex(THREE, col, patternCol, stock) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 160;
    const ctx = c.getContext('2d');
    const w = 256, h = 160;
    ctx.clearRect(0, 0, w, h);
    const dome = () => {
      ctx.beginPath();
      ctx.moveTo(10, h);
      ctx.quadraticCurveTo(w * 0.5, -h * 0.72, w - 10, h);
      ctx.closePath();
    };
    ctx.fillStyle = col; dome(); ctx.fill();
    ctx.save(); dome(); ctx.clip();
    // Stepped layered paper ridge band inside the hill
    drawPaperLayer(ctx, () => {
      ctx.beginPath(); ctx.moveTo(26, h); ctx.quadraticCurveTo(w * 0.5, 16, w - 26, h); ctx.closePath();
    }, shadeHex(col, 0.12), { shadow: 4.5, lip: true });
    ctx.strokeStyle = patternCol; ctx.lineWidth = 2.8;
    for (let y = 44; y < h; y += 26) {
      for (let x = (y % 52 === 44 ? 12 : 0); x < w; x += 28) {
        ctx.beginPath(); ctx.arc(x, y, 13, Math.PI, TAU); ctx.stroke();
        ctx.fillStyle = '#f2cc5a'; ctx.beginPath(); ctx.arc(x, y - 5, 3.2, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
    applyCutEdge(ctx, w, h, col, true);
    applyCardstockTooth(ctx, w, h, stock.sheet, 0.50, 0.24);
    const frontTex = new THREE.CanvasTexture(c);
    frontTex.colorSpace = THREE.SRGBColorSpace; frontTex.anisotropy = 4;
    const cc = document.createElement('canvas'); cc.width = w; cc.height = h;
    const cctx = cc.getContext('2d'); cctx.drawImage(c, 0, 0);
    cctx.globalCompositeOperation = 'source-in'; cctx.fillStyle = edgeColorFor(col); cctx.fillRect(0, 0, w, h);
    const coreTex = new THREE.CanvasTexture(cc); coreTex.colorSpace = THREE.SRGBColorSpace; coreTex.anisotropy = 4;
    return { frontTex, coreTex };
  }

  function makeTrainCarTex(THREE, mainCol, accentCol, isLoco, isEmissive, stock) {
    return mkTex(THREE, 256, 128, (ctx, w, h) => {
      if (isEmissive) {
        ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ffd262';
        if (isLoco) ctx.fillRect(26, 26, 54, 42);
        else for (const cx of [54, 128, 202]) { ctx.beginPath(); ctx.roundRect(cx - 20, 28, 40, 44, [16, 16, 4, 4]); ctx.fill(); }
        return;
      }
      ctx.fillStyle = mainCol; ctx.fillRect(0, 0, w, h);
      drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.rect(10, 10, w - 20, h - 20); }, mainCol, { shadow: 2.5, lip: true, outline: accentCol });
      if (isLoco) {
        drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.roundRect(22, 22, 62, 50, 5); }, '#fff0c4', { shadow: 3, lip: true, outline: '#2d1c12' });
        drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.rect(104, 52, 132, 16); }, accentCol, { shadow: 2.5, lip: true });
        for (let x = 114; x < 232; x += 22) { ctx.fillStyle = '#fff5dc'; ctx.beginPath(); ctx.arc(x, 60, 4.5, 0, TAU); ctx.fill(); }
      } else {
        for (const cx of [54, 128, 202]) {
          drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.roundRect(cx - 24, 24, 48, 52, [20, 20, 4, 4]); }, '#ffe89a', { shadow: 3.2, lip: true, outline: '#2d1c12' });
        }
        for (let x = 24; x < w - 18; x += 22) { ctx.fillStyle = accentCol; ctx.beginPath(); ctx.arc(x, 102, 5, 0, TAU); ctx.fill(); }
      }
      ctx.strokeStyle = '#2d1c12'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, w - 6, h - 6);
      applyCardstockTooth(ctx, w, h, stock.sheet, 0.44, 0);
    });
  }

  function makeLampTex(THREE, isEmissive, stock) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256;
    const ctx = c.getContext('2d');
    const w = 128, h = 256;
    ctx.clearRect(0, 0, w, h);
    if (isEmissive) {
      ctx.fillStyle = '#ffd86e'; ctx.beginPath(); ctx.arc(w * 0.5, 58, 27, 0, TAU); ctx.fill();
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { frontTex: t };
    }
    drawPaperLayer(ctx, () => {
      ctx.beginPath(); ctx.moveTo(w * 0.43, 86); ctx.lineTo(w * 0.57, 86); ctx.lineTo(w * 0.65, 252); ctx.lineTo(w * 0.35, 252); ctx.closePath();
    }, '#342722', { shadow: 2.5, lip: true });
    ctx.fillStyle = '#edc14a'; ctx.fillRect(w * 0.45, 146, w * 0.1, 44);
    drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.arc(w * 0.5, 58, 30, 0, TAU); }, '#fff0b8', { shadow: 3, lip: true, outline: '#2d1c12' });
    ctx.fillStyle = '#d94230'; ctx.beginPath(); ctx.arc(w * 0.5, 58, 7.5, 0, TAU); ctx.fill();
    applyCutEdge(ctx, w, h, '#342722', true);
    applyCardstockTooth(ctx, w, h, stock.sheet, 0.45, 0.2);
    const frontTex = new THREE.CanvasTexture(c); frontTex.colorSpace = THREE.SRGBColorSpace; frontTex.anisotropy = 4;
    const cc = document.createElement('canvas'); cc.width = w; cc.height = h;
    const cctx = cc.getContext('2d'); cctx.drawImage(c, 0, 0);
    cctx.globalCompositeOperation = 'source-in'; cctx.fillStyle = '#261a14'; cctx.fillRect(0, 0, w, h);
    const coreTex = new THREE.CanvasTexture(cc); coreTex.colorSpace = THREE.SRGBColorSpace;
    return { frontTex, coreTex };
  }

  // ---------- Dead-Matte Paper BRDF + PCSS Contact-Hardening Soft Shadows (three@0.170.0 compatible!) ----------
  let lightsPatched = null;
  function getPaperLightsChunk(THREE) {
    if (lightsPatched !== null) return lightsPatched;
    const src = THREE.ShaderChunk.lights_fragment_begin;
    const key = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]';
    const at = src.indexOf(key);
    if (at < 0) { lightsPatched = src; return src; }
    const end = src.indexOf(';', at) + 1;
    const call = src.slice(at + 'directLight.color *= '.length, end);
    lightsPatched = src.slice(0, at) + 'gPaperShadow = ' + call + '\n#ifdef PAPERCRAFT_PCSS\ngPaperShadowT = orLitT;\n#else\ngPaperShadowT = gPaperShadow;\n#endif\n' + src.slice(end);
    return lightsPatched;
  }

  const LAMBERT_PAPER = /* glsl */`
varying vec3 vViewPosition;
uniform float uPaperWrap; uniform vec3 uPaperLeak; uniform float uPaperTrans; uniform vec3 uPaperTransTint;
float gPaperShadow = 1.0; float gPaperShadowT = 1.0;
struct LambertMaterial { vec3 diffuseColor; float specularStrength; };
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  float nl = dot( geometryNormal, directLight.direction );
  float front = saturate( ( nl + uPaperWrap ) / ( 1.0 + uPaperWrap ) );
  vec3 irradiance = front * directLight.color * mix( uPaperLeak, vec3( 1.0 ), gPaperShadow );
  float back = saturate( ( - nl + 0.1 ) / 1.1 );
  irradiance += back * uPaperTrans * uPaperTransTint * directLight.color * gPaperShadowT;
  reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
  gPaperShadow = 1.0; gPaperShadowT = 1.0;
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct RE_Direct_Lambert
#define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert
`;

  function enablePaperPCSS(THREE, light, { softness = 0.28, maxPenumbra = 1.35, minPenumbra = 0.025, sheet = 0.35, blockerSamples = 16, filterSamples = 24 } = {}) {
    const chunk = THREE.ShaderChunk.shadowmap_pars_fragment;
    if (chunk.includes('papercraftPCSS')) return true;
    const cam = light.shadow.camera;
    const width = cam.right - cam.left, range = cam.far - cam.near;
    const f = (v) => v.toFixed(6);
    const fn = /* glsl */`
#define PAPERCRAFT_PCSS
#define OR_SEARCH_UV ${f(maxPenumbra / width)}
#define OR_PENUMBRA ${f((range * softness) / width)}
#define OR_MIN_UV ${f(minPenumbra / width)}
#define OR_THICK ${f(sheet / range)}
float orLitT = 1.0;
float orIGN( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
vec2 orVogel( int i, int n, float phi ) { float r = sqrt( ( float( i ) + 0.5 ) / float( n ) ); float t = float( i ) * 2.39996323 + phi; return vec2( cos( t ), sin( t ) ) * r; }
float papercraftPCSS( sampler2D sm, vec2 uv, float zr ) {
  float phi = orIGN( gl_FragCoord.xy ) * 6.2831853;
  float blk = 0.0; float n = 0.0;
  for ( int i = 0; i < ${blockerSamples}; i ++ ) {
    float d = unpackRGBAToDepth( texture2D( sm, uv + orVogel( i, ${blockerSamples}, phi ) * OR_SEARCH_UV ) );
    if ( d < zr ) { blk += d; n += 1.0; }
  }
  if ( n < 0.5 ) { orLitT = 1.0; return 1.0; }
  blk /= n;
  float rad = clamp( ( zr - blk ) * OR_PENUMBRA, OR_MIN_UV, OR_SEARCH_UV );
  float s = 0.0; float st = 0.0;
  for ( int i = 0; i < ${filterSamples}; i ++ ) {
    float d = unpackRGBAToDepth( texture2D( sm, uv + orVogel( i, ${filterSamples}, phi + 1.7 ) * rad ) );
    s += step( zr, d ); st += step( zr - OR_THICK, d );
  }
  orLitT = st / float( ${filterSamples} );
  return s / float( ${filterSamples} );
}
`;
    // Match three@0.170.0 BasicShadowMap branch (or r180+ texture2D .r branch)
    const target170 = 'shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );';
    const at = chunk.lastIndexOf(target170);
    if (at < 0) return false;
    const patched = chunk.slice(0, at) + 'shadow = papercraftPCSS( shadowMap, shadowCoord.xy, shadowCoord.z );' + chunk.slice(at + target170.length);
    THREE.ShaderChunk.shadowmap_pars_fragment = patched.replace('#ifdef USE_SHADOWMAP', '#ifdef USE_SHADOWMAP\n' + fn);
    return true;
  }

  // ---------- Studio Macro-Lens Post Pipeline (Depth+Y Tilt-Shift DOF + Contact AO + Silhouette + ACES Grade) ----------
  const POST_VERT = /* glsl */`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`;
  const POST_COMMON = /* glsl */`
#include <packing>
uniform sampler2D tColor; uniform sampler2D tDepth;
uniform vec2 uRes; uniform float uNear; uniform float uFar;
uniform vec4 uDof;  // focusY, focusViewZ, band, ramp
uniform vec4 uDof2; // maxBlurPx, nearGain, farGain, depthWeight
uniform float uKD;
varying vec2 vUv;
float rawDepth( vec2 uv ) { return texture2D( tDepth, uv ).r; }
float viewDepth( vec2 uv ) { return -perspectiveDepthToViewZ( rawDepth( uv ), uNear, uFar ); }
float coc( vec2 uv ) {
  float z = viewDepth( uv );
  float c = mix( uv.y - uDof.x, ( z - uDof.y ) / max( uDof.y, 0.1 ) * uKD, uDof2.w );
  float a = clamp( ( abs( c ) - uDof.z * 0.5 ) / max( uDof.w, 0.02 ), 0.0, 1.0 );
  a = a * a * ( 3.0 - 2.0 * a ) * 0.35 + a * 0.65;
  return min( a * ( c < 0.0 ? uDof2.y : uDof2.z ), 1.0 ) * uDof2.x;
}
float ign( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
float hash12( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * 0.1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
`;

  const DOF_FRAG = POST_COMMON + /* glsl */`
uniform float uBoost;
void main() {
  vec2 texel = 1.0 / uRes;
  vec3 base = texture2D( tColor, vUv ).rgb;
  float c = coc( vUv );
  if ( c < 0.55 ) { gl_FragColor = vec4( base, 1.0 ); return; }
  float phi = hash12( gl_FragCoord.xy ) * 6.2831853;
  vec3 acc = base; float wsum = 1.0;
  for ( int i = 0; i < 32; i ++ ) {
    float tr = pow( ( float( i ) + 0.5 ) / 32.0, 0.75 );
    float t = float( i ) * 2.39996323 + phi;
    vec2 o = vec2( cos( t ), sin( t ) ) * tr * c;
    vec2 uv = clamp( vUv + o * texel, 0.001, 0.999 );
    float d = length( o );
    float w = smoothstep( d - 1.0, d + 1.0, coc( uv ) ) * pow( tr, 0.6667 );
    vec3 s = min( texture2D( tColor, uv ).rgb, vec3( 16.0 ) );
    w *= 1.0 + uBoost * min( dot( s, vec3( 0.2126, 0.7152, 0.0722 ) ), 5.0 );
    acc += s * w; wsum += w;
  }
  gl_FragColor = vec4( acc / wsum, 1.0 );
}
`;

  const GRADE_FRAG = POST_COMMON + /* glsl */`
uniform sampler2D tSharp;
uniform mat4 uInvProj; uniform mat4 uCamWorld; uniform vec3 uFocusW; uniform vec3 uRight; uniform float uFallR;
uniform vec4 uGrade;   // exposure, contrast, saturation, shadowLift
uniform vec3 uTint; uniform vec3 uShadowTint; uniform float uGreen;
uniform vec4 uFall;    // falloff, tint, edgeLine, edgeLinePx
uniform vec3 uEdgeCol;
uniform vec4 uAo;      // strength, worldRadius, bias, -
uniform vec3 uAoTint; uniform vec2 uProjXY;
uniform vec3 uHaze; uniform vec3 uHazeP;
uniform vec4 uLens;    // vignette, grain, grainPx, chromaPx
uniform vec3 uVigCol; uniform float uTime; uniform float uSharpen;
vec3 aces( vec3 x ) { return clamp( ( x * ( 2.51 * x + 0.03 ) ) / ( x * ( 2.43 * x + 0.59 ) + 0.14 ), 0.0, 1.0 ); }
vec3 toSRGB( vec3 c ) { c = max( c, 0.0 ); return mix( c * 12.92, 1.055 * pow( c, vec3( 1.0 / 2.4 ) ) - 0.055, step( 0.0031308, c ) ); }
float luma( vec3 c ) { return dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); }
vec3 viewAt( vec2 uv ) { vec4 v = uInvProj * vec4( uv * 2.0 - 1.0, rawDepth( uv ) * 2.0 - 1.0, 1.0 ); return v.xyz / v.w; }
float contactAO( vec2 uv, vec2 texel ) {
  vec3 P = viewAt( uv );
  if ( -P.z > uFar * 0.85 ) return 1.0;
  vec3 pr = viewAt( uv + vec2( texel.x, 0.0 ) ), pl = viewAt( uv - vec2( texel.x, 0.0 ) );
  vec3 pu = viewAt( uv + vec2( 0.0, texel.y ) ), pd = viewAt( uv - vec2( 0.0, texel.y ) );
  vec3 dx = abs( pr.z - P.z ) < abs( P.z - pl.z ) ? pr - P : P - pl;
  vec3 dy = abs( pu.z - P.z ) < abs( P.z - pd.z ) ? pu - P : P - pd;
  vec3 N = normalize( cross( dx, dy ) );
  float R = uAo.y;
  vec2 rUv = R * uProjXY / ( 2.0 * max( -P.z, 1e-3 ) );
  float phi = ign( gl_FragCoord.xy * 1.37 ) * 6.2831853, occ = 0.0;
  for ( int i = 0; i < 8; i ++ ) {
    float r = sqrt( ( float( i ) + 0.5 ) / 8.0 ), t = float( i ) * 2.39996323 + phi;
    vec3 v = viewAt( clamp( uv + vec2( cos( t ), sin( t ) ) * r * rUv, 0.001, 0.999 ) ) - P;
    float dv = dot( v, v );
    float fall = clamp( 1.0 - dv / ( R * R ), 0.0, 1.0 );
    occ += min( max( dot( v, N ) - uAo.z, 0.0 ) / ( dv + 1e-4 ) * R, 1.5 ) * fall;
  }
  return clamp( 1.0 - uAo.x * occ / 8.0, 0.0, 1.0 );
}
vec3 worldAt( vec2 uv, float depth ) {
  vec4 v = uInvProj * vec4( uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0 );
  return ( uCamWorld * vec4( v.xyz / v.w, 1.0 ) ).xyz;
}
void main() {
  vec2 texel = 1.0 / uRes;
  vec2 d = vUv - 0.5;
  float c = coc( vUv );
  vec2 ca = d * dot( d, d ) * 4.0 * uLens.w * texel;
  vec3 col = vec3( texture2D( tColor, clamp( vUv + ca, 0.001, 0.999 ) ).r, texture2D( tColor, vUv ).g, texture2D( tColor, clamp( vUv - ca, 0.001, 0.999 ) ).b );
  if ( c > 2.0 ) {
    float rr = min( c * 0.16, 2.6 ); vec3 smC = col;
    for ( int k = 0; k < 6; k ++ ) { float a = float( k ) * 1.0471976 + 0.5; smC += texture2D( tColor, clamp( vUv + vec2( cos( a ), sin( a ) ) * rr * texel, 0.001, 0.999 ) ).rgb; }
    col = mix( col, smC / 7.0, smoothstep( 2.0, 5.0, c ) );
  }
  if ( c < 0.6 && uSharpen > 0.0 ) {
    vec3 n = texture2D( tSharp, vUv + vec2( texel.x, 0.0 ) ).rgb + texture2D( tSharp, vUv - vec2( texel.x, 0.0 ) ).rgb
           + texture2D( tSharp, vUv + vec2( 0.0, texel.y ) ).rgb + texture2D( tSharp, vUv - vec2( 0.0, texel.y ) ).rgb;
    col += clamp( ( col - n * 0.25 ) * uSharpen, -0.22, 0.22 ) * ( 1.0 - c / 0.6 );
  }
  float depth = rawDepth( vUv );
  vec3 wp = worldAt( vUv, depth );
  if ( uAo.x > 0.0 ) col *= mix( uAoTint, vec3( 1.0 ), mix( contactAO( vUv, texel ), 1.0, smoothstep( 2.0, 7.5, c ) ) );
  float t = clamp( dot( wp - uFocusW, uRight ) / max( uFallR, 1.0 ), -1.0, 1.0 );
  col *= ( 1.0 - uFall.x * t ) * vec3( 1.0 - uFall.y * 0.5 * t, 1.0, 1.0 + uFall.y * t );
  if ( uFall.z > 0.0 ) {
    float z = viewDepth( vUv ), r = uFall.w;
    float zf = max( max( viewDepth( clamp( vUv + vec2( r, 0.0 ) * texel, 0.001, 0.999 ) ), viewDepth( clamp( vUv - vec2( r, 0.0 ) * texel, 0.001, 0.999 ) ) ),
                    max( viewDepth( clamp( vUv + vec2( 0.0, r ) * texel, 0.001, 0.999 ) ), viewDepth( clamp( vUv - vec2( 0.0, r ) * texel, 0.001, 0.999 ) ) ) );
    float zs = 0.0035 * z;
    float line = smoothstep( zs, zs * 2.6, zf - z ) * uFall.z * ( 1.0 - smoothstep( 1.5, 4.0, c ) );
    col = mix( col, col * uEdgeCol, clamp( line, 0.0, 1.0 ) );
  }
  col = aces( col * uGrade.x * uTint );
  float l = luma( col );
  col = max( mix( vec3( l ), col, uGrade.z ), 0.0 );
  col = toSRGB( col );
  col = ( col - 0.42 ) * uGrade.y + 0.42;
  float gm = smoothstep( 0.1, 0.3, col.g - col.b ) * smoothstep( -0.2, -0.05, col.g - col.r ) * uGreen;
  col = mix( col, mix( vec3( luma( col ) ), col, 0.48 ) * vec3( 0.97, 1.0, 1.03 ), clamp( gm, 0.0, 1.0 ) );
  col += uShadowTint * uGrade.w * ( 1.0 - smoothstep( 0.0, 0.45, l ) );
  vec2 rel = wp.xz - uFocusW.xz; vec2 rg = normalize( uRight.xz ); vec2 fg = vec2( -rg.y, rg.x );
  float hd = length( vec2( dot( rel, rg ) * 0.72, max( 0.0, -dot( rel, fg ) ) ) );
  float h = depth >= 0.99998 ? 1.0 : smoothstep( uHazeP.x, uHazeP.y, hd );
  col = mix( col, uHaze, h * uHazeP.z );
  float vg = smoothstep( 0.22, 0.88, length( d * vec2( 1.0, 0.85 ) ) * 1.15 );
  col = mix( col, uVigCol, vg * uLens.x );
  vec2 gp = floor( gl_FragCoord.xy / uLens.z );
  float nz = hash12( gp + floor( uTime * 30.0 ) * 17.0 ) - 0.5;
  col += nz * uLens.y * ( 0.35 + 1.2 * sqrt( max( l, 0.0 ) ) * ( 1.0 - 0.6 * l ) ) * ( 1.0 - smoothstep( 1.0, 4.0, c ) );
  gl_FragColor = vec4( clamp( col, 0.0, 1.0 ), 1.0 );
}
`;

  P.popup = async function popup(F, opt = {}) {
    const THREE = await import('three');
    const W0 = F.W, H0 = F.H, PT = F.portrait, SQ = W0 === H0;
    const seed0 = hashS(opt.seed ?? document.title ?? 'popup');
    const R = rngOf(seed0);
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const W = { THREE, V3, W: W0, H: H0, portrait: PT, L: (l, p, s) => (SQ ? (s ?? l) : PT ? (p ?? l) : l) };
    F.blurBase?.(1);

    // ---------- Renderer & Scene ----------
    const canvas = el('canvas', `left:0;top:0;width:${W0}px;height:${H0}px;z-index:1;pointer-events:none`, F.stage);
    canvas.dataset.motion = 'skip';
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W0, H0, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping; // PaperPost handles ACES + sRGB!
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.BasicShadowMap; // Patched into PCSS below!

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(MOODS.day.bg);

    const camera = new THREE.PerspectiveCamera(opt.fov ?? 32, W0 / H0, 0.4, 320);

    // Shared Paper BRDF uniforms (updated every frame from active mood)
    const paperUniforms = {
      uPaperWrap: { value: MOODS.day.wrap },
      uPaperLeak: { value: new THREE.Color(MOODS.day.leak) },
      uPaperTrans: { value: MOODS.day.trans },
      uPaperTransTint: { value: new THREE.Color(MOODS.day.transTint) },
    };

    const stock = makePaperStock(THREE, seed0);
    const lightsChunk = getPaperLightsChunk(THREE);

    // Dead-matte paper material factory (zero specular, wrap light, coloured shadow leak, back-lit translucency, fibre normal)
    const paperMat = (o = {}) => {
      const m = new THREE.MeshLambertMaterial({
        color: o.color ?? '#ffffff',
        map: o.map ?? null,
        normalMap: o.normalMap === false ? null : (o.normalMap ?? stock.normalMap),
        side: o.side ?? THREE.FrontSide,
        ...(o.alphaTest > 0 ? { alphaTest: o.alphaTest } : {}),
      });
      if (m.normalMap) m.normalScale.set(o.normalScale ?? 0.36, o.normalScale ?? 0.36);
      if (o.emissive) {
        m.emissive.set(o.emissive);
        if (o.emissiveMap) m.emissiveMap = o.emissiveMap;
        m.emissiveIntensity = o.emissiveIntensity ?? 0;
      }
      if (o.toneJitter) {
        const k = 1 + (R() * 2 - 1) * o.toneJitter;
        m.color.multiply(new THREE.Color().setRGB(k * (1 + (k - 1) * 0.35), k, k * (1 - (k - 1) * 0.5)));
      }
      m.onBeforeCompile = (shader) => {
        shader.uniforms.uPaperWrap = paperUniforms.uPaperWrap;
        shader.uniforms.uPaperLeak = paperUniforms.uPaperLeak;
        shader.uniforms.uPaperTrans = paperUniforms.uPaperTrans;
        shader.uniforms.uPaperTransTint = paperUniforms.uPaperTransTint;
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <lights_lambert_pars_fragment>', LAMBERT_PAPER)
          .replace('#include <lights_fragment_begin>', lightsChunk);
      };
      m.customProgramCacheKey = () => (o.alphaTest > 0 ? 'bb-popup-paper-cut' : 'bb-popup-paper');
      return m;
    };

    const clonePaperMat = (m) => {
      const c = m.clone();
      c.onBeforeCompile = m.onBeforeCompile;
      c.customProgramCacheKey = m.customProgramCacheKey;
      return c;
    };

    // ---------- 3-Light Paper Rig (Key + Frontal Fill + Hemisphere) + PCSS Soft Shadows ----------
    const keyLight = new THREE.DirectionalLight(MOODS.day.key, MOODS.day.keyI);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    const shExt = 34, shDist = 66;
    keyLight.shadow.camera.left = -shExt; keyLight.shadow.camera.right = shExt;
    keyLight.shadow.camera.top = shExt; keyLight.shadow.camera.bottom = -shExt;
    keyLight.shadow.camera.near = shDist * 0.25; keyLight.shadow.camera.far = shDist * 1.85;
    keyLight.shadow.bias = -0.0005; keyLight.shadow.normalBias = 0.025;
    enablePaperPCSS(THREE, keyLight, { softness: 0.28, maxPenumbra: 1.35, minPenumbra: 0.025, sheet: 0.35 });

    const fillLight = new THREE.DirectionalLight(MOODS.day.fill, MOODS.day.fillI);
    const hemi = new THREE.HemisphereLight(MOODS.day.hemiSky, MOODS.day.hemiGnd, MOODS.day.hemiI);
    scene.add(keyLight, keyLight.target, fillLight, fillLight.target, hemi);

    // ---------- PaperPost Macro Lens Pipeline ----------
    const rtOpts = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace };
    const rtScene = new THREE.WebGLRenderTarget(W0, H0, { ...rtOpts, samples: 4 });
    rtScene.depthTexture = new THREE.DepthTexture(W0, H0);
    const rtDof = new THREE.WebGLRenderTarget(W0, H0, rtOpts);
    const sharedU = {
      tDepth: { value: rtScene.depthTexture },
      uRes: { value: new THREE.Vector2(W0, H0) },
      uNear: { value: camera.near }, uFar: { value: camera.far },
      uDof: { value: new THREE.Vector4(0.5, 18, 0.30, 0.32) },
      uDof2: { value: new THREE.Vector4(13, 1.55, 1.0, 0.78) },
      uKD: { value: 1.0 },
    };
    const dofMat = new THREE.ShaderMaterial({
      vertexShader: POST_VERT, fragmentShader: DOF_FRAG, depthTest: false, depthWrite: false,
      uniforms: { ...sharedU, tColor: { value: rtScene.texture }, uBoost: { value: 0.42 } },
    });
    const displayVec = (hex) => { const c = new THREE.Color(hex); c.convertLinearToSRGB(); return new THREE.Vector3(c.r, c.g, c.b); };
    const linVec = (hex) => { const c = new THREE.Color(hex); return new THREE.Vector3(c.r, c.g, c.b); };
    const gradeMat = new THREE.ShaderMaterial({
      vertexShader: POST_VERT, fragmentShader: GRADE_FRAG, depthTest: false, depthWrite: false,
      uniforms: {
        ...sharedU, tColor: { value: rtDof.texture }, tSharp: { value: rtScene.texture },
        uInvProj: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() },
        uFocusW: { value: new THREE.Vector3() }, uRight: { value: new THREE.Vector3(1, 0, 0) }, uFallR: { value: 26 },
        uGrade: { value: new THREE.Vector4(0.90, 1.14, 0.98, 0.028) },
        uTint: { value: new THREE.Vector3(1.02, 0.99, 0.97) },
        uShadowTint: { value: displayVec(MOODS.day.shadowTint) },
        uGreen: { value: MOODS.day.greenDesat },
        uFall: { value: new THREE.Vector4(0.11, 0.06, 0.24, 1.1) },
        uEdgeCol: { value: linVec('#c2aa94') },
        uAo: { value: new THREE.Vector4(1.05, 1.45, 0.08, 0) },
        uAoTint: { value: linVec(MOODS.day.aoTint) },
        uProjXY: { value: new THREE.Vector2(1, 1) },
        uHaze: { value: displayVec(MOODS.day.haze) },
        uHazeP: { value: new THREE.Vector3(38, 105, 0.26) },
        uLens: { value: new THREE.Vector4(0.04, 0.010, 1.3, 0.48) },
        uVigCol: { value: displayVec(MOODS.day.vigCol) },
        uTime: { value: 0 }, uSharpen: { value: 0.26 },
      },
    });
    const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), dofMat);
    quad.frustumCulled = false;

    // ---------- Base Giant Unfolded Sepia Blueprint Paper Sheet ----------
    const bpTex = makeBlueprintTex(THREE, seed0, stock);
    bpTex.repeat.set(16, 16);
    const baseSheet = new THREE.Mesh(
      new THREE.PlaneGeometry(280, 280),
      paperMat({ map: bpTex, normalScale: 0.25 })
    );
    baseSheet.rotation.x = -Math.PI / 2;
    baseSheet.position.y = -0.04;
    baseSheet.receiveShadow = true;
    scene.add(baseSheet);

    // Shared layered paper textures
    const grassTex1 = makeTileTex(THREE, 'grass', seed0 + 1, stock);
    const grassTex2 = makeTileTex(THREE, 'grass2', seed0 + 2, stock);
    const cobbleTex = makeTileTex(THREE, 'cobble', seed0 + 3, stock);
    const waterTex = makeTileTex(THREE, 'water', seed0 + 4, stock);
    const sandTex1 = makeTileTex(THREE, 'sand', seed0 + 5, stock);
    const sandTex2 = makeTileTex(THREE, 'sand2', seed0 + 6, stock);
    const stoneTex = makeTileTex(THREE, 'stone', seed0 + 7, stock);
    const treePacks = {
      pine: makeTreeTex(THREE, 'pine', stock),
      blossom: makeTreeTex(THREE, 'blossom', stock),
      autumn: makeTreeTex(THREE, 'autumn', stock),
      oak: makeTreeTex(THREE, 'oak', stock),
      palm: makeTreeTex(THREE, 'palm', stock),
      cypress: makeTreeTex(THREE, 'cypress', stock),
    };
    const lampPack = makeLampTex(THREE, false, stock);
    const lampEmPack = makeLampTex(THREE, true, stock);

    const animFns = [];
    const popItems = [];   // { grp, pivot, at, dur, swayAmp, swayPhase, follow }
    const glowMats = [];
    const glowLights = [];
    const skyKeys = [[0, 'day']];
    const camKeys = [];
    const banners = [];

    // Mount any paper structure on a real crease hinge (pure rotation, damped flap overshoot + quiver, optional wind sway!)
    const addPop = (inner, { x = 0, y = 0, z = 0, ry = 0, at = 0, dur = 0.56, sway = 0, lean = 0 } = {}) => {
      const root = new THREE.Group();
      root.position.set(x, y, z);
      root.rotation.y = ry;
      const pivot = new THREE.Group();
      pivot.add(inner);
      root.add(pivot);
      scene.add(root);
      const restLean = lean || ((R() - 0.5) * 0.045); // subtle hand-placed paper lean (±1.3 deg)
      popItems.push({ root, pivot, at, dur, restLean, swayAmp: sway, swayPhase: x * 0.37 + z * 0.51, follow: inner.userData.follow || null });
      return root;
    };

    // Build a real-thickness laminated paper cutout slab (front + mirrored back + darkened kraft core + alpha depth!)
    function makeLaminatedSlab(w, h, frontTex, coreTex, { thickness = 0.08, x0 = -w / 2, x1 = w / 2, u0 = 0, u1 = 1, shadeMul = 1, emissiveMap = null, emissiveCol = '#ffc45a' } = {}) {
      const sw = x1 - x0;
      const mkPlane = (flip) => {
        const g = new THREE.PlaneGeometry(sw, h);
        const uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
          const u = uv.getX(i);
          uv.setX(i, flip ? u1 - u * (u1 - u0) : u0 + u * (u1 - u0));
        }
        if (flip) g.rotateY(Math.PI);
        g.translate((x0 + x1) / 2, h / 2, 0);
        return g;
      };
      const fMat = paperMat({ map: frontTex, alphaTest: 0.35, normalScale: 0.42, toneJitter: 0.045, ...(emissiveMap ? { emissive: emissiveCol, emissiveMap } : {}) });
      if (shadeMul !== 1) fMat.color.multiplyScalar(shadeMul);
      if (emissiveMap) glowMats.push(fMat);
      const bMat = clonePaperMat(fMat);
      bMat.emissiveMap = null;
      const cMat = paperMat({ map: coreTex, alphaTest: 0.35, normalScale: 0.2, side: THREE.DoubleSide });
      if (shadeMul !== 1) cMat.color.multiplyScalar(shadeMul);
      const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: frontTex, alphaTest: 0.35 });
      const sub = new THREE.Group();
      const gF = mkPlane(false), gB = mkPlane(true);
      const mF = new THREE.Mesh(gF, fMat); mF.position.z = thickness * 0.5; mF.castShadow = mF.receiveShadow = true; mF.customDepthMaterial = depthMat;
      const mB = new THREE.Mesh(gB, bMat); mB.position.z = -thickness * 0.5; mB.castShadow = mB.receiveShadow = true; mB.customDepthMaterial = depthMat;
      const mC = new THREE.Mesh(gF, cMat); mC.position.z = 0; mC.castShadow = false; mC.receiveShadow = true;
      sub.add(mF, mB, mC);
      return sub;
    }

    // ---------- Flipping Paper Ground Tiles (sepia blueprint -> painted grass / cobble / teal water) ----------
    const tileFlipItems = [];
    W.tiles = (o = {}) => {
      const { x0 = -34, x1 = 42, z0 = -20, z1 = 20, step = 2.4, waveOf, kindOf } = o;
      const geo = new THREE.BoxGeometry(step * 0.975, 0.06, step * 0.975);
      const sepiaMat = paperMat({ color: '#ede2c9', normalScale: 0.25 });
      const mats = {
        grass: paperMat({ map: grassTex1, normalScale: 0.32 }),
        grass2: paperMat({ map: grassTex2, normalScale: 0.32 }),
        cobble: paperMat({ map: cobbleTex, normalScale: 0.36 }),
        water: paperMat({ map: waterTex, normalScale: 0.22 }),
        sand: paperMat({ map: sandTex1, normalScale: 0.34 }),
        sand2: paperMat({ map: sandTex2, normalScale: 0.34 }),
        stone: paperMat({ map: stoneTex, normalScale: 0.36 }),
      };
      for (let x = x0; x <= x1; x += step) {
        for (let z = z0; z <= z1; z += step) {
          const kind = kindOf ? kindOf(x, z) : ((Math.round(x + z) & 1) ? 'grass' : 'grass2');
          if (!kind) continue;
          const at = waveOf ? waveOf(x, z) : 0;
          const topM = mats[kind] || mats.grass;
          const tile = new THREE.Mesh(geo, [sepiaMat, sepiaMat, topM, sepiaMat, sepiaMat, sepiaMat]);
          tile.position.set(x + (R() - 0.5) * 0.06, kind === 'water' ? -0.015 : 0.02, z + (R() - 0.5) * 0.06);
          tile.rotation.y = (R() - 0.5) * 0.05;
          tile.receiveShadow = true;
          tile.castShadow = true;
          scene.add(tile);
          tileFlipItems.push({ mesh: tile, at, dur: 0.50 + R() * 0.16, baseY: tile.position.y });
        }
      }
      F.info('diorama', 0, F.duration, { group: 'tiles' });
    };

    // ---------- 3D Spline Paper Railway Track ----------
    W.track = (pts, o = {}) => {
      const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => V3(x, y, z)), false, 'catmullrom', 0.45);
      const len = curve.getLength();
      const segs = Math.round(len * 2.4);
      const tieGeo = new THREE.BoxGeometry(1.55, 0.075, 0.24);
      const tieMat = paperMat({ color: '#6b4528', normalScale: 0.35 });
      const railGeo = new THREE.BoxGeometry(0.11, 0.11, (len / segs) * 1.15);
      const railMat = paperMat({ color: '#3b2b22', normalScale: 0.25 });
      const waveOf = o.waveOf ?? ((u) => u * 6);
      const trackParts = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs, p = curve.getPointAt(u), tan = curve.getTangentAt(u);
        const g = new THREE.Group();
        g.position.copy(p);
        g.rotation.y = Math.atan2(tan.x, tan.z);
        g.rotation.x = -Math.asin(cl(tan.y, -0.9, 0.9));
        const tie = new THREE.Mesh(tieGeo, tieMat); tie.position.y = 0.06; tie.castShadow = true; tie.receiveShadow = true; g.add(tie);
        for (const sx of [-0.46, 0.46]) {
          const rail = new THREE.Mesh(railGeo, railMat); rail.position.set(sx, 0.13, 0); rail.castShadow = true; g.add(rail);
        }
        scene.add(g);
        trackParts.push({ grp: g, at: waveOf(u, p), basePitch: g.rotation.x });
      }
      animFns.push((t) => {
        for (const tp of trackParts) {
          const dt = t - tp.at;
          if (dt <= 0) { tp.grp.visible = false; continue; }
          tp.grp.visible = true;
          const q = sm(cl(dt / 0.32));
          tp.grp.rotation.x = lerp(tp.basePitch - Math.PI / 2, tp.basePitch, flapCurve(dt, 0.36));
          tp.grp.scale.setScalar(lerp(0.65, 1, q));
        }
      });
      return { curve, len, at: (u) => curve.getPointAt(cl(u)), tan: (u) => curve.getTangentAt(cl(u)) };
    };

    // ---------- Curved 3D Spline Sandstone / Merchant Road (non-railway journeys!) ----------
    W.road = (pts, o = {}) => {
      const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => V3(x, y, z)), false, 'catmullrom', 0.45);
      const len = curve.getLength();
      const segs = Math.round(len * 1.45);
      const wRoad = o.width ?? 2.25;
      const slabGeo = new THREE.BoxGeometry(wRoad, 0.08, (len / segs) * 1.12);
      const slabMat = paperMat({ map: stoneTex, color: o.color ?? '#f2e0be', normalScale: 0.35 });
      const curbMat = paperMat({ color: o.curb ?? '#a67444', normalScale: 0.35 });
      const curbGeo = new THREE.BoxGeometry(0.14, 0.14, (len / segs) * 1.12);
      const waveOf = o.waveOf ?? ((u) => u * 6);
      const roadParts = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs, p = curve.getPointAt(u), tan = curve.getTangentAt(u);
        const g = new THREE.Group();
        g.position.copy(p);
        g.rotation.y = Math.atan2(tan.x, tan.z);
        g.rotation.x = -Math.asin(cl(tan.y, -0.9, 0.9));
        const slab = new THREE.Mesh(slabGeo, slabMat); slab.position.y = 0.06; slab.receiveShadow = true; slab.castShadow = true; g.add(slab);
        for (const sx of [-wRoad / 2 + 0.08, wRoad / 2 - 0.08]) {
          const cb = new THREE.Mesh(curbGeo, curbMat); cb.position.set(sx, 0.10, 0); cb.castShadow = true; g.add(cb);
        }
        scene.add(g);
        roadParts.push({ grp: g, at: waveOf(u, p), basePitch: g.rotation.x });
      }
      animFns.push((t) => {
        for (const rp of roadParts) {
          const dt = t - rp.at;
          if (dt <= 0) { rp.grp.visible = false; continue; }
          rp.grp.visible = true;
          const q = sm(cl(dt / 0.36));
          rp.grp.rotation.x = lerp(rp.basePitch - Math.PI / 2, rp.basePitch, flapCurve(dt, 0.42));
          rp.grp.scale.setScalar(lerp(0.6, 1, q));
        }
      });
      return { curve, len, at: (u) => curve.getPointAt(cl(u)), tan: (u) => curve.getTangentAt(cl(u)) };
    };

    // ---------- Monumental Sandstone Arch / City Gate Spanning a Road Spline ----------
    W.arch = (o = {}) => {
      const { track, u = 0.45, w = 4.6, h = 4.2, color = '#d6995c', trim = '#306d88', at = 0 } = o;
      const p = track ? track.at(u) : V3(o.x ?? 0, 0, o.z ?? 0);
      const tan = track ? track.tan(u) : V3(1, 0, 0);
      const ry = o.ry ?? Math.atan2(tan.x, tan.z);
      const g = new THREE.Group();
      const mat = paperMat({ map: stoneTex, color, normalScale: 0.42 });
      const trimM = paperMat({ color: trim, normalScale: 0.35 });
      const legW = 0.95, span = w - legW * 2;
      for (const sx of [-(span / 2 + legW / 2), (span / 2 + legW / 2)]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(legW, h * 0.78, 1.35), mat);
        leg.position.set(sx, h * 0.39, 0); leg.castShadow = true; leg.receiveShadow = true; g.add(leg);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(legW + 0.22, 0.25, 1.55), trimM);
        cap.position.set(sx, h * 0.78, 0); cap.castShadow = true; g.add(cap);
      }
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, h * 0.26, 1.48), mat);
      lintel.position.set(0, h * 0.88, 0); lintel.castShadow = true; lintel.receiveShadow = true; g.add(lintel);
      const frieze = new THREE.Mesh(new THREE.BoxGeometry(w + 0.65, 0.26, 1.65), trimM);
      frieze.position.set(0, h * 1.02, 0); frieze.castShadow = true; g.add(frieze);
      return addPop(g, { x: p.x, y: p.y, z: p.z, ry, at, dur: 0.66 });
    };

    // ---------- Folk-Art Tiered Paper Pagoda (Eastern Gate / Landmark) ----------
    W.pagoda = (o = {}) => {
      const { x = 0, z = 0, ry = 0, tiers = 3, wall = '#f3e2c0', roof = '#c83428', pillar = '#a82c22', at = 0 } = o;
      const g = new THREE.Group();
      const baseM = paperMat({ map: stoneTex, color: '#e6d4b2', normalScale: 0.36 });
      const wallM = mkBuildingMat(wall, pillar, { cols: 2, rows: 1 });
      const roofM = paperMat({ map: makeRoofTex(THREE, roof, stock), normalScale: 0.44 });
      const goldM = paperMat({ color: '#f2c144', normalScale: 0.25 });
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 3.8), baseM);
      plinth.position.y = 0.22; plinth.castShadow = true; plinth.receiveShadow = true; g.add(plinth);
      let cy = 0.45;
      for (let i = 0; i < tiers; i++) {
        const bw = 2.85 - i * 0.56, bh = 1.48 - i * 0.14;
        const body = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bw), wallM);
        body.position.y = cy + bh / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
        const eave = new THREE.Mesh(new THREE.ConeGeometry(bw * 0.96, 0.78, 4), roofM);
        eave.position.y = cy + bh + 0.34; eave.rotation.y = Math.PI / 4; eave.castShadow = true; g.add(eave);
        cy += bh + 0.56;
      }
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 6), goldM);
      spire.position.y = cy + 0.45; spire.castShadow = true; g.add(spire);
      return addPop(g, { x, z, ry, at, dur: 0.72 });
    };

    // ---------- Folk-Art Domed Caravanserai / Silk Road Bazaar Pavilion ----------
    W.dome = (o = {}) => {
      const { x = 0, z = 0, ry = 0, w = 3.2, h = 2.6, d = 3.0, wall = '#efd8b0', dome = '#277a8c', trim = '#d98830', at = 0 } = o;
      const g = new THREE.Group();
      const wallM = mkBuildingMat(wall, trim, { cols: 2, rows: h > 2.8 ? 2 : 1, door: true });
      const domeM = paperMat({ map: makeRoofTex(THREE, dome, stock), normalScale: 0.40, toneJitter: 0.04 });
      const goldM = paperMat({ color: '#f2c144', normalScale: 0.25 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallM);
      body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(Math.min(w, d) * 0.42, Math.min(w, d) * 0.45, 0.42, 10), paperMat({ color: trim, normalScale: 0.32 }));
      collar.position.y = h + 0.20; collar.castShadow = true; g.add(collar);
      const cup = new THREE.Mesh(new THREE.SphereGeometry(Math.min(w, d) * 0.43, 12, 10, 0, TAU, 0, Math.PI * 0.62), domeM);
      cup.scale.set(1, 1.18, 1); cup.position.y = h + 0.34; cup.castShadow = true; g.add(cup);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.72, 6), goldM);
      finial.position.y = h + Math.min(w, d) * 0.56 + 0.55; finial.castShadow = true; g.add(finial);
      return addPop(g, { x, z, ry, at, dur: 0.66 });
    };

    // ---------- Articulated Folk-Art Silk Road Merchant Caravan (Canopy Wagon + Silk-Laden Paper Camels!) ----------
    W.caravan = (o = {}) => {
      const { track, camels = 3, start = 0, end = F.duration, from = 0.14, to = 0.93 } = o;
      const woodM = paperMat({ color: '#7a4526', normalScale: 0.35 });
      const canopyM = paperMat({ map: makeRoofTex(THREE, '#c83428', stock), normalScale: 0.40 });
      const goldM = paperMat({ color: '#f2c244', normalScale: 0.25 });
      const creamM = paperMat({ color: '#f6ebd0', normalScale: 0.32 });
      const baleCols = ['#2a6c8e', '#c83428', '#e8a234', '#6e3f78'];

      // Cut-paper folk-art camel texture (layered silhouette + colourful woven saddle blanket + spice packs!)
      const makeCamelPack = (baleHex) => {
        const c = document.createElement('canvas'); c.width = 256; c.height = 256;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, 256, 256);
        const bodyPath = () => {
          ctx.beginPath();
          // Standing Bactrian/dromedary paper camel facing RIGHT (+x)!
          ctx.moveTo(56, 248); ctx.lineTo(74, 248); ctx.lineTo(82, 166);
          ctx.lineTo(156, 166); ctx.lineTo(164, 248); ctx.lineTo(182, 248);
          ctx.lineTo(184, 152);
          ctx.quadraticCurveTo(208, 134, 212, 82);
          ctx.quadraticCurveTo(234, 72, 240, 86); // head & muzzle
          ctx.quadraticCurveTo(234, 102, 214, 102);
          ctx.quadraticCurveTo(200, 118, 178, 118);
          ctx.quadraticCurveTo(154, 72, 128, 76); // hump 1
          ctx.quadraticCurveTo(106, 74, 92, 104); // hump 2
          ctx.quadraticCurveTo(56, 106, 48, 146);
          ctx.lineTo(44, 248); ctx.closePath();
        };
        drawPaperLayer(ctx, bodyPath, '#c99352', { shadow: 3.5, lip: true });
        // Layered woven saddle blanket & silk pack!
        drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.roundRect(86, 86, 82, 54, 10); }, baleHex, { shadow: 3.5, lip: true, outline: '#2d1c12' });
        drawPaperLayer(ctx, () => { ctx.beginPath(); ctx.roundRect(100, 74, 54, 28, 8); }, '#f5cc54', { shadow: 2.5, lip: true, outline: '#2d1c12' });
        // Eye dot
        ctx.fillStyle = '#2d1c12'; ctx.beginPath(); ctx.arc(220, 84, 3.5, 0, TAU); ctx.fill();
        applyCutEdge(ctx, 256, 256, '#c99352', true);
        applyCardstockTooth(ctx, 256, 256, stock.sheet, 0.48, 0.16);
        const frontTex = new THREE.CanvasTexture(c); frontTex.colorSpace = THREE.SRGBColorSpace; frontTex.anisotropy = 4;
        const cc = document.createElement('canvas'); cc.width = 256; cc.height = 256;
        const cctx = cc.getContext('2d'); cctx.drawImage(c, 0, 0);
        cctx.globalCompositeOperation = 'source-in'; cctx.fillStyle = edgeColorFor('#c99352'); cctx.fillRect(0, 0, 256, 256);
        const coreTex = new THREE.CanvasTexture(cc); coreTex.colorSpace = THREE.SRGBColorSpace;
        return { frontTex, coreTex };
      };

      const units = [], wheels = [];
      // Unit 0: Ornate Silk Road Merchant Canopy Wagon (warm glowing paper lantern at front!)
      const wagon = new THREE.Group();
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.45, 2.55), woodM); bed.position.y = 0.68; bed.castShadow = true; wagon.add(bed);
      const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 2.35, 10, 1, false, 0, Math.PI), canopyM);
      hood.rotation.z = Math.PI / 2; hood.rotation.y = Math.PI / 2; hood.position.y = 1.15; hood.castShadow = true; wagon.add(hood);
      const trimR = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.16, 2.48), goldM); trimR.position.y = 0.94; wagon.add(trimR);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.45, 0.55), creamM); seat.position.set(0, 1.05, 1.08); seat.castShadow = true; wagon.add(seat);
      const wGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.12, 12);
      for (const wz of [-0.78, 0.78]) for (const wx of [-0.78, 0.78]) {
        const wh = new THREE.Mesh(wGeo, goldM); wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.46, wz); wh.castShadow = true;
        wagon.add(wh); wheels.push(wh);
      }
      const lantM = paperMat({ color: '#fff0b2', emissive: '#ffc954', emissiveIntensity: 0.4, normalScale: 0 });
      glowMats.push(lantM);
      const lant = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), lantM); lant.position.set(0, 1.55, 1.38); wagon.add(lant);
      const headLight = new THREE.PointLight('#ffc060', 0, 15, 1.0); headLight.position.set(0, 1.6, 2.1); wagon.add(headLight);
      glowLights.push({ light: headLight, max: 5.2, at: 0 });
      scene.add(wagon);
      units.push({ grp: wagon, offset: 0, bob: false });

      // Trailing laminated cut-paper camels carrying bright silk & spice bales!
      for (let i = 1; i <= camels; i++) {
        const cg = new THREE.Group();
        const pk = makeCamelPack(baleCols[(i - 1) % baleCols.length]);
        const slab = makeLaminatedSlab(2.15, 2.15, pk.frontTex, pk.coreTex, { thickness: 0.11 });
        // Camel drawing faces +x; rotate -PI/2 around Y so it faces +z (forward along lookAt!)
        slab.rotation.y = -Math.PI / 2;
        cg.add(slab);
        scene.add(cg);
        units.push({ grp: cg, offset: 2.6 + (i - 1) * 2.45, bob: true, phase: i * 1.4 });
      }

      const sampleTrack = (rawU) => {
        if (rawU >= 0 && rawU <= 1) return { p: track.at(rawU), tan: track.tan(rawU) };
        const edge = rawU < 0 ? 0 : 1;
        const p0 = track.at(edge), tan = track.tan(edge);
        return { p: p0.clone().addScaledVector(tan, (rawU - edge) * track.len), tan };
      };
      const uAt = (t) => lerp(from, to, sm5(cl((t - start) / Math.max(0.1, end - start))));
      const posAt = (t) => sampleTrack(uAt(t)).p;

      animFns.push((t) => {
        const u0 = uAt(t);
        for (const un of units) {
          const { p, tan } = sampleTrack(u0 - un.offset / track.len);
          const bobY = un.bob ? Math.abs(Math.sin(t * 4.4 + un.phase)) * 0.10 : 0;
          un.grp.position.set(p.x, p.y + 0.08 + bobY, p.z);
          un.grp.lookAt(p.x + tan.x, p.y + 0.08 + bobY + tan.y, p.z + tan.z);
          if (un.bob) un.grp.rotateZ(Math.sin(t * 4.4 + un.phase) * 0.045);
        }
        for (const wh of wheels) wh.rotation.x = t * 4.2;
      });

      F.live(start, end);
      return { uAt, posAt, lead: wagon };
    };

    // ---------- Multi-Arch Stone Paper Viaduct Bridge ----------
    W.bridge = (o = {}) => {
      const { track, u0 = 0.36, u1 = 0.56, piers = 5, waveOf } = o;
      const stoneMat = paperMat({ map: cobbleTex, color: '#f2e8d4', normalScale: 0.40 });
      const trimMat = paperMat({ color: '#8f5232', normalScale: 0.35 });
      const archWallTex = mkTex(THREE, 256, 256, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#ece0c8';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h);
        ctx.lineTo(w * 0.84, h);
        ctx.arc(w * 0.5, h * 0.62, w * 0.34, 0, Math.PI, true);
        ctx.lineTo(w * 0.16, h); ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#5e3f28'; ctx.lineWidth = 6; ctx.stroke();
        ctx.strokeStyle = 'rgba(92,62,38,0.45)'; ctx.lineWidth = 3;
        for (let i = 0; i <= 10; i++) {
          const a = Math.PI + (i / 10) * Math.PI;
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + Math.cos(a) * w * 0.34, h * 0.62 + Math.sin(a) * w * 0.34);
          ctx.lineTo(w * 0.5 + Math.cos(a) * w * 0.44, h * 0.62 + Math.sin(a) * w * 0.44);
          ctx.stroke();
        }
        applyCardstockTooth(ctx, w, h, stock.sheet, 0.48, 0.18);
      });
      const archMat = paperMat({ map: archWallTex, alphaTest: 0.35, side: THREE.DoubleSide, normalScale: 0.4 });
      const archDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: archWallTex, alphaTest: 0.35, side: THREE.DoubleSide });

      for (let i = 0; i <= piers; i++) {
        const u = lerp(u0, u1, i / piers), p = track.at(u), tan = track.tan(u);
        const h = Math.max(0.6, p.y);
        const g = new THREE.Group();
        const pier = new THREE.Mesh(new THREE.BoxGeometry(1.9, h, 0.62), stoneMat);
        pier.position.y = h / 2; pier.castShadow = true; pier.receiveShadow = true; g.add(pier);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.24, 0.82), trimMat);
        cap.position.y = h - 0.05; cap.castShadow = true; g.add(cap);
        addPop(g, { x: p.x, z: p.z, ry: Math.atan2(tan.x, tan.z), at: waveOf ? waveOf(u, p) : 0, dur: 0.58 });
      }
      for (let i = 0; i < piers; i++) {
        const ua = lerp(u0, u1, i / piers), ub = lerp(u0, u1, (i + 1) / piers), um = (ua + ub) / 2;
        const pa = track.at(ua), pb = track.at(ub), pm = track.at(um), tan = track.tan(um);
        const spanLen = pa.distanceTo(pb) * 1.04;
        const pitch = -Math.asin(cl((pb.y - pa.y) / Math.max(0.1, spanLen), -0.7, 0.7));
        const h = Math.max(0.8, pm.y);
        const g = new THREE.Group();
        const deckGrp = new THREE.Group();
        deckGrp.position.y = pm.y - 0.12;
        deckGrp.rotation.x = pitch;
        const deck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.30, spanLen), stoneMat);
        deck.castShadow = true; deck.receiveShadow = true; deckGrp.add(deck);
        for (const sx of [-0.98, 0.98]) {
          const par = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, spanLen), trimMat);
          par.position.set(sx, 0.24, 0); par.castShadow = true; deckGrp.add(par);
        }
        g.add(deckGrp);
        for (const sx of [-0.98, 0.98]) {
          const archSide = new THREE.Mesh(new THREE.PlaneGeometry(spanLen, h), archMat);
          archSide.position.set(sx, h / 2 - 0.04, 0);
          archSide.rotation.y = Math.PI / 2;
          archSide.castShadow = true; archSide.receiveShadow = true;
          archSide.customDepthMaterial = archDepth;
          g.add(archSide);
        }
        addPop(g, { x: pm.x, z: pm.z, ry: Math.atan2(tan.x, tan.z), at: waveOf ? waveOf(um, pm) : 0, dur: 0.56 });
      }
    };

    // ---------- Folk-Art Paper Buildings (True Pop-Up Box-Fold Houses & Barns!) ----------
    const mkBuildingMat = (wallCol, trimCol, winOpt) => {
      const m = paperMat({
        map: makeWallTex(THREE, wallCol, trimCol, winOpt, false, stock),
        emissive: '#ffc45a',
        emissiveMap: makeWallTex(THREE, wallCol, trimCol, winOpt, true, stock),
        emissiveIntensity: 0,
        normalScale: 0.42,
        toneJitter: 0.045,
      });
      glowMats.push(m);
      return m;
    };

    // True pop-up folded-box house/barn: walls rise on crease while pitched roof folds down over them!
    function buildFoldedHouse({ w, h, d, roofH, wallMat, roofMat, gableMat }) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true;
      g.add(body);
      // True extruded overhanging gabled roof that folds cleanly into place as the building pops up!
      const ov = 0.24;
      const sh = new THREE.Shape();
      sh.moveTo(-(d / 2 + ov), 0); sh.lineTo(d / 2 + ov, 0); sh.lineTo(0, roofH); sh.closePath();
      const rGeo = new THREE.ExtrudeGeometry(sh, { depth: w + ov * 1.8, bevelEnabled: false });
      rGeo.center();
      const roofGrp = new THREE.Group();
      roofGrp.position.set(0, h, 0);
      const rMesh = new THREE.Mesh(rGeo, [gableMat || wallMat, roofMat]);
      rMesh.rotation.y = Math.PI / 2;
      rMesh.position.y = roofH * 0.48;
      rMesh.castShadow = true; rMesh.receiveShadow = true;
      roofGrp.add(rMesh);
      g.add(roofGrp);
      // Linked pop-up fold: roof starts flat-tilted behind the wall and closes into place at p = 0.45..0.95!
      g.userData.follow = (p) => {
        const k = sm(cl((p - 0.35) / 0.62));
        roofGrp.rotation.x = lerp(-0.95, 0, k);
        roofGrp.scale.set(1, lerp(0.15, 1, k), 1);
      };
      return g;
    }

    W.house = (o = {}) => {
      const { x = 0, z = 0, ry = 0, w = 2.2, h = 2.8, d = 2.0, wall = '#f5dc78', roof = '#c9382b', trim = '#c9382b', at = 0 } = o;
      const wallM = mkBuildingMat(wall, trim, { cols: 2, rows: h > 2.6 ? 2 : 1, door: true });
      const roofM = paperMat({ map: makeRoofTex(THREE, roof, stock), normalScale: 0.45, toneJitter: 0.04 });
      const g = buildFoldedHouse({ w, h, d, roofH: Math.max(1.15, d * 0.62), wallMat: wallM, roofMat: roofM, gableMat: wallM });
      return addPop(g, { x, z, ry, at, dur: 0.60 });
    };

    W.barn = (o = {}) => {
      const { x = 0, z = 0, ry = 0, w = 3.8, h = 2.4, d = 3.2, at = 0 } = o;
      const wallM = mkBuildingMat('#c8362a', '#fff2d0', { cols: 1, rows: 1, barnX: true });
      const roofM = paperMat({ map: makeRoofTex(THREE, '#d97828', stock), normalScale: 0.45 });
      const g = buildFoldedHouse({ w, h, d, roofH: d * 0.48, wallMat: wallM, roofMat: roofM, gableMat: wallM });
      return addPop(g, { x, z, ry, at, dur: 0.66 });
    };

    W.windmill = (o = {}) => {
      const { x = 0, z = 0, ry = 0, h = 4.6, at = 0 } = o;
      const g = new THREE.Group();
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.35, h, 8), mkBuildingMat('#f2e4c4', '#c9382b', { cols: 1, rows: 2 }));
      tower.position.y = h / 2; tower.castShadow = true; tower.receiveShadow = true; g.add(tower);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.98, 1.05, 8), paperMat({ map: makeRoofTex(THREE, '#c9382b', stock), normalScale: 0.42 }));
      cap.position.y = h + 0.45; cap.castShadow = true; g.add(cap);
      const hub = new THREE.Group(); hub.position.set(0, h * 0.86, 0.94);
      const sailMat = paperMat({ color: '#f7ead0', side: THREE.DoubleSide, normalScale: 0.4 });
      const sparMat = paperMat({ color: '#7a4424', normalScale: 0.35 });
      for (let i = 0; i < 4; i++) {
        const arm = new THREE.Group(); arm.rotation.z = (i * Math.PI) / 2;
        const spar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.7, 0.08), sparMat); spar.position.y = 1.35; arm.add(spar);
        const sail = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.1, 0.06), sailMat); sail.position.set(0.36, 1.5, 0); sail.castShadow = true; arm.add(sail);
        hub.add(arm);
      }
      g.add(hub);
      animFns.push((t) => { hub.rotation.z = -t * 1.15; });
      return addPop(g, { x, z, ry, at, dur: 0.66 });
    };

    W.clocktower = (o = {}) => {
      const { x = 0, z = 0, ry = 0, h = 6.2, at = 0 } = o;
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, h, 2.6), mkBuildingMat('#c8362c', '#f5c542', { cols: 2, rows: 2 }));
      base.position.y = h / 2; base.castShadow = true; base.receiveShadow = true; g.add(base);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(2.15, 2.4, 4), paperMat({ map: makeRoofTex(THREE, '#2e4e8c', stock), normalScale: 0.45 }));
      spire.position.y = h + 1.15; spire.rotation.y = Math.PI / 4; spire.castShadow = true; g.add(spire);
      const dialMat = paperMat({
        map: mkTex(THREE, 256, 256, (ctx) => {
          ctx.fillStyle = '#fff5dc'; ctx.beginPath(); ctx.arc(128, 128, 118, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#2d1c12'; ctx.lineWidth = 12; ctx.stroke();
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * TAU; ctx.beginPath(); ctx.moveTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86); ctx.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106); ctx.stroke();
          }
          ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128, 56); ctx.moveTo(128, 128); ctx.lineTo(176, 148); ctx.stroke();
          applyCardstockTooth(ctx, 256, 256, stock.sheet, 0.35, 0);
        }),
        emissive: '#ffd468', emissiveIntensity: 0, normalScale: 0.25,
      });
      glowMats.push(dialMat);
      const dial = new THREE.Mesh(new THREE.CircleGeometry(0.92, 24), dialMat);
      dial.position.set(0, h * 0.76, 1.34); g.add(dial);
      return addPop(g, { x, z, ry, at, dur: 0.72 });
    };

    W.station = (o = {}) => {
      const { x = 0, z = 0, ry = 0, at = 0 } = o;
      const g = new THREE.Group();
      const hall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.2, 2.4), mkBuildingMat('#f5e5c4', '#c9382b', { cols: 4, rows: 1, door: true }));
      hall.position.y = 1.1; hall.castShadow = true; hall.receiveShadow = true; g.add(hall);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.45, 3.2), paperMat({ map: makeRoofTex(THREE, '#c9382b', stock), normalScale: 0.42 }));
      roof.position.y = 2.38; roof.castShadow = true; g.add(roof);
      return addPop(g, { x, z, ry, at, dur: 0.66 });
    };

    // ---------- Real-Thickness Slotted Cross-Card Trees & Layered Hills (with hinged unfolding + wind sway!) ----------
    W.tree = (o = {}) => {
      const { x = 0, z = 0, s = 1, kind = 'pine', at = 0 } = o;
      const pack = treePacks[kind] || treePacks.pine;
      const tw = 2.15 * s, th = 2.7 * s, thick = 0.08 * s;
      const g = new THREE.Group();
      // Main laminated cardstock slab + two hinged half-card fins that swing out 90 deg as the tree rises!
      g.add(makeLaminatedSlab(tw, th, pack.frontTex, pack.coreTex, { thickness: thick }));
      const rightFin = new THREE.Group(); rightFin.position.z = thick * 0.95;
      rightFin.add(makeLaminatedSlab(tw, th, pack.frontTex, pack.coreTex, { thickness: thick, x0: 0, x1: tw / 2, u0: 0.5, u1: 1, shadeMul: 0.92 }));
      const leftFin = new THREE.Group(); leftFin.position.z = -thick * 0.95;
      leftFin.add(makeLaminatedSlab(tw, th, pack.frontTex, pack.coreTex, { thickness: thick, x0: -tw / 2, x1: 0, u0: 0, u1: 0.5, shadeMul: 0.92 }));
      g.add(rightFin, leftFin);
      g.userData.follow = (p) => {
        const k = sm(cl((p - 0.14) / 0.72));
        const ang = -Math.PI / 2 * k;
        rightFin.rotation.y = ang; leftFin.rotation.y = ang;
      };
      // Angle ~24 deg off camera axis (never edge-on!)
      const yaw = o.ry ?? (0.42 + (R() - 0.5) * 0.55);
      return addPop(g, { x, z, ry: yaw, at, dur: 0.52, sway: 0.026 });
    };

    W.hill = (o = {}) => {
      const { x = 0, z = 0, w = 8.5, h = 4.6, ry = 0, col = '#4f8242', pat = '#2d5228', at = 0 } = o;
      const pack = makeHillTex(THREE, col, pat, stock);
      const thick = 0.10;
      const g = new THREE.Group();
      // Nested parallel layered paper hill sails stepped in value for authentic miniature volume!
      g.add(makeLaminatedSlab(w, h, pack.frontTex, pack.coreTex, { thickness: thick }));
      const rear = makeLaminatedSlab(w * 0.88, h * 0.92, pack.frontTex, pack.coreTex, { thickness: thick, shadeMul: 0.88 });
      rear.position.set(w * 0.14, 0, -0.45);
      g.add(rear);
      return addPop(g, { x, z, ry, at, dur: 0.68 });
    };

    W.lamp = (o = {}) => {
      const { x = 0, z = 0, s = 1, at = 0, ry = 0 } = o;
      const g = new THREE.Group();
      g.add(makeLaminatedSlab(0.95 * s, 1.9 * s, lampPack.frontTex, lampPack.coreTex, { thickness: 0.06 * s, emissiveMap: lampEmPack.frontTex, emissiveCol: '#ffc954' }));
      if (o.light) {
        // decay = 1 (linear falloff): smooth warm lamp pool on flat paper without hot specular spots!
        const pl = new THREE.PointLight('#ffb064', 0, 12.5, 1.0);
        pl.position.set(0, 1.65 * s, 0.25);
        g.add(pl);
        glowLights.push({ light: pl, max: o.lightIntensity ?? 4.8, at });
      }
      return addPop(g, { x, z, ry, at, dur: 0.44, sway: 0.014 });
    };

    W.sailboat = (o = {}) => {
      const { x = 0, z = 0, speed = 0.55, s = 1, at = 0 } = o;
      const g = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(0.75 * s, 0.28 * s, 1.5 * s), paperMat({ color: '#c8382c', normalScale: 0.35 }));
      hull.position.y = 0.14 * s; hull.castShadow = true; g.add(hull);
      const sail = new THREE.Mesh(new THREE.ConeGeometry(0.58 * s, 1.35 * s, 3), paperMat({ color: '#f8eed8', normalScale: 0.35 }));
      sail.position.set(0, 0.92 * s, 0); sail.castShadow = true; g.add(sail);
      const root = addPop(g, { x, y: 0.08, z, at, dur: 0.52 });
      animFns.push((t) => {
        if (t < at) return;
        root.position.z = z + ((t - at) * speed) % 24;
        g.rotation.z = Math.sin(t * 2.2 + x) * 0.06;
      });
      return root;
    };

    // ---------- Living Paper World: Folded Paper Birds, Chimney Smoke, Twilight Fireflies ----------
    W.birds = (o = {}) => {
      const { count = 7, x0 = -28, x1 = 38, y = 7.2, z0 = -10, z1 = 8 } = o;
      const bMat = paperMat({ color: '#f8f0dc', side: THREE.DoubleSide, normalScale: 0.25 });
      const wingGeo = new THREE.BufferGeometry();
      wingGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, -0.22, 0.55, 0.08, 0.04, 0, 0, 0.18]), 3));
      wingGeo.computeVertexNormals();
      const birds = [];
      for (let i = 0; i < count; i++) {
        const bg = new THREE.Group();
        const lw = new THREE.Mesh(wingGeo, bMat); lw.castShadow = true;
        const rw = new THREE.Mesh(wingGeo, bMat); rw.scale.x = -1; rw.castShadow = true;
        bg.add(lw, rw);
        scene.add(bg);
        birds.push({ grp: bg, lw, rw, bx: lerp(x0, x1, R()), by: y + (R() - 0.5) * 2.4, bz: lerp(z0, z1, R()), sp: 0.9 + R() * 0.7, ph: R() * TAU, sc: 0.65 + R() * 0.45 });
      }
      animFns.push((t) => {
        for (const b of birds) {
          const span = x1 - x0;
          const px = x0 + (((b.bx - x0 + t * b.sp) % span) + span) % span;
          b.grp.position.set(px, b.by + Math.sin(t * 1.3 + b.ph) * 0.35, b.bz + Math.sin(t * 0.45 + b.ph) * 1.8);
          b.grp.rotation.y = Math.PI / 2;
          b.grp.scale.setScalar(b.sc);
          const flap = Math.sin(t * 6.5 + b.ph) * 0.52;
          b.lw.rotation.z = flap; b.rw.rotation.z = -flap;
        }
      });
    };

    const smokePuffTex = mkTex(THREE, 128, 128, (ctx) => {
      ctx.clearRect(0, 0, 128, 128);
      const cld = () => { ctx.beginPath(); ctx.arc(46, 68, 28, 0, TAU); ctx.arc(76, 56, 32, 0, TAU); ctx.arc(82, 80, 24, 0, TAU); };
      ctx.fillStyle = '#faf3e2'; cld(); ctx.fill();
      applyCutEdge(ctx, 128, 128, '#faf3e2', false);
      applyCardstockTooth(ctx, 128, 128, stock.sheet, 0.35, 0);
    });
    const smokePuffMat = paperMat({ map: smokePuffTex, alphaTest: 0.25, side: THREE.DoubleSide, normalScale: 0.2 });

    W.smoke = (o = {}) => {
      const { x = 0, y = 3.2, z = 0, at = 0, count = 4 } = o;
      const puffs = [];
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), smokePuffMat);
        scene.add(m);
        puffs.push({ mesh: m, phase: i / count });
      }
      animFns.push((t) => {
        const show = t >= at + 0.5;
        for (const pf of puffs) {
          pf.mesh.visible = show;
          if (!show) continue;
          const cyc = (t * 0.42 + pf.phase) % 1;
          pf.mesh.position.set(x + Math.sin(cyc * 4 + pf.phase * 5) * 0.28 + cyc * 0.5, y + cyc * 2.5, z);
          pf.mesh.lookAt(camera.position);
          pf.mesh.scale.setScalar(Math.max(0.01, Math.sin(cyc * Math.PI) * (0.55 + cyc * 0.65)));
        }
      });
    };

    W.fireflies = (o = {}) => {
      const { count = 24, x0 = 6, x1 = 42, z0 = -12, z1 = 12, y0 = 0.6, y1 = 4.2 } = o;
      const fMat = new THREE.MeshBasicMaterial({ color: '#ffe478', transparent: true, opacity: 0 });
      const geo = new THREE.SphereGeometry(0.09, 6, 6);
      const bugs = [];
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(geo, fMat);
        scene.add(m);
        bugs.push({ mesh: m, bx: lerp(x0, x1, R()), by: lerp(y0, y1, R()), bz: lerp(z0, z1, R()), ph: R() * TAU, sp: 0.5 + R() * 0.9 });
      }
      animFns.push((t, mood) => {
        const vis = mood.lights > 0.25;
        fMat.opacity = cl((mood.lights - 0.25) / 0.5) * 0.95;
        for (const b of bugs) {
          b.mesh.visible = vis;
          if (!vis) continue;
          b.mesh.position.set(b.bx + Math.sin(t * b.sp + b.ph) * 0.8, b.by + Math.cos(t * b.sp * 1.3 + b.ph) * 0.45, b.bz + Math.cos(t * b.sp * 0.8 + b.ph) * 0.8);
          b.mesh.scale.setScalar(0.6 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.8 + b.ph * 2)));
        }
      });
    };

    // ---------- Articulated Folk-Art Paper Steam Train ----------
    W.train = (o = {}) => {
      const { track, cars = 2, start = 0, end = F.duration, from = 0.03, to = 0.94 } = o;
      const locoMat = paperMat({
        map: makeTrainCarTex(THREE, '#d4322a', '#f5c842', true, false, stock),
        emissive: '#ffc458', emissiveMap: makeTrainCarTex(THREE, '#d4322a', '#f5c842', true, true, stock), emissiveIntensity: 0, normalScale: 0.35,
      });
      const carMat = paperMat({
        map: makeTrainCarTex(THREE, '#335399', '#f5c842', false, false, stock),
        emissive: '#ffc458', emissiveMap: makeTrainCarTex(THREE, '#335399', '#f5c842', false, true, stock), emissiveIntensity: 0, normalScale: 0.35,
      });
      glowMats.push(locoMat, carMat);
      const roofMat = paperMat({ color: '#2b3e78', normalScale: 0.35 });
      const goldMat = paperMat({ color: '#f2c244', normalScale: 0.25 });
      const darkMat = paperMat({ color: '#2e1f17', normalScale: 0.3 });

      const units = [], wheels = [];
      const addWheels = (parent, zs) => {
        const wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.12, 12);
        for (const wz of zs) for (const wx of [-0.66, 0.66]) {
          const wh = new THREE.Mesh(wGeo, goldMat);
          wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.36, wz); wh.castShadow = true;
          parent.add(wh); wheels.push(wh);
        }
      };

      const loco = new THREE.Group();
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.28, 3.1), darkMat); chassis.position.y = 0.42; loco.add(chassis);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.45, 1.35), locoMat); cab.position.set(0, 1.25, -0.78); cab.castShadow = true; loco.add(cab);
      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.16, 1.56), roofMat); cabRoof.position.set(0, 2.02, -0.78); cabRoof.castShadow = true; loco.add(cabRoof);
      const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.75, 16), locoMat); boiler.rotation.x = Math.PI / 2; boiler.position.set(0, 1.05, 0.65); boiler.castShadow = true; loco.add(boiler);
      const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.16, 0.72, 12), darkMat); funnel.position.set(0, 1.85, 1.18); funnel.castShadow = true; loco.add(funnel);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), goldMat); dome.position.set(0, 1.62, 0.42); loco.add(dome);
      const hlMat = paperMat({ color: '#fff3ba', emissive: '#ffd452', emissiveIntensity: 0.4, normalScale: 0 });
      glowMats.push(hlMat);
      const hl = new THREE.Mesh(new THREE.CircleGeometry(0.24, 16), hlMat); hl.position.set(0, 1.05, 1.54); loco.add(hl);
      const headLight = new THREE.PointLight('#ffc668', 0, 15, 1.0); headLight.position.set(0, 1.2, 2.3); loco.add(headLight);
      glowLights.push({ light: headLight, max: 5.5, at: 0 });
      addWheels(loco, [-0.9, 0.1, 1.05]);
      scene.add(loco);
      units.push({ grp: loco, offset: 0 });

      for (let i = 1; i <= cars; i++) {
        const car = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.38, 2.75), carMat); body.position.y = 1.16; body.castShadow = true; car.add(body);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.22, 2.95), roofMat); roof.position.y = 1.94; roof.castShadow = true; car.add(roof);
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.24, 2.85), darkMat); base.position.y = 0.4; car.add(base);
        addWheels(car, [-0.88, 0.88]);
        scene.add(car);
        units.push({ grp: car, offset: i * 3.35 });
      }

      const puffs = [];
      for (let i = 0; i < 8; i++) {
        const pf = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), smokePuffMat);
        scene.add(pf);
        puffs.push({ mesh: pf, phase: i / 8 });
      }

      const sampleTrack = (rawU) => {
        if (rawU >= 0 && rawU <= 1) return { p: track.at(rawU), tan: track.tan(rawU) };
        const edge = rawU < 0 ? 0 : 1;
        const p0 = track.at(edge), tan = track.tan(edge);
        return { p: p0.clone().addScaledVector(tan, (rawU - edge) * track.len), tan };
      };
      const uAt = (t) => lerp(from, to, sm5(cl((t - start) / Math.max(0.1, end - start))));
      const posAt = (t) => sampleTrack(uAt(t)).p;

      animFns.push((t) => {
        const u0 = uAt(t);
        for (const un of units) {
          const { p, tan } = sampleTrack(u0 - un.offset / track.len);
          un.grp.position.set(p.x, p.y + 0.12, p.z);
          un.grp.lookAt(p.x + tan.x, p.y + 0.12 + tan.y, p.z + tan.z);
        }
        for (const wh of wheels) wh.rotation.x = t * 5.2;
        const { p: headP, tan: headT } = sampleTrack(u0);
        for (const pf of puffs) {
          const cyc = (t * 0.72 + pf.phase) % 1;
          pf.mesh.position.set(
            headP.x + headT.x * 1.1 - headT.x * cyc * 2.2,
            headP.y + 2.35 + cyc * 2.3,
            headP.z + headT.z * 1.1 - headT.z * cyc * 2.2 + Math.sin(cyc * 5 + pf.phase * 6) * 0.22
          );
          pf.mesh.lookAt(camera.position);
          pf.mesh.scale.setScalar(Math.max(0.01, Math.sin(cyc * Math.PI) * (0.62 + cyc * 0.8)));
        }
      });

      F.live(start, end);
      return { uAt, posAt, loco };
    };

    // ---------- Mood / Time-of-Day Interpolation ----------
    W.sky = (list) => { skyKeys.length = 0; skyKeys.push(...list); };
    const lerpCol = (a, b, q) => new THREE.Color(a).lerp(new THREE.Color(b), q);
    const lerpDisp = (a, b, q) => { const c = lerpCol(a, b, q); c.convertLinearToSRGB(); return new THREE.Vector3(c.r, c.g, c.b); };
    const lerpLin = (a, b, q) => { const c = lerpCol(a, b, q); return new THREE.Vector3(c.r, c.g, c.b); };
    const mixMood = (a, b, q) => ({
      bg: lerpCol(a.bg, b.bg, q),
      key: lerpCol(a.key, b.key, q), keyI: lerp(a.keyI, b.keyI, q),
      keyDir: [lerp(a.keyDir[0], b.keyDir[0], q), lerp(a.keyDir[1], b.keyDir[1], q), lerp(a.keyDir[2], b.keyDir[2], q)],
      fill: lerpCol(a.fill, b.fill, q), fillI: lerp(a.fillI, b.fillI, q),
      fillDir: [lerp(a.fillDir[0], b.fillDir[0], q), lerp(a.fillDir[1], b.fillDir[1], q), lerp(a.fillDir[2], b.fillDir[2], q)],
      hemiSky: lerpCol(a.hemiSky, b.hemiSky, q), hemiGnd: lerpCol(a.hemiGnd, b.hemiGnd, q), hemiI: lerp(a.hemiI, b.hemiI, q),
      leak: lerpCol(a.leak, b.leak, q), wrap: lerp(a.wrap, b.wrap, q),
      trans: lerp(a.trans, b.trans, q), transTint: lerpCol(a.transTint, b.transTint, q),
      lights: lerp(a.lights, b.lights, q), glow: lerp(a.glow, b.glow, q),
      exposure: lerp(a.exposure, b.exposure, q), contrast: lerp(a.contrast, b.contrast, q), sat: lerp(a.sat, b.sat, q),
      tint: [lerp(a.tint[0], b.tint[0], q), lerp(a.tint[1], b.tint[1], q), lerp(a.tint[2], b.tint[2], q)],
      greenDesat: lerp(a.greenDesat, b.greenDesat, q),
      shadowTint: lerpDisp(a.shadowTint, b.shadowTint, q), shadowLift: lerp(a.shadowLift, b.shadowLift, q),
      aoTint: lerpLin(a.aoTint, b.aoTint, q),
      haze: lerpDisp(a.haze, b.haze, q), hazeStart: lerp(a.hazeStart, b.hazeStart, q), hazeEnd: lerp(a.hazeEnd, b.hazeEnd, q), hazeAmt: lerp(a.hazeAmt, b.hazeAmt, q),
      vig: lerp(a.vig, b.vig, q), vigCol: lerpDisp(a.vigCol, b.vigCol, q),
    });
    const moodAt = (t) => {
      if (t <= skyKeys[0][0]) { const m = MOODS[skyKeys[0][1]] || MOODS.day; return mixMood(m, m, 0); }
      for (let i = 0; i < skyKeys.length - 1; i++) {
        const [t0, k0] = skyKeys[i], [t1, k1] = skyKeys[i + 1];
        if (t >= t0 && t <= t1) {
          const q = sm((t - t0) / Math.max(0.01, t1 - t0));
          return mixMood(MOODS[k0] || MOODS.day, MOODS[k1] || MOODS.day, q);
        }
      }
      const m = MOODS[skyKeys[skyKeys.length - 1][1]] || MOODS.night;
      return mixMood(m, m, 0);
    };

    // ---------- Camera Script ----------
    W.camera = (list) => { camKeys.length = 0; camKeys.push(...list); };
    const evalCamKey = (k, t) => {
      if (k.follow) {
        const p = k.follow.posAt(t);
        const off = k.offset ?? [8, 12, 16];
        const lk = k.lookOff ?? [2, 0.6, 0];
        return { pos: V3(p.x + off[0], p.y + off[1], p.z + off[2]), look: V3(p.x + lk[0], p.y + lk[1], p.z + lk[2]), fov: k.fov ?? 32, blur: k.blur ?? 3.0 };
      }
      return { pos: V3(...k.pos), look: V3(...k.look), fov: k.fov ?? 32, blur: k.blur ?? 2.8 };
    };
    const camAt = (t) => {
      if (!camKeys.length) return { pos: V3(12, 18, 22), look: V3(0, 0, 0), fov: 32, blur: 3.0 };
      if (t <= camKeys[0].at) return evalCamKey(camKeys[0], t);
      for (let i = 0; i < camKeys.length - 1; i++) {
        const a = camKeys[i], b = camKeys[i + 1];
        if (t >= a.at && t <= b.at) {
          const blendDur = b.dur ?? (b.at - a.at);
          const bStart = Math.max(a.at, b.at - blendDur);
          if (t < bStart) return evalCamKey(a, t);
          const q = sm5((t - bStart) / Math.max(0.05, b.at - bStart));
          const va = evalCamKey(a, t), vb = evalCamKey(b, t);
          return { pos: va.pos.lerp(vb.pos, q), look: va.look.lerp(vb.look, q), fov: lerp(va.fov, vb.fov, q), blur: lerp(va.blur, vb.blur, q) };
        }
      }
      return evalCamKey(camKeys[camKeys.length - 1], t);
    };

    // ---------- Paper Ribbon Banner Typography ----------
    const FONT_SERIF = (opt.fonts && opt.fonts.serif) || '"Fraunces", "Cormorant Garamond", "Noto Serif SC", Georgia, serif';
    const FONT_SANS = (opt.fonts && opt.fonts.sans) || '"Inter", "PingFang SC", sans-serif';
    W.banner = (text, o = {}) => {
      const str = String(text), tA = o.at ?? 0, until = o.until ?? F.duration;
      const size = F.px(o.size ?? 34), subSize = F.px(o.subSize ?? 20);
      const wrap = el('div', `left:50%;top:${Math.round(o.y ?? H0 * 0.095)}px;transform:translate(-50%,-50%);z-index:30;pointer-events:none;opacity:0;padding:${Math.round(F.px(12))}px ${Math.round(F.px(30))}px;background:rgba(248,240,220,0.95);border:${Math.max(2, Math.round(F.px(2)))}px solid #6b4328;box-shadow:0 ${Math.round(F.px(8))}px ${Math.round(F.px(22))}px rgba(34,20,10,0.28);text-align:center;white-space:nowrap`, F.stage);
      const h = el('div', `position:relative;font:700 ${Math.round(size)}px/1.2 ${FONT_SERIF};color:#2d1c12;letter-spacing:.05em`, wrap);
      h.textContent = str;
      if (o.sub) {
        const s = el('div', `position:relative;margin-top:${Math.round(F.px(4))}px;font:500 ${Math.round(subSize)}px/1.2 ${FONT_SERIF};color:#6b462c;letter-spacing:.04em`, wrap);
        s.textContent = o.sub;
        F.fact(o.sub, undefined);
      }
      if (o.fact !== false && !o.noFact) F.fact(str, undefined);
      banners.push({ el: wrap, at: tA, until });
      F.appear(tA);
      return wrap;
    };

    // ---------- Captions ----------
    if (F.T && F.voiced && !F.caps && opt.captions !== false) {
      const co = opt.captions || {};
      const segs = window.EV.captionSegments(F.T, co.max ?? (PT ? 13 : 24));
      const size = F.px(co.size ?? (PT ? 42 : 38));
      const top = co.top ?? (PT ? H0 * 0.80 : H0 * 0.875);
      const box = el('div', `left:0;right:0;top:${top}px;text-align:center;z-index:880;pointer-events:none;display:none`, F.stage);
      const sp = el('span', `position:relative;display:inline-block;max-width:${W0 * 0.86}px;color:#faf2e1;font:600 ${Math.round(size * 10) / 10}px/1.35 ${FONT_SANS};letter-spacing:.02em;paint-order:stroke fill;-webkit-text-stroke:${Math.round(F.px(9))}px rgba(34,22,14,0.88);text-shadow:0 2px 14px rgba(24,14,8,0.75)`, box);
      F.add((t) => { const c = segs.find((x) => t >= x.start && t < x.end); set(box, { display: c ? '' : 'none' }); if (c && sp.textContent !== c.text) sp.textContent = c.text; });
      for (const c of segs) { F.appear(c.start); F.appear(c.end); }
      F.caps = segs;
    }

    // Scratch vectors for camera / shadow / post math
    const _projP = new THREE.Vector3(), _viewP = new THREE.Vector3(), _fwd = new THREE.Vector3(), _snapC = new THREE.Vector3(), _kDir = new THREE.Vector3(), _fDir = new THREE.Vector3();

    // ---------- Main Render Loop ----------
    W.run = () => {
      const popTimes = popItems.map((p) => p.at).sort((a, b) => a - b);
      let lastSfx = -9;
      for (const pt of popTimes) {
        if (pt >= 0 && pt - lastSfx >= 1.1) {
          F.sfx(pt, (Math.round(pt * 10) % 2 === 0) ? 'pop' : 'flip', 0.34);
          lastSfx = pt;
        }
      }

      const shortScale = Math.min(W0, H0) / 1080;

      F.add((t) => {
        // 1. Update 4-mood paper lighting & BRDF uniforms
        const m = moodAt(t);
        scene.background.copy(m.bg);
        keyLight.color.copy(m.key); keyLight.intensity = m.keyI;
        fillLight.color.copy(m.fill); fillLight.intensity = m.fillI;
        hemi.color.copy(m.hemiSky); hemi.groundColor.copy(m.hemiGnd); hemi.intensity = m.hemiI;
        paperUniforms.uPaperWrap.value = m.wrap;
        paperUniforms.uPaperLeak.value.copy(m.leak);
        paperUniforms.uPaperTrans.value = m.trans;
        paperUniforms.uPaperTransTint.value.copy(m.transTint);
        for (const gm of glowMats) gm.emissiveIntensity = m.glow;
        for (const gl of glowLights) {
          const on = t >= gl.at ? sm(cl((t - gl.at) / 0.4)) : 0;
          gl.light.intensity = gl.max * m.lights * on;
        }

        // 2. Flip paper ground tiles (sepia blueprint -> painted folk-art tile)
        for (const tf of tileFlipItems) {
          const q = cl((t - tf.at) / tf.dur);
          if (q <= 0) { tf.mesh.visible = false; continue; }
          tf.mesh.visible = true;
          const e = sm(q);
          tf.mesh.rotation.x = lerp(Math.PI, 0, e);
          tf.mesh.position.y = tf.baseY + Math.sin(e * Math.PI) * 0.92;
        }

        // 3. Hinge upright all 3D pop-up structures (pure crease rotation + damped flap quiver + subtle wind sway!)
        for (const pi of popItems) {
          const dt = t - pi.at;
          if (dt <= 0) { pi.root.visible = false; continue; }
          pi.root.visible = true;
          const p = flapCurve(dt, pi.dur);
          const sway = pi.swayAmp ? Math.sin(t * 2.1 + pi.swayPhase) * pi.swayAmp * cl(p) : 0;
          pi.pivot.rotation.x = (-Math.PI / 2) + (Math.PI / 2 + pi.restLean) * p + sway;
          if (pi.follow) pi.follow(p);
        }

        // 4. Custom frame animations (train, windmill, sailboats, birds, smoke, fireflies)
        for (const fn of animFns) fn(t, m);

        // 5. Camera + Texel-snapped PCSS shadow frustum (zero shadow edge crawl!)
        const c = camAt(t);
        camera.position.copy(c.pos);
        camera.lookAt(c.look);
        if (Math.abs(camera.fov - c.fov) > 0.05) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
        camera.updateMatrixWorld();

        const texel = (shExt * 2) / keyLight.shadow.mapSize.x;
        _snapC.set(Math.round(c.look.x / texel) * texel, c.look.y, Math.round(c.look.z / texel) * texel);
        _kDir.set(...m.keyDir).normalize();
        _fDir.set(...m.fillDir).normalize();
        keyLight.target.position.copy(_snapC);
        keyLight.position.copy(_snapC).addScaledVector(_kDir, shDist);
        keyLight.target.updateMatrixWorld();
        fillLight.target.position.copy(_snapC);
        fillLight.position.copy(_snapC).addScaledVector(_fDir, shDist);
        fillLight.target.updateMatrixWorld();

        // 6. PaperPost Macro Tilt-Shift + Contact AO + ACES Grade uniforms
        const gu = gradeMat.uniforms;
        _projP.copy(c.look).project(camera);
        const fz = Math.max(0.5, -_viewP.copy(c.look).applyMatrix4(camera.matrixWorldInverse).z);
        const fovY = THREE.MathUtils.degToRad(camera.fov);
        camera.getWorldDirection(_fwd);
        const pitch = Math.max(0.12, Math.asin(cl(-_fwd.y, 0.12, 0.99)));
        sharedU.uKD.value = Math.min(8, 1 / (fovY * (Math.cos(pitch) / Math.sin(pitch))));
        sharedU.uNear.value = camera.near; sharedU.uFar.value = camera.far;
        sharedU.uDof.value.set(cl(_projP.y * 0.5 + 0.5, 0.15, 0.85), fz, 0.30, 0.32);
        const maxBlurPx = opt.tiltShift === false ? 0 : (c.blur * 4.4 * shortScale);
        sharedU.uDof2.value.set(maxBlurPx, 1.55, 1.0, 0.78);

        gu.uInvProj.value.copy(camera.projectionMatrixInverse);
        gu.uProjXY.value.set(camera.projectionMatrix.elements[0], camera.projectionMatrix.elements[5]);
        gu.uCamWorld.value.copy(camera.matrixWorld);
        gu.uFocusW.value.copy(c.look);
        gu.uRight.value.set(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize();
        gu.uFallR.value = fz * Math.tan(fovY / 2) * camera.aspect * 1.25;
        gu.uGrade.value.set(m.exposure, m.contrast, m.sat, m.shadowLift);
        gu.uTint.value.set(...m.tint);
        gu.uShadowTint.value.copy(m.shadowTint);
        gu.uGreen.value = m.greenDesat;
        gu.uAoTint.value.copy(m.aoTint);
        gu.uHaze.value.copy(m.haze);
        gu.uHazeP.value.set(m.hazeStart, m.hazeEnd, m.hazeAmt);
        gu.uLens.value.set(m.vig, 0.010, 1.3 * shortScale, 0.48 * shortScale);
        gu.uVigCol.value.copy(m.vigCol);
        gu.uTime.value = t;

        // 7. Paper banners
        for (const b of banners) {
          const vis = t >= b.at && t <= b.until;
          if (!vis) { set(b.el, { opacity: 0 }); continue; }
          const fi = sm(cl((t - b.at) / 0.4)), fo = sm(cl((b.until - t) / 0.35));
          set(b.el, { opacity: fi * fo });
        }

        // 8. Two-pass PaperPost render (Scene -> Depth-aware Tilt-Shift DOF -> Studio Paper Grade)
        renderer.setRenderTarget(rtScene);
        renderer.render(scene, camera);
        quad.material = dofMat;
        renderer.setRenderTarget(rtDof);
        renderer.render(quad, quadCam);
        quad.material = gradeMat;
        renderer.setRenderTarget(null);
        renderer.render(quad, quadCam);
      });
    };

    F.addLint(() => {
      const out = [];
      if (!popItems.length && !tileFlipItems.length) {
        out.push({ level: 'error', t: 0, src: '', what: L10N('没有立体纸模', 'empty pop-up world'), msg: L10N('画布上没有纸模：用 W.tiles / W.track / W.house / W.tree 等搭建立体书世界', 'Empty pop-up world: add tiles, tracks, houses and trees') });
      }
      return out;
    });

    return W;
  };
})();
