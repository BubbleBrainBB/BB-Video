// Sound design (starting point for the tableau style): a photograph being looked at in a very quiet room, and the night inside it.
// A camera shutter when the plate changes (shutter), a breath of air on a dissolve (air), a light switch (switch),
// one soft note under a title (tone), a small tick when a figure lands (tick), over a low hum (a streetlamp, a fridge).
// Types emitted: shutter, air, switch, tone, tick.
export default {
  name: 'A quiet room and the night in the picture: shutter, light switch, a low hum',
  space: { size: 0.5, mix: 0.2 },
  ambience: { use: 'roomtone', bright: 240, hum: 60, gain: 0.12 },
  vary: 0.12,
  sounds: {
    shutter: { use: 'shutter', gap: 0.09, tone: 900, gain: 0.5 },
    air: { use: 'swish', from: 200, to: 800, color: 'air', shape: 'arc', gain: 0.14 },
    switch: { layers: [{ use: 'click', freq: 1500, gain: 0.3 }, { use: 'thud', freq: 180, felt: 0.6, decay: 0.05, gain: 0.14, delay: 0.004 }] },
    tone: { layers: [{ use: 'glass', note: 'A4', dur: 2.4, gain: 0.14 }, { use: 'glass', note: 'E5', dur: 2.0, gain: 0.08, delay: 0.08 }] },
    tick: { use: 'tick', freq: 1500, gain: 0.12 },
  },
  hit: 'tone',
  rise: null,
  logo: [
    { use: 'glass', note: 'A4', dur: 2.6, gain: 0.2 },
    { use: 'glass', note: 'E5', dur: 2.4, gain: 0.14, delay: 0.08 },
    { use: 'glass', note: 'C6', dur: 2.2, gain: 0.1, delay: 0.16 },
  ],
};
