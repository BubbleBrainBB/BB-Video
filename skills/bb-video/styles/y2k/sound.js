export default {
  name: "Glass focus and spring shutter",
  space: { size: 0.25, mix: 0.13 },
  vary: 0.08,
  sounds: {
    focus: {
      layers: [
        { use: "glass", note: "E6", dur: 0.09, gain: 0.39 },
        { use: "glass", note: "E6", dur: 0.08, gain: 0.28, delay: 0.115 },
      ],
    },
    glint: { use: "glass", notes: ["A5", "E6", "G5", "B5", "C6"], dur: 0.38, gain: 0.42 },
    shutter: { use: "shutter", gap: 0.072, tone: 951, gain: 0.62 },
    click: {
      variants: [
        { use: "click", freq: 831 },
        { use: "click", freq: 993 },
        { use: "click", freq: 1110 },
      ],
    },
    whoosh: { use: "swish", from: 250, to: 3300, color: "air", shape: "arc", gain: 0.33 },
  },
  hit: "shutter",
  rise: "whoosh",
  logo: [
    { use: "glass", note: "A4", gain: 0.48 },
    { use: "glass", note: "E5", delay: 0.108, gain: 0.29 },
    { use: "glass", note: "C6", delay: 0.217, gain: 0.22 },
  ],
};
