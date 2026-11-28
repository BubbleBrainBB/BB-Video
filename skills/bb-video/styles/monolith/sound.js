// Sound design (starting point for the monolith style): a very large, very quiet space. A low swell when a new set opens (swell), a deep
// hit under a title (hit), wind when the fog closes over a scene (wind), a soft sonar ping when a mark lands (ping), a tick for each
// typed data line (tick). Types emitted: swell, hit, wind, ping, tick.
export default {
  name: 'A vast quiet space: low swells, a deep hit, wind, a sonar ping, data ticks',
  space: { size: 0.9, mix: 0.3 },
  ambience: { use: 'roomtone', bright: 180, hum: 42, gain: 0.12 },
  vary: 0.12,
  sounds: {
    swell: {
      layers: [
        { use: 'riser', from: 55, to: 130, gain: 0.26 },
        { use: 'swish', from: 140, to: 700, color: 'air', shape: 'arc', gain: 0.14 },
      ],
    },
    hit: {
      layers: [
        { use: 'boom', freq: 42, gain: 0.5 },
        { use: 'thud', freq: 70, felt: 0.8, decay: 0.5, gain: 0.3 },
        { use: 'glass', note: 'D5', dur: 2.2, gain: 0.08, delay: 0.02 },
      ],
    },
    wind: { use: 'swish', from: 180, to: 950, color: 'air', shape: 'arc', gain: 0.22 },
    ping: { use: 'glass', notes: ['A5', 'D6', 'F6'], dur: 1.3, gain: 0.13 },
    tick: { use: 'tick', freq: 1700, gain: 0.12 },
  },
  hit: 'hit',
  rise: null,
  logo: [
    { use: 'boom', freq: 40, gain: 0.5 },
    { use: 'glass', note: 'D5', dur: 2.4, gain: 0.16, delay: 0.03 },
    { use: 'glass', note: 'A5', dur: 2.4, gain: 0.12, delay: 0.1 },
  ],
};
