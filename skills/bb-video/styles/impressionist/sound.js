// Sound design (starting point for the impressionist style): a sunlit oil-painting atelier.
// Soft hog-bristle strokes on woven linen (brush), thick impasto oil dabs (dab), palette-knife oil sweep between canvases (knife),
// and a warm glass chime when stars or sunlight bloom (chime). Types emitted: brush, dab, knife, chime.
export default {
  name: 'Sunlit oil-painting atelier: hog-bristle sweeps on linen, thick impasto dabs, palette-knife canvas reveal',
  space: { size: 0.42, mix: 0.16 },
  ambience: { use: 'roomtone', bright: 340, gain: 0.09 },
  vary: 0.2,
  sounds: {
    brush: {
      variants: [
        { use: 'swish', from: 380, to: 1850, color: 'cloth', shape: 'arc', gain: 0.28 },
        { use: 'paper', dur: 0.45, bright: 2100, grain: 0.35, shape: 'arc', gain: 0.22 },
      ],
    },
    dab: {
      variants: [
        { use: 'thud', freq: 180, felt: 0.75, decay: 0.09, gain: 0.24 },
        { use: 'swish', from: 420, to: 1300, color: 'cloth', shape: 'arc', gain: 0.2 },
      ],
    },
    knife: {
      layers: [
        { use: 'paper', dur: 0.72, bright: 2400, grain: 0.48, shape: 'arc', gain: 0.3 },
        { use: 'swish', from: 260, to: 1500, color: 'cloth', shape: 'arc', gain: 0.26, delay: 0.04 },
      ],
    },
    chime: {
      layers: [
        { use: 'glass', note: 'A5', dur: 1.4, gain: 0.22 },
        { use: 'glass', note: 'E6', dur: 1.2, gain: 0.14, delay: 0.06 },
      ],
    },
  },
  hit: 'knife',
  rise: null,
  logo: [
    { use: 'glass', note: 'F5', dur: 1.8, gain: 0.28 },
    { use: 'glass', note: 'C6', dur: 1.8, gain: 0.24, delay: 0.06 },
    { use: 'glass', note: 'A6', dur: 2.0, gain: 0.18, delay: 0.13 },
  ],
};
