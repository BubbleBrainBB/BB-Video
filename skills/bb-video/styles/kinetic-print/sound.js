// Percussion, paper and wire synthesized by the local sound engine.
export default {
  name: 'Paper tension', rise: null, hit: null, logo: null, vary: 0, space: { mix: 0 },
  sounds: {
    orbit: { use: 'paper', grain: 0.27, bright: 1350, dur: 0.58 },
    separate: { use: 'fold', grain: 0.4, press: 0.36 },
    pin: { use: 'glass', notes: ['D5', 'F5', 'A5', 'C6', 'D6'], dur: 0.85 },
    pull: { use: 'swish', shape: 'up', from: 140, to: 2600, dur: 0.64 },
    spring: { layers: [
      { use: 'thud', freq: 83, felt: 2300, decay: 13 },
      { use: 'click', freq: 1600, noise: 0.68, gain: 0.5 },
      { use: 'glass', note: 'D5', dur: 1.4, gain: 0.42 },
      { use: 'swish', from: 2350, to: 240, dur: 0.62, gain: 0.43 }
    ] },
    print: { layers: [
      { use: 'stamp', freq: 117, gain: 0.62 },
      { use: 'glass', note: 'A4', dur: 1.3, gain: 0.26 },
      { use: 'glass', note: 'D5', dur: 1.5, delay: 0.04, gain: 0.23 }
    ] }
  }
};
