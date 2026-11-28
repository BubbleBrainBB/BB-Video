// Score (starting point for the monolith style): a held breath. A sub drone, low strings that take seconds to arrive, one slow
// horn-like call of two or three notes, a single high piano note now and then. Almost no rhythm; it presses down and never hurries.
export default {
  name: 'Held breath: sub drone, slow low strings, a distant horn call, one high piano note',
  key: 'D minor',
  human: 0.7,
  space: { size: 0.95, damp: 0.4, mix: 0.36 },
  chords: {
    open: ['Dm', 'Dm', 'Bb', 'Bb'], hook: ['Dm', 'Dm', 'Bb', 'Bb'],
    story: ['Dm', 'Bb', 'Gm', 'A'], build: ['Dm', 'Bb', 'Gm', 'A'],
    turn: ['Gm', 'Dm', 'Bb', 'A'], drop: ['Bb', 'C', 'Dm', 'Dm'],
    close: ['Bb', 'C', 'Dm', 'Dm'], resolve: ['Bb', 'C', 'Dm', 'Dm'],
  },
  motif: 'D4:4 | F4:4 | E4:6 r:2',
  parts: [
    { name: 'sub', synth: 'sub', play: 'bass', pattern: 'x-------', octave: 1, gain: 0.16, underVoice: 'keep' },
    { name: 'strings', synth: 'strings', play: 'chord', pattern: 'x-------', octave: 2, cut: 900, attack: 1.6, gain: 0.09, width: 0.9, underVoice: 'keep' },
    { name: 'pad', synth: 'pad', play: 'chord', pattern: 'x-------', octave: 4, cut: 1400, attack: 1.2, gain: 0.05, underVoice: 'keep' },
    { name: 'horn', synth: 'brass', play: 'motif', cut: 800, attack: 0.5, gain: 0.08, in: ['open', 'hook', 'turn', 'drop', 'close', 'resolve'] },
    { name: 'piano', synth: 'piano', play: 'arp', pattern: { default: 'x.......', turn: 'x...x...' }, order: 'down', range: 1, octave: 5, len: 6, gain: 0.07, in: ['story', 'build', 'turn', 'close', 'resolve'] },
  ],
};
