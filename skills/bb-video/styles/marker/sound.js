// Sound design (starting point for the marker style): dry-erase whiteboard in a bright studio.
// Felt-tip marker squeaks lightly on glossy enamel (squeak), brisk back-and-forth colouring (hatch), plastic marker cap snap on colour change (cap),
// soft felt whiteboard eraser sweep (erase), and light magnet tap (tap). Types emitted: squeak, hatch, cap, erase, tap, pop.
export default {
  name: 'Dry-erase whiteboard studio: felt marker squeak, fast colouring hatch, plastic cap snap, felt eraser sweep',
  space: { size: 0.22, mix: 0.1 },
  ambience: { use: 'roomtone', bright: 420, gain: 0.08 },
  vary: 0.18,
  sounds: {
    squeak: {
      variants: [
        { use: 'paper', dur: 0.24, bright: 4200, grain: 0.4, shape: 'arc', gain: 0.22 },
        { use: 'swish', from: 1800, to: 3400, color: 'cloth', shape: 'arc', gain: 0.18 },
        { use: 'rustle', crinkle: 0.08, bright: 4600, gain: 0.18 },
      ],
    },
    hatch: {
      variants: [
        { use: 'swish', from: 900, to: 2600, color: 'cloth', shape: 'arc', gain: 0.26 },
        { use: 'paper', dur: 0.18, bright: 3200, grain: 0.55, shape: 'arc', gain: 0.24 },
      ],
    },
    cap: {
      layers: [
        { use: 'click', freq: 2400, noise: 0.45, decay: 0.035, gain: 0.34 },
        { use: 'knock', freq: 620, decay: 0.05, gain: 0.22, delay: 0.01 },
      ],
    },
    erase: {
      layers: [
        { use: 'swish', from: 320, to: 1400, color: 'cloth', shape: 'arc', gain: 0.42 },
        { use: 'paper', dur: 0.7, bright: 1800, grain: 0.35, shape: 'arc', gain: 0.26, delay: 0.08 },
        { use: 'swish', from: 1200, to: 380, color: 'cloth', shape: 'arc', gain: 0.34, delay: 0.32 },
      ],
    },
    tap: { use: 'knock', freq: 780, decay: 0.06, gain: 0.35 },
    pop: { use: 'drop', freq: 620, to: 1040, dur: 0.08, gain: 0.25 },
  },
  hit: 'cap',
  rise: null,
  logo: [
    { use: 'click', freq: 2400, noise: 0.45, decay: 0.035, gain: 0.45 },
    { use: 'glass', note: 'C6', dur: 0.9, gain: 0.28, delay: 0.04 },
    { use: 'glass', note: 'G6', dur: 1.1, gain: 0.22, delay: 0.11 },
  ],
};
