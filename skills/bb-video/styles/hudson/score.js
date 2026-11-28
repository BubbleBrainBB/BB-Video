// Score (starting point for the hudson style): a slow American pastoral — warm strings under a distant horn call,
// a few piano notes like light on water. Wide intervals, long breaths; it steps behind the voice and comes up in the pauses.
export default {
  name: 'Slow pastoral: warm strings, a distant horn call, sparse piano',
  key: 'Eb major',
  human: 0.8,
  space: { size: 0.8, damp: 0.5, mix: 0.3 },
  chords: {
    open: ['Eb', 'Ab/Eb', 'Eb', 'Bb/D'], hook: ['Eb', 'Ab/Eb', 'Eb', 'Bb/D'],
    story: ['Cm7', 'Ab', 'Eb/G', 'Bb'], build: ['Cm7', 'Ab', 'Eb/G', 'Bb'],
    turn: ['Abmaj7', 'Bb', 'Gm7', 'Cm7'], drop: ['Ab', 'Bb', 'Cm7', 'Ab'],
    close: ['Ab', 'Bb', 'Eb', 'Eb'], resolve: ['Ab', 'Bb', 'Eb', 'Eb'],
  },
  motif: 'Bb4:1 Eb5:2 G5:1 | F5:1.5 Eb5:.5 Bb4:2',
  parts: [
    { name: 'strings', synth: 'strings', play: 'chord', pattern: 'x-------', octave: 3, cut: 1500, attack: 1.1, gain: 0.09, width: 0.9, underVoice: 'keep' },
    { name: 'bass', synth: 'bass', play: 'bass', pattern: { default: 'x.......', story: 'x...x...', build: 'x...x...' }, octave: 2, gain: 0.08, underVoice: 'keep' },
    { name: 'horn', synth: 'brass', play: 'motif', cut: 1100, attack: 0.25, gain: 0.07, in: ['open', 'hook', 'turn', 'drop', 'close', 'resolve'] },
    { name: 'piano', synth: 'piano', play: 'arp', pattern: { default: 'x...x.x.', open: 'x.....x.', close: 'x...x...' }, order: 'up', range: 2, octave: 4, len: 3, gain: 0.09, underVoice: 'keep' },
    { name: 'bell', synth: 'bell', play: 'arp', pattern: { default: '......x.', drop: '..x...x.' }, order: 'down', range: 1, octave: 6, gain: 0.06, in: ['story', 'build', 'drop', 'close', 'resolve'] },
  ],
};
