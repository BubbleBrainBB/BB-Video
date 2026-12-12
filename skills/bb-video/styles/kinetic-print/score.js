// A two-bar figure. Leave space for the plate taps and the printed chord.
export default {
  name: 'Tidal interval', key: 'D minor', human: 0.15, level: 0.72, swell: false,
  chords: ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Dm'],
  motif: 'D5:1 A4:1 F5:1 E5:1 | D5:1.5 C5:.5 A4:2',
  parts: [
    { name: 'air', synth: 'pad', play: 'chord', pattern: 'x', octave: 3, cut: 1300, attack: 0.18, gain: 0.134, width: 0.8 },
    { name: 'keel', synth: 'sub', play: 'bass', pattern: 'x...x...', octave: 2, gain: 0.135, in: [2, 3] },
    { name: 'ripples', synth: 'pluck', play: 'arp', order: 'updown', pattern: 'x..xx..x', octave: 4, gain: 0.18, spread: 0.7, in: [2, 3] },
    { name: 'light', synth: 'bell', play: 'motif', gain: 0.13, in: [1, 3, 'orbit', 'weave'] }
  ]
};
