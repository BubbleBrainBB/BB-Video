// Sound design (starting point for the tarot style; key: D minor). Every contact is a mallet note: thick card on card, pitched up the pentatonic ladder.
// Types the runtime emits: flick (first push), knock (ev.note = the pitch), hit, burst, lock, flip, chime, tick. Copy it and make it the product's own.
const knock = (p, r, ev) => {
  const { SR, noteHz, svf, noise } = ev.LIB, n = Math.ceil(0.55 * SR), o = new Float32Array(n);
  const f = noteHz(ev.note || 'D5'), snap = svf(noise(n, r), 2900 + r() * 700, 0.6, 'bp');
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    o[i] = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 13) * 0.5
      + Math.sin(2 * Math.PI * f * 3.93 * t) * Math.exp(-t * 34) * 0.2
      + Math.sin(2 * Math.PI * 175 * (t + 0.6 * (1 - Math.exp(-t * 60)) / 60)) * Math.exp(-t * 42) * 0.55
      + snap[i] * Math.exp(-t * 95) * 1.7;
    o[i] *= Math.min(1, t / 0.0008);
  }
  return o;
};
const lock = (p, r, ev) => {
  const { SR, noteHz } = ev.LIB, n = Math.ceil(0.7 * SR), o = new Float32Array(n), f = noteHz(ev.note || 'A5') * 2;
  for (let i = 0; i < n; i++) { const t = i / SR; o[i] = (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 9) * 0.35 + Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 20) * 0.18 + (r() * 2 - 1) * Math.exp(-t * 260) * 0.5) * Math.min(1, t / 0.001); }
  return o;
};
export default {
  name: 'Tarot Domino: pitched card-on-card knocks, brass glints, deep velvet impacts',
  space: { size: 0.52, mix: 0.2 },
  ambience: { use: 'roomtone', bright: 300, hum: 48, gain: 0.07 },
  vary: 0.05,
  sounds: {
    knock: { use: knock, gain: 0.92 },
    lock: { use: lock, gain: 0.7 },
    flick: { layers: [{ use: 'click', freq: 2400, noise: 0.9, decay: 130, gain: 0.8 }, { use: 'paper', bright: 3400, grain: 0.5, dur: 0.22, gain: 0.5 }, { use: 'glass', note: 'D6', dur: 1.4, gain: 0.2 }] },
    hit: { variants: [
      { layers: [{ use: 'boom', freq: 46, gain: 0.34 }, { use: 'thud', freq: 88, felt: 0.6, decay: 11, gain: 0.36 }, { use: 'glass', note: 'D5', dur: 1.5, gain: 0.16, delay: 0.012 }, { use: 'glint', note: 'A5', count: 4, gain: 0.2, delay: 0.03 }] },
      { layers: [{ use: 'boom', freq: 52, gain: 0.3 }, { use: 'stamp', freq: 104, gain: 0.32 }, { use: 'glass', note: 'A5', dur: 1.2, gain: 0.14, delay: 0.012 }] },
      { layers: [{ use: 'boom', freq: 42, gain: 0.34 }, { use: 'knock', freq: 'D3', decay: 18, gain: 0.36 }, { use: 'glass', note: 'F5', dur: 1.4, gain: 0.15, delay: 0.012 }, { use: 'glint', note: 'D6', count: 3, gain: 0.18, delay: 0.03 }] },
    ] },
    burst: { layers: [{ use: 'swish', from: 220, to: 4200, color: 'air', shape: 'up', gain: 0.55 }, { use: 'rustle', bright: 3000, crinkle: 0.9, gain: 0.5 }, { use: 'riser', from: 300, to: 5200, gain: 0.2 }] },
    flip: { layers: [{ use: 'paper', bright: 2900, grain: 0.7, flap: 22, gain: 0.7 }, { use: 'glint', note: 'D6', count: 5, gain: 0.28, delay: 0.12 }] },
    chime: { use: 'glass', notes: ['D6', 'A5', 'F6'], dur: 1.2, gain: 0.2 },
    tick: { use: 'glass', notes: ['A5', 'C6', 'D6'], dur: 0.3, gain: 0.18 },
  },
  hit: 'hit',
  rise: null,
  logo: [{ use: 'thud', freq: 70, decay: 9, gain: 0.6 }, { use: 'glass', note: 'D5', dur: 2.2, gain: 0.24 }, { use: 'glass', note: 'A5', dur: 2.0, gain: 0.18, delay: 0.07 }, { use: 'glass', note: 'D6', dur: 2.2, gain: 0.14, delay: 0.14 }],
};
