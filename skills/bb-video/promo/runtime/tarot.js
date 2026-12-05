// tarot.js: gilded tarot domino (塔罗多米诺), one of bb-video's visual styles (style notes in styles/tarot/STYLE.md). Load after promo.js;
// needs an import map for "three" and "three/addons/" (three@0.170.0, see styles/tarot/index.html).
// One frame: thick gilt-edged Tarot cards, drawn in code, standing on a mirror-dark velvet table under a starred sky and candles. One card is
// tipped and the whole story knocks itself down: runs, curves, forks into lanes, a spiral, then every card leaves the floor and builds a shape.
//
// No clipping, by construction. A falling card's angle is never typed in: every frame, cards are solved from the front of the wave backwards, and
// each one takes the angle of its own free fall OR the first angle at which its box would touch a card ahead of it (box against box, all 15
// separating axes), whichever is smaller. So a card rests on, pushes and is carried by the next one, around curves and across lanes alike.
// A card starts to move at the exact moment its predecessor's free fall reaches the contact angle, and that moment is the beat you gave T.hit.
// render --check re-tests every pair of cards on every frame (and the camera against every card) and reports any overlap as an error.
//
//   const T = await PROMO.tarot(F, { look: 'midnight' | 'crimson' | 'emerald' | 'ivory', seed, bloom, exposure, candles, center })
//   World: units, y up; a standard card is 1.86 wide × 3.2 tall. Heading h (radians): 0 = away toward -z, +π/2 = toward +x.
//   CARDS     T.card(id, { x, z, heading, w, h, d, kind: 'arcana' | 'plate' | 'poster', roman, name, sub, stat, points, art, tone, img, imgCrop, poster, mosaic, hero })  (nameTop: name plate on top)
//             T.walk(x, z, heading) → w.put(id, spec, gap) · w.turn(rad) · w.at(gap)        lay cards along a path
//             T.spiral({ ids, spec(i), entry: [x, z], heading, r0, pitch, step })           lay cards along an inward spiral
//             T.grow({ id, x, z, heading, n, h0, ratio, spec(i, h), giant })                  ever bigger cards, then a giant one
//   CHAIN     T.push(id, t) · T.hit(t, from | [from…], to | [to…], o) · T.fall(id, dur) · T.teeter(id, t0, t1)
//   FLIGHT    T.burst(ids, t, o) · T.shockwave(t, giantId, o) · T.mosaic(ids, t, { slots, lands }) · T.letters(rows, o) · T.flip(id, t, dur) · T.pulse(t, amp)
//   CAMERA    T.shot(t, (t, u) => ({ pos, look, fov, roll }), { blend }) · T.wave(t, ids) · T.at(id) · T.rel(p, heading, back, side, up)
//             T.punch(t, k) · T.flash(t, k, color) · T.fade(a, b, from, to)
//   FX        T.ring(t, pos, o) · T.sparks(t, pos, o) · T.halo(t, o)
//   TYPE      T.words(text, o) · T.counter(o) · T.ticker(o)
// Sounds the runtime emits (styles/tarot/sound.js): flick, knock (carries ev.note), hit, burst, lock, flip, chime, tick, whoosh.
(function () {
  const P = window.PROMO;
  const L10N = (P && P.M) || ((zh, en) => (/^zh/i.test(document.documentElement.lang || '') ? zh : en));
  if (!P) throw new Error(L10N('tarot.js 要在 promo.js 之后加载', 'tarot.js must load after promo.js'));
  const { el, set } = P;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, q) => a + (b - a) * q;
  const sm = (q) => { q = cl(q); return q * q * (3 - 2 * q); };
  const easeOut = (q) => { q = cl(q); return 1 - Math.pow(1 - q, 3); };
  const easeInOut = (q) => { q = cl(q); return q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; };
  const seg = (t, a, b, fn = sm) => fn((t - a) / Math.max(1e-4, b - a));
  const TAU = Math.PI * 2;
  const hashS = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rngOf = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const rgb = (h) => { const s = String(h).replace('#', ''); const f = s.length === 3 ? s.split('').map((c) => c + c).join('') : s; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)); };
  const rgba = (h, a) => { const v = rgb(h); return `rgba(${v[0]},${v[1]},${v[2]},${a})`; };

  // Table palettes: velvet cloth, warm candle pool, astrolabe gold, ink colour
  const LOOKS = {
    midnight: {
      bg0: '#121830', bg1: '#070912', candle: '#e8b95c', candleA: 0.20,
      gold: '#dfba62', goldHi: '#fff3c4', goldLo: '#8c6422',
      accent: '#c43e3a', ink: '#f6eedc', muted: '#b5a88d', wheelA: 0.14, light: false,
      backBg0: '#141c38', backBg1: '#0a0f22',
    },
    crimson: {
      bg0: '#271019', bg1: '#0e0509', candle: '#f0b85e', candleA: 0.22,
      gold: '#e3c068', goldHi: '#fff4c8', goldLo: '#8f6521',
      accent: '#d9483b', ink: '#faf1df', muted: '#c7b097', wheelA: 0.15, light: false,
      backBg0: '#2d111b', backBg1: '#14060b',
    },
    emerald: {
      bg0: '#0f2520', bg1: '#050d0c', candle: '#e5be6a', candleA: 0.20,
      gold: '#dcb861', goldHi: '#fff3c4', goldLo: '#826124',
      accent: '#cf523e', ink: '#f4eee0', muted: '#9fb5aa', wheelA: 0.15, light: false,
      backBg0: '#102923', backBg1: '#071411',
    },
    ivory: {
      bg0: '#efe6d5', bg1: '#d9cbb2', candle: '#fff7e2', candleA: 0.45,
      gold: '#b88628', goldHi: '#f3d98b', goldLo: '#704d12',
      accent: '#9c2b24', ink: '#1d1712', muted: '#6b5c49', wheelA: 0.16, light: true,
      backBg0: '#1a2036', backBg1: '#0e1324',
    },
  };

  // Card surface tones
  const TONES = {
    dark: { paper0: '#141a30', paper1: '#0b0f1e', arch0: '#1c2544', arch1: '#090d1a', gold: '#dfba62', goldHi: '#fff1be', goldLo: '#8c6422', ink: '#f6eedc', sub: '#c7b898', accent: '#c9453c', teal: '#3b8c8e' },
    ivory: { paper0: '#f5ecd9', paper1: '#e6d8be', arch0: '#161d34', arch1: '#0b0f1f', gold: '#b9882c', goldHi: '#f7dc8d', goldLo: '#6e4c14', ink: '#1d1610', sub: '#5c4b37', accent: '#a82f28', teal: '#27686b' },
    crimson: { paper0: '#31111a', paper1: '#18070d', arch0: '#471825', arch1: '#1a070d', gold: '#e5c16a', goldHi: '#fff4c8', goldLo: '#926720', ink: '#fbf2e0', sub: '#d8be9e', accent: '#f0b84b', teal: '#5ba09e' },
    emerald: { paper0: '#102923', paper1: '#081512', arch0: '#173a32', arch1: '#071310', gold: '#dfb960', goldHi: '#fff3c4', goldLo: '#866222', ink: '#f5efe0', sub: '#b4c9be', accent: '#d45b43', teal: '#5ec2b7' },
  };

  const FONT_DISPLAY = '"Cinzel", "Noto Serif SC", Georgia, serif';
  const FONT_SERIF = '"Cormorant Garamond", "Noto Serif SC", Georgia, serif';
  const FONT_MONO = '"IBM Plex Mono", "Noto Sans SC", monospace';
  const FONT_SANS = '"Noto Sans SC", system-ui, sans-serif';

  // High-res offscreen card texture dimensions (1 : 1.72 classic Tarot ratio)
  const CW = 560, CH = 960;

  function makeCanvas(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    return [c, c.getContext('2d')];
  }

  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function archPath(ctx, x, y, w, h) {
    const r = w / 2, topY = y + r;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, topY);
    ctx.arc(x + r, topY, r, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }

  function drawStar(ctx, cx, cy, rOuter, rInner, pts = 4, rot = 0) {
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const a = rot + (i * Math.PI) / pts - Math.PI / 2;
      const r = i % 2 === 0 ? rOuter : rInner;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawCrescent(ctx, cx, cy, r, facing = 1) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(cx + facing * r * 0.42, cy - r * 0.08, r * 0.84, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // Dual-canvas painter helper: draws metallic gold onto BOTH colour canvas and foil mask canvas
  function foilBrush(cc, fc, tone) {
    const g = cc.createLinearGradient(0, 0, CW, CH);
    g.addColorStop(0, tone.goldLo);
    g.addColorStop(0.28, tone.gold);
    g.addColorStop(0.52, tone.goldHi);
    g.addColorStop(0.76, tone.gold);
    g.addColorStop(1, tone.goldLo);
    const apply = (fn) => {
      cc.save(); cc.strokeStyle = g; cc.fillStyle = g; fn(cc); cc.restore();
      fc.save(); fc.strokeStyle = '#ffffff'; fc.fillStyle = '#ffffff'; fn(fc); fc.restore();
    };
    return apply;
  }

  function addCardGrain(ctx, w, h, seed, alpha = 0.035) {
    const r = rngOf(seed);
    ctx.save();
    for (let i = 0; i < 2400; i++) {
      const x = r() * w, y = r() * h, v = r() > 0.5 ? 255 : 0;
      ctx.fillStyle = `rgba(${v},${v},${v},${alpha * (0.4 + r() * 0.6)})`;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.restore();
  }

  // Card back (colour + foil mask) for any card shape: triple filigree frame, diamond lattice, central astrolabe mandala
  function buildCardBack(look, seed, cw = CW, ch = CH) {
    const [cc, c] = makeCanvas(cw, ch);
    const [fc, f] = makeCanvas(cw, ch);
    const gold = brush(c, f, look, cw, ch);
    c.save(); rrect(c, 0, 0, cw, ch, 26); c.clip();
    const bg = c.createRadialGradient(cw / 2, ch / 2, 40, cw / 2, ch / 2, Math.max(cw, ch) * 0.62);
    bg.addColorStop(0, look.backBg0); bg.addColorStop(1, look.backBg1);
    c.fillStyle = bg; c.fillRect(0, 0, cw, ch);
    addCardGrain(c, cw, ch, seed ^ 0x51a7, 0.045);
    c.save(); c.strokeStyle = rgba(look.gold, 0.10); c.lineWidth = 1.4;
    for (let i = -ch; i < cw + ch; i += 36) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + ch, ch); c.moveTo(i, ch); c.lineTo(i + ch, 0); c.stroke(); }
    c.restore();
    const mx = cw / 2, my = ch / 2, k = Math.min(cw, ch) / 560;
    gold((g) => {
      g.lineWidth = 7; rrect(g, 20, 20, cw - 40, ch - 40, 18); g.stroke();
      g.lineWidth = 2.4; rrect(g, 36, 36, cw - 72, ch - 72, 12); g.stroke();
      g.lineWidth = 1.6; rrect(g, 48, 48, cw - 96, ch - 96, 8); g.stroke();
      for (const [cx, cy, sx, sy] of [[48, 48, 1, 1], [cw - 48, 48, -1, 1], [48, ch - 48, 1, -1], [cw - 48, ch - 48, -1, -1]]) {
        g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 46 * k, 0, TAU); g.stroke();
        drawStar(g, cx + sx * 22 * k, cy + sy * 22 * k, 13 * k, 4.5 * k, 4); g.fill();
      }
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(mx, 66); g.lineTo(mx, my - 190 * k); g.moveTo(mx, my + 190 * k); g.lineTo(mx, ch - 66); g.moveTo(66, my); g.lineTo(mx - 190 * k, my); g.moveTo(mx + 190 * k, my); g.lineTo(cw - 66, my); g.stroke();
      for (const rad of [188, 170, 124, 112, 62]) { g.lineWidth = rad === 170 || rad === 112 ? 4.5 : 2; g.beginPath(); g.arc(mx, my, rad * k, 0, TAU); g.stroke(); }
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU, r0 = (i % 2 ? 76 : 62) * k, r1 = (i % 2 ? 114 : 164) * k;
        g.lineWidth = i % 2 ? 1.8 : 3.6; g.beginPath(); g.moveTo(mx + Math.cos(a) * r0, my + Math.sin(a) * r0); g.lineTo(mx + Math.cos(a) * r1, my + Math.sin(a) * r1); g.stroke();
      }
      drawStar(g, mx, my, 60 * k, 19 * k, 8); g.fill();
      const long = ch >= cw;
      for (const dir of [-1, 1]) {
        const px = long ? mx : mx + dir * cw * 0.36, py = long ? my + dir * ch * 0.31 : my, s = Math.min(1, k * 1.1);
        g.lineWidth = 3;
        g.beginPath(); g.moveTo(px, py - 66 * s); g.lineTo(px + 46 * s, py); g.lineTo(px, py + 66 * s); g.lineTo(px - 46 * s, py); g.closePath(); g.stroke();
        drawStar(g, px, py, 28 * s, 9 * s, 8); g.fill();
      }
      for (let y = 100; y <= ch - 100; y += 30) { g.beginPath(); g.arc(42, y, 2.6, 0, TAU); g.arc(cw - 42, y, 2.6, 0, TAU); g.fill(); }
      for (let x = 100; x <= cw - 100; x += 30) { g.beginPath(); g.arc(x, 42, 2.6, 0, TAU); g.arc(x, ch - 42, 2.6, 0, TAU); g.fill(); }
    });
    c.beginPath(); c.arc(mx, my, 17 * k, 0, TAU); c.fillStyle = look.backBg1; c.fill();
    gold((g) => { drawStar(g, mx, my, 13 * k, 4.5 * k, 4); g.fill(); });
    c.restore();
    return { color: cc, foil: fc };
  }

  // A gold brush for a canvas of any size: the same stroke goes to the colour canvas and to the foil mask
  function brush(cc, fc, tone, w, h) {
    const g = cc.createLinearGradient(0, 0, w, h);
    [[0, tone.goldLo], [0.28, tone.gold], [0.52, tone.goldHi], [0.76, tone.gold], [1, tone.goldLo]].forEach(([s, col]) => g.addColorStop(s, col));
    return (fn) => { cc.save(); cc.strokeStyle = g; cc.fillStyle = g; fn(cc); cc.restore(); fc.save(); fc.strokeStyle = '#fff'; fc.fillStyle = '#fff'; fn(fc); fc.restore(); };
  }

  const coverDraw = (c, img, x, y, w, h, crop) => {
    const nw = img.naturalWidth, nh = img.naturalHeight, cr = crop || [0, 0, 1, 1];
    let sx = cr[0] * nw, sy = cr[1] * nh, sw = cr[2] * nw, sh = cr[3] * nh;
    if (sw / sh > w / h) { const n = sh * (w / h); sx += (sw - n) / 2; sw = n; } else { const n = sw / (w / h); sy += (sh - n) / 2; sh = n; }
    c.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  };
  const fitFont = (c, text, weight, size, family, max) => { let s = size; do { c.font = `${weight} ${s}px ${family}`; if (c.measureText(text).width <= max) break; s -= 2; } while (s > 12); return s; };

  // A plate of any shape (gates, lanes, wide cards): double frame, a sunburst and one big title
  function buildPlate(spec, look, seed, cw, ch) {
    const [cc, c] = makeCanvas(cw, ch); const [fc, f] = makeCanvas(cw, ch);
    const tone = TONES[spec.tone || 'dark'] || TONES.dark, gold = brush(c, f, tone, cw, ch), mx = cw / 2, my = ch / 2;
    c.save(); rrect(c, 0, 0, cw, ch, 26); c.clip();
    const bg = c.createRadialGradient(mx, my, 30, mx, my, Math.max(cw, ch) * 0.65);
    bg.addColorStop(0, tone.arch0); bg.addColorStop(1, tone.paper1); c.fillStyle = bg; c.fillRect(0, 0, cw, ch);
    addCardGrain(c, cw, ch, seed ^ hashS(spec.name || 'p'), 0.04);
    c.save(); c.globalAlpha = 0.22; c.strokeStyle = tone.gold; c.lineWidth = 1.6;
    for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, r0 = Math.min(cw, ch) * 0.34; c.beginPath(); c.moveTo(mx + Math.cos(a) * r0, my + Math.sin(a) * r0); c.lineTo(mx + Math.cos(a) * cw, my + Math.sin(a) * cw); c.stroke(); }
    c.restore();
    gold((g) => {
      g.lineWidth = 8; rrect(g, 18, 18, cw - 36, ch - 36, 18); g.stroke(); g.lineWidth = 2.4; rrect(g, 36, 36, cw - 72, ch - 72, 10); g.stroke();
      for (const [cx, cy, sx, sy] of [[36, 36, 1, 1], [cw - 36, 36, -1, 1], [36, ch - 36, 1, -1], [cw - 36, ch - 36, -1, -1]]) { drawStar(g, cx + sx * 28, cy + sy * 28, 16, 5, 4); g.fill(); }
    });
    gold((g) => {
      const t = spec.name || '', has = !!spec.sub;
      const s = fitFont(g, t, 700, Math.round(Math.min(ch * 0.34, cw * 0.4)), FONT_DISPLAY, cw - 130);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, mx, my - (has ? s * 0.22 : 0));
      drawStar(g, mx, ch * 0.17, 18, 5, 8); g.fill();
      if (spec.roman) { g.font = `600 ${Math.round(ch * 0.07)}px ${FONT_DISPLAY}`; g.fillText(spec.roman, mx, ch - 78); }
    });
    if (spec.sub) { const s = fitFont(c, spec.sub, 500, Math.round(ch * 0.11), FONT_SANS, cw - 130); c.fillStyle = tone.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(spec.sub, mx, my + ch * 0.2 + s * 0.15); }
    c.restore();
    return { color: cc, foil: fc };
  }

  // Poster cards: a real picture under a gilt frame. The name sits at the TOP, so a card lying under its neighbour still shows name and picture
  function posterFrame(g) { g.lineWidth = 7; rrect(g, 18, 18, CW - 36, CH - 36, 18); g.stroke(); g.lineWidth = 2.4; rrect(g, 32, 32, CW - 64, CH - 64, 11); g.stroke(); g.lineWidth = 4; rrect(g, 46, 180, CW - 92, 470, 8); g.stroke(); for (const y of [770, 850]) { drawStar(g, CW / 2, y, y === 770 ? 30 : 14, y === 770 ? 9 : 5, 8); g.fill(); } g.lineWidth = 2; g.beginPath(); g.arc(CW / 2, 770, 52, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(90, 770); g.lineTo(CW / 2 - 66, 770); g.moveTo(CW / 2 + 66, 770); g.lineTo(CW - 90, 770); g.stroke(); }
  function buildPoster(spec, look, seed, img) {
    const [cc, c] = makeCanvas(CW, CH); const tone = TONES[spec.tone || 'dark'] || TONES.dark;
    c.save(); rrect(c, 0, 0, CW, CH, 26); c.clip();
    const bg = c.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, tone.paper0); bg.addColorStop(1, tone.paper1); c.fillStyle = bg; c.fillRect(0, 0, CW, CH);
    if (img) coverDraw(c, img, 46, 180, CW - 92, 470, spec.imgCrop);
    const g = brush(c, document.createElement('canvas').getContext('2d'), tone, CW, CH); g((k) => posterFrame(k));
    g((k) => { k.textAlign = 'center'; k.textBaseline = 'middle'; fitFont(k, spec.name || '', 700, 64, FONT_DISPLAY, CW - 120); k.fillText(spec.name || '', CW / 2, 112); if (spec.roman) { k.font = `600 28px ${FONT_DISPLAY}`; k.fillText(spec.roman, CW / 2, 62); } });
    c.restore();
    return { color: cc };
  }
  // The same picture laid landscape on the card (for a card that flies sideways into a mosaic): drawn a quarter turn round
  function landFrame(g) { g.lineWidth = 12; rrect(g, -466, -266, 932, 532, 14); g.stroke(); }
  function buildLandscape(spec, look, img) {
    const [cc, c] = makeCanvas(CW, CH); const tone = TONES[spec.tone || 'dark'] || TONES.dark;
    c.save(); rrect(c, 0, 0, CW, CH, 26); c.clip(); c.fillStyle = tone.paper1; c.fillRect(0, 0, CW, CH);
    c.translate(CW / 2, CH / 2); c.rotate(Math.PI / 2);
    if (img) coverDraw(c, img, -462, -262, 924, 524);
    else { const r = c.createRadialGradient(0, 0, 20, 0, 0, 480); r.addColorStop(0, tone.arch0); r.addColorStop(1, tone.paper1); c.fillStyle = r; c.fillRect(-480, -280, 960, 560); c.fillStyle = tone.gold; drawStar(c, 0, -60, 130, 40, 8); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; fitFont(c, spec.name || '', 700, 100, FONT_DISPLAY, 820); c.fillText(spec.name || '', 0, 140); }
    const g = brush(c, document.createElement('canvas').getContext('2d'), tone, 960, 560); g((k) => landFrame(k));
    c.restore();
    return { color: cc };
  }
  const maskOf = (draw, rotate) => { const [fc, f] = makeCanvas(CW, CH); f.fillStyle = '#000'; f.fillRect(0, 0, CW, CH); f.strokeStyle = '#fff'; f.fillStyle = '#fff'; if (rotate) { f.translate(CW / 2, CH / 2); f.rotate(Math.PI / 2); } draw(f); return fc; };

  // Hero cards carry their name at the TOP: the card that struck one leans against its lower part
  function buildHero(spec, look, seed, img) {
    const [cc, c] = makeCanvas(CW, CH); const [fc, f] = makeCanvas(CW, CH);
    const tone = TONES[spec.tone || 'ivory'] || TONES.dark, gold = brush(c, f, tone, CW, CH), light = tone === TONES.ivory;
    c.save(); rrect(c, 0, 0, CW, CH, 26); c.clip();
    const bg = c.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, tone.paper0); bg.addColorStop(1, tone.paper1); c.fillStyle = bg; c.fillRect(0, 0, CW, CH);
    addCardGrain(c, CW, CH, seed ^ hashS(spec.name || 'h'), 0.035);
    const by = 46, bh = spec.sub ? 232 : 176;
    c.fillStyle = tone.arch1; rrect(c, 44, by, CW - 88, bh, 12); c.fill();
    const ax = 54, ay = by + bh + 26, aw = CW - 108, ah = CH - ay - 108;
    c.save(); archPath(c, ax, ay, aw, ah); c.clip();
    const ag = c.createRadialGradient(CW / 2, ay + ah * 0.4, 20, CW / 2, ay + ah * 0.5, ah * 0.72); ag.addColorStop(0, tone.arch0); ag.addColorStop(1, tone.arch1); c.fillStyle = ag; c.fillRect(ax, ay, aw, ah);
    const dark = TONES.dark, inArch = foilBrush(c, f, light ? dark : tone);
    if (img) coverDraw(c, img, ax, ay, aw, ah, spec.imgCrop); else drawArcanaArt(c, f, inArch, light ? dark : tone, spec.art, ax, ay, aw, ah, seed ^ hashS(spec.id || 'h'));
    c.restore();
    const hi = brush(c, f, { gold: '#e6c36a', goldHi: '#fff4c8', goldLo: '#b8872e' }, CW, CH);
    gold((g) => { g.lineWidth = 7; rrect(g, 18, 18, CW - 36, CH - 36, 18); g.stroke(); g.lineWidth = 3; archPath(g, ax, ay, aw, ah); g.stroke(); drawStar(g, CW / 2, CH - 66, 20, 6, 8); g.fill(); if (spec.roman) { g.font = `600 34px ${FONT_DISPLAY}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(spec.roman, CW / 2 - 110, CH - 64); g.fillText(spec.roman, CW / 2 + 110, CH - 64); } });
    hi((g) => { g.lineWidth = 2.4; rrect(g, 56, by + 12, CW - 112, bh - 24, 8); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; fitFont(g, spec.name || '', 700, 92, FONT_DISPLAY, CW - 150); g.fillText(spec.name || '', CW / 2, by + (spec.sub ? 92 : bh / 2 + 4)); });
    if (spec.sub) { c.fillStyle = '#f3e7cc'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitFont(c, spec.sub, 500, 40, FONT_SANS, CW - 150); c.fillText(spec.sub, CW / 2, by + 178); }
    c.restore();
    return { color: cc, foil: fc };
  }

  // Procedural Major Arcana engravings inside the arched cathedral window (x, y, w, h)
  function drawArcanaArt(c, f, gold, tone, art, bx, by, bw, bh, seed) {
    const cx = bx + bw / 2, cy = by + bh * 0.46, r = rngOf(seed ^ hashS(art || 'sun'));
    // Starfield dust inside arch
    c.save();
    for (let i = 0; i < 60; i++) {
      const sx = bx + r() * bw, sy = by + r() * bh * 0.78, sr = 0.8 + r() * 1.8;
      c.fillStyle = rgba(tone.goldHi, 0.22 + r() * 0.45);
      c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill();
    }
    c.restore();

    // Subtle celestial background rings shared across Arcana
    gold((g) => {
      g.save(); g.globalAlpha = 0.26; g.lineWidth = 1.2;
      g.beginPath(); g.arc(cx, cy, bw * 0.42, 0, TAU); g.stroke();
      g.setLineDash([4, 7]);
      g.beginPath(); g.arc(cx, cy, bw * 0.49, 0, TAU); g.stroke();
      g.setLineDash([]);
      g.restore();
    });

    const kind = art || 'sun';
    if (kind === 'sun') {
      // Radiant Sol: 24 alternating straight & wavy rays, layered solar disc, serene horizon
      c.save();
      const glow = c.createRadialGradient(cx, cy - 16, 12, cx, cy - 16, bw * 0.52);
      glow.addColorStop(0, rgba(tone.goldHi, 0.36)); glow.addColorStop(0.55, rgba(tone.accent, 0.14)); glow.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = glow; c.fillRect(bx, by, bw, bh); c.restore();
      gold((g) => {
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * TAU;
          const r0 = 76, r1 = i % 2 === 0 ? 172 : 138;
          g.lineWidth = i % 2 === 0 ? 3.2 : 1.7;
          g.beginPath();
          g.moveTo(cx + Math.cos(a) * r0, cy - 16 + Math.sin(a) * r0);
          g.lineTo(cx + Math.cos(a) * r1, cy - 16 + Math.sin(a) * r1);
          g.stroke();
        }
        g.lineWidth = 3.5; g.beginPath(); g.arc(cx, cy - 16, 68, 0, TAU); g.stroke();
        g.lineWidth = 1.6; g.beginPath(); g.arc(cx, cy - 16, 54, 0, TAU); g.stroke();
        drawStar(g, cx, cy - 16, 42, 16, 8); g.fill();
        // Clouds & terraced hills below
        const hy = by + bh * 0.78;
        g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(bx + 18, hy); g.quadraticCurveTo(cx - 75, hy - 44, cx, hy - 14); g.quadraticCurveTo(cx + 75, hy - 48, bx + bw - 18, hy); g.stroke();
        g.lineWidth = 1.4;
        for (let k = 1; k <= 4; k++) { g.beginPath(); g.moveTo(bx + 26, hy + k * 16); g.lineTo(bx + bw - 26, hy + k * 16); g.stroke(); }
      });
    } else if (kind === 'moon') {
      // Twin spires, glowing crescent + lunar eclipse ring, shimmering water path
      c.save();
      const g2 = c.createRadialGradient(cx, by + bh * 0.30, 8, cx, by + bh * 0.30, bw * 0.45);
      g2.addColorStop(0, rgba(tone.goldHi, 0.32)); g2.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g2; c.fillRect(bx, by, bw, bh); c.restore();
      const my = by + bh * 0.30;
      gold((g) => {
        g.lineWidth = 2.4; g.beginPath(); g.arc(cx, my, 76, 0, TAU); g.stroke();
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU;
          g.lineWidth = i % 2 === 0 ? 2 : 1;
          g.beginPath(); g.moveTo(cx + Math.cos(a) * 84, my + Math.sin(a) * 84); g.lineTo(cx + Math.cos(a) * (i % 2 === 0 ? 124 : 104), my + Math.sin(a) * (i % 2 === 0 ? 124 : 104)); g.stroke();
        }
        // Crescent
        g.beginPath(); g.arc(cx - 6, my, 52, 0.32 * Math.PI, 1.68 * Math.PI, false);
        g.arc(cx + 22, my, 44, 1.45 * Math.PI, 0.55 * Math.PI, true); g.closePath(); g.fill();
        // Twin towers flanking horizon
        const hy = by + bh * 0.72;
        for (const sx of [-1, 1]) {
          const tx = cx + sx * 128;
          g.lineWidth = 2.4;
          g.strokeRect(tx - 24, hy - 96, 48, 96);
          g.beginPath(); g.moveTo(tx - 28, hy - 96); g.lineTo(tx, hy - 134); g.lineTo(tx + 28, hy - 96); g.closePath(); g.stroke();
          g.strokeRect(tx - 7, hy - 68, 14, 28);
        }
        // Rippling silver-gold path
        g.lineWidth = 2; g.beginPath(); g.moveTo(bx + 18, hy); g.lineTo(bx + bw - 18, hy); g.stroke();
        for (let i = 0; i < 7; i++) {
          const yy = hy + 18 + i * 16, ww = 28 + i * 16;
          g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - ww, yy); g.lineTo(cx + ww, yy); g.stroke();
        }
      });
    } else if (kind === 'star') {
      // Polaris 8-point giant star + 7 orbiting minor stars + flowing streams
      const sy = by + bh * 0.34;
      c.save();
      const gl = c.createRadialGradient(cx, sy, 8, cx, sy, bw * 0.5);
      gl.addColorStop(0, rgba(tone.goldHi, 0.38)); gl.addColorStop(0.5, rgba(tone.teal, 0.16)); gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gl; c.fillRect(bx, by, bw, bh); c.restore();
      gold((g) => {
        drawStar(g, cx, sy, 108, 22, 8); g.fill();
        drawStar(g, cx, sy, 68, 14, 8, Math.PI / 8); g.stroke();
        const pts = [[-130, -68], [130, -68], [-146, 26], [146, 26], [-95, 96], [95, 96], [0, -124]];
        for (const [dx, dy] of pts) { drawStar(g, cx + dx, sy + dy, 22, 6, 8); g.fill(); }
        // Flowing sinusoidal streams below
        const wy = by + bh * 0.74;
        for (let k = 0; k < 5; k++) {
          g.lineWidth = k === 0 ? 2.4 : 1.4;
          g.beginPath();
          for (let x = bx + 20; x <= bx + bw - 20; x += 10) {
            const y = wy + k * 18 + Math.sin((x - bx) * 0.045 + k * 0.8) * 8;
            if (x === bx + 20) g.moveTo(x, y); else g.lineTo(x, y);
          }
          g.stroke();
        }
      });
    } else if (kind === 'wheel') {
      // Wheel of Fortune: concentric astrological rings, 8 ornate spokes, cardinal stars
      gold((g) => {
        const R = bw * 0.38;
        for (const [rad, lw] of [[R, 4], [R * 0.85, 2], [R * 0.62, 2.2], [R * 0.24, 3]]) {
          g.lineWidth = lw; g.beginPath(); g.arc(cx, cy, rad, 0, TAU); g.stroke();
        }
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          g.lineWidth = i % 2 === 0 ? 3.2 : 1.6;
          g.beginPath(); g.moveTo(cx + Math.cos(a) * R * 0.24, cy + Math.sin(a) * R * 0.24); g.lineTo(cx + Math.cos(a) * R * 0.85, cy + Math.sin(a) * R * 0.85); g.stroke();
          drawStar(g, cx + Math.cos(a) * R * 0.925, cy + Math.sin(a) * R * 0.925, 8, 3, 4); g.fill();
        }
        // 32 fine degree ticks
        for (let i = 0; i < 32; i++) {
          const a = (i / 32) * TAU;
          g.lineWidth = 1; g.beginPath(); g.moveTo(cx + Math.cos(a) * R * 0.85, cy + Math.sin(a) * R * 0.85); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke();
        }
        drawStar(g, cx, cy, 24, 8, 8); g.fill();
        // Corner heraldic stars
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          drawStar(g, cx + sx * 145, cy + sy * 175, 16, 5, 4); g.fill();
        }
      });
    } else if (kind === 'magician') {
      // Lemniscate infinity above glowing prism wand & 4 elemental emblems
      c.save();
      const gl = c.createRadialGradient(cx, cy + 10, 6, cx, cy + 10, bw * 0.45);
      gl.addColorStop(0, rgba(tone.accent, 0.28)); gl.addColorStop(0.6, rgba(tone.gold, 0.12)); gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gl; c.fillRect(bx, by, bw, bh); c.restore();
      gold((g) => {
        // Infinity lemniscate
        const iy = by + bh * 0.22;
        g.lineWidth = 3.2; g.beginPath();
        for (let i = 0; i <= 80; i++) {
          const t = (i / 80) * TAU;
          const x = cx + (74 * Math.cos(t)) / (1 + Math.sin(t) * Math.sin(t));
          const y = iy + (74 * Math.sin(t) * Math.cos(t)) / (1 + Math.sin(t) * Math.sin(t));
          if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
        // Vertical radiant staff / stylus
        g.lineWidth = 3.5; g.beginPath(); g.moveTo(cx, iy + 54); g.lineTo(cx, by + bh * 0.78); g.stroke();
        drawStar(g, cx, iy + 54, 24, 7, 8); g.fill();
        // Diamond aura behind staff
        g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy - 86); g.lineTo(cx + 86, cy + 10); g.lineTo(cx, cy + 106); g.lineTo(cx - 86, cy + 10); g.closePath(); g.stroke();
        // Four elemental emblems around altar
        const ay = by + bh * 0.80;
        g.lineWidth = 2; g.beginPath(); g.moveTo(bx + 30, ay); g.lineTo(bx + bw - 30, ay); g.stroke();
        // Triangle (fire), inverted triangle (water), diamond (blade), circle-star (pentacle)
        const ex = [cx - 120, cx - 44, cx + 44, cx + 120];
        g.beginPath(); g.moveTo(ex[0], ay - 38); g.lineTo(ex[0] + 18, ay - 10); g.lineTo(ex[0] - 18, ay - 10); g.closePath(); g.stroke();
        g.beginPath(); g.moveTo(ex[1] - 18, ay - 36); g.lineTo(ex[1] + 18, ay - 36); g.lineTo(ex[1], ay - 8); g.closePath(); g.stroke();
        g.beginPath(); g.moveTo(ex[2], ay - 40); g.lineTo(ex[2] + 13, ay - 22); g.lineTo(ex[2], ay - 6); g.lineTo(ex[2] - 13, ay - 22); g.closePath(); g.stroke();
        g.beginPath(); g.arc(ex[3], ay - 22, 16, 0, TAU); g.stroke(); drawStar(g, ex[3], ay - 22, 11, 4, 5); g.stroke();
      });
    } else if (kind === 'deck') {
      // Fan of 7 miniature gilded Tarot cards radiating around a central star (signature for BB-Video 44 styles!)
      c.save();
      const gl = c.createRadialGradient(cx, cy + 20, 12, cx, cy + 20, bw * 0.5);
      gl.addColorStop(0, rgba(tone.goldHi, 0.30)); gl.addColorStop(0.55, rgba(tone.accent, 0.16)); gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gl; c.fillRect(bx, by, bw, bh); c.restore();
      const n = 7, fy = by + bh * 0.72;
      for (let i = 0; i < n; i++) {
        const k = (i - (n - 1) / 2) / ((n - 1) / 2); // -1..1
        const ang = k * 0.62;
        const cw = 84, ch = 144, dist = 104;
        const drawMini = (g, isFoil) => {
          g.save();
          g.translate(cx + Math.sin(ang) * dist, fy - Math.cos(ang) * dist * 0.85);
          g.rotate(ang);
          if (!isFoil) {
            rrect(g, -cw / 2, -ch / 2, cw, ch, 7);
            g.fillStyle = i === 3 ? tone.accent : tone.paper0;
            g.fill();
          }
          g.lineWidth = i === 3 ? 3 : 2;
          rrect(g, -cw / 2, -ch / 2, cw, ch, 7); g.stroke();
          g.lineWidth = 1.1;
          rrect(g, -cw / 2 + 8, -ch / 2 + 8, cw - 16, ch - 16, 4); g.stroke();
          drawStar(g, 0, 0, i === 3 ? 22 : 14, i === 3 ? 7 : 4.5, 8); g.fill();
          g.restore();
        };
        c.save(); c.strokeStyle = tone.gold; c.fillStyle = tone.gold; drawMini(c, false); c.restore();
        f.save(); f.strokeStyle = '#fff'; f.fillStyle = '#fff'; drawMini(f, true); f.restore();
      }
      gold((g) => {
        drawStar(g, cx, by + bh * 0.20, 26, 7, 8); g.fill();
        g.lineWidth = 1.5; g.beginPath(); g.arc(cx, fy - 40, 178, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      });
    } else if (kind === 'quill') {
      // Celestial Scribe: ornate fountain nib / feather quill drafting code lines & sacred orbits
      gold((g) => {
        // Drafting circles
        g.lineWidth = 1.6; g.beginPath(); g.arc(cx, cy + 16, 126, 0, TAU); g.stroke();
        g.beginPath(); g.arc(cx, cy + 16, 86, 0, TAU); g.stroke();
        // Diagonal ornate quill & nib
        g.save(); g.translate(cx, cy + 6); g.rotate(-0.58);
        // Feather plume
        g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(0, 130); g.lineTo(0, -150); g.stroke();
        g.beginPath(); g.moveTo(0, -150); g.bezierCurveTo(62, -96, 56, 20, 0, 62); g.bezierCurveTo(-56, 20, -62, -96, 0, -150); g.stroke();
        for (let y = -118; y <= 36; y += 16) {
          const w = Math.sin(((y + 150) / 212) * Math.PI) * 44;
          g.lineWidth = 1.2;
          g.beginPath(); g.moveTo(0, y); g.lineTo(w, y - 14); g.moveTo(0, y); g.lineTo(-w, y - 14); g.stroke();
        }
        // Brass nib at bottom
        g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(-14, 72); g.lineTo(14, 72); g.lineTo(20, 108); g.lineTo(0, 148); g.lineTo(-20, 108); g.closePath(); g.stroke();
        g.beginPath(); g.arc(0, 104, 4.5, 0, TAU); g.fill();
        g.restore();
        // Golden sparks rising from nib tip
        drawStar(g, cx + 62, cy + 118, 18, 5, 8); g.fill();
        drawStar(g, cx + 98, cy + 88, 10, 3, 4); g.fill();
        drawStar(g, cx - 88, cy - 70, 14, 4, 4); g.fill();
      });
    } else if (kind === 'waveform') {
      // Celestial Harmonics: resonant tuning rings + musical sine wave + golden bell
      c.save();
      const gl = c.createRadialGradient(cx, cy, 8, cx, cy, bw * 0.45);
      gl.addColorStop(0, rgba(tone.teal, 0.28)); gl.addColorStop(0.6, rgba(tone.gold, 0.14)); gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gl; c.fillRect(bx, by, bw, bh); c.restore();
      gold((g) => {
        for (const rad of [144, 110, 74]) { g.lineWidth = rad === 110 ? 2.4 : 1.3; g.beginPath(); g.arc(cx, cy, rad, 0, TAU); g.stroke(); }
        // Three harmonic sine waves crossing the astrolabe
        for (const [amp, freq, lw] of [[52, 2, 3.2], [30, 4, 1.8], [16, 6, 1.1]]) {
          g.lineWidth = lw; g.beginPath();
          for (let i = 0; i <= 96; i++) {
            const u = i / 96, x = bx + 26 + u * (bw - 52);
            const env = Math.sin(u * Math.PI);
            const y = cy + Math.sin(u * TAU * freq) * amp * env;
            if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
          }
          g.stroke();
        }
        // Top & bottom tuning stars
        drawStar(g, cx, cy - 144, 18, 5, 8); g.fill();
        drawStar(g, cx, cy + 144, 18, 5, 8); g.fill();
        // Vertical harmonic bars
        for (let i = -5; i <= 5; i++) {
          const h = (1 - Math.abs(i) / 6.2) * 34;
          g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx + i * 24, by + bh * 0.80 - h); g.lineTo(cx + i * 24, by + bh * 0.80 + h); g.stroke();
        }
      });
    } else if (kind === 'mirror') {
      // Sacred Aspect Ratios: nested glowing 16:9, 9:16, 1:1 golden frames inside celestial portal
      c.save();
      const gl = c.createRadialGradient(cx, cy, 10, cx, cy, bw * 0.48);
      gl.addColorStop(0, rgba(tone.goldHi, 0.25)); gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gl; c.fillRect(bx, by, bw, bh); c.restore();
      gold((g) => {
        // 16:9 landscape frame
        g.lineWidth = 3; rrect(g, cx - 150, cy - 84, 300, 168, 6); g.stroke();
        // 9:16 portrait frame
        g.lineWidth = 3; rrect(g, cx - 78, cy - 138, 156, 276, 6); g.stroke();
        // 1:1 square frame
        g.lineWidth = 2; rrect(g, cx - 102, cy - 102, 204, 204, 4); g.stroke();
        // Diagonal golden ratio crosshairs
        g.lineWidth = 1.2; g.setLineDash([5, 6]);
        g.beginPath(); g.moveTo(cx - 150, cy - 84); g.lineTo(cx + 150, cy + 84); g.moveTo(cx + 150, cy - 84); g.lineTo(cx - 150, cy + 84); g.stroke();
        g.setLineDash([]);
        drawStar(g, cx, cy, 28, 8, 8); g.fill();
        drawStar(g, cx - 150, cy - 84, 9, 3, 4); g.fill();
        drawStar(g, cx + 150, cy + 84, 9, 3, 4); g.fill();
        drawStar(g, cx, cy - 138, 11, 3.5, 4); g.fill();
        drawStar(g, cx, cy + 138, 11, 3.5, 4); g.fill();
      });
    } else if (kind === 'eye' || kind === 'check') {
      // All-Seeing Seal of Precision: radiant triangle + eye + verification compass ring
      c.save();
      const gl = c.createRadialGradient(cx, cy, 8, cx, cy, bw * 0.46);
      gl.addColorStop(0, rgba(tone.goldHi, 0.34)); gl.addColorStop(0.55, rgba(tone.accent, 0.14)); gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gl; c.fillRect(bx, by, bw, bh); c.restore();
      gold((g) => {
        // Radiating rays behind triangle
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * TAU;
          g.lineWidth = i % 2 === 0 ? 2 : 1;
          g.beginPath(); g.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90); g.lineTo(cx + Math.cos(a) * (i % 2 === 0 ? 156 : 126), cy + Math.sin(a) * (i % 2 === 0 ? 156 : 126)); g.stroke();
        }
        // Equilateral sacred triangle
        const tr = 128;
        g.lineWidth = 3.2; g.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = -Math.PI / 2 + (i * TAU) / 3;
          const x = cx + Math.cos(a) * tr, y = cy + 18 + Math.sin(a) * tr;
          if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.closePath(); g.stroke();
        // Almond eye
        g.lineWidth = 3;
        g.beginPath(); g.moveTo(cx - 64, cy + 14); g.quadraticCurveTo(cx, cy - 34, cx + 64, cy + 14); g.quadraticCurveTo(cx, cy + 62, cx - 64, cy + 14); g.closePath(); g.stroke();
        g.lineWidth = 2.4; g.beginPath(); g.arc(cx, cy + 14, 24, 0, TAU); g.stroke();
        drawStar(g, cx, cy + 14, 15, 5, 8); g.fill();
        if (kind === 'check') {
          // Octagonal precision ticks
          g.lineWidth = 2; g.beginPath(); g.arc(cx, cy + 14, 146, 0, TAU); g.stroke();
        }
      });
    } else if (kind === 'prism') {
      // Crystal prism splitting a golden light beam into spectral rays
      gold((g) => {
        g.lineWidth = 3.4;
        g.beginPath(); g.moveTo(cx, cy - 108); g.lineTo(cx + 114, cy + 88); g.lineTo(cx - 114, cy + 88); g.closePath(); g.stroke();
        g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(cx, cy - 108); g.lineTo(cx + 22, cy + 88); g.moveTo(cx - 114, cy + 88); g.lineTo(cx + 22, cy + 16); g.stroke();
        // Incoming beam
        g.lineWidth = 4; g.beginPath(); g.moveTo(bx + 12, cy + 18); g.lineTo(cx - 48, cy - 8); g.stroke();
        // Refracted rays
        for (let i = -3; i <= 3; i++) {
          g.lineWidth = i === 0 ? 3 : 1.8;
          g.beginPath(); g.moveTo(cx + 42, cy - 2 + i * 5); g.lineTo(bx + bw - 12, cy + 10 + i * 26); g.stroke();
        }
        drawStar(g, cx, cy - 134, 18, 5, 8); g.fill();
      });
    } else if (kind === 'world') {
      // The World: celestial globe with meridians encircled by a laurel wreath
      gold((g) => {
        const R = 98;
        g.lineWidth = 3.2; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
        // Meridians & parallels
        for (const k of [0.35, 0.7]) {
          g.lineWidth = 1.6;
          g.beginPath(); g.ellipse(cx, cy, R * k, R, 0, 0, TAU); g.stroke();
          g.beginPath(); g.ellipse(cx, cy, R, R * k, 0, 0, TAU); g.stroke();
        }
        g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke();
        // Laurel wreath arc flanking the globe
        for (const sx of [-1, 1]) {
          g.lineWidth = 2.4;
          g.beginPath(); g.arc(cx, cy, 138, sx > 0 ? -Math.PI * 0.40 : Math.PI * 0.60, sx > 0 ? Math.PI * 0.40 : Math.PI * 1.40); g.stroke();
          for (let i = -4; i <= 4; i++) {
            const a = (sx > 0 ? 0 : Math.PI) + i * 0.24;
            const lx = cx + Math.cos(a) * 138, ly = cy + Math.sin(a) * 138;
            g.save(); g.translate(lx, ly); g.rotate(a + sx * 0.55);
            g.beginPath(); g.ellipse(12, 0, 14, 5.5, 0, 0, TAU); g.fill();
            g.restore();
          }
        }
        drawStar(g, cx, cy - 156, 22, 6, 8); g.fill();
        drawStar(g, cx, cy + 156, 16, 5, 4); g.fill();
      });
    } else if (kind === 'hourglass') {
      // Temperance / Time: gilded double-cone sandglass with lunar phases
      gold((g) => {
        g.lineWidth = 3.4;
        g.beginPath(); g.moveTo(cx - 88, cy - 134); g.lineTo(cx + 88, cy - 134); g.moveTo(cx - 88, cy + 134); g.lineTo(cx + 88, cy + 134); g.stroke();
        g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(cx - 68, cy - 134); g.bezierCurveTo(cx - 68, cy - 42, cx - 10, cy - 14, cx - 8, cy);
        g.bezierCurveTo(cx - 10, cy + 14, cx - 68, cy + 42, cx - 68, cy + 134); g.stroke();
        g.beginPath(); g.moveTo(cx + 68, cy - 134); g.bezierCurveTo(cx + 68, cy - 42, cx + 10, cy - 14, cx + 8, cy);
        g.bezierCurveTo(cx + 10, cy + 14, cx + 68, cy + 42, cx + 68, cy + 134); g.stroke();
        // Flowing golden sand stream & mound
        g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx, cy + 114); g.stroke();
        g.beginPath(); g.moveTo(cx - 46, cy + 128); g.quadraticCurveTo(cx, cy + 72, cx + 46, cy + 128); g.closePath(); g.fill();
        // Side columns & moon pips
        for (const sx of [-1, 1]) {
          g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx + sx * 76, cy - 134); g.lineTo(cx + sx * 76, cy + 134); g.stroke();
          drawStar(g, cx + sx * 124, cy, 14, 4.5, 4); g.fill();
        }
      });
    } else if (kind === 'scales') {
      // Justice: balanced brass beam suspended from Polaris
      gold((g) => {
        g.lineWidth = 3.2;
        g.beginPath(); g.moveTo(cx, cy - 138); g.lineTo(cx, cy + 134); g.stroke();
        g.beginPath(); g.moveTo(cx - 126, cy - 68); g.lineTo(cx + 126, cy - 68); g.stroke();
        g.beginPath(); g.moveTo(cx - 56, cy + 134); g.lineTo(cx + 56, cy + 134); g.stroke();
        drawStar(g, cx, cy - 144, 22, 6, 8); g.fill();
        for (const sx of [-1, 1]) {
          const px = cx + sx * 114, py = cy + 36;
          g.lineWidth = 1.6;
          g.beginPath(); g.moveTo(px, cy - 68); g.lineTo(px - 44, py); g.moveTo(px, cy - 68); g.lineTo(px + 44, py); g.stroke();
          g.lineWidth = 2.8;
          g.beginPath(); g.arc(px, py, 44, 0, Math.PI); g.closePath(); g.stroke();
        }
      });
    } else {
      // Default ornate key / compass emblem
      gold((g) => {
        g.lineWidth = 3.2; g.beginPath(); g.arc(cx, cy - 68, 56, 0, TAU); g.stroke();
        drawStar(g, cx, cy - 68, 38, 12, 8); g.fill();
        g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy - 12); g.lineTo(cx, cy + 144); g.stroke();
        g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy + 92); g.lineTo(cx + 42, cy + 92); g.moveTo(cx, cy + 118); g.lineTo(cx + 32, cy + 118); g.moveTo(cx, cy + 140); g.lineTo(cx + 46, cy + 140); g.stroke();
      });
    }
  }

  // Build front texture (colour + foil mask) for one Tarot card
  function buildCardFront(spec, look, seed) {
    const [cc, c] = makeCanvas(CW, CH);
    const [fc, f] = makeCanvas(CW, CH);
    const tone = TONES[spec.tone || (look.light ? 'ivory' : 'dark')] || TONES.dark;
    const gold = foilBrush(c, f, tone);

    rrect(c, 0, 0, CW, CH, 26); c.save(); c.clip();
    // Card paper gradient
    const bg = c.createLinearGradient(0, 0, 0, CH);
    bg.addColorStop(0, tone.paper0); bg.addColorStop(1, tone.paper1);
    c.fillStyle = bg; c.fillRect(0, 0, CW, CH);
    addCardGrain(c, CW, CH, seed ^ hashS(spec.id || spec.name || 'c'), tone === TONES.ivory ? 0.04 : 0.035);

    // Outer double gilded frame + Art Nouveau corner filigree
    gold((g) => {
      g.lineWidth = 4.2; rrect(g, 18, 18, CW - 36, CH - 36, 18); g.stroke();
      g.lineWidth = 1.6; rrect(g, 30, 30, CW - 60, CH - 60, 11); g.stroke();
      for (const [cx, cy, sx, sy] of [[30, 30, 1, 1], [CW - 30, 30, -1, 1], [30, CH - 30, 1, -1], [CW - 30, CH - 30, -1, -1]]) {
        drawStar(g, cx + sx * 22, cy + sy * 22, 10, 3.2, 4); g.fill();
        g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(cx + sx * 38, cy + sy * 12); g.lineTo(cx + sx * 76, cy + sy * 12);
        g.moveTo(cx + sx * 12, cy + sy * 38); g.lineTo(cx + sx * 12, cy + sy * 76); g.stroke();
      }
    });

    // Top Roman Numeral cartouche
    const roman = spec.roman || '';
    if (roman) {
      gold((g) => {
        g.font = `600 32px ${FONT_DISPLAY}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(roman, CW / 2, 66);
        const tw = Math.max(46, g.measureText(roman).width + 36);
        g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(CW / 2 - tw / 2 - 48, 66); g.lineTo(CW / 2 - tw / 2, 66);
        g.moveTo(CW / 2 + tw / 2, 66); g.lineTo(CW / 2 + tw / 2 + 48, 66); g.stroke();
        drawStar(g, CW / 2 - tw / 2 - 58, 66, 6, 2.2, 4); g.fill();
        drawStar(g, CW / 2 + tw / 2 + 58, 66, 6, 2.2, 4); g.fill();
      });
    }

    // Central arched Gothic / Art Nouveau window
    const ax = 54, ay = 104, aw = CW - 108, ah = spec.points && spec.points.length ? 470 : 620;
    c.save();
    archPath(c, ax, ay, aw, ah); c.clip();
    const ag = c.createRadialGradient(CW / 2, ay + ah * 0.40, 20, CW / 2, ay + ah * 0.50, ah * 0.72);
    ag.addColorStop(0, tone.arch0); ag.addColorStop(1, tone.arch1);
    c.fillStyle = ag; c.fillRect(ax, ay, aw, ah);

    if (spec.imgEl && spec.imgEl.complete && spec.imgEl.naturalWidth > 0) {
      // Draw real screenshot (with optional normalized imgCrop [sx, sy, sw, sh]) inside the gothic arch
      const nw = spec.imgEl.naturalWidth, nh = spec.imgEl.naturalHeight;
      const cr = spec.imgCrop || [0, 0, 1, 1];
      const sx = cr[0] * nw, sy = cr[1] * nh, sw = cr[2] * nw, sh = cr[3] * nh;
      const ir = sw / sh, ar = aw / ah;
      let dw = aw, dh = ah, dx = ax, dy = ay;
      if (ir > ar) { dw = ah * ir; dx = ax - (dw - aw) / 2; } else { dh = aw / ir; dy = ay - (dh - ah) / 2; }
      c.drawImage(spec.imgEl, sx, sy, sw, sh, dx, dy, dw, dh);
      // Subtle warm vignette inside arch edges
      const vg = c.createRadialGradient(CW / 2, ay + ah / 2, aw * 0.34, CW / 2, ay + ah / 2, ah * 0.68);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(7,9,18,0.34)');
      c.fillStyle = vg; c.fillRect(ax, ay, aw, ah);
    } else {
      // Procedural Major Arcana artwork
      drawArcanaArt(c, f, gold, tone, spec.art, ax, ay, aw, ah, seed ^ hashS(spec.id || 'a'));
    }

    // Optional bold gilded stat badge inside lower arch
    if (spec.stat) {
      const sy = ay + ah - 74;
      c.fillStyle = rgba(tone.arch1, 0.84);
      rrect(c, ax + 34, sy - 46, aw - 68, 92, 10); c.fill();
      gold((g) => {
        g.lineWidth = 2; rrect(g, ax + 34, sy - 46, aw - 68, 92, 10); g.stroke();
        g.font = `700 ${String(spec.stat).length > 6 ? 44 : 58}px ${FONT_DISPLAY}`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(spec.stat), CW / 2, sy + 2);
      });
    }
    c.restore();

    // Arch gilded frame outline (on both colour + foil)
    gold((g) => {
      g.lineWidth = 3.2; archPath(g, ax, ay, aw, ah); g.stroke();
      g.lineWidth = 1.2; archPath(g, ax - 7, ay - 7, aw + 14, ah + 14); g.stroke();
    });

    // Optional factual scroll points between arch and bottom banner
    if (spec.points && spec.points.length) {
      const py0 = ay + ah + 28, stepY = Math.min(44, Math.floor(146 / spec.points.length));
      c.save();
      c.font = `500 24px ${FONT_SANS}`; c.textAlign = 'left'; c.textBaseline = 'middle';
      spec.points.forEach((pt, idx) => {
        const yy = py0 + idx * stepY + 12;
        gold((g) => { drawStar(g, 74, yy, 6.5, 2.3, 4); g.fill(); });
        c.fillStyle = tone.ink;
        c.fillText(String(pt), 94, yy + 1, CW - 156);
      });
      c.restore();
    }

    // Bottom title banner cartouche
    const by0 = CH - 186, bh0 = 132;
    if (tone === TONES.ivory) {
      // Dark velvet title banner inside ivory cards for high-contrast gleaming gold type
      c.save();
      rrect(c, 52, by0, CW - 104, bh0, 10);
      c.fillStyle = tone.arch0; c.fill();
      c.restore();
    }
    gold((g) => {
      g.lineWidth = 2.4; rrect(g, 52, by0, CW - 104, bh0, 10); g.stroke();
      g.lineWidth = 1.1; rrect(g, 60, by0 + 8, CW - 120, bh0 - 16, 6); g.stroke();
      // Left & right diamond rivets
      drawStar(g, 52, by0 + bh0 / 2, 9, 3.2, 4); g.fill();
      drawStar(g, CW - 52, by0 + bh0 / 2, 9, 3.2, 4); g.fill();
    });

    // Card title & subtitle
    const title = spec.name || '';
    const sub = spec.sub || '';
    const isZh = /[\u4e00-\u9fff]/.test(title);
    const titleSize = title.length > 14 ? 30 : title.length > 9 ? 36 : isZh ? 44 : 40;
    const titleY = sub ? by0 + 48 : by0 + bh0 / 2 + 2;
    if (tone === TONES.ivory) {
      // Bright warm gold lettering on the dark velvet banner
      const hiBrush = foilBrush(c, f, { gold: '#e3be64', goldHi: '#fff4c8', goldLo: '#b3832a' });
      hiBrush((g) => {
        g.font = `700 ${titleSize}px ${FONT_DISPLAY}`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(title, CW / 2, titleY, CW - 144);
      });
    } else {
      gold((g) => {
        g.font = `700 ${titleSize}px ${FONT_DISPLAY}`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(title, CW / 2, titleY, CW - 144);
      });
    }
    if (sub) {
      c.save();
      c.font = `500 23px ${FONT_SANS}`;
      c.fillStyle = tone === TONES.ivory ? '#dfd2b8' : tone.sub;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(sub, CW / 2, by0 + 96, CW - 144);
      c.restore();
    }

    c.restore();
    return { color: cc, foil: fc };
  }

  // ===========================================================================
  // Geometry and contact: a card is a box hinged on its front bottom edge
  // ===========================================================================
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const vadd = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const vlerp = (a, b, q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)];
  const HALF = Math.PI / 2;

  const mkBox = (c, a, e) => ({ c, a, e, r: Math.hypot(e[0], e[1], e[2]) });
  // th = 0 standing, π/2 lying flat. Axes: X right, Y up the card, Z out of the art face (which looks back, against the fall)
  function dominoBox(k, th) {
    const cs = Math.cos(th), sn = Math.sin(th), f = k.f;
    const Y = [f[0] * sn, cs, f[2] * sn], Z = [-f[0] * cs, sn, -f[2] * cs];
    const c = [k.x + (Y[0] * k.h + Z[0] * k.d) / 2, (Y[1] * k.h + Z[1] * k.d) / 2, k.z + (Y[2] * k.h + Z[2] * k.d) / 2];
    return mkBox(c, [k.r, Y, Z], [k.w / 2, k.h / 2, k.d / 2]);
  }
  // Separating axis test over the 15 axes of two boxes: > 0 = penetration depth, ≤ 0 = apart
  function satDepth(A, B) {
    const tx = B.c[0] - A.c[0], ty = B.c[1] - A.c[1], tz = B.c[2] - A.c[2];
    const rr = A.r + B.r; if (tx * tx + ty * ty + tz * tz > rr * rr) return -1;
    let min = Infinity;
    const test = (x, y, z) => {
      const L = Math.sqrt(x * x + y * y + z * z); if (L < 1e-6) return true;
      let ra = 0, rb = 0;
      for (let i = 0; i < 3; i++) { const a = A.a[i], b = B.a[i]; ra += A.e[i] * Math.abs(a[0] * x + a[1] * y + a[2] * z); rb += B.e[i] * Math.abs(b[0] * x + b[1] * y + b[2] * z); }
      const o = (ra + rb - Math.abs(tx * x + ty * y + tz * z)) / L;
      if (o < min) min = o;
      return o > 0;
    };
    for (let i = 0; i < 3; i++) if (!test(...A.a[i]) || !test(...B.a[i])) return min;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const v = cross(A.a[i], B.a[j]); if (!test(v[0], v[1], v[2])) return min; }
    return min;
  }
  // The first angle in (0, limit] at which card k touches one of the boxes (marched from upright, then bisected); limit if it never does
  const TOUCH = 0.0015;
  function firstContact(k, boxes, limit) {
    const near = boxes.filter((b) => Math.hypot(b.c[0] - k.x, b.c[2] - k.z) < b.r + k.h + k.w / 2 + 0.2);
    if (!near.length) return limit;
    const hit = (th) => { const bx = dominoBox(k, th); for (const o of near) if (satDepth(bx, o) > TOUCH) return true; return false; };
    let thin = k.d; for (const o of near) thin = Math.min(thin, o.e[2] * 2);
    const step = Math.min(0.03, (0.8 * thin) / k.h);
    if (hit(0)) return 0;
    for (let prev = 0; prev < limit;) {
      const a = Math.min(prev + step, limit);
      if (hit(a)) { let lo = prev, hi = a; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (hit(m)) hi = m; else lo = m; } return lo; }
      prev = a;
    }
    return limit;
  }

  // A rounded slab: groups 0 = gilt edge, 1 = art face (+Z), 2 = back (-Z)
  function cardGeometry(THREE, w, h, d, rad) {
    const pts = [], seg = 5;
    for (const [cx, cy, a0] of [[w / 2 - rad, h / 2 - rad, 0], [-w / 2 + rad, h / 2 - rad, HALF], [-w / 2 + rad, -h / 2 + rad, Math.PI], [w / 2 - rad, -h / 2 + rad, 3 * HALF]])
      for (let i = 0; i <= seg; i++) { const a = a0 + (i / seg) * HALF; pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); }
    const pos = [], nor = [], uv = [], idx = [], groups = [];
    const n = pts.length;
    {
      const s = idx.length;
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], L = Math.hypot(ex, ey) || 1, nx = ey / L, ny = -ex / L, b = pos.length / 3;
        for (const [pt, z] of [[p, d / 2], [p, -d / 2], [q, -d / 2], [q, d / 2]]) { pos.push(pt[0], pt[1], z); nor.push(nx, ny, 0); uv.push(0, 0); }
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
      groups.push([s, idx.length - s, 0]);
    }
    for (const [z, nz, mat] of [[d / 2, 1, 1], [-d / 2, -1, 2]]) {
      const s = idx.length, base = pos.length / 3;
      pos.push(0, 0, z); nor.push(0, 0, nz); uv.push(0.5, 0.5);
      for (const [x, y] of pts) { pos.push(x, y, z); nor.push(0, 0, nz); uv.push(0.5 + (nz * x) / w, 0.5 + y / h); }
      for (let i = 0; i < n; i++) { const a = base + 1 + i, b = base + 1 + ((i + 1) % n); if (nz > 0) idx.push(base, a, b); else idx.push(base, b, a); }
      groups.push([s, idx.length - s, mat]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    for (const [s, c, m] of groups) g.addGroup(s, c, m);
    return g;
  }

  // Pentatonic ladder for the knocks (D minor): each contact steps up, so a run plays like a mallet instrument
  const LADDER = ['D4', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5', 'C6', 'D6', 'F6'];

  // ===========================================================================
  // PROMO.tarot
  // ===========================================================================
  P.tarot = async function (F, opt = {}) {
    const THREE = await import('three');
    const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }, { ShaderPass }, { Reflector }] = await Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'), import('three/addons/postprocessing/OutputPass.js'),
      import('three/addons/postprocessing/ShaderPass.js'), import('three/addons/objects/Reflector.js')]);
    const W0 = F.W, H0 = F.H, PT = F.portrait, SQ = F.square;
    const px = (n) => F.px(n);
    const seed = hashS(opt.seed || 'tarot');
    const look = typeof opt.look === 'string' ? LOOKS[opt.look] || LOOKS.midnight : { ...LOOKS.midnight, ...(opt.look || {}) };

    const cards = new Map(), list = [], hits = [], shots = [], punches = [], flashes = [], fades = [], rings = [], bursts = [], halos = [], nodes = [], problems = [];
    let burstJob = [], mosaicJob = null, noteI = 0;
    const T = {};
    T.THREE = THREE; T.look = look;
    T.L = (land, port, sq) => (PT ? port : (SQ && sq !== undefined ? sq : land));
    const need = (id) => { const k = cards.get(id); if (!k) throw new Error(L10N(`tarot：没有这张牌 "${id}"`, `tarot: no card "${id}"`)); return k; };
    const arr = (x) => (Array.isArray(x) ? x : x === undefined || x === null ? [] : [x]);

    // ---------- cards ----------
    T.card = (id, s = {}) => {
      if (cards.has(id)) throw new Error(L10N(`tarot：牌的 id 重复 "${id}"`, `tarot: duplicate card id "${id}"`));
      const k = {
        id, spec: { ...s, id }, kind: s.kind || (s.poster ? 'poster' : 'arcana'),
        x: s.x ?? 0, z: s.z ?? 0, heading: s.heading, h: s.h ?? 3.2, w: s.w ?? 1.86, d: s.d ?? 0.1,
        start: Infinity, next: [], prev: [], fallDur: 0.45, ease: s.ease || null, idx: list.length, teeter: null, burst: null, mosaic: null, flips: [],
      };
      cards.set(id, k); list.push(k);
      return k;
    };
    // Lay cards along a path: each put() moves forward by `gap` (after an optional turn) and stands a card there
    T.walk = (x = 0, z = 0, heading = 0) => {
      const w = { x, z, h: heading, first: true };
      w.turn = (a) => { w.h += a; return w; };
      w.at = (gap = 0) => ({ x: w.x + Math.sin(w.h) * gap, z: w.z - Math.cos(w.h) * gap, heading: w.h });
      w.put = (id, s = {}, gap = 1.5) => {
        if (!w.first) { w.h += s.turn ?? 0; const p = w.at(gap); w.x = p.x; w.z = p.z; }
        w.first = false;
        return T.card(id, { ...s, x: w.x, z: w.z });   // heading: towards whatever it strikes
      };
      return w;
    };
    // An inward spiral turning right from `entry`: card i stands `step` further along the curve than card i - 1
    T.spiral = (o) => {
      const r0 = o.r0 ?? 9.5, pitch = o.pitch ?? 3.2, step = o.step ?? 1.62, h0 = o.heading ?? 0;
      const rt = (h) => [Math.cos(h), Math.sin(h)];
      const C = [o.entry[0] + rt(h0)[0] * r0, o.entry[1] + rt(h0)[1] * r0];
      const at = (phi) => { const r = r0 - (pitch * phi) / TAU, v = rt(h0 + phi); return [C[0] - v[0] * r, C[1] - v[1] * r]; };
      let phi = 0; const pts = [];
      for (let i = 0; i <= o.ids.length; i++) { pts.push(at(phi)); phi += step / Math.max(1.2, r0 - (pitch * phi) / TAU); }
      o.ids.forEach((id, i) => { const p = pts[i], q = pts[i + 1]; T.card(id, { ...o.spec(i), x: p[0], z: p[1], heading: Math.atan2(q[0] - p[0], -(q[1] - p[1])) }); });
      return { center: C, at };
    };

    // Magnification: n small cards, each `ratio` times the one before, then a giant one. (x, z) is where the first small card stands;
    // the chain runs along `heading`, and the gaps follow from the sizes, so every card reaches the next
    T.grow = (o) => {
      const n = o.n ?? 6, ratio = o.ratio ?? 1.45, hd = o.heading ?? 0, f = [Math.sin(hd), -Math.cos(hd)], tag = o.id || 'grow';
      const size = (h) => ({ h, w: h * 0.6, d: 0.035 * h + 0.04 });
      const ids = []; let x = o.x ?? 0, z = o.z ?? 0, h = o.h0 ?? 1;
      for (let i = 0; i < n; i++) {
        if (i) { const gap = 0.72 * h; h *= ratio; x += f[0] * gap; z += f[1] * gap; }
        T.card(tag + i, { ...(o.spec ? o.spec(i, h) : {}), ...size(h), x, z, heading: hd });
        ids.push(tag + i);
      }
      const gap = 0.7 * h, H = h * ratio; x += f[0] * gap; z += f[1] * gap;
      const giant = tag + 'Giant';
      T.card(giant, { hero: true, ...(o.giant || {}), ...size(H), x, z, heading: hd });
      return { ids, giant, height: H, center: [x + (f[0] * H) / 2, 0, z + (f[1] * H) / 2] };
    };

    // ---------- chain ----------
    T.push = (id, t, o = {}) => {
      const k = need(id); k.start = t; k.pushed = true;
      if (o.sound !== false) F.sfx(t, 'flick', o.gain ?? 0.8);
      F.appear(t);
      hits.push({ t, from: null, to: [k], o });
      return T;
    };
    // At time t the card(s) `from` touch the card(s) `to`, which start to fall
    T.hit = (t, from, to, o = {}) => {
      const A = arr(from).map(need), B = arr(to).map(need);
      for (const b of B) { b.start = Math.min(b.start, t); for (const a of A) { if (!a.next.includes(b)) a.next.push(b); if (!b.prev.includes(a)) b.prev.push(a); } }
      hits.push({ t, from: A, to: B, o });
      if (o.sound !== false) {
        const note = o.note ?? LADDER[noteI++ % LADDER.length];
        F.sfx(t, o.sfx || 'knock', o.gain ?? 0.6, { note, cut: true, size: o.size ?? 0.5 });
        if (o.accent) F.sfx(t, 'hit', o.accent === true ? 0.55 : o.accent * 0.75);
      }
      F.appear(t);
      return T;
    };
    T.fall = (id, dur) => { need(id).fallDur = dur; return T; };
    // Hold a card on the edge of falling: from t0 to t1 it creeps and trembles, then drops (t1 = when its own fall ends)
    T.teeter = (id, t0, t1) => { need(id).teeter = [t0, t1]; return T; };

    // Free fall of a card that has nothing in its way
    const swing = (u) => 0.34 * u + 0.66 * Math.pow(u, 2.3);
    function freeAngle(k, t) {
      if (!(t > k.start)) return 0;
      if (k.next.length) {
        const D = Math.max(0.03, k.nextAt - k.start), u = (t - k.start) / D;
        return Math.min(HALF, k.phi * (k.ease ? k.ease(u) : swing(u)));
      }
      if (k.teeter) {
        const [a, b] = k.teeter, drop = 0.34;
        if (t < b - drop) { const q = clamp01((t - a) / Math.max(0.1, b - drop - a)); return t < a ? 0.16 * sm((t - k.start) / Math.max(0.05, a - k.start)) : 0.16 + 0.1 * q + 0.035 * Math.sin((t - a) * 17) * (1 - q * 0.6); }
        if (t < b) { const u = (t - (b - drop)) / drop; return lerp(0.26, HALF, u * u * u * 0.4 + u * u * 0.6); }
        const s = t - b; return HALF - 0.1 * Math.abs(Math.sin(s * 17)) * Math.exp(-s * 6);
      }
      const u = (t - k.start) / k.fallDur;
      if (u < 1) return HALF * swing(u);
      const s = t - k.start - k.fallDur; return HALF - 0.085 * Math.abs(Math.sin(s * 20)) * Math.exp(-s * 8);
    }
    const clamp01 = (x) => cl(x, 0, 1);

    // ---------- the solve: every card's box at time t ----------
    let order = null, memoT = null, memo = null;
    function solveDomino(t) {
      const out = new Map();
      for (const k of order) {
        if (!(t > k.start)) { out.set(k, k.rest); continue; }
        let th = freeAngle(k, t);
        const boxes = [];
        for (const o of k.obst) { const b = out.get(o); if (b) boxes.push(b); }
        th = firstContact(k, boxes, th);
        out.set(k, dominoBox(k, th));
      }
      return out;
    }
    const quatOf = (a) => { const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...a[0]), new THREE.Vector3(...a[1]), new THREE.Vector3(...a[2])); return new THREE.Quaternion().setFromRotationMatrix(m); };
    const axesOf = (q) => [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((v) => new THREE.Vector3(...v).applyQuaternion(q).toArray());
    const LAND = () => quatOf([[0, 1, 0], [-1, 0, 0], [0, 0, 1]]);
    function mosaicBox(k, t) {
      const m = k.mosaic, travel = m.travel, q = clamp01((t - (m.land - travel)) / travel), e = 1 - Math.pow(1 - q, 3);
      let ang = Math.PI + (1 - e) * TAU;
      for (const fl of k.flips) ang += Math.PI * easeInOut((t - fl.t) / fl.dur);
      const quat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ang).multiply(LAND());
      const bob = Math.sin(t * 1.5) * 0.09 * e;
      let hop = 0; for (const p of pulses) { const d = t - p.t - m.col * p.lag; if (d > 0 && d < 0.36) hop += p.amp * Math.sin((d / 0.36) * Math.PI) * (1 - d / 0.5); }
      const c = [m.slot[0], m.slot[1] + bob, m.slot[2] - m.depth * (1 - e) + hop];
      return mkBox(c, axesOf(quat), [k.w / 2, k.h / 2, k.d / 2]);
    }
    function solve(t) {
      if (t === memoT) return memo;
      const out = solveDomino(t);
      for (const k of list) {
        if (k.mosaic && t >= k.mosaic.at) out.set(k, mosaicBox(k, t));
        else if (k.burst && t >= k.burst.t) {
          const b = k.burst, q = 1 - Math.pow(1 - clamp01((t - b.t) / b.dur), 3), drift = Math.max(0, t - b.t - b.dur);
          const B = b.base, c = [B.c[0] + (B.c[0] - b.center[0]) * b.spread * q, B.c[1] + b.lift * q + drift * 0.5, B.c[2] + (B.c[2] - b.center[1]) * b.spread * q];
          out.set(k, mkBox(c, B.a, B.e));
        }
      }
      memoT = t; memo = out;
      return out;
    }

    // ---------- flight ----------
    // Every listed card leaves the floor together: a straight lift plus a spread from the centre (no card turns, so none can cross another)
    T.burst = (ids, t, o = {}) => {
      const ks = ids.map(need);
      burstJob.push({ ks, t, o });
      F.sfx(t, 'burst', o.gain ?? 0.9, { dur: o.dur ?? 0.9 }); F.appear(t);
      return T;
    };
    // A giant card lands and the blast takes every other card off the table, all from the giant's centre by one ratio. Cards that rest on
    // each other have to leave together: lift only some of them and they run into the ones still lying on them (--check reports it)
    T.shockwave = (t, giantId, o = {}) => {
      const g = need(giantId), hd = g.heading ?? 0, center = [g.x + (Math.sin(hd) * g.h) / 2, g.z - (Math.cos(hd) * g.h) / 2];
      const ids = list.filter((k) => k !== g && !(o.keep || []).includes(k.id)).map((k) => k.id);
      T.burst(ids, t, { center, lift: o.lift ?? 6, spread: o.spread ?? T.L(0.42, 0.95), dur: o.dur ?? 0.75, gain: o.gain });
      return center;
    };
    // The cards come back out of the dark, each straight down its own lane into a slot, landing on its own time (they end showing their backs)
    T.mosaic = (ids, t, o) => {
      const ks = ids.map(need);
      if (o.slots.length < ks.length) throw new Error(L10N('tarot：mosaic 的 slots 比牌少', 'tarot: mosaic has fewer slots than cards'));
      ks.forEach((k, i) => {
        const s = o.slots[i];
        const xs = [...new Set(o.slots.slice(0, ks.length).map((p) => p[0].toFixed(2)))].sort((a, b) => a - b);
        k.mosaic = { at: t, slot: s, land: o.lands[i], travel: o.travel ?? 0.8, depth: o.depth ?? 34, col: xs.indexOf(s[0].toFixed(2)) };
        if (i % (o.soundEvery ?? 4) === 0) F.sfx(o.lands[i], 'lock', 0.45, { note: LADDER[(i / (o.soundEvery ?? 4)) % LADDER.length | 0], cut: true });
      });
      mosaicJob = ks;
      F.appear(t);
      return T;
    };
    // Half a turn about the card's own upright (landscape mosaic cards never meet while turning)
    T.flip = (id, t, dur = 0.5) => { need(id).flips.push({ t, dur }); return T; };
    // The built mosaic hops on the beat, column by column, left to right (each card straight out and back in its own slot)
    const pulses = [];
    T.pulse = (t, amp = 0.9, lag = 0.03) => { pulses.push({ t, amp, lag }); return T; };
    // Grid slots for a word drawn in cells: rows of "#" and "."; returns slot centres, left to right, top to bottom
    T.letters = (rows, o = {}) => {
      const cw = o.cw ?? 2.72, ch = o.ch ?? 1.62, cols = rows[0].length, out = [];
      rows.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.' && c !== ' ') out.push([(o.x ?? 0) + (i - (cols - 1) / 2) * cw, (o.y ?? 10) + ((rows.length - 1) / 2 - j) * ch, o.z ?? 0]); }));
      return out;
    };

    // ---------- camera ----------
    T.shot = (t, fn, o = {}) => {
      shots.push({ t, fn, blend: o.blend || 0 });
      if (t > 0 && !o.blend) F.cut(t);
      shots.sort((a, b) => a.t - b.t);
      return T;
    };
    T.punch = (t, k = 1) => { punches.push({ t, k }); return T; };
    T.flash = (t, k = 0.8, color = '#ffe7b0') => { flashes.push({ t, k, color }); F.appear(t); return T; };
    T.fade = (a, b, from = 1, to = 0) => { fades.push({ a, b, from, to }); return T; };
    T.at = (id) => { const k = need(id); return { p: [k.x, 0, k.z], h: k.heading ?? 0, card: k }; };
    T.rel = (p, h, back = 0, side = 0, up = 0) => [p[0] - Math.sin(h) * back + Math.cos(h) * side, (p[1] || 0) + up, p[2] + Math.cos(h) * back + Math.sin(h) * side];
    // The front of the wave, smoothed: where the chain is at time t (over `ids`, default every card that is hit)
    const waveCache = new Map();
    T.wave = (t, ids, win = 0.7) => {
      const key = ids ? ids.join() : '*';
      let pts = waveCache.get(key);
      if (!pts) { pts = (ids ? ids.map(need) : list.filter((k) => k.start < Infinity)).map((k) => [k.start, k.x, k.z]).sort((a, b) => a[0] - b[0]); waveCache.set(key, pts); }
      const raw = (s) => {
        if (s <= pts[0][0]) return [pts[0][1], pts[0][2]];
        const L = pts[pts.length - 1]; if (s >= L[0]) return [L[1], L[2]];
        let i = 0; while (pts[i + 1][0] < s) i++;
        const a = pts[i], b = pts[i + 1], q = (s - a[0]) / Math.max(1e-4, b[0] - a[0]);
        return [lerp(a[1], b[1], q), lerp(a[2], b[2], q)];
      };
      let x = 0, z = 0; const N = 11;
      for (let i = 0; i < N; i++) { const p = raw(t + (i / (N - 1) - 0.5) * win); x += p[0] / N; z += p[1] / N; }
      const a = raw(t - 0.35), b = raw(t + 0.45);
      return { p: [x, 0, z], h: Math.atan2(b[0] - a[0], -(b[1] - a[1])) };
    };
    const camAt = (t) => {
      let i = 0; while (i + 1 < shots.length && shots[i + 1].t <= t) i++;
      const s = shots[i];
      if (!s) return { pos: [0, 6, 12], look: [0, 1, 0], fov: 40, roll: 0 };
      const norm = (v) => ({ roll: 0, fov: 40, ...v });
      let v = norm(s.fn(t, t - s.t));
      if (s.blend && i > 0 && t - s.t < s.blend) {
        const pv = shots[i - 1], p = norm(pv.fn(t, t - pv.t)), q = easeInOut((t - s.t) / s.blend);
        v = { pos: vlerp(p.pos, v.pos, q), look: vlerp(p.look, v.look, q), fov: lerp(p.fov, v.fov, q), roll: lerp(p.roll, v.roll, q) };
      }
      let kick = 0, sx = 0, sy = 0;
      for (const p of punches) { const d = t - p.t; if (d < 0 || d > 0.9) continue; const e = Math.exp(-d * 9) * p.k; kick += e; sx += Math.sin(d * 71 + p.t) * e; sy += Math.cos(d * 57 + p.t * 3) * e; }
      const dist = Math.hypot(v.pos[0] - v.look[0], v.pos[1] - v.look[1], v.pos[2] - v.look[2]);
      return { pos: v.pos, look: [v.look[0] + sx * dist * 0.006, v.look[1] + sy * dist * 0.006, v.look[2]], fov: v.fov - kick * 2.2, roll: v.roll + sx * 0.004, kick };
    };

    // ---------- effects ----------
    T.ring = (t, pos, o = {}) => { rings.push({ t, pos, r: o.r ?? 4, dur: o.dur ?? 0.9, color: o.color || look.goldHi, k: o.k ?? 1 }); return T; };
    T.sparks = (t, pos, o = {}) => { bursts.push({ t, pos, n: o.n ?? 40, speed: o.speed ?? 4, life: o.life ?? 0.8, size: o.size ?? 0.09, color: o.color || look.goldHi, up: o.up ?? 1 }); return T; };
    T.halo = (t, o = {}) => { halos.push({ t, pos: o.pos || [0, 10, -14], r: o.r ?? 12, dur: o.dur ?? 1.2, color: o.color || look.goldHi }); return T; };

    // ---------- type ----------
    const uiLayer = el('div', `left:0;top:0;width:${W0}px;height:${H0}px;z-index:6;pointer-events:none`, F.stage);
    const fam = { display: FONT_DISPLAY, serif: FONT_SERIF, mono: FONT_MONO, sans: FONT_SANS };
    // Kinetic type. mode 'tip': each character stands up like a domino and falls away again · 'slam' · 'type' · 'rise'
    T.words = (text, o = {}) => {
      const at = o.at ?? 0, until = o.until ?? F.duration, mode = o.mode || 'tip', size = o.size ?? 96, al = o.align || 'center';
      const wrap = el('div', `position:absolute;left:0;top:0;opacity:0;white-space:nowrap`, uiLayer);
      const box = el('div', `position:relative;display:flex;flex-direction:${o.vertical ? 'column' : 'row'};align-items:${o.vertical ? 'center' : 'baseline'};perspective:${px(900)}px;${o.plate ? `padding:${px(14)}px ${px(30)}px;background:rgba(5,7,16,.78);border:${Math.max(1, px(1.5))}px solid ${rgba(look.gold, 0.6)};border-radius:${px(6)}px;` : ''}`, wrap);
      const color = o.color || look.ink;
      const chars = [...text].map((c) => {
        const s = el('span', `position:relative;display:inline-block;transform-origin:50% 100%;font:${o.weight ?? 700} ${px(size)}px/${o.line ?? 1.16} ${fam[o.font || 'display']};letter-spacing:${o.track ?? 0.04}em;color:${color};${o.gold ? `background:linear-gradient(175deg,${look.goldHi} 20%,${look.gold} 55%,${look.goldLo} 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 ${px(4)}px ${px(14)}px rgba(0,0,0,.9));` : `text-shadow:0 ${px(3)}px ${px(24)}px rgba(0,0,0,.95),0 0 ${px(8)}px rgba(0,0,0,.9);`}`, box);
        s.textContent = c === ' ' ? ' ' : c;
        return s;
      });
      const n = { wrap, box, chars, at, until, mode, o, al, stag: o.stagger ?? Math.min(0.05, 0.4 / Math.max(1, chars.length)) };
      nodes.push(n);
      F.text(box, o.kind || (size >= 70 ? 'title' : 'label'), text, at, until);
      F.appear(at);
      if (o.sound) F.sfx(at, o.sound, o.soundGain ?? 0.4);
      return n;
    };
    // A big number that steps up on the given times
    T.counter = (o) => {
      const times = o.times, at = o.at ?? times[0], until = o.until ?? F.duration;
      const wrap = el('div', `position:absolute;left:0;top:0;opacity:0;text-align:center;white-space:nowrap`, uiLayer);
      const num = el('div', `position:relative;font:700 ${px(o.size ?? 200)}px/1.04 ${FONT_DISPLAY};background:linear-gradient(175deg,${look.goldHi} 25%,${look.gold} 60%,${look.goldLo});-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 ${px(6)}px ${px(22)}px rgba(0,0,0,.95));font-variant-numeric:tabular-nums`, wrap);
      let lab = null;
      if (o.label) { lab = el('div', `position:relative;font:600 ${px(o.labelSize ?? 44)}px/1.3 ${FONT_SERIF};letter-spacing:.2em;color:${look.ink};text-shadow:0 ${px(2)}px ${px(14)}px #000`, wrap); lab.textContent = o.label; F.text(lab, 'label', o.label, at, until); }
      const finalText = String(o.final ?? times.length);
      F.text(num, 'counter', finalText, at, until);
      nodes.push({ wrap, counter: true, num, times, at, until, o, al: 'center' });
      for (const t of times) F.appear(t);
      return wrap;
    };
    // One short name at a time, swapped on the given times
    T.ticker = (o) => {
      const { items, times } = o, at = o.at ?? times[0], until = o.until ?? F.duration;
      const wrap = el('div', `position:absolute;left:0;top:0;opacity:0;text-align:center;white-space:nowrap`, uiLayer);
      const line = el('div', `position:relative;display:inline-block;min-width:${px(o.w ?? 420)}px;font:600 ${px(o.size ?? 46)}px/1.4 ${FONT_SANS};letter-spacing:.12em;color:${look.goldHi};text-shadow:0 ${px(2)}px ${px(14)}px #000`, wrap);
      items.forEach((s, i) => F.fact(s, times[i], times[i] + 0.6));
      nodes.push({ wrap, ticker: true, line, items, times, at, until, o, al: 'center' });
      return wrap;
    };

    // ===========================================================================
    // Build: textures, scene, contact angles
    // ===========================================================================
    const cv = el('canvas', `left:0;top:0;width:${W0}px;height:${H0}px;z-index:2`, F.stage);
    cv.dataset.motion = 'skip';
    let draw = null;

    F.prep(async () => {
      const srcs = new Set();
      for (const k of list) for (const s of [k.spec.img, k.spec.poster, k.spec.mosaic]) if (s) srcs.add(s);
      const imgs = new Map();
      await Promise.all([...srcs].map((s) => new Promise((res) => { const im = new Image(); im.onload = () => { imgs.set(s, im); res(); }; im.onerror = () => { problems.push({ level: 'error', t: 0, what: L10N('图片读不到', 'image did not load'), msg: s }); res(); }; im.src = s; })));
      if (document.fonts) { const want = [`700 40px "Cinzel"`, `600 40px "Cinzel"`, `700 40px "Noto Serif SC"`, `500 24px "Noto Sans SC"`]; const text = list.map((k) => `${k.spec.name || ''}${k.spec.sub || ''}${k.spec.roman || ''}${(k.spec.points || []).join('')}${k.spec.stat || ''}`).join(''); await Promise.all(want.map((f) => document.fonts.load(f, text || 'A').catch(() => {}))); await document.fonts.ready; }

      // ----- headings, obstacles, contact angles -----
      for (const k of list) {
        if (k.heading === undefined) {
          const to = k.next.length ? k.next : null;
          if (to) { const cx = to.reduce((s, o) => s + o.x, 0) / to.length, cz = to.reduce((s, o) => s + o.z, 0) / to.length; k.heading = Math.atan2(cx - k.x, -(cz - k.z)); }
          else if (k.prev.length) { const cx = k.prev.reduce((s, o) => s + o.x, 0) / k.prev.length, cz = k.prev.reduce((s, o) => s + o.z, 0) / k.prev.length; k.heading = Math.atan2(k.x - cx, -(k.z - cz)); }
          else k.heading = 0;
        }
        k.f = [Math.sin(k.heading), 0, -Math.cos(k.heading)];
        k.r = [Math.cos(k.heading), 0, Math.sin(k.heading)];
        k.rest = dominoBox(k, 0);
      }
      for (const k of list) k.obst = list.filter((o) => o !== k && (o.start > k.start || o.start === Infinity) && Math.hypot(o.x - k.x, o.z - k.z) < k.h + o.h + (k.w + o.w) / 2);
      order = [...list].sort((a, b) => (a.start === b.start ? b.idx - a.idx : b.start === Infinity ? 1 : a.start === Infinity ? -1 : b.start - a.start));
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const d = satDepth(list[i].rest, list[j].rest); if (d > TOUCH) problems.push({ level: 'error', t: 0, what: L10N('穿模', 'clipping'), msg: L10N(`"${list[i].id}" 和 "${list[j].id}" 立着的时候就叠在一起（深 ${d.toFixed(2)}）：拉开间距`, `"${list[i].id}" and "${list[j].id}" overlap while standing (depth ${d.toFixed(2)}): move them apart`) }); }
      for (const k of list) {
        if (!k.next.length || k.start === Infinity) continue;
        k.nextAt = Math.min(...k.next.map((o) => o.start));
        const first = k.next.filter((o) => o.start - k.nextAt < 1e-3);
        k.phi = firstContact(k, first.map((o) => o.rest), HALF);
        if (k.phi >= HALF - 1e-3) { problems.push({ level: 'error', t: k.nextAt, what: L10N('够不着', 'out of reach'), msg: L10N(`"${k.id}" 倒平了也碰不到 "${first[0].id}"：把间距缩小`, `"${k.id}" never reaches "${first[0].id}" even lying flat: close the gap`) }); k.phi = HALF * 0.8; }
        // a card in between would be touched first, and the next card would start before anything reached it
        const early = firstContact(k, k.obst.filter((o) => !k.next.includes(o) && o.start > k.nextAt + 1e-3).map((o) => o.rest), k.phi);
        if (early < k.phi - 0.02) problems.push({ level: 'warn', t: k.nextAt, what: L10N('先碰到别的牌', 'touches another card first'), msg: L10N(`"${k.id}" 在碰到下一张之前先靠上了别的牌：调整走向或间距`, `"${k.id}" leans on another card before it reaches the next one: adjust the path`) });
      }
      for (const j of burstJob) {
        const base = solveDomino(j.t);
        const center = j.o.center || [j.ks.reduce((s, k) => s + k.x, 0) / j.ks.length, j.ks.reduce((s, k) => s + k.z, 0) / j.ks.length];
        for (const k of j.ks) k.burst = { t: j.t, base: base.get(k), center, lift: j.o.lift ?? 4, spread: j.o.spread ?? 0.5, dur: j.o.dur ?? 0.9 };
      }
      memoT = null;

      // ----- renderer -----
      const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(1); renderer.setSize(W0, H0, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = opt.exposure ?? 1.0;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      const aniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(look.bg1, opt.fog ?? 0.0085);
      const camera = new THREE.PerspectiveCamera(40, W0 / H0, 0.15, 900);

      // environment for the gilding: a dark room with a few warm and cool softboxes
      {
        const env = new THREE.Scene();
        env.add(new THREE.Mesh(new THREE.SphereGeometry(60, 24, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: new THREE.Color(look.bg0).multiplyScalar(1.6) })));
        const soft = (col, k, p, sx, sy) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); env.add(m); };
        soft('#ffd9a0', 4.2, [22, 24, 18], 20, 9); soft('#8fb0ff', 2.0, [-34, 10, -12], 7, 34); soft('#ffb060', 3.0, [0, 5, -38], 40, 3); soft('#fff1d6', 2.6, [-10, 36, 8], 14, 14); soft('#ffcf87', 2.2, [34, 4, -6], 4, 22); soft('#ffe6bd', 1.4, [0, 8, 40], 34, 8);
        const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0.03).texture; pm.dispose();
      }

      const center = opt.center || [0, 0];
      // sky: gradient, warm horizon glow, stars
      const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: { top: { value: new THREE.Color(look.bg1) }, mid: { value: new THREE.Color(look.bg0) }, glow: { value: new THREE.Color(look.candle) } },
        vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'uniform vec3 top, mid, glow; varying vec3 d; void main(){ vec3 n = normalize(d); float h = n.y; vec3 c = mix(mid*1.5, top, smoothstep(0.0, 0.5, h)); c += glow * 0.075 * exp(-abs(h)*14.0); c = mix(c, top*0.6, smoothstep(0.0, -0.2, h)); float neb = sin(n.x*7.0+n.y*11.0)*sin(n.z*9.0-n.y*5.0)*sin((n.x+n.z)*5.0); c += mid * max(neb,0.0) * 0.7 * smoothstep(0.05,0.35,h); gl_FragColor = vec4(c,1.0); }',
      });
      const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), skyMat); scene.add(sky);
      const uTime = { value: 0 }, uScale = { value: 1000 };
      const dots = (n, make, shader) => {
        const p = new Float32Array(n * 3), a = new Float32Array(n * 3), b = new Float32Array(n * 3), c = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { const v = make(i); p.set(v.p, i * 3); a.set(v.a || [0, 0, 0], i * 3); b.set(v.b || [0, 0, 0], i * 3); c.set(v.c || [1, 1, 1], i * 3); }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('va', new THREE.BufferAttribute(a, 3)); g.setAttribute('vb', new THREE.BufferAttribute(b, 3)); g.setAttribute('vc', new THREE.BufferAttribute(c, 3));
        const m = new THREE.ShaderMaterial({
          uniforms: { uTime, uScale }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
          vertexShader: `uniform float uTime, uScale; attribute vec3 va, vb, vc; varying vec3 col; varying float al; void main(){ vec3 p = position; float size = 1.0; al = 1.0; col = vc; ${shader} vec4 mv = modelViewMatrix * vec4(p,1.0); gl_Position = projectionMatrix * mv; gl_PointSize = al > 0.0 ? size * uScale / max(1.0, -mv.z) : 0.0; }`,
          fragmentShader: 'varying vec3 col; varying float al; void main(){ float d = length(gl_PointCoord-0.5)*2.0; if (d > 1.0 || al <= 0.0) discard; float a = pow(1.0-d, 1.7) * al; gl_FragColor = vec4(col*a, a); }',
        });
        const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts); return pts;
      };
      const R = rngOf(seed ^ 0x51);
      const C = (h, k = 1) => { const c = new THREE.Color(h).multiplyScalar(k); return [c.r, c.g, c.b]; };
      dots(1100, () => { const a = R() * TAU, y = Math.pow(R(), 1.4) * 0.95 + 0.02, r = Math.sqrt(1 - y * y); return { p: [Math.cos(a) * r * 360, y * 360, Math.sin(a) * r * 360], a: [R() * TAU, 0.6 + R() * 2, 0.6 + R() * R() * 2.6], c: C(R() < 0.7 ? '#fff4da' : '#a9c1ff', 0.5 + R() * 0.9) }; },
        'size = va.z * 0.42; al = 0.45 + 0.55 * sin(uTime * va.y + va.x); al = max(al, 0.08);');
      dots(520, () => ({ p: [center[0] + (R() - 0.5) * 90, 0.2 + R() * 18, center[1] + (R() - 0.5) * 90], a: [R() * TAU, 0.2 + R() * 0.6, 0.025 + R() * 0.06], c: C(look.goldHi, 0.5 + R()) }),
        'p.x += sin(uTime*va.y + va.x)*0.7; p.z += cos(uTime*va.y*0.8 + va.x)*0.7; p.y = mod(p.y + uTime*va.y*0.35, 18.0) + 0.1; size = va.z; al = 0.35 + 0.35*sin(uTime*1.7+va.x*3.0);');

      // floor: a mirror under dark velvet, with the astrolabe inlaid in gold
      const mirror = new Reflector(new THREE.PlaneGeometry(600, 600), { textureWidth: Math.round(W0 * 0.75), textureHeight: Math.round(H0 * 0.75), color: 0x8a8070, clipBias: 0.002 });
      mirror.rotation.x = -HALF; mirror.position.set(center[0], -0.03, center[1]); scene.add(mirror);
      const [vc, vx] = makeCanvas(512, 512);
      { vx.fillStyle = '#808080'; vx.fillRect(0, 0, 512, 512); const r = rngOf(seed ^ 0x77); for (let i = 0; i < 26000; i++) { const v = r() > 0.5 ? 255 : 0; vx.fillStyle = `rgba(${v},${v},${v},${0.05 + r() * 0.09})`; vx.fillRect(r() * 512, r() * 512, 1.6, 1.6); } }
      const velvet = new THREE.CanvasTexture(vc); velvet.wrapS = velvet.wrapT = THREE.RepeatWrapping; velvet.repeat.set(70, 70); velvet.colorSpace = THREE.SRGBColorSpace; velvet.anisotropy = aniso;
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: new THREE.Color(look.bg0).multiplyScalar(1.5), map: velvet, roughness: 0.82, metalness: 0.05, envMapIntensity: 0.35, transparent: true, opacity: opt.gloss === false ? 1 : 0.8 }));
      floor.rotation.x = -HALF; floor.position.set(center[0], -0.015, center[1]); floor.receiveShadow = true; floor.renderOrder = 1; scene.add(floor);
      const inlayMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(look.gold), metalness: 1, roughness: 0.34, emissive: new THREE.Color(look.goldLo), emissiveIntensity: 0.22, transparent: true, opacity: 0.6, depthWrite: false });
      const flat = (geo, x, z, y = -0.008, mat = inlayMat, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.rotation.set(-HALF, 0, ry); m.position.set(x, y, z); m.renderOrder = 2; scene.add(m); return m; };
      for (const a of opt.inlays || [{ x: center[0], z: center[1], r: 16 }]) {
        for (const [f, w] of [[1, 0.07], [0.955, 0.025], [0.74, 0.04], [0.16, 0.04]]) flat(new THREE.RingGeometry(a.r * f - w, a.r * f, 160), a.x, a.z);
        for (let i = 0; i < 72; i++) { const t = (i / 72) * TAU, L = i % 6 ? a.r * 0.045 : a.r * 0.215, r = a.r * 0.955 - L / 2; flat(new THREE.PlaneGeometry(L, i % 6 ? 0.025 : 0.045), a.x + Math.cos(t) * r, a.z + Math.sin(t) * r, -0.008, inlayMat, -t); }
      }
      // candles: warm points of light away from every card
      const candleLights = [], flames = [];
      {
        const wax = new THREE.MeshStandardMaterial({ color: '#e9dcc0', roughness: 0.6, emissive: '#7a4a18', emissiveIntensity: 0.35 });
        const flameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb357').multiplyScalar(5.5), fog: false });
        const [gc, gx] = makeCanvas(128, 128); const gg = gx.createRadialGradient(64, 64, 2, 64, 64, 62); gg.addColorStop(0, 'rgba(255,196,110,.9)'); gg.addColorStop(0.35, 'rgba(255,150,60,.22)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); gx.fillStyle = gg; gx.fillRect(0, 0, 128, 128);
        const glowTex = new THREE.CanvasTexture(gc);
        const r = rngOf(seed ^ 0xc4), spots = [];
        const want = opt.candles ?? 70;
        const camPath = []; for (let t = 0; t <= F.duration; t += 0.08) camPath.push(camAt(t).pos);   // no candle where the camera flies
        for (let i = 0; i < want * 12 && spots.length < want; i++) {
          const k = list[Math.floor(r() * list.length)]; if (!k) break;
          const clear = opt.candleClear ?? 8.6, a = r() * TAU, dist = clear + 0.4 + r() * 10, x = k.x + Math.cos(a) * dist, z = k.z + Math.sin(a) * dist;
          const tall = 0.35 + r() * r() * 1.5;
          if (list.some((o) => Math.hypot(o.x - x, o.z - z) < clear) || spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < 2.2) || camPath.some((p) => p[1] < tall + 3.2 && Math.hypot(p[0] - x, p[2] - z) < 4)) continue;
          spots.push([x, z, tall, r() * TAU]);
        }
        for (const [x, z, h, ph] of spots) {
          const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, h, 14), wax); body.position.set(x, h / 2, z); body.castShadow = true; scene.add(body);
          const fl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flameMat); fl.position.set(x, h + 0.14, z); scene.add(fl);
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.75 })); sp.position.set(x, h + 0.16, z); sp.scale.set(1.7, 1.7, 1); scene.add(sp);
          flames.push({ fl, sp, ph, p: [x, h + 0.3, z] });
        }
        for (let i = 0; i < 4; i++) { const l = new THREE.PointLight('#ff9d45', 0, 13, 1.6); scene.add(l); candleLights.push(l); }
      }
      // great astrolabe rings turning far off
      const armil = [];
      {
        const m = new THREE.MeshStandardMaterial({ color: look.gold, metalness: 1, roughness: 0.32, emissive: look.goldLo, emissiveIntensity: 0.4 });
        for (const [r, tube, y, dx, dz] of [[34, 0.09, 12, 0, -62], [27, 0.06, 12, 0, -62], [19, 0.05, 12, 0, -62], [12, 0.04, 22, -58, -10], [9, 0.035, 16, 55, 18]]) {
          const o = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 180), m); o.position.set(center[0] + dx, y, center[1] + dz); scene.add(o); armil.push({ o, r });
        }
      }

      // lights
      scene.add(new THREE.HemisphereLight('#ffe7c4', '#0a1030', 0.5));
      const key = new THREE.DirectionalLight('#ffdcae', 1.75); key.castShadow = true; key.shadow.mapSize.set(4096, 4096);
      Object.assign(key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
      scene.add(key, key.target);
      const rim = new THREE.DirectionalLight('#6f95ff', 0.9); rim.position.set(-14, 9, -18); scene.add(rim);
      const waveLight = new THREE.PointLight('#ffc66b', 0, 15, 1.4); scene.add(waveLight);

      // ----- card meshes -----
      const tex = (canvas, srgb) => { const t = new THREE.CanvasTexture(canvas); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
      const onBlack = (cn) => { const [c, x] = makeCanvas(cn.width, cn.height); x.fillStyle = '#000'; x.fillRect(0, 0, cn.width, cn.height); x.drawImage(cn, 0, 0); return c; };
      const roughOf = (foil) => { const [c, x] = makeCanvas(foil.width, foil.height); x.fillStyle = '#a4a4a4'; x.fillRect(0, 0, c.width, c.height); const [m, mx] = makeCanvas(c.width, c.height); mx.drawImage(foil, 0, 0); const d = mx.getImageData(0, 0, c.width, c.height), b = x.getImageData(0, 0, c.width, c.height); for (let i = 0; i < d.data.length; i += 4) { const v = 164 - (d.data[i] / 255) * 98; b.data[i] = b.data[i + 1] = b.data[i + 2] = v; } x.putImageData(b, 0, 0); return c; };
      const foilSet = (foil) => { const f = onBlack(foil); return { metal: tex(f), rough: tex(roughOf(f)) }; };
      const faceMat = (color, fs, glow = 0.1) => new THREE.MeshStandardMaterial({ map: tex(color, true), metalnessMap: fs.metal, roughnessMap: fs.rough, metalness: 0.88, roughness: 1, emissive: new THREE.Color(look.gold), emissiveMap: fs.metal, emissiveIntensity: glow, envMapIntensity: 0.95 });
      const edgeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(look.gold), metalness: 1, roughness: 0.24, emissive: new THREE.Color(look.goldLo), emissiveIntensity: 0.28 });
      const backs = new Map();
      const backFor = (w, h) => { const key2 = (w / h).toFixed(2); if (!backs.has(key2)) { const cw = w >= h ? 960 : 560, ch = Math.round(cw * (h / w)); const b = buildCardBack(look, seed, cw, Math.min(1400, ch)); backs.set(key2, faceMat(b.color, foilSet(b.foil), 0.07)); } return backs.get(key2); };
      const shared = { poster: null, land: null };
      const arcCache = new Map(), geos = new Map();
      for (const k of list) {
        const s = k.spec; let front;
        if (k.kind === 'poster') {
          shared.poster ||= foilSet(maskOf(posterFrame));
          front = faceMat(buildPoster(s, look, seed, imgs.get(s.poster)).color, shared.poster);
        } else if (k.kind === 'plate') {
          const cw = k.w >= k.h ? 1100 : 640, p = buildPlate(s, look, seed, cw, Math.round(cw * (k.h / k.w)));
          front = faceMat(p.color, foilSet(p.foil), 0.12);
        } else {
          const sig = JSON.stringify([s.roman, s.name, s.sub, s.stat, s.points, s.art, s.tone, s.img, s.imgCrop]);
          const top = !!(s.hero || s.nameTop);
          if (!arcCache.has(sig + top)) { const p = top ? buildHero({ ...s, id: sig }, look, seed, imgs.get(s.img)) : buildCardFront({ ...s, id: sig, imgEl: imgs.get(s.img) || null }, look, seed); arcCache.set(sig + top, faceMat(p.color, foilSet(p.foil), s.hero ? 0.12 : 0.1)); }
          front = arcCache.get(sig + top);
        }
        const gk = `${k.w}|${k.h}|${k.d}`;
        if (!geos.has(gk)) geos.set(gk, cardGeometry(THREE, k.w, k.h, k.d, Math.min(k.w, k.h) * 0.05));
        k.frontMat = front.clone(); if (k.kind !== 'poster' && (s.tone === 'ivory')) k.frontMat.color.setScalar(0.8); k.mats = [edgeMat, k.frontMat, backFor(k.w, k.h)];
        if (k.mosaic) {   // cards that fly into a mosaic leave the fog behind: they must read from far away
          shared.land ||= foilSet(maskOf(landFrame, true));
          k.landMat = faceMat(buildLandscape(s, look, imgs.get(s.mosaic || s.poster)).color, shared.land, 0.1);
          k.mats = k.mats.map((m) => m.clone()); k.frontMat = k.mats[1]; k.landMat.fog = false; k.mats[0].fog = k.mats[2].fog = false; k.landMat.envMapIntensity = 0.7;
          k.landMat.emissiveMap = k.landMat.map; k.landMat.emissive = new THREE.Color('#ffffff'); k.landMat.emissiveIntensity = 0.3;
          k.mats[2].emissive = new THREE.Color(look.goldHi); k.mats[2].userData.lit = 0.07; k.mats[0].emissive = new THREE.Color(look.gold); k.mats[0].userData.lit = 0.28;
        }
        k.mesh = new THREE.Mesh(geos.get(gk), k.mats); k.mesh.castShadow = true; k.mesh.receiveShadow = true; k.mesh.frustumCulled = false; scene.add(k.mesh);
        // text printed on cards counts for the fact check
        const t0 = k.start === Infinity ? 0 : Math.max(0, k.start - 0.8);
        for (const v of [s.name, s.sub, s.stat, ...(s.points || [])]) if (v) F.fact(String(v), s.hero ? t0 : undefined, s.hero ? Math.min(F.duration, t0 + 2) : undefined);
      }

      // the path of gold light each contact leaves on the floor
      const trailGeo = new THREE.PlaneGeometry(1, 1); const trails = [];
      for (const h of hits) {
        if (!h.from) continue;
        for (const a of h.from) for (const b of h.to) {
          const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz);
          const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(look.gold).multiplyScalar(1.9), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
          const q = new THREE.Mesh(trailGeo, m); q.rotation.set(-HALF, 0, -Math.atan2(dz, dx)); q.position.set((a.x + b.x) / 2, 0.006, (a.z + b.z) / 2); q.scale.set(L, 0.085, 1); q.renderOrder = 3; scene.add(q);
          trails.push({ m, t: h.t });
        }
      }
      // sparks at every contact: where the top of the card that struck meets the card it struck
      for (const h of hits) {
        for (const b of h.to) {
          let p;
          if (h.from && h.from.length) { const a = h.from.find((x) => x.next.includes(b)) || h.from[0], bx = dominoBox(a, a.phi || 0.4); p = vadd(bx.c, bx.a[1], a.h / 2); p = [p[0], Math.min(p[1], b.h), p[2]]; }
          else p = [b.x, b.h, b.z];
          const big = !!h.o.accent || !h.from;
          bursts.push({ t: h.t, pos: p, n: h.o.sparks ?? (big ? 64 : 10), speed: big ? 5.5 : 2.8, life: big ? 0.9 : 0.5, size: big ? 0.1 : 0.065, color: look.goldHi, up: 1 });
          if (big) rings.push({ t: h.t, pos: [b.x, 0, b.z], r: 5, dur: 0.9, color: look.goldHi, k: 1 });
        }
      }
      {
        const all = []; const r = rngOf(seed ^ 0xbeef);
        for (const b of bursts) for (let i = 0; i < b.n; i++) {
          const a = r() * TAU, e = (r() - 0.25) * 1.5, v = b.speed * (0.25 + r() * 0.9);
          all.push({ p: b.pos, a: [Math.cos(a) * Math.cos(e) * v, (Math.sin(e) + 0.55 * b.up) * v, Math.sin(a) * Math.cos(e) * v], b: [b.t, b.life * (0.6 + r() * 0.8), b.size * (0.5 + r())], c: C(b.color, 1.4 + r() * 1.8) });
        }
        if (all.length) dots(all.length, (i) => all[i], 'float dt = uTime - vb.x; float k = dt / vb.y; if (dt < 0.0 || k > 1.0) { al = 0.0; size = 0.0; } else { float dr = (1.0 - exp(-dt*2.4)) / 2.4; p += va * dr; p.y += -4.0*dt*dt; p.y = max(p.y, 0.03); al = (1.0-k)*(1.0-k); size = vb.z * (1.0 - k*0.5); }');
      }
      const ringGeo = new THREE.RingGeometry(0.975, 1, 160);
      for (const g of rings) { g.m = new THREE.MeshBasicMaterial({ color: new THREE.Color(g.color).multiplyScalar(1.35 * g.k), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }); g.o = flat(ringGeo, g.pos[0], g.pos[2], Math.max(0.02, g.pos[1] || 0.02), g.m); g.o.visible = false; }
      for (const g of halos) {
        g.group = new THREE.Group(); g.group.position.set(...g.pos); scene.add(g.group);
        g.m = new THREE.MeshBasicMaterial({ color: new THREE.Color(g.color).multiplyScalar(1.35), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
        const u = g.r / 17;
        for (const [f, tube] of [[1, 0.075], [1.07, 0.024], [0.9, 0.018]]) g.group.add(new THREE.Mesh(new THREE.TorusGeometry(g.r * f, tube * u, 8, 260), g.m));
        for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, L = (i % 4 ? 0.45 : 1.5) * u; const q = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.04 * u), g.m); const rr = g.r * 1.12 + L / 2; q.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0); q.rotation.z = a; g.group.add(q); }
        g.group.visible = false;
      }

      // ----- post -----
      const rt = new THREE.WebGLRenderTarget(W0, H0, { type: THREE.HalfFloatType, samples: 4 });
      const composer = new EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(W0, H0);
      composer.addPass(new RenderPass(scene, camera));
      const bloom = new UnrealBloomPass(new THREE.Vector2(W0, H0), opt.bloom ?? 0.46, 0.5, 1.02); composer.addPass(bloom);
      composer.addPass(new OutputPass());
      const grade = new ShaderPass({
        uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uCA: { value: 0 }, uFlash: { value: 0 }, uCol: { value: new THREE.Color('#ffe7b0') }, uFade: { value: 0 }, uRes: { value: new THREE.Vector2(W0, H0) } },
        vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'uniform sampler2D tDiffuse; uniform float uTime, uCA, uFlash, uFade; uniform vec3 uCol; uniform vec2 uRes; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); } void main(){ vec2 c = v - 0.5; float r2 = dot(c,c); vec2 o = c * uCA * r2; vec3 col = vec3(texture2D(tDiffuse, v + o).r, texture2D(tDiffuse, v).g, texture2D(tDiffuse, v - o).b); col *= 1.0 - 0.62 * smoothstep(0.12, 0.62, r2); col = col + uCol * uFlash * 0.72 * (1.0 - col*0.6) * (1.0 - r2*0.9); col += (h(floor(v*uRes) + floor(uTime*24.0)*7.13) - 0.5) * 0.028; col *= 1.0 - uFade; gl_FragColor = vec4(col, 1.0); }',
      });
      composer.addPass(grade);

      const m4 = new THREE.Matrix4(), vx3 = new THREE.Vector3(), vy3 = new THREE.Vector3(), vz3 = new THREE.Vector3();
      draw = (t) => {
        const poses = solve(t), cam = camAt(t);
        uTime.value = t;
        for (const k of list) {
          const b = poses.get(k);
          k.mesh.position.set(...b.c);
          k.mesh.quaternion.setFromRotationMatrix(m4.makeBasis(vx3.set(...b.a[0]), vy3.set(...b.a[1]), vz3.set(...b.a[2])));
          const land = k.mosaic && t >= k.mosaic.at;
          k.mesh.visible = !(land && t < k.mosaic.land - k.mosaic.travel);
          k.mats[1] = land ? k.landMat : k.frontMat;
          // gold flares as a card is struck
          if (k.mosaic) { const q = land ? clamp01((t - k.mosaic.at) / 0.5) : 0; k.mats[2].emissiveIntensity = lerp(0.07, 1.15, q); k.mats[0].emissiveIntensity = lerp(0.28, 0.75, q); }
          const d = t - k.start, flare = d > 0 && d < 0.7 ? Math.sin((d / 0.7) * Math.PI) : 0;
          if (!land && k.mats[1]) k.mats[1].emissiveIntensity = 0.1 + flare * (k.spec.hero ? 0.2 : 0.15) + (k.spec.hero && d < 0 && d > -1.4 ? 0.24 * Math.pow(1 + d / 1.4, 2) : 0);
        }
        camera.aspect = W0 / H0; camera.fov = cam.fov; camera.position.set(...cam.pos); camera.up.set(Math.sin(cam.roll), Math.cos(cam.roll), 0); camera.lookAt(...cam.look); camera.updateProjectionMatrix();
        uScale.value = H0 / (2 * Math.tan((cam.fov * Math.PI) / 360));
        sky.position.copy(camera.position);
        const w = list.length ? T.wave(t, opt.waveIds, 0.9) : { p: [0, 0, 0] };
        const focus = opt.focus ? opt.focus(t) : w.p;
        key.position.set(focus[0] - 9, 20 + (focus[1] || 0), focus[2] + 12); key.target.position.set(focus[0], focus[1] || 0, focus[2]); key.target.updateMatrixWorld();
        let live = 0; for (const h of hits) { const d = t - h.t; if (d >= 0 && d < 0.5) live = Math.max(live, Math.exp(-d * 7) * (h.o.accent || !h.from ? 1.8 : 1)); }
        waveLight.position.set(w.p[0], 3.4, w.p[2]); waveLight.intensity = 4 + live * 7;
        for (const f of flames) { const k = 0.85 + 0.15 * Math.sin(t * 11 + f.ph) * Math.sin(t * 7.3 + f.ph * 2); f.fl.scale.set(k, 2.1 * k + 0.2 * Math.sin(t * 17 + f.ph), k); f.sp.scale.setScalar(1.7 * k); }
        const near = flames.map((f) => [Math.hypot(f.p[0] - cam.look[0], f.p[2] - cam.look[2]), f]).sort((a, b) => a[0] - b[0]).slice(0, candleLights.length);
        near.forEach(([d, f], i) => { candleLights[i].position.set(...f.p); candleLights[i].intensity = 9 * cl(1.6 - d / 16) * (0.9 + 0.1 * Math.sin(t * 13 + f.ph)); });
        armil.forEach((a, i) => { a.o.rotation.set(Math.sin(t * 0.09 + i) * 0.35 + (i > 2 ? 0.8 : 0), t * 0.05 * (i % 2 ? -1 : 1) + i, t * 0.03 * (i + 1)); });
        for (const tr of trails) { const d = t - tr.t; tr.m.opacity = d < 0 ? 0 : 0.34 + 0.66 * Math.exp(-d * 2.2); }
        for (const g of rings) { const d = (t - g.t) / g.dur; g.o.visible = d >= 0 && d <= 1; if (g.o.visible) { const q = 1 - Math.pow(1 - d, 3); g.o.scale.setScalar(0.15 + q * g.r); g.m.opacity = (1 - d) * (1 - d) * 0.75; } }
        for (const g of halos) { const d = t - g.t; g.group.visible = d >= 0; if (d >= 0) { const q = 1 - Math.pow(1 - clamp01(d / g.dur), 3); g.group.scale.setScalar(0.55 + 0.45 * q + d * 0.006); g.group.rotation.z = d * 0.07 + (1 - q) * -0.9; g.m.opacity = 0.42 * q; } }
        let flash = 0, col = null; for (const f of flashes) { const d = t - f.t; const v = d >= 0 ? f.k * Math.exp(-d * 7) : d > -0.1 ? f.k * 0.5 * Math.pow(1 + d / 0.1, 2) : 0; if (v > flash) { flash = v; col = f.color; } }
        grade.uniforms.uFlash.value = flash; if (col) grade.uniforms.uCol.value.set(col);
        let fade = 0; for (const f of fades) { if (t < f.a) { if (f.a === 0) fade = Math.max(fade, f.from); continue; } fade = t > f.b ? f.to : lerp(f.from, f.to, sm((t - f.a) / Math.max(1e-3, f.b - f.a))); }
        grade.uniforms.uFade.value = fade;
        grade.uniforms.uCA.value = 0.006 + (cam.kick || 0) * 0.03;
        grade.uniforms.uTime.value = t;
        composer.render();
        layoutType(t, camera);
      };
    });

    const back = (q) => { q = cl(q); const c = 1.9; return 1 + (c + 1) * Math.pow(q - 1, 3) + c * Math.pow(q - 1, 2); };
    const proj = (camera, p) => { const v = new THREE.Vector3(...p).project(camera); return [(v.x * 0.5 + 0.5) * W0, (-v.y * 0.5 + 0.5) * H0, v.z]; };
    function layoutType(t, camera) {
      for (const n of nodes) {
        if (t < n.at - 0.001 || t >= n.until) { set(n.wrap, { opacity: 0 }); continue; }
        const o = n.o;
        const ox = px((typeof o.x === 'function' ? o.x(t) : o.x) ?? 0), oy = px((typeof o.y === 'function' ? o.y(t) : o.y) ?? 0);
        let x = W0 / 2 + ox, y = H0 / 2 + oy;
        if (o.world) { const p = proj(camera, typeof o.world === 'function' ? o.world(t) : o.world); x = p[0] + ox; y = p[1] + oy; }
        const anchor = n.al === 'left' ? '0%' : n.al === 'right' ? '-100%' : '-50%';
        const out = 1 - seg(t, n.until - 0.2, n.until);
        let scale = 1, blur = 0, dy = 0;
        if (n.counter) {
          let c = 0, last = -9; for (const s of n.times) if (s <= t) { c++; last = s; }
          const txt = String(c).padStart(o.pad ?? 2, '0'); if (n.num.textContent !== txt) n.num.textContent = txt;
          scale = 1 + 0.13 * Math.exp(-(t - last) * 16); const q = easeOut((t - n.at) / 0.25);
          set(n.wrap, { opacity: (q * out).toFixed(3), left: `${x.toFixed(1)}px`, top: `${y.toFixed(1)}px`, transform: `translate(${anchor},-50%)` });
          set(n.num, { transform: `scale(${scale.toFixed(4)})` });
          continue;
        }
        if (n.ticker) {
          let c = -1; n.times.forEach((s, i) => { if (s <= t) c = i; });
          const txt = c >= 0 ? n.items[c] : ''; if (n.line.textContent !== txt) n.line.textContent = txt;
          set(n.wrap, { opacity: out.toFixed(3), left: `${x.toFixed(1)}px`, top: `${y.toFixed(1)}px`, transform: `translate(${anchor},-50%)` });
          continue;
        }
        let op = 1;
        if (n.mode === 'slam') { const q = easeOut((t - n.at) / 0.17); scale = lerp(1.85, 1, q) * (1 + 0.025 * seg(t, n.at, n.until, (v) => cl(v))); blur = lerp(px(16), 0, q); op = cl(q * 1.6) * out; }
        else if (n.mode === 'rise') { const q = easeOut((t - n.at) / 0.4); dy = lerp(px(40), 0, q); op = q * out; }
        else op = n.mode === 'tip' ? 1 : out;
        set(n.wrap, { opacity: op.toFixed(3), left: `${x.toFixed(1)}px`, top: `${(y + dy).toFixed(1)}px`, transform: `translate(${anchor},-50%) scale(${scale.toFixed(4)})`, filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : 'none' });
        if (n.mode === 'tip' || n.mode === 'type') {
          n.chars.forEach((c, i) => {
            if (n.mode === 'type') { set(c, { opacity: t >= n.at + i * n.stag ? '1' : '0' }); return; }
            const q = (t - n.at - i * n.stag) / 0.34, u = n.until >= F.duration - 0.01 ? 0 : cl((t - (n.until - 0.26) - i * Math.min(0.012, n.stag)) / 0.16);
            const rx = q <= 0 ? -94 : u > 0 ? u * u * 94 : (1 - back(q)) * -94;
            set(c, { opacity: (cl(q * 3.2) * (1 - u)).toFixed(3), transform: `rotateX(${rx.toFixed(2)}deg)` });
          });
        }
      }
    }
    F.add((t) => { if (draw) draw(t); });

    // ===========================================================================
    // The no-clipping check: every pair of cards and the camera, on every frame
    // ===========================================================================
    // every visible card's box at time t: { id, c: centre, a: [right, up, face], e: half sizes } — for checks of your own
    T.boxes = (t) => { const poses = solve(t); const out = list.filter((k) => !(k.mosaic && t >= k.mosaic.at && t < k.mosaic.land - k.mosaic.travel)).map((k) => ({ id: k.id, ...poses.get(k) })); memoT = null; return out; };
    T.audit = (fps = 30) => {
      const worst = new Map(); let camWorst = null, floorWorst = null;
      for (let f = 0; f <= Math.floor(F.duration * fps); f++) {
        const t = f / fps, poses = solve(t), cam = camAt(t);
        const vis = list.filter((k) => !(k.mosaic && t >= k.mosaic.at && t < k.mosaic.land - k.mosaic.travel));
        const boxes = vis.map((k) => poses.get(k));
        for (let i = 0; i < vis.length; i++) {
          const A = boxes[i];
          let low = A.c[1]; for (let j = 0; j < 3; j++) low -= Math.abs(A.a[j][1]) * A.e[j];
          if (low < -0.02 && (!floorWorst || low < floorWorst.low)) floorWorst = { low, t, id: vis[i].id };
          const rel = [cam.pos[0] - A.c[0], cam.pos[1] - A.c[1], cam.pos[2] - A.c[2]];
          let d2 = 0; for (let j = 0; j < 3; j++) { const v = Math.abs(dot(rel, A.a[j])) - A.e[j]; if (v > 0) d2 += v * v; }
          if (d2 < 0.3 && (!camWorst || d2 < camWorst.d2)) camWorst = { d2, t, id: vis[i].id };
          for (let j = i + 1; j < vis.length; j++) { const d = satDepth(A, boxes[j]); if (d > 0.012) { const key = vis[i].id + '|' + vis[j].id; const w = worst.get(key); if (!w) worst.set(key, { d, t, a: vis[i].id, b: vis[j].id }); else if (d > w.d) w.d = d; } }
        }
        if (cam.pos[1] < 0.25 && !camWorst) camWorst = { d2: 0, t, id: 'floor' };
      }
      memoT = null;
      return { pairs: [...worst.values()].sort((a, b) => b.d - a.d), camera: camWorst, floor: floorWorst };
    };
    F.addLint(() => {
      const out = problems.map((p) => ({ src: '', ...p }));
      if (!list.length) return [{ level: 'error', t: 0, src: '', what: L10N('没有牌', 'no cards'), msg: L10N('用 T.card / T.walk 放牌', 'place cards with T.card / T.walk') }];
      const a = T.audit(30);
      for (const w of a.pairs.slice(0, 12)) out.push({ level: 'error', t: w.t, src: '', what: L10N('穿模', 'clipping'), msg: L10N(`"${w.a}" 和 "${w.b}" 在 ${w.t.toFixed(2)} 秒互相穿过（深 ${w.d.toFixed(3)}），共 ${a.pairs.length} 对`, `"${w.a}" and "${w.b}" pass through each other at ${w.t.toFixed(2)} s (depth ${w.d.toFixed(3)}); ${a.pairs.length} pair(s)`) });
      if (a.floor) out.push({ level: 'error', t: a.floor.t, src: '', what: L10N('穿地', 'through the floor'), msg: `"${a.floor.id}" ${a.floor.low.toFixed(3)}` });
      if (a.camera) out.push({ level: 'error', t: a.camera.t, src: '', what: L10N('镜头穿牌', 'camera clipping'), msg: L10N(`${a.camera.t.toFixed(2)} 秒镜头撞进了 "${a.camera.id}"`, `at ${a.camera.t.toFixed(2)} s the camera runs into "${a.camera.id}"`) });
      return out;
    });
    return T;
  };
})();
