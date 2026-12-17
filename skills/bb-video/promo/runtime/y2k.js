// Y2K pocket chrome. Canvas primitives are seekable at any frame.
(() => {
  const pi = Math.PI,
    tau = 2 * pi,
    sin = Math.sin,
    cos = Math.cos,
    cl = (x) => Math.max(0, Math.min(1, x)),
    ease = (x) => cl(x) ** 2 * (3 - 2 * cl(x));
  const surface = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  const palette = ["#c6adff", "#f6d4f2", "#ffe9dc", "#ff7fb2"];
  function y2k(F, layer = F.stage) {
    const { W: w, H: h } = F,
      pt = h > w;
    const cv = surface(w, h),
      g = cv.getContext("2d");
    cv.style.cssText = "position:absolute;inset:0;pointer-events:none";
    layer.append(cv);
    const deep = F.theme.fg,
      rose = F.theme.accent,
      white = "#fff",
      font = F.theme.fonts.display;
    const round = (x, y, W, H, R) => {
      g.beginPath();
      g.roundRect(x, y, W, H, R);
    };
    function text(str, x, y, size, color = deep, align = "left", bold = 900, face = font) {
      g.fillStyle = color;
      g.font = bold + " " + size + "px " + face;
      g.textBaseline = "middle";
      g.textAlign = align;
      g.fillText(str, x, y);
    }
    function shine(x, y, r, rot = 0, col = "white") {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.beginPath();
      g.moveTo(0, -r);
      for (let j = 0; j < 4; j++) {
        g.quadraticCurveTo(0.058 * r, -0.058 * r, r, 0);
        g.rotate(pi * 0.5);
      }
      g.closePath();
      g.fillStyle = col;
      g.fill();
      g.restore();
    }
    function bg(t, pal = palette) {
      const gradient = g.createLinearGradient(0, 0, w * 0.64, h);
      pal.forEach((c, i) => gradient.addColorStop(i / (pal.length - 1), c));
      g.fillStyle = gradient;
      g.fillRect(0, 0, w, h);
      g.save();
      g.globalCompositeOperation = "screen";
      for (let j = 0; j < 3; j++) {
        const x = w * (0.52 + 0.47 * cos(0.56 * t + j * 2)),
          y = h * (0.5 + 0.49 * sin(0.75 * t + j * 2)),
          r = 820;
        const glow = g.createRadialGradient(x, y, 0, x, y, r);
        glow.addColorStop(0, "#ffffffff");
        glow.addColorStop(1, "#ffc8fc00");
        g.fillStyle = glow;
        g.fillRect(0, 0, w, h);
      }
      g.restore();
      g.save();
      g.translate(w * 0.54, h * 0.55);
      g.rotate(-0.35 + 0.05 * cos(t));
      g.strokeStyle = "#ffffff66";
      g.lineWidth = 1.8;
      for (let j = 0; j < 18; j++) {
        g.beginPath();
        g.ellipse(0, 0, 930 + j * 17 + 62 * sin(0.83 * t), 445 + j * 12 + 30 * cos(t), 0.022 * j, 0, tau);
        g.stroke();
      }
      g.restore();
      for (let i = 0; i < 38; i++) {
        let x = (0.5 + 0.54 * cos(i * 92 + t * 0.034)) * w,
          y = (0.5 + 0.54 * sin(i * 21.7 + t * 0.052)) * h;
        shine(x, y, (i % 5 === 0 ? 21 : 7) * (1 + 0.69 * sin(5 * t + i)), 0.25 * sin(t + i));
      }
    }
    function badge(t, x, y, r, col) {
      g.save();
      g.translate(x, y);
      g.rotate(t * 0.64);
      let a = g.createLinearGradient(-r, -r, r, r);
      ["#ffe6fe", col, "#fff", "#442d66", "#fefbff", col].forEach((v, i) => a.addColorStop(i * 0.2, v));
      shine(0, 0, r, 0, a);
      g.restore();
    }
    function panel(x, y, W, H, r = 40) {
      g.save();
      g.shadowColor = "#56247460";
      g.shadowOffsetY = 26;
      g.shadowBlur = 62;
      round(x - 13, y - 11, W + 26, H + 31, r + 14);
      g.fillStyle = "#7a6287";
      g.fill();
      g.shadowColor = "transparent";
      let a = g.createLinearGradient(x, y, x + W * 0.62, y + H);
      ["#fff", "#afa8c9", "#faf5ff", "#675579", "#fff", "#d5c5fb", "#fff"].forEach((v, i) =>
        a.addColorStop(i / 6, v),
      );
      g.fillStyle = a;
      round(x - 13, y - 13, W + 26, H + 26, r + 14);
      g.fill();
      g.restore();
      round(x, y, W, H, r);
      g.clip();
      g.fillStyle = "white";
      g.fillRect(x, y, W, H);
    }
    function cover(im, sx, sy, sw, sh, x, y, W, H, z = 1, dx = 0.5, dy = 0.5) {
      let a = Math.min(sw / W, sh / H) / z,
        iw = W * a,
        ih = H * a;
      g.drawImage(im, sx + (sw - iw) * dx, sy + (sh - ih) * dy, iw, ih, x, y, W, H);
    }
    function title(str, x, y, maxWidth, size, color, progress = 1, align = "left") {
      if (progress <= 0) return;
      g.save();
      g.translate(x, y + size * (1 - progress) * 0.55);
      g.transform(1, 0, -0.135, 1, 0, 0);
      g.globalAlpha *= progress;
      g.font = "900 " + size + "px " + font;
      const fit = Math.min(1, maxWidth / Math.max(1, g.measureText(str).width));
      g.scale(fit, fit);
      g.textBaseline = "middle";
      g.textAlign = align;
      g.strokeStyle = color;
      g.lineWidth = 0.024 * size;
      g.lineJoin = "round";
      g.strokeText(str, 0, 0);
      text(str, 0, 0, size, color, align);
      g.restore();
    }
    function orbits(t, x, y, r) {
      g.save();
      g.translate(x, y);
      g.rotate(-0.29 + 0.08 * sin(t * 2));
      for (let i = 0; i < 3; i++) {
        let rx = r * (1 + 0.09 * i),
          ry = r * (0.52 - 0.065 * i);
        let grad = g.createLinearGradient(-rx, 0, rx, 0);
        ["#513761", "#ffffff", "#ac7bbb", "#fefaff", "#574970", "#fff", "#c03170"].forEach((v, j) =>
          grad.addColorStop(j / 6, v),
        );
        g.beginPath();
        g.ellipse(0, 0, rx, ry, 0, 0, tau);
        g.strokeStyle = grad;
        g.lineWidth = i === 0 ? 8 : 4;
        g.stroke();
        for (let j = 0; j < 3; j++) {
          const a = 2.13 * j + t * (0.64 + 0.1 * i) + i * 4;
          badge(t, rx * cos(a), ry * sin(a), 19 + 10 * i, i === 0 ? rose : "#7865ff");
        }
      }
      g.restore();
    }
    // CD coating with moving diffraction lobes, groove highlights and a clear spindle.
    function disc(t, x, y, r, art) {
      orbits(t, x, y, 1.36 * r);
      g.save();
      g.translate(x, y);
      g.rotate(-0.2 + 0.14 * sin(t * 2));
      g.scale(0.87 + 0.12 * cos(t * 1.75), 1);
      const circle = (radius, col) => {
        g.beginPath();
        g.arc(0, 0, radius, 0, tau);
        g.fillStyle = col;
        g.fill();
      };
      g.shadowColor = "#65296077";
      g.shadowBlur = 48;
      g.shadowOffsetY = 30;
      circle(r, "#6d567e");
      g.shadowColor = "transparent";
      g.rotate(1.44 * t);
      const a = g.createConicGradient(t * 0.68, 0, 0);
      const bands = [
        "#302454",
        "#6f79c8",
        "#99f8fb",
        "#fff",
        "#ffb7cb",
        "#ecd1fe",
        "#7760d2",
        "#c5ecff",
        "#fcfeff",
        "#9d97b5",
        "#474161",
        "#302454",
      ];
      for (let j = 0; j < 2; j++)
        bands.forEach((v, i) => a.addColorStop((j + i / (bands.length - 1)) / 2, v));
      circle(r * 0.989, a);
      g.lineWidth = 1.5;
      g.strokeStyle = "#32194c36";
      for (let q = 0.52; q < 1; q += 0.012) {
        g.beginPath();
        g.arc(0, 0, q * r, 0, tau);
        g.stroke();
      }
      circle(r * 0.535, "#fff");
      g.save();
      g.beginPath();
      g.arc(0, 0, r * 0.51, 0, tau);
      g.clip();
      cover(art, 0, 0, art.width, art.height, -r * 0.51, -r * 0.51, r * 1.02, r * 1.02);
      g.restore();
      circle(r * 0.143, a);
      circle(r * 0.097, "#27113c");
      circle(r * 0.078, "#ffdaff");
      g.restore();
    }
    function print(im, x, y, W, H, angle = 0, zoom = 1) {
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      panel(-W / 2, -H / 2, W, H, 32);
      cover(im, 0, 0, im.width, im.height, -W / 2, -H / 2, W, H, zoom);
      g.restore();
    }
    function split(left, right, u) {
      const cut = (pt ? h : w) * (0.5 + 0.055 * sin(u * pi));
      for (let [j, im] of [left, right].entries()) {
        const x = j && !pt ? cut : 0,
          y = j && pt ? cut : 0;
        cover(
          im,
          0,
          0,
          im.width,
          im.height,
          x,
          y,
          pt ? w : j ? w - cut : cut,
          !pt ? h : j ? h - cut : cut,
          1 + 0.17 * (j ? 1 - u : u),
          0.42 + 0.16 * u,
        );
      }
      g.fillStyle = white;
      if (pt) g.fillRect(0, cut - 3, w, 6);
      else g.fillRect(cut - 3, 0, 6, h);
    }
    function focus(t, x, y, r) {
      g.save();
      g.translate(x, y);
      g.strokeStyle = t > 0.64 ? "#caff66" : "#fff";
      g.lineWidth = 5;
      g.shadowColor = "#2b0639";
      g.shadowBlur = 8;
      g.globalAlpha = sin(pi * cl(t));
      r *= 1 + 0.7 * (1 - ease(t * 1.6));
      for (let i = 0; i < 4; i++) {
        g.rotate(pi / 2);
        g.beginPath();
        g.moveTo(r - 53, r);
        g.lineTo(r, r);
        g.lineTo(r, r - 53);
        g.stroke();
      }
      g.restore();
    }
    function flash(t) {
      if (t >= 0 && t < 0.27) {
        g.save();
        g.globalAlpha = 0.79 * (1 - t / 0.27) ** 3;
        g.fillStyle = white;
        g.fillRect(0, 0, w, h);
        g.restore();
      }
    }
    async function camera(art, mark) {
      if (!window.Y2K_THREE) return null;
      try {
        const { studio } = await import("./y2k-camera.js");
        const draw = studio(w, h, pt, art, mark);
        return (t, end = false) => g.drawImage(draw(t, end), 0, 0);
      } catch (e) {
        console.warn("Y2K camera unavailable, using the disc.", e);
        return null;
      }
    }
    return { el: cv, g, bg, orbits, disc, print, split, focus, flash, title, badge, camera };
  }
  window.PROMO.y2k = y2k;
})();
