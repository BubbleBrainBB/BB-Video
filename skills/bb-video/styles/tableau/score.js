// Score (starting point for the tableau style): the hour when everyone else is asleep. A few slow piano notes with long tails,
// a soft pad under them, a low string line that barely moves. No pulse; it waits.
export default {
  name: 'The sleeping street: sparse piano, a soft pad, low strings that barely move',
  key: 'A minor',
  human: 0.8,
  space: { size: 0.85, damp: 0.5, mix: 0.34 },
  chords: {
    open: ['Am', 'Fmaj7', 'Am', 'Em'], hook: ['Am', 'Fmaj7', 'Am', 'Em'],
    story: ['Fmaj7', 'C', 'Dm7', 'Am'], build: ['Fmaj7', 'C', 'Dm7', 'Am'],
    turn: ['Dm7', 'Am', 'Fmaj7', 'E'], drop: ['Fmaj7', 'G', 'Am', 'Am'],
    close: ['Fmaj7', 'G', 'Am', 'Am'], resolve: ['Fmaj7', 'G', 'Am', 'Am'],
  },
  motif: 'E5:2 C5:2 | A4:3 r:1',
  parts: [
    { name: 'pad', synth: 'pad', play: 'chord', pattern: 'x-------', octave: 3, cut: 1100, attack: 1.4, gain: 0.08, width: 0.9, underVoice: 'keep' },
    { name: 'strings', synth: 'strings', play: 'bass', pattern: 'x-------', octave: 2, cut: 800, attack: 1.2, gain: 0.07, underVoice: 'keep' },
    { name: 'piano', synth: 'piano', play: 'arp', pattern: { default: 'x...x...', open: 'x.......', close: 'x.....x.' }, order: 'up', range: 2, octave: 4, len: 5, gain: 0.10, underVoice: 'keep' },
    { name: 'bell', synth: 'piano', play: 'motif', octaveShift: 0, len: 4, gain: 0.07, in: ['open', 'hook', 'turn', 'close', 'resolve'] },
  ],
};
