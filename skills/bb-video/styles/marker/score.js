// Score (starting point for the marker style): bright, curious, upbeat YouTube explainer groove — crisp acoustic pluck arpeggio,
// warm piano chords, bouncy bass, and light claps/rimshots that step back behind the voice and perk up between boards.
export default {
  name: 'Upbeat curious whiteboard groove with crisp plucks, warm piano and light rhythm',
  key: 'C major',
  human: 0.65,
  space: { size: 0.35, damp: 0.55, mix: 0.14 },
  chords: {
    open: ['C', 'G', 'Am', 'F'], hook: ['C', 'G', 'Am', 'F'],
    story: ['C', 'Em', 'F', 'G', 'Am', 'Em', 'F', 'G'], build: ['C', 'Em', 'F', 'G', 'Am', 'Em', 'F', 'G'],
    turn: ['Am', 'F', 'C', 'G'], drop: ['F', 'G', 'C', 'Am'],
    close: ['F', 'G', 'C', 'C'], resolve: ['F', 'G', 'C', 'C'],
  },
  motif: 'E5:.5 G5:.5 A5:1 G5:.5 E5:.5 D5:1 | C5:.5 D5:.5 E5:1 G5:1 r:1',
  parts: [
    { name: 'piano', synth: 'piano', play: 'chord', pattern: { default: 'x...x...', turn: 'x.......', close: 'x.......' }, octave: 4, gain: 0.14, underVoice: 'keep' },
    { name: 'bass', synth: 'bass', play: 'bass', pattern: { default: 'x...x...', story: ['x...x...', 'x..xx...'], build: 'x..xx...' }, octave: 2, gain: 0.15, underVoice: 'keep' },
    { name: 'pluck', synth: 'pluck', play: 'arp', bright: 0.72, pattern: { default: ['x.x.x.x.', 'x..xx.x.'], open: 'x...x.x.', close: 'x...x...' }, order: 'updown', range: 2, octave: 4, gain: 0.12, underVoice: 'keep' },
    { name: 'shaker', synth: 'shaker', pattern: { default: '.x.x.x.x', open: '....x...', close: '........' }, gain: 0.08, in: ['story', 'build', 'turn', 'drop'] },
    { name: 'rim', synth: 'rim', pattern: { default: '....x.......x...', drop: '..x...x...x...x.' }, gain: 0.12, in: ['story', 'build', 'drop'] },
    { name: 'melody', synth: 'bell', play: 'motif', gain: 0.11, in: ['open', 'hook', 'drop', 'close', 'resolve'] },
  ],
};
