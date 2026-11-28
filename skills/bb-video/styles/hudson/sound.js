// Sound design (starting point for the hudson style): a quiet picture gallery and the painter's studio behind it.
// Bristle on primed canvas (brush), a breath of air when the light or the haze changes (glaze), a steel nib for the engraved
// labels (nib), a glass chime when the light comes up (chime), footsteps on a wooden floor between frames (steps), a brass tick for
// the title plate and wall labels (plate). Types emitted: brush, glaze, nib, chime, steps, plate.
export default {
  name: 'Picture gallery: bristle on canvas, a nib, footsteps on wood, brass and glass',
  space: { size: 0.6, mix: 0.2 },
  ambience: { use: 'roomtone', bright: 300, gain: 0.08 },
  vary: 0.18,
  sounds: {
    brush: {
      variants: [
        { use: 'swish', from: 320, to: 1500, color: 'cloth', shape: 'arc', gain: 0.24 },
        { use: 'paper', dur: 0.5, bright: 1900, grain: 0.3, shape: 'arc', gain: 0.2 },
      ],
    },
    glaze: { use: 'swish', from: 420, to: 2600, color: 'air', shape: 'up', gain: 0.16 },
    nib: {
      variants: [
        { use: 'crease', from: 1500, to: 2600, dur: 0.16, gain: 0.2 },
        { use: 'tick', freq: 2300, gain: 0.14 },
      ],
    },
    chime: {
      layers: [
        { use: 'glass', note: 'Bb5', dur: 1.5, gain: 0.2 },
        { use: 'glass', note: 'Eb6', dur: 1.3, gain: 0.13, delay: 0.07 },
      ],
    },
    steps: {
      layers: [
        { use: 'knock', freq: 150, decay: 0.07, gain: 0.2 },
        { use: 'knock', freq: 135, decay: 0.07, gain: 0.18, delay: 0.5 },
        { use: 'knock', freq: 150, decay: 0.07, gain: 0.16, delay: 1.0 },
        { use: 'knock', freq: 135, decay: 0.07, gain: 0.13, delay: 1.5 },
        { use: 'swish', from: 260, to: 900, color: 'cloth', shape: 'arc', gain: 0.1 },
      ],
    },
    plate: {
      layers: [
        { use: 'tick', freq: 1800, gain: 0.16 },
        { use: 'glass', note: 'G6', dur: 0.6, gain: 0.07, delay: 0.01 },
      ],
    },
  },
  hit: 'chime',
  rise: null,
  logo: [
    { use: 'glass', note: 'Eb5', dur: 1.9, gain: 0.26 },
    { use: 'glass', note: 'Bb5', dur: 1.9, gain: 0.22, delay: 0.07 },
    { use: 'glass', note: 'G6', dur: 2.0, gain: 0.16, delay: 0.14 },
  ],
};
