// Kinetic print. Local plate space -> projected paper -> screen-space type.
// All geometry is evaluated from the sample time, including the held frame.
(function (P) {
  const { PI, sin, cos, exp, abs } = Math, turn = 2 * PI;
  const mix = (a, b, u) => a + (b - a) * u;
  const point = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function surface(w, h) {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    return el.getContext('2d');
  }
  function layer(g, alpha, draw) {
    if (alpha <= 0) return;
    g.save();
    g.globalAlpha *= alpha;
    draw();
    g.restore();
  }
  function stroke(g, color, weight, segments, at) {
    g.beginPath();
    for (let i = 0; i <= segments; i++) g.lineTo(...at(i / segments));
    g.lineWidth = weight;
    g.strokeStyle = color;
    g.stroke();
  }
  function circle(g, x, y, r, color, width = 0) {
    g.beginPath();
    g.arc(x, y, r, 0, turn);
    if (width) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke();
    } else {
      g.fillStyle = color;
      g.fill();
    }
  }
  function type(g, str, x, y, size, maxWidth, font, ink) {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '700 ' + size + 'px ' + font;
    g.fillStyle = ink;
    g.fillText(str, x, y, maxWidth);
  }
  function separation(draw, theme) {
    const g = surface(1440, 1440);
    g.translate(720, 720);
    g.scale(1.44, 1.44);
    g.beginPath();
    g.arc(0, 0, 500, 0, turn);
    g.clip();
    draw(g, theme);
    return g.canvas;
  }
  // Sample the actual local font once. Each occupied span will ride a thread.
  function typeset(w, h, word, font, ink) {
    const g = surface(w, h);
    type(g, word, w / 2, h * 0.48, Math.min(460, w * 0.35), w * 0.78, font, ink);
    const pixels = g.getImageData(0, 0, w, h).data;
    const rows = [];
    for (let y = 0; y < h; y += 5) {
      const spans = [];
      let start = -1;
      for (let x = 0; x <= w; x++) {
        if (x < w && pixels[4 * (y * w + x) + 3] > 120) {
          if (start < 0) start = x;
        } else if (start >= 0) {
          spans.push([start, x]);
          start = -1;
        }
      }
      if (spans.length) rows.push({ y, spans });
    }
    if (!rows.length) throw new Error('kinetic-print: the closing word has no visible strokes');
    return { rows, image: g.canvas };
  }

  P.kineticPrint = function (F, options) {
    const { plates, subtitle = '', word, hold = 0.1, font = 'Baskerville, "Songti SC", "Noto Serif CJK SC", serif' } = options;
    const title = Array.isArray(options.title) ? options.title : [options.title];
    const valid = s => typeof s === 'string' && s.trim().length;
    if (!Array.isArray(plates) || plates.length < 2 || plates.length > 5 ||
        !plates.every(p => valid(p?.label) && typeof p.draw === 'function')) {
      throw new Error('kinetic-print: provide 2–5 plates with label and draw');
    }
    if (!valid(word) || !title.length || title.length > 2 || !title.every(valid)) {
      throw new Error('kinetic-print: provide one or two title lines and a closing word');
    }
    const { W, H, theme } = F, { fg, bg, accent } = theme;
    const beat = n => F.beat(n);
    const contact = beat(19), release = contact + hold;
    if (!Number.isFinite(hold) || !(hold >= 0.04 && hold <= 0.25) || abs(F.duration - beat(28)) > 0.001 || beat(0) !== 0) {
      throw new Error('kinetic-print: use 28 beats at offset 0 and a 0.04–0.25 s hold');
    }
    const g = surface(W, H), center = W / 2, base = H * 0.49, wide = W > H;
    const n = plates.length, ink = plates.map(p => separation(p.draw, theme));
    const glyphs = typeset(W, H, word, font, fg);
    const stock = surface(W, H), noise = EV.rng(124);
    stock.fillStyle = bg;
    stock.fillRect(0, 0, W, H);
    const image = stock.getImageData(0, 0, W, H);
    for (let i = 0; i < image.data.length; i += 4) {
      const grain = (noise() + noise() - 1) * 9;
      for (let k = 0; k < 3; k++) image.data[i + k] += grain;
    }
    stock.putImageData(image, 0, 0);
    F.stage.append(g.canvas);
    g.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';

    // Project one stack about a shared axis. A moving pin is evaluated on the
    // same ellipse as the rims, including intermediate depths between sheets.
    function camera(t) {
      const open = ease(t, 3.4, 6.7), close = ease(t, 10.8, 13.9);
      const spread = open - close, dive = ease(t, 13.7, 16.5);
      const startR = wide ? 387 : H > W ? 382 : 243;
      // Reserve the outer columns for labels, including the pin's diameter.
      const r = mix(startR + sin(t * 0.86) * 22, 360, open) - (wide ? 0 : 74 * spread) + 72 * close + 1700 * dive * dive;
      const cx = mix(wide ? W * 0.685 : center, center, open) + (wide ? 55 : 22) * sin(t * 0.82) * spread;
      // Track the print as it fills the viewport. Keep the leading rim inside
      // the frame through the zoom, even on narrow or square compositions.
      const cy = mix(wide ? base : H * (H > W ? 0.625 : 0.645), base, open) - r * Math.sqrt(dive);
      const skew = -0.19 * sin(PI * open) + 0.13 * sin(PI * close);
      const tilt = mix(1, Math.min(0.31, 0.76 / (n - 1)), spread);
      const gap = Math.min(H * 0.59, 800) * spread;
      const depth = k => (k - 0.5) * gap;
      const theta = -2 + t * 0.68 + 2.3 * open + 1.45 * close;
      const angle = mix(theta, 2.5 * PI + turn, ease(t, 12.25, 14.1));
      function rim(k, a, radius = r) {
        const x = radius * cos(a), y = radius * sin(a) * tilt;
        return [cx + x * cos(skew) - y * sin(skew), cy + depth(k) + x * sin(skew) + y * cos(skew)];
      }
      const travel = Math.max(0, Math.min(1, (t - 7) / 4));
      const pin = rim(travel, angle);
      layer(g, 1 - ease(t, 15.4, 16.85), () => {
        for (let j = 0; j < n; j++) {
          const k = j / (n - 1);
          layer(g, 1, () => {
            g.translate(cx, cy + depth(k));
            g.rotate(skew);
            g.scale(1, tilt);
            // An opaque sheet in the exploded view becomes clear on contact.
            layer(g, 0.94 * spread, () => circle(g, 0, 0, r, bg));
            g.drawImage(ink[j], -r, -r, r * 2, r * 2);
            circle(g, 0, 0, r, fg, 2);
            circle(g, 0, 0, r + 11, fg, 1.1);
          });
          layer(g, ease(t, 5.6 + k, 6.5 + k) * (1 - ease(t, 11.1, 12.1)), () => {
            const side = j % 2 ? -1 : 1, start = rim(k, side === 1 ? 0 : PI);
            const target = [center + side * W * 0.385, start[1] - 64];
            stroke(g, fg, 1.6, 1, u => point(start, target, u));
            type(g, plates[j].label, target[0], target[1] - 42, 59, W * (wide ? 0.19 : 0.15), font, fg);
          });
        }
        layer(g, 1 - spread, () => {
          for (const d of [26, 58, 79]) circle(g, cx, cy, r + d, fg, d === 58 ? 1.7 : 0.9);
          for (let i = 0; i < 144; i++) {
            const a = turn * i / 144 + angle * 0.19;
            stroke(g, fg, i % 12 ? 1 : 2, 1, u => rim(0.5, a, r + 26 + u * (i % 12 ? 13 : 48)));
          }
        });
        layer(g, spread, () => {
          for (const a of [0, PI]) stroke(g, fg, 1, 1, k => rim(k, a));
          stroke(g, accent, 3, 1, k => rim(k * travel, angle));
        });
      });
      layer(g, 1 - ease(t, 3.23, 4.85), () => {
        const x = wide ? W * 0.22 - 184 * open : center;
        const y = wide ? H * 0.465 : H * (H > W ? 0.185 : 0.155) - 195 * open;
        const size = wide ? 190 : F.portrait ? 128 : 94;
        title.forEach((s, j) => {
          const dx = j - (title.length - 1) / 2;
          type(g, s, x + (wide ? 126 * dx : 0), y + size * 1.02 * dx, size, wide ? 568 : W * 0.8, font, fg);
        });
        const foot = y + size * title.length * 0.55 + (wide ? 52 : 11);
        stroke(g, fg, 1.8, 1, u => [x + (u - 0.5) * size * 2.57, foot]);
        if (subtitle) type(g, subtitle, x, foot + (wide ? 58 : 31), wide ? 47 : 36, W * 0.7, font, fg);
      });
      return pin;
    }

    // The compression profile is shared by the held line, the pin and every
    // ribbon. After release the travelling pulse reaches distant points later.
    function ribbon(t, d, pin) {
      const tension = ease(t, 18.82, 19);
      const weave = ease(d, 0.15, 2.32), settle = ease(d, 5.1, 5.85);
      const profile = u => 147 * tension * exp(-((u - 0.5) ** 2) * 64);
      function warp(u, v, y) {
        const a = u - 0.5, x = W * u;
        const delay = Math.max(0, d - abs(a) * 1.8);
        const impulse = exp(-2.1 * delay) * cos(8.6 * delay);
        const curl = turn * (u + d * 0.21) + 1.45 * v;
        const k = ease(d, 1.56 + u * 0.69 + v * 0.4, 4.64 + u + v * 0.19);
        const radius = 280 + v * 204;
        const loaded = base + profile(u) * (0.54 + 0.46 * v) * impulse;
        const snap = 340 * sin(delay * 7) * exp(-1.45 * delay) * (0.62 + v * 0.53);
        const X = mix(x, center + radius * cos(curl) * (wide ? 1.39 : 0.94), weave);
        const Y = mix(loaded - snap, base + 0.68 * radius * sin(curl * 2), weave);
        return [mix(X, x, k) - sin(k * PI) * 160 * sin(u * 5 + v), mix(Y, y, k)];
      }
      const { rows } = glyphs;
      layer(g, ease(t, 15.3, 16.45) * (1 - settle), () => {
        const fill = ease(d, 2.55, 5.52);
        rows.forEach(({ spans, y }, j) => {
          const v = j / Math.max(1, rows.length - 1);
          if (j % 5 === 0 || d > 0) {
            layer(g, (1 - fill) * (j % 5 ? ease(d, 0, 0.38) * 0.53 : 0.86), () => {
              stroke(g, j % 10 ? fg : accent, 1, 120, u => warp(u, v, y));
            });
          }
          layer(g, ease(d, 0.25, 1.7), () => {
            for (const [l, r] of spans) {
              stroke(g, fg, 1 + fill * 4.6, Math.ceil((r - l) / 7), u => warp(mix(l, r, u) / W, v, y));
            }
          });
        });
      });
      layer(g, settle, () => g.drawImage(glyphs.image, 0, 0));
      const dock = ease(d, 4.3, 6.08);
      const pos = point(pin, warp(0.5, 1, base), ease(t, 16, 16.5));
      const lift = ease(t, 16.5, 17.8) * (1 - ease(t, 17.8, 18.88));
      pos[1] -= lift * 246;
      // Follow the compressed centre into the spring, then ride the outer thread.
      const end = [W * 0.81, base + 263];
      layer(g, dock, () => {
        stroke(g, fg, 2, 1, u => [center + (u - 0.5) * W * 0.62 * dock, end[1]]);
        if (subtitle) type(g, subtitle, center, end[1] + 70, 54, W * 0.75, font, fg);
      });
      return point(pos, end, dock);
    }
    F.add(seconds => {
      const t = Math.min(seconds, contact) / F.B;
      const d = Math.max(0, (seconds - release) / F.B);
      g.drawImage(stock.canvas, 0, 0);
      let pin = t < 17 ? camera(t) : [center, base];
      if (t > 15.3) pin = ribbon(t, d, pin);
      const squeeze = ease(t, 18.82, 19) * (1 - ease(d, 0, 0.48));
      layer(g, 1, () => {
        g.translate(...pin);
        g.scale(1 + 1.7 * squeeze, 1 - 0.28 * squeeze);
        circle(g, 0, 0, 23, bg, 3);
        circle(g, 0, 0, 17, accent);
      });
    });
    for (const [a, b, power, name] of [
      [0, 3, 2, 'orbit'], [3, 6, 2, 'separate'], [6, 10, 2, 'thread'], [10, 12, 1, 'pause'],
      [12, 14, 2, 'bind'], [14, 16, 3, 'dive'], [16, 19, 1, 'tension'], [19, 22, 2, 'spring'], [22, 25, 2, 'weave'], [25, 28, 1, 'print']
    ]) {
      F.section(beat(a), power, { name });
      F.scene(beat(a), beat(b), { end: a === 25 });
      if (a < 25) F.info('diagram', beat(a), beat(b));
    }
    for (const s of [...title, subtitle]) F.fact(s, 0, beat(4.85));
    F.fact(word, beat(24), F.duration);
    F.fact(subtitle, beat(24), F.duration);
    plates.forEach(({ label }, j) => {
      const u = j / (n - 1);
      F.fact(label, beat(5.6 + u), beat(12.1));
      F.sfx(beat(7 + 4 * u), 'pin', 0.49, { pan: u - 0.5 });
    });
    for (const [b, name, gain] of [
      [0, 'print', 0.54], [1, 'orbit', 0.42], [3.5, 'pull', 0.48], [5.5, 'separate', 0.68],
      [8.5, 'orbit', 0.32], [12, 'separate', 0.6], [13.9, 'pull', 0.62], [16, 'orbit', 0.39],
      [17.6, 'pull', 0.58], [21.5, 'orbit', 0.35], [23.5, 'pull', 0.39], [25.2, 'print', 0.58],
      [26.5, 'pin', 0.32]
    ]) F.sfx(beat(b), name, gain);
    F.hush(contact - 0.04, release);
    F.sfx(release, 'spring', 1.08);
    return { canvas: g.canvas, contact, release };
  };
})(window.PROMO);
