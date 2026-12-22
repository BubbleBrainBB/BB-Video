// Sound design (starting point for the blue-green landscape style): a painter's desk and the country in the picture. Silk and water for the washes between shots,
// a brush on silk for lines and characters, a wooden tap for a label, a stone seal, hooves on earth, fire in an iron basket.
// Types the runtime emits: wash, slip, stroke, ink, seal, dye, hooves, steps, build, fire, turn.
const TAU = Math.PI * 2;
// a small party walking: four beats to a stride, three horses slightly apart; lasts as long as they are on screen (ev.dur), quiet enough to sit under a voice
const hooves = (p, r, ev) => {
  const { SR } = ev.LIB, dur = Math.min(40, ev.dur || 3), n = Math.ceil(dur * SR), o = new Float32Array(n), hit = (t, g) => { let s = Math.floor(t * SR), lp = 0; for (let i = 0; i < 0.16 * SR && s + i < n; i++) { const u = i / SR; lp += ((r() * 2 - 1) - lp) * 0.16; o[s + i] += g * (lp * Math.exp(-u * 60) * 2.4 + Math.sin(TAU * 190 * u) * Math.exp(-u * 48) * 0.35); } };
  for (let h = 0; h < 3; h++) { const rate = 1.3 * (1 + 0.06 * (h - 1)); for (let t = h * 0.21; t < dur; t += 1 / rate) for (const b of [0, 0.24, 0.5, 0.74]) { const u = t + b / rate + (r() - 0.5) * 0.02; if (u > 0 && u < dur) hit(u, (0.5 + 0.5 * r()) * (h ? 0.5 : 1) * Math.min(1, u / 0.8, (dur - u) / 0.9)); } }
  return o;
};
// an armful of brushwood catching: a low breath and crackle
const fire = (p, r, ev) => {
  const { SR } = ev.LIB, n = Math.ceil(1.6 * SR), o = new Float32Array(n); let lp = 0, cr = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, w = r() * 2 - 1; lp += (w - lp) * 0.07; if (r() < 0.0011) cr = 0.5 + r() * 0.6; cr *= 0.985; o[i] = (lp * 2.1 * Math.min(1, t / 0.12) + w * cr * 0.5) * Math.exp(-t * 1.7); }
  return o;
};
export default {
  name: "A painter's desk: silk, brush, wood and stone; hooves and fire from inside the picture",
  space: { size: 0.5, mix: 0.18 },
  ambience: { use: 'roomtone', bright: 420, gain: 0.05 },
  vary: 0.12,
  sounds: {
    wash: { layers: [{ use: 'swish', from: 260, to: 1500, color: 'cloth', shape: 'arc', gain: 0.32 }, { use: 'paper', bright: 1500, grain: 0.25, shape: 'arc', gain: 0.12 }] },
    slip: { layers: [{ use: 'paper', dur: 0.3, bright: 2200, grain: 0.3, gain: 0.24 }, { use: 'knock', freq: 620, decay: 0.04, gain: 0.22, delay: 0.24 }] },
    stroke: { use: 'paper', bright: 1700, grain: 0.55, shape: 'arc', gain: 0.34 },
    ink: { variants: [{ use: 'paper', dur: 0.5, bright: 1300, grain: 0.6, shape: 'arc', gain: 0.4 }, { use: 'paper', dur: 0.42, bright: 1600, grain: 0.5, shape: 'arc', gain: 0.38 }] },
    seal: { layers: [{ use: 'stamp', freq: 150, gain: 0.55 }, { use: 'knock', freq: 330, decay: 0.09, gain: 0.4 }] },
    dye: { use: 'swish', from: 1500, to: 240, color: 'air', shape: 'arc', gain: 0.26 },
    hooves: { use: hooves, gain: 0.34 },
    steps: { layers: [{ use: 'thud', freq: 170, decay: 0.09, gain: 0.3 }, { use: 'thud', freq: 160, decay: 0.09, gain: 0.26, delay: 0.42 }] },
    build: { layers: [0, 0.3, 0.55, 0.8, 1.05, 1.3, 1.5, 1.75, 2.0, 2.2].map((delay, i) => ({ use: 'knock', freq: [420, 510, 380, 560][i % 4], decay: 0.05, gain: 0.12, delay, pan: ((i * 7) % 5) / 3 - 0.6 })) },
    fire: { use: fire, gain: 0.6 },
    turn: { layers: [{ use: 'knock', freq: 300, decay: 0.05, gain: 0.3 }, { use: 'crease', from: 1800, to: 3200, dur: 0.12, gain: 0.12 }] },
  },
  hit: null,
  rise: null,
  logo: [{ use: 'stamp', freq: 140, gain: 0.5 }, { use: 'glass', note: 'A4', dur: 2.2, gain: 0.16 }, { use: 'glass', note: 'E5', dur: 2.2, gain: 0.12, delay: 0.1 }],
};
