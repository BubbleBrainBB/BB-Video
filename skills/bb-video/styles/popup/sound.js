// Sound design (starting point for the popup style): tactile miniature paper craft book.
// Crisp cardstock tiles flipping (flip), hinged paper buildings popping upright (pop), soft fold creases (unfold),
// and a warm miniature railway station bell (bell). Types emitted: flip, pop, unfold, bell.
export default {
  name: 'Miniature pop-up book craft: crisp cardstock flips, hinged paper pops, soft fold creases and tiny station bell',
  space: { size: 0.3, mix: 0.12 },
  ambience: { use: 'roomtone', bright: 380, gain: 0.08 },
  vary: 0.22,
  sounds: {
    flip: {
      variants: [
        { use: 'paper', dur: 0.22, bright: 3200, grain: 0.55, shape: 'arc', gain: 0.26 },
        { use: 'fold', crack: 0.28, bright: 2800, air: 0.3, press: 0, gain: 0.24 },
      ],
    },
    pop: {
      variants: [
        { layers: [{ use: 'paper', dur: 0.18, bright: 2900, grain: 0.45, shape: 'arc', gain: 0.22 }, { use: 'knock', freq: 520, decay: 0.04, gain: 0.18, delay: 0.05 }] },
        { use: 'fold', crack: 0.35, bright: 3000, air: 0.25, press: 0.15, gain: 0.26 },
      ],
    },
    unfold: { use: 'fold', crack: 0.4, bright: 2600, air: 0.35, press: 0.2, gain: 0.3 },
    bell: {
      layers: [
        { use: 'glass', note: 'D6', dur: 1.2, gain: 0.22 },
        { use: 'glass', note: 'A6', dur: 1.0, gain: 0.14, delay: 0.05 },
      ],
    },
  },
  hit: 'pop',
  rise: null,
  logo: [
    { use: 'fold', crack: 0.3, bright: 2800, gain: 0.3 },
    { use: 'glass', note: 'D6', dur: 1.6, gain: 0.26, delay: 0.05 },
    { use: 'glass', note: 'F#6', dur: 1.8, gain: 0.2, delay: 0.12 },
  ],
};
