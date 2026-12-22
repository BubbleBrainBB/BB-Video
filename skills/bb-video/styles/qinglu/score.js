// Score (starting point for the blue-green landscape style): a seven-string qin struck slowly, an end-blown flute that answers it, a pipa when people
// are on the move, one low drum. Pentatonic, wide spaces: the voice carries the story and the music breathes in the gaps. The qin, the flute and the pipa are
// synthesised here (the engine's sample rate is 44100); no samples. Change the mode, the chords and the tune per film: references/music.md.
const SR = 44100, hz = (m) => 440 * Math.pow(2, (m - 69) / 12), TAU = Math.PI * 2;
const mix = (f, ns) => { const l = ns.map(f), o = new Float32Array(Math.max(...l.map((x) => x.length))); l.forEach((x) => x.forEach((v, i) => { o[i] += v / Math.sqrt(ns.length); })); return o; };
// silk string: many partials, the high ones die first; the left hand slides into some notes from below
const string = (m, sec, { decay, spread, pluck, slide = 0 }, r) => {
  const n = Math.ceil(sec * SR), o = new Float32Array(n), f = hz(m), P = Math.min(16, Math.floor(9000 / f)), am = [], ph = new Float64Array(P + 1); let lp = 0;
  for (let k = 1; k <= P; k++) am[k] = Math.abs(Math.sin(Math.PI * k * pluck)) / Math.pow(k, 0.95);
  for (let i = 0; i < n; i++) { const t = i / SR, b = Math.pow(2, (-slide * Math.exp(-t * 11)) / 12) * (1 + 0.0035 * Math.sin(TAU * 4.6 * t) * Math.min(1, Math.max(0, t - 0.4) * 2) * Math.exp(-t * 0.5)); let x = 0;
    for (let k = 1; k <= P; k++) { ph[k] += (TAU * f * k * b * (1 + 0.00006 * k * k)) / SR; const e = Math.exp(-t * (decay + spread * Math.pow(k, 1.2))); if (e > 0.001) x += am[k] * e * Math.sin(ph[k] + k); }
    lp += ((r() * 2 - 1) - lp) * 0.3; o[i] = (x + lp * Math.exp(-t * 130) * 0.9) * 0.5 * Math.min(1, t / 0.002) * Math.min(1, (n - i) / (0.2 * SR)); }
  return o;
};
const qin = (ns, len, r) => mix((m) => string(m, Math.max(2.6, len + 1.4), { decay: 0.5, spread: 0.18, pluck: 0.17, slide: r() < 0.3 ? 2 : 0 }, r), ns);
const pipa = (ns, len, r) => mix((m) => string(m, Math.min(1.3, len + 0.6), { decay: 2.4, spread: 0.5, pluck: 0.11 }, r), ns);
const flute = (ns, len, r) => {
  const f = hz(ns[0]), n = Math.ceil((len + 0.35) * SR), o = new Float32Array(n), from = r() < 0.4 ? -2 : 0; let ph = 0, br = 0, b2 = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, e = (0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, t / 0.16))) * (t > len ? Math.max(0, 1 - (t - len) / 0.35) : 1), v = 1 + 0.0065 * Math.sin(TAU * 4.9 * t) * Math.min(1, Math.max(0, t - 0.5)); ph += (TAU * f * v * Math.pow(2, (from * Math.exp(-t * 8)) / 12)) / SR;
    br += ((r() * 2 - 1) - br) * 0.35; b2 += (br - b2) * 0.08; o[i] = (Math.sin(ph) + 0.28 * Math.sin(2 * ph + 0.4) + 0.12 * Math.sin(3 * ph) + (br - b2) * (0.16 + 0.3 * Math.exp(-t * 9))) * e * 0.55; }
  return o;
};
export default {
  name: 'Seven-string qin and end-blown flute over a wide valley; a pipa when the party rides',
  key: 'A minor',
  human: 0.9,
  space: { size: 0.75, damp: 0.5, mix: 0.28 },
  chords: {
    open: ['Am', 'G', 'Am', 'Em'], hook: ['Am', 'G', 'Am', 'Em'],
    story: ['Am', 'C', 'G', 'Am', 'Em', 'G', 'C', 'Am'], build: ['Am', 'G', 'C', 'G', 'Am', 'Em', 'G', 'Am'],
    turn: ['Dm', 'Am', 'Em', 'Am'], drop: ['C', 'G', 'Am', 'Em'],
    close: ['C', 'G', 'Am', 'Am'], resolve: ['C', 'G', 'Am', 'Am'],
  },
  motif: 'A4:1.5 C5:.5 D5:1 E5:1 | G5:1 E5:.5 D5:.5 C5:1 A4:1',
  parts: [
    { name: 'air', synth: 'strings', play: 'chord', pattern: 'x-------', octave: 3, cut: 1300, attack: 1.4, gain: 0.05, width: 0.9, underVoice: 'keep' },
    { name: 'qin', synth: qin, play: 'arp', pattern: { default: ['x..x..x.', 'x...x...', 'x..x.x..', 'x.......'], open: ['x.......', 'x...x...'], hook: ['x.......', 'x...x...'], turn: 'x...x...', close: ['x...x...', 'x.......'], resolve: ['x...x...', 'x.......'] }, order: 'up', range: 2, octave: 3, gain: 0.14, pan: -0.15, underVoice: 'keep' },
    { name: 'flute', synth: flute, play: 'motif', gain: 0.055, pan: 0.2, in: ['open', 'hook', 'turn', 'drop', 'close', 'resolve'] },
    { name: 'pipa', synth: pipa, play: 'arp', pattern: { default: ['x.xx.xx.', 'x.xx.x.x'], drop: 'xxx.xxx.' }, order: 'updown', range: 2, octave: 4, gain: 0.06, pan: 0.35, in: ['story', 'build', 'drop'], underVoice: 'keep' },
    { name: 'drum', synth: 'tom', note: 38, len: 1.2, pattern: { default: 'x.......', drop: 'x..x..x.', turn: 'x...............', open: '', hook: '' }, gain: 0.12, in: ['build', 'turn', 'drop'] },
    { name: 'bell', synth: 'bell', play: 'chord', pattern: 'x-------', octave: 5, gain: 0.09, in: ['open', 'hook', 'close', 'resolve'] },
  ],
};
