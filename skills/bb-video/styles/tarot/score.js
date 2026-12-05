// Score (starting point for the tarot style; D minor). The knocks are the melody while the chain runs, so the music holds the floor under them:
// heartbeat in the hook, four on the floor and harp arpeggios once it runs, claps and open air for the fork, a filtered climb through the
// spiral, near silence while the last card hangs, everything at once when it lands. Section names: hook, run, split, spiral, breath, drop,
// gallery, resolve (use the ones your film has). Write the product's own.
export default {
  name: 'Tarot Domino: heartbeat, driving harp, dark brass drop',
  key: 'D minor',
  human: 0.35,
  sidechain: true,
  space: { size: 0.66, damp: 0.45, mix: 0.9 },
  echo: { beats: 0.75, feedback: 0.26, mix: 0.7 },
  chords: {
    hook: ['Dm'],
    run: ['Dm', 'Dm', 'Bb', 'C'],
    split: ['Bb', 'C', 'Dm', 'A'],
    spiral: ['Gm', 'Bb', 'C', 'A'],
    breath: ['A'],
    drop: ['Dm', 'Bb', 'F', 'C'],
    gallery: ['Bb', 'C'],
    resolve: ['Dm', 'Bb', 'C', 'Dm'],
  },
  motif: 'D5:1.5 F5:.5 A5:1 G5:1 | A5:.5 C6:.5 A5:1 F5:1 E5:1',
  parts: [
    { name: 'pad', synth: 'pad', play: 'chord', pattern: 'x', octave: 3, cut: 1100, attack: 0.5, gain: 0.16, width: 0.9 },
    { name: 'strings', synth: 'strings', play: 'chord', pattern: 'x', octave: 4, cut: 2100, attack: 0.25, gain: 0.12, width: 0.85, in: ['split', 'spiral', 'drop', 'gallery', 'resolve'] },
    { name: 'heart', synth: 'kick', pattern: { hook: 'x..x............', breath: 'x..x............' }, tune: 44, gain: 0.4, in: ['hook', 'breath'] },
    { name: 'kick', synth: 'kick', pattern: { run: 'x...x...x...x...', split: 'x...x...x...x...', spiral: 'x...x...x.x.x.x.', drop: 'x...x...x...x...', gallery: 'x...x...x...x.x.', resolve: 'x...x...x...x...' }, tune: 50, gain: 0.42, in: ['run', 'split', 'spiral', 'drop', 'gallery', 'resolve'] },
    { name: 'clap', synth: 'clap', pattern: '....x.......x...', gain: 0.24, in: ['split', 'drop', 'gallery', 'resolve'] },
    { name: 'hat', synth: 'hat', pattern: { run: '..x...x...x...x.', split: 'x.xxx.xxx.xxx.xx', spiral: 'xxxxxxxxxxxxxxxx', drop: 'x.xxx.xxx.xxx.xx', gallery: 'xxxxxxxxxxxxxxxx', resolve: 'x.x.x.x.x.x.x.x.' }, gain: 0.15, in: ['run', 'split', 'spiral', 'drop', 'gallery', 'resolve'] },
    { name: 'bass', synth: 'sub', play: 'bass', pattern: { run: 'x.x.x.x.', split: 'x.xxx.x.', spiral: 'xxxxxxxx', drop: 'x.xxx.xx', gallery: 'xxxxxxxx', resolve: 'x.x.x.x.' }, offsets: [0, 12, 0, 7], octave: 1, gain: 0.24, in: ['run', 'split', 'spiral', 'drop', 'gallery', 'resolve'] },
    { name: 'harp', synth: 'pluck', play: 'arp', pattern: { run: 'x.x.x.x.x.x.x.x.', split: 'x.xx.xx.x.xx.xx.', spiral: 'xxxxxxxxxxxxxxxx', gallery: 'xxxxxxxxxxxxxxxx', resolve: 'x.x.x.x.x.x.x.x.' }, order: 'updown', range: 2, octave: 4, bright: 0.62, gain: 0.15, spread: 0.7, in: ['run', 'split', 'spiral', 'gallery', 'resolve'] },
    { name: 'brass', synth: 'brass', play: 'chord', pattern: 'x--x--x-', octave: 3, gain: 0.16, in: ['drop'] },
    { name: 'lead', synth: 'supersaw', play: 'motif', gain: 0.14, in: ['drop', 'gallery'] },
    { name: 'bell', synth: 'bell', play: 'motif', gain: 0.15, octaveShift: 0, in: ['split', 'resolve'] },
  ],
};
