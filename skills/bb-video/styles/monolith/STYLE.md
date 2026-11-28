# Monumental science fiction (巨物科幻, `monolith`)

> Relative paths in this file (`scripts/…`, `references/…`, `runtime/…`) are relative to bb-video's `promo/` folder.

Something colossal and geometric stands in fog — a slab the height of a tower, a ring a kilometre across, a rough rock the length of four football fields — and at its foot a human figure a few pixels tall. The palette is one colour of air: cold grey-teal mist, amber dust, a white-hot desert, blue dusk, or the black of space. A dim sun is veiled by haze; forms are hard-edged and brutalist, their shadows long and soft, and they throw dark shafts through the fog. Dust drifts in the light. Thin letterbox bars, film grain, and over the picture a hairline technical overlay: dimension lines, small crosses with leaders, typed data lines, titles in thin capitals tracked very wide. The camera creeps. This is the visual language of contemporary monumental sci-fi cinema, the look Denis Villeneuve's films made familiar, built here as original sets.

Runtime: `runtime/monolith.js` (`PROMO.monolith(F, opt)`; WebGL2, no libraries). The set is real 3D: one fragment shader sphere-traces signed-distance bodies over a ground (flat, dunes or shallow mirror water) with soft shadows, height fog, shadowed light shafts, dust motes and grain; hairlines, labels and figures are projected from 3D every frame. New project:
- narrated explainer (the usual case): `node explainer/scripts/new.mjs <dir> --style monolith`;
- promo on the beat: `node scripts/new.mjs <dir> --style monolith`.

Starter pages: `styles/monolith/explain.html` (narrated, hand-written) and `styles/monolith/index.html` (on the beat).

## 0. Safety
- **Original sets only.** Never a film's own ships, creatures, costumes, vehicles, written languages, logos or title treatments, and never a real studio's trade dress. The style borrows scale, air, palette and pace; every form is a plain geometric or natural shape made for the film.
- No real person's likeness: figures are anonymous silhouettes.

## 1. When to use
- **Scale**: how big, how far, how heavy, how many — anything where one thing dwarfs another (megastructures, ships, dams, asteroids, telescopes, data centres, the distance to a star).
- **Space and the deep future**: astronomy, physics, cosmology, space missions, first contact as a thought experiment, AI and other "what are we building" questions.
- **The unknown, told calmly**: an unexplained signal, an anomaly, an open question in science; awe and unease rather than excitement.
- **Launches with gravity**: infrastructure, hardware, a new model or platform presented as an arrival; brands that want silence and weight.
- **Less suited:**
  - anything warm, funny, fast or crowded (`goldenage`, `pop`, `chat`);
  - step-by-step UI and real screens (`launch`); dense tables (`swiss`, `dossier`);
  - stories with named characters and dialogue; small everyday subjects — nothing here is human-sized;
  - history and nature in a painterly register (`hudson`); a trailer's cuts and title cards (`trailer`).

## 2. What it is (and isn't)
- **One enormous thing, one tiny person, a lot of air.** Most of the frame is empty. If the frame is busy, it is not this style.
- **Near-monochrome.** One hue per scene; contrast comes from value and distance, not from colour.
- **Fog is the light.** Things are lit softly from one side and read mainly as silhouettes losing themselves in haze; the base of a tall thing dissolves into ground fog.
- **Slow and silent.** One move per shot, seconds long. No whip pans, no flashes, no bouncing type.
- **Technical, not decorative, overlay.** Hairlines and small capitals that measure and name; never HUD clutter, glowing panels or sci-fi "interface" decoration.
- **Not `trailer`**: no title-card montage, no BRAAM and cut rhythm. **Not `lumen`**: no room, no face. **Not `cutaway`**: we never go inside.

## 3. Colour
A look is a whole air (`PROMO.monolith(F, { look })`, `M.scene(name, { look })`, `M.lookAt(t, …)`):
- `mist` — overcast grey-teal, a pale veiled sun; the default;
- `amber` — orange dust haze, the sun a soft disc;
- `dune` — a bright desert day, pale sand, a white sky, hard light;
- `dusk` — blue hour with a thin warm band at the horizon and first stars;
- `void` — space: black, stars, one hard light, no fog;
- `sodium` — a dark interior full of yellow haze.

Adjust in place: `{ base: 'void', glow: '#ffd08c' }`. Bodies take a material (`stone`, `concrete`, `dark`, `chalk`, `rust`, `metal`, `sand`, `light`) or a `color`; keep them inside the look's hue. Text is one warm white (`opt.ink`); there is no accent colour.

## 4. Type
- **Thin geometric capitals, tracked very wide** (`Jost` 300–400) for titles and tags; **a monospace** (`IBM Plex Mono`) for data lines and small print; `Noto Sans SC` for Chinese.
- `M.title`: one or two words, tracking that settles over two seconds, an optional mono line under it. Never a sentence.
- `M.readout`: two or three typed lines in a corner (the first in capitals, the rest mono).
- `M.tag`, `M.scale`: a word or a figure with its unit.
- All capitals, all quiet: no bold, no colour, no boxes. Keep every scene to one headline-sized line plus small print.

## 5. Motion
- **The camera creeps** (`M.cam` with two keys per shot): a push of a few percent, a slow rise, a slow orbit. Give every shot a start and an end key.
- **Bodies barely move**: a rotation of a few degrees a second (`spin`), a slow descent or drift (`handle.move`).
- **Air moves**: dust motes drift; water ripples slowly.
- **Information arrives in hairlines**: a dimension line opens from its middle, a leader draws to its label, a path draws on along the narration, data lines type on.

## 6. Camera and transitions
- Low and far away, looking up: the horizon in the lower third, the body's base near the ground fog. A long lens (`fov` 28–40) flattens space and keeps the figure tiny.
- **Fog** (`trans: 'fog'`, the default): the haze thickens to a blank field and opens on the next set. **Fade** through black for space scenes. **Cut** only for a deliberate jolt.
- Letterbox bars at 2.2 : 1 in landscape (`opt.bars`, `false` for none); portrait and square run full frame.

## 7. Sound
- **Effects (`styles/monolith/sound.js`)**: a low swell when a set opens (`swell`), a deep hit under a title (`hit`), wind as the fog closes (`wind`), a soft sonar ping when a mark lands (`ping`), a tick per data line (`tick`), over a very low room tone.
- **Score (`styles/monolith/score.js`)**: a held breath — sub drone, low strings that take seconds to arrive, a two- or three-note horn call, a single high piano note. Almost no rhythm.

## 8. Signature moves
Pick one or two per film:
- **The scale study** (`M.body` + `M.figure` + `M.scale`): the thing, a person, a dimension line with its figure.
- **The body in the haze** (`M.fog({ shafts })`): a slab or ring throwing a dark shaft through lit fog.
- **The mirror floor** (`M.ground({ kind: 'water' })`): the body doubled in shallow water.
- **The orbit drawn in space** (`M.ring` + `M.path`): hairline rings and a trajectory in true 3D, the camera drifting round them.
- **Two lines that part** (`M.path` × 2, one dashed): prediction against observation.
- **The fog closes** between sets.

## 9. Sets
A set is built in metres, y up, and is usually enormous: bodies hundreds of metres across, the camera half a kilometre to a kilometre away, the figure a hundred metres or more from the camera.
- **Ground** (`M.ground`): `flat`, `dunes` (`amp`, `freq`), `water` (a mirror), or `none` (space). `M.groundY(x, z)` gives the height for standing things on dunes.
- **Bodies** (`M.body`, at most 10): `slab` / `pillar` (a box), `ovoid` / `sphere`, `ring`, `disc` / `cylinder`, `ziggurat`, `rock` (an ellipsoid broken up by noise). `size` is half-extents; `seams` draws panel joints at that spacing; `mat: 'light'` glows.
- **Sun** (`M.sun`): `az`, `el`; low (`el` 8–25) for long shadows; behind the body for a silhouette with a halo, to one side to model it. `toward: [x, y, z]` keeps the glow behind a point as the camera moves.
- **Fog** (`M.fog`): `vis` (how far you can see), `height` (how quickly it thins upward), `base`, `shafts` (0–1).
- **Figure** (`M.figure`): one, standing 100–600 m from the camera so it is 6–20 px tall.

## 10. Pitfalls and self-check
- **No sense of size**: there is no figure, or it is too close. A figure taller than about 25 px makes the body look small.
- **A grey blank**: the body is too far for the fog (`vis`) — bring it closer than about a third of `vis`, or thin the fog.
- **A label on the edge**: tags are placed in world space; check the last frame of the camera move, not only the first. Tags that point at a figure take `mark: false` (the cross would cover it).
- **Text over text**: a scale label, a tag and a readout can land on each other; give each a third of the frame.
- **Captions** sit inside the picture just above the lower bar: keep readouts above `y = 300` (16:9).
- **Rock shapes are slow to trace**: a scene with a `rock` body renders a little slower; that is expected.
- **Check `--check`, `--stills` and `--strip`**: every title, tag, figure and data line is in `brief.md`; look at each transition as a strip.

## 11. Variation
The look (six airs); the ground (flat, dunes, water, none); the body's shape and material; where the sun sits (behind, beside, above); letterbox or full frame; fog, fade or cut between sets; how much overlay — from a single title to a full scale study.

## 12. API quick reference
```js
const M = PROMO.monolith(F, { look: 'mist', seed: 'my-film' });       // looks: mist | amber | dune | dusk | void | sodium

// the set
M.ground({ kind: 'water' });                                          // 'flat' | 'dunes' ({ amp, freq }) | 'water' | 'none'
M.sun({ az: -105, el: 24, flare: 0 });                                // or { toward: [0, 0, 0] }
M.fog({ vis: 3600, height: 300, shafts: 0.75 });
M.motes(0.45);
const rock = M.body({ shape: 'rock', at: [0, 190, 0], size: [200, 21, 30], spin: [0, 9, 0], color: '#7a4b3a' });
M.body({ shape: 'slab', at: [0, 230, 0], size: [70, 230, 26], mat: 'dark', round: 2, seams: 46 });
M.body({ shape: 'ring', at: [0, 300, 900], size: [260, 22], mat: 'dark' });
rock.move(t2, { at: [150, 70, 950] });                                // keyframes: at, rot, size
M.figure({ at: [-70, 0, -560] });                                     // on dunes: [x, M.groundY(x, z), z]

// the camera: one slow move per shot
M.cam(t1, { pos: [-170, 9, -820], look: [0, 92, 0], fov: 38 });
M.cam(t2, { pos: [-120, 9, -680], look: [0, 98, 0], fov: 38 });

// information
M.title('THE VISITOR', { y: -150, size: 76, sub: 'ONE SMALL LINE', at, until });
M.scale({ from: [-200, 140, 0], to: [200, 140, 0], label: '400 M', sub: 'AT MOST · END TO END', dy: 50, at });
M.tag('ONE PERSON', { to: [-70, 2.6, -560], dx: 80, dy: -46, size: 34, mark: false, at });
M.readout(['SCALE STUDY', 'ABOUT TEN TIMES AS LONG AS IT IS WIDE'], { x: -810, y: 30, ats: [t1, t2], until });
M.ring({ c: [0, 0, 0], r: 100, label: 'EARTH', at, dur: 1.4, alpha: 0.42 });
M.path({ points: [[x, y, z], …], at, dur, dash: [10, 9], head: false });

// time
M.fogAt(t, vis); M.lookAt(t, 'amber');

// a new set
M.scene('orbit', { at: t, look: { base: 'void', glow: '#ffd08c' }, trans: 'fade', dur: 1.2 });   // trans: 'fog' | 'fade' | 'cut'
```
World units are metres, y up; `az` is measured from +z towards +x. Screen positions (`M.title`, `M.readout`) are px of a 1080-short-side frame from the centre, y down. `M.L(landscape, portrait, square)` picks a value by aspect.

## 13. Not supported yet
- Quick mode (`--quick` / `PROMO.film`): hand-written only.
- Photos, screenshots and video in the set; text or signage on a body's surface.
- Articulated figures, crowds, vehicles; more than 10 bodies per set; boolean cut-outs (doors, windows, corridors).
- Labels are not hidden when a body passes in front of them.
- Needs WebGL2 (any current Chrome with hardware acceleration).
