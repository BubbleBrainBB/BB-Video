// Score (starting point for the popup style): warm, nostalgic European miniature film score —
// intimate felt piano arpeggios, soft strings swell as dusk turns to glowing twilight, gentle bass pulse and music-box bell motif.
export default {
  name: 'Nostalgic tabletop miniature score with intimate piano, gentle strings and warm twilight glow',
  key: 'D major',
  human: 0.72,
  space: { size: 0.58, damp: 0.5, mix: 0.2 },
  chords: {
    open: ['D', 'A/C#', 'Bm7', 'Gmaj7'], hook: ['D', 'A/C#', 'Bm7', 'Gmaj7'],
    story: ['D', 'Gmaj7', 'Bm7', 'A', 'G', 'D/F#', 'Em7', 'A'], build: ['D', 'Gmaj7', 'Bm7', 'A', 'G', 'D/F#', 'Em7', 'A'],
    turn: ['Bm7', 'F#m7', 'Gmaj7', 'A'], drop: ['Gmaj7', 'A', 'Bm7', 'D'],
    close: ['Gmaj7', 'A', 'D', 'Dmaj7'], resolve: ['Gmaj7', 'A', 'D', 'Dmaj7'],
  },
  motif: 'F#5:1 A5:.5 B5:.5 A5:1 F#5:1 | E5:1 D5:.5 E5:.5 F#5:2',
  parts: [
    { name: 'piano', synth: 'piano', play: 'arp', pattern: { default: ['x.x.x.x.', 'x..xx.x.'], open: 'x..x..x.', close: 'x...x...' }, order: 'updown', range: 2, octave: 4, len: 2.2, gain: 0.14, underVoice: 'keep' },
    { name: 'strings', synth: 'strings', play: 'chord', pattern: 'x-------', octave: 3, cut: 1550, attack: 0.9, gain: 0.08, width: 0.88, underVoice: 'keep' },
    { name: 'bass', synth: 'bass', play: 'bass', pattern: { default: 'x.......', story: 'x...x...', build: 'x...x...' }, octave: 2, gain: 0.1, underVoice: 'keep' },
    { name: 'bell', synth: 'bell', play: 'motif', gain: 0.09, in: ['open', 'hook', 'turn', 'drop', 'close', 'resolve'] },
  ],
};
