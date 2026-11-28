// Score (starting point for the impressionist style): Debussy / Ravel inspired luminous Lydian shimmer —
// flowing felt piano arpeggios, warm string pad, airy harp-like plucks, and delicate bell overtones that step gently behind the voice.
export default {
  name: 'Luminous Impressionist shimmer with flowing piano, warm strings and Lydian harmony',
  key: 'F lydian',
  human: 0.78,
  space: { size: 0.68, damp: 0.45, mix: 0.24 },
  chords: {
    open: ['Fmaj7', 'G/F', 'Em7', 'Am7'], hook: ['Fmaj7', 'G/F', 'Em7', 'Am7'],
    story: ['Fmaj7', 'G', 'Am7', 'Em7', 'Dm7', 'G', 'Cmaj7', 'G'], build: ['Fmaj7', 'G', 'Am7', 'Em7', 'Dm7', 'G', 'Cmaj7', 'G'],
    turn: ['Dm7', 'Em7', 'Fmaj7', 'G'], drop: ['Fmaj7', 'G', 'Am7', 'Fmaj7'],
    close: ['G', 'Em7', 'Fmaj7', 'Fmaj7'], resolve: ['G', 'Em7', 'Fmaj7', 'Fmaj7'],
  },
  motif: 'A5:1 B5:.5 C6:.5 B5:2 | G5:1 A5:.5 E5:.5 F5:2',
  parts: [
    { name: 'strings', synth: 'strings', play: 'chord', pattern: 'x-------', octave: 3, cut: 1650, attack: 0.95, gain: 0.08, width: 0.9, underVoice: 'keep' },
    { name: 'bass', synth: 'bass', play: 'bass', pattern: { default: 'x.......', story: 'x...x...', build: 'x...x...' }, octave: 2, gain: 0.09, underVoice: 'keep' },
    { name: 'piano', synth: 'piano', play: 'arp', pattern: { default: ['x.x.x.x.', 'x..xx.x.'], open: 'x..x..x.', turn: 'x.x...x.', close: 'x...x...' }, order: 'updown', range: 2, octave: 4, len: 2.5, gain: 0.11, underVoice: 'keep' },
    { name: 'pluck', synth: 'pluck', play: 'arp', bright: 0.62, pattern: { default: '....x.x.', drop: 'x.x.x.x.' }, order: 'up', range: 2, octave: 5, gain: 0.07, in: ['story', 'build', 'drop', 'close', 'resolve'] },
    { name: 'bell', synth: 'bell', play: 'motif', gain: 0.08, in: ['open', 'hook', 'turn', 'drop', 'close', 'resolve'] },
  ],
};
