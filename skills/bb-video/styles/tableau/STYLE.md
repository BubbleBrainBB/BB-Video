# Staged twilight photography (暮色剧照, `tableau`)

> Relative paths in this file (`scripts/…`, `references/…`, `runtime/…`) are relative to bb-video's `promo/` folder.

A large colour photograph of an ordinary place at the blue hour, staged like a still from a film nobody made: a suburban street after rain, a bedroom or a kitchen at three in the morning. One figure, perfectly still. Every light source is in the frame and does the lighting — a window, a table lamp, an open fridge, a streetlamp's cone, a car's dome light — spilling warm into cold blue dark. There is halation round the lamps, a little mist, a wet road that mirrors it all, fine grain. Nothing moves except the light and the air: a window goes dark, a clock turns over a minute, moths circle a lamp. It is the look Gregory Crewdson's photographs made familiar, built here as original scenes.

Runtime: `runtime/tableau.js` (`PROMO.tableau(F, opt)`; Canvas 2D + WebGL2, no libraries). Every prop is drawn twice — its colour as if in daylight, and, on a second canvas, light. Whatever is drawn later blocks the light behind it; a light lights what was drawn before it. A shader multiplies the two in linear light and adds bloom, the wet-ground mirror, mist, a teal-and-tungsten grade, vignette and grain. New project:
- narrated explainer (the usual case): `node explainer/scripts/new.mjs <dir> --style tableau`;
- promo on the beat: `node scripts/new.mjs <dir> --style tableau`.

Starter pages: `styles/tableau/explain.html` (narrated, hand-written) and `styles/tableau/index.html` (on the beat).

## 0. Safety
- **Original scenes only.** Never re-stage an existing photograph (its composition, its set, its figures). The style borrows the hour, the light and the stillness.
- Figures are anonymous: no real person's likeness, no faces in detail.

## 1. When to use
- **The night and what happens in it**: sleep and insomnia, late-night habits, loneliness, screens, shift work, the city after hours.
- **Private life and the home**: family, routine, health told through one room; psychology and mental health; "what you do when nobody is watching".
- **Quiet unease**: a thing that looks normal and is not; suspense without action; a decision about to be made.
- **Brand films about rest, home, light and safety**: sleep and wellbeing, lighting, home devices, insurance, security — anything whose promise is "the light left on".
- **Less suited:**
  - daylight, crowds, action, comedy (`goldenage`, `pop`);
  - diagrams, processes and anything with many numbers (`swiss`, `blueprint`, `dossier`) — a plate carries one figure, two at most;
  - real screens and UI (`launch`); nature at landscape scale (`hudson`); the colossal (`monolith`);
  - stories that need a character to move or speak.

## 2. What it is (and isn't)
- **A photograph, not a drawing.** The frame holds still; the camera only drifts a few percent. If things animate in, bounce or slide, it is not this style.
- **The light is the subject and it is always motivated**: every bright thing comes from a source you can see. Two or three bright places in a dark frame; never an evenly lit room.
- **Cold dark, warm practicals.** The dark is blue, never black; the lights are tungsten, sodium, a fridge's white, a screen's blue.
- **One person, suspended.** Standing or sitting, doing nothing, looking away. Small in the frame outdoors.
- **Ordinary places.** A street of houses, a car, a kitchen: nothing exotic, nothing futuristic.
- **Not `lumen`**: that is a stylised dark room with a character who acts and a voice that speaks to "you"; this is a wide, composed photograph with a still stranger in it. **Not `trailer`**: no cuts for rhythm, no title cards.

## 3. Colour
A look sets the dark (`PROMO.tableau(F, { look })`, `T.scene(name, { look })`): `night` (the default), `dusk` (a little afterglow), `dawn` (pale and misty), `interior` (a room with the lights low).

Light colours by name (`color:` on any light): `tungsten`, `warm`, `sodium` (streetlamps), `mercury`, `cool` (a screen), `fridge`, `moon`, `red`. Use two colours of light per plate — one warm, one cold — and let the rest stay blue.

Props are painted in their daylight colours (a grey-green wall, a red door); the dark and the lights decide what the eye sees. Muted, slightly dusty colours work best: pale siding, faded paint, wood.

## 4. Type
- **A serif for the title and the figures** (`Cormorant Garamond` / `Noto Serif SC`), **a plain sans for everything else** (`Inter` / `Noto Sans SC`). Warm white with a soft dark halo; no boxes, no colour.
- `T.title`: the photograph's title — a few words, centred, with an optional small tracked line under a short rule.
- `T.caption`: one fact — a short rule, a large figure, a line that says what it is, a small line for the source.
- `T.label`: a dot on the thing, a hairline, a few words.
- Put text in the dark parts of the frame (usually the sky or the upper wall), never over the lit subject. One or two pieces at a time.

## 5. Motion
- **Almost none.** The plate is still; `T.cam` drifts or pushes by a few percent over the whole scene.
- **Light changes are the events**: `light.set(t, level)` switches a window, a porch light, a lamp on or off (with a click); `light.flicker()` for a television; a clock prop turns over a minute.
- **The air lives**: mist drifts, the wet road ripples, moths circle a streetlamp.
- Figures never move.

## 6. Camera and transitions
- One frame per plate, wide and level, composed like a large-format photograph: the horizon or the back wall square to the frame, the subject off-centre, room around it.
- `T.cam(t, { x, y, z })`: `z` from 1 (the whole plate) to about 1.2; two keys per scene.
- Between plates: `trans: 'shutter'` (a beat of black, like a slide changing), `'dissolve'` (one photograph into the next), `'fade'`. Alternate shutter and dissolve.

## 7. Sound
- **Effects (`styles/tableau/sound.js`)**: a camera shutter when the plate changes (`shutter`), a breath of air on a dissolve (`air`), a light switch (`switch`), one soft note under a title (`tone`), a small tick when a figure lands (`tick`), over a low electrical hum.
- **Score (`styles/tableau/score.js`)**: a few slow piano notes with long tails, a soft pad, low strings that barely move. No pulse.

## 8. Signature moves
Pick one or two per film:
- **The only lit window**: a dark street, one window on, a silhouette in it (`windows: [{ lit: true, figure: {} }]`) — and, at the end, it goes out (`house.lights.name.set(t, 0)`).
- **The car in the road**: stopped where it should not be, door open, dome light on, headlights down the wet street, someone standing beside it.
- **The open fridge**: a kitchen lit only by it.
- **The wet street**: the whole plate mirrored in the road (`T.ground({ wet })`).
- **Light as the count**: say a number with lights — which windows are lit, how many lamps along the street.
- **The clock in the room** (`T.clock`): the time told by a prop, not a caption.
- **The beam** (`T.beam`): a shaft of light from above the frame onto one spot, unexplained. Once per film at most.

## 9. Building a plate
Draw back to front; a thing blocks the light behind it, and a light falls on what is already drawn. World units are px of a 1080-short-side frame, (0, 0) at the centre, y down.

**Outdoors**: `T.sky` → `T.treeline` → `T.ground({ top, walk, road })` (lawn, sidewalk, kerb, wet road) → `T.house`s (each with its `windows`, `door`, `porch`, `garage`) → `T.tree`, `T.pole` + `T.wires`, `T.lamp` → `T.car`, `T.trash`, `T.mailbox` → `T.figure` → a `T.glow` on the figure if it should be lit.
Sizes that look right: a door is 98 high, so a person is about 85 at the house, 115–130 at the sidewalk, 170 beside a car on the road; a streetlamp 420; a car 330–440 long.

**Indoors**: `T.room({ back, wall, floor })` → `T.window`, `T.door`, `T.picture` on the back wall → furniture standing on the floor line (`y` = the back wall's bottom edge): `T.bed`, `T.nightstand` + `T.tableLamp` + `T.clock`, `T.counter`, `T.fridge`, `T.tv`, `T.table`, `T.box` → `T.figure` → a `T.glow` to light the figure.
Sizes: with the default back wall (480 high, about 2.6 m) a person standing at the wall is about 320, a fridge 350, a counter 160, a bed 440 long, a nightstand 110.

**Light**: props return their lights (`house.lights.<name>`, `house.lights.porch`, `T.lamp()`, `car.lights.dome / head / tail`, `T.tableLamp()`, `T.fridge()`, `T.window()`, `T.tv()`, `bed.lights.phone`); `T.glow`, `T.pool`, `T.cone`, `T.beam` add more. A figure drawn after a light stands dark against it; add a `T.glow` after the figure to light its near side.

## 10. Pitfalls and self-check
- **A flat grey frame**: too many lights, or all the same colour. Turn most of them off.
- **A figure nobody can see**: it stands in the dark. Put it in a pool of light, or add a `T.glow` after it.
- **A giant**: figures take the sizes in section 9; a person as tall as a house door and a half is wrong.
- **A light that shines through a wall**: it was drawn after the wall. Draw the light first, then what should block it.
- **A white hole**: a bright source filling a large area (an open fridge close to the camera) blows out; lower its `level`.
- **Text on the subject**: captions go in the dark; keep them above `y = 330` (16:9) and at least 10% from the top.
- **Check `--check`, `--stills` and `--strip`**: every title, figure and label is in `brief.md` (a clock prop's time is registered too); look at each transition and each light change as a strip.

## 11. Variation
The look (night, dusk, dawn, interior); outdoors or indoors; which light carries the plate (window, streetlamp, car, lamp, fridge, television); wet or dry ground; how much mist (`T.scene(…, { mist })`); shutter or dissolve between plates; one street revisited at the end with a light changed, or six different places.

## 12. API quick reference
```js
const T = PROMO.tableau(F, { look: 'night', seed: 'my-film' });      // looks: night | dusk | dawn | interior

// a street
T.sky({ horizon: 90, stars: 0.5 });
T.treeline({ y: 96, h: 150 });
T.ground({ top: 150, walk: 292, road: 346 });
const home = T.house({ x: -60, y: 168, w: 380, h: 250, roof: 'gable', color: '#aeb5b0', door: { x: -90 }, porch: { level: 0.45 },
  windows: [{ x: 70, y: 96 }, { x: 80, y: 200, w: 62, h: 70, lit: true, name: 'bedroom', color: 'warm', figure: {} }] });
T.tree({ x: -330, y: 240, h: 420, kind: 'bare' });
const pole = T.pole({ x: 820, y: 300, h: 560 }); T.wires({ from: [-T.HW - 40, pole.y + 40], to: pole.top });
const lamp = T.lamp({ x: 250, y: 300, h: 420, arm: -1 });
const car = T.car({ x: -150, y: 430, len: 440, door: true, dome: {}, head: { reach: 700 }, tail: {} });
T.trash({ x: 300, y: 312, bags: 5 }); T.mailbox({ x: 60, y: 300 });
T.figure({ x: 215, y: 448, h: 178, pose: 'stand', facing: 'left', clothes: 'coat' });   // clothes: gown | robe | pajamas | tee | coat
T.glow({ x: 150, y: 330, r: 240, color: 'warm', a: 0.55 });                              // light the figure

// a room
T.scene('bedroom', { at: t, look: 'interior', trans: 'shutter' });                      // trans: 'dissolve' | 'shutter' | 'fade'
T.room({ back: [-600, -330, 600, 150], wall: '#8f9e98', floor: 'wood' });               // floor: wood | carpet | lino
T.window({ x: -330, y: -110, w: 220, h: 260, curtains: 'open' });
const bed = T.bed({ x: 250, y: 150, w: 450, h: 108, head: 1 });                         // figure: true, phone: true → bed.lights.phone
const ns = T.nightstand({ x: -60, y: 150 });
const lampB = T.tableLamp({ x: -82, y: ns.top, h: 100 });
T.clock({ x: -28, y: ns.top, w: 74, time: (t) => (t < t1 ? '03:12' : '03:13') });       // kind: 'wall' for a wall clock
T.figure({ x: 150, y: 168, h: 330, pose: 'sit', seat: 168 - bed.top, clothes: 'pajamas' });
const fridge = T.fridge({ x: 80, y: 160, w: 190, h: 350, open: true });
T.counter({ x0: -620, x1: -70, y: 160 }); T.table({ x: -400, y: 400 }); T.tv({ x: 0, y: 60 }); T.picture({ x: 330, y: -190 }); T.box({ x: 300, y: bed.top, w: 62, h: 26 });

// light over time
home.lights.bedroom.set(t, 0, 0.12);       // off at t (level, ease in seconds)
lamp.set(t, 0.25, 0.6); T.tv({…}).flicker(0.35, 7);
T.cone({ from: [x, y], to: [x, y], w0, w1, color }); T.pool({ x, y, rx, ry }); T.beam({ x, y, w });

// camera and information
T.cam(t1, { x: 0, y: 0, z: 1 }); T.cam(t2, { x: 20, y: -60, z: 1.12 });
T.title('凌晨 2:00', { y: -330, size: 92, sub: '熬 夜 的 账', at, until });
T.caption({ big: '4.2 倍', text: '感冒的几率', sub: '出处', x: -820, y: -310, at, until });
T.label('唯一亮着的窗', { to: [20, -32], dx: 120, dy: -86, at, until });
```
`T.L(landscape, portrait, square)` picks a value by aspect; `T.HW` / `T.HH` are half the frame's width and height in world units.

## 13. Not supported yet
- Quick mode (`--quick` / `PROMO.film`): hand-written only.
- Photos, screenshots and video in the plate.
- Figures that move, turn or hold things; faces; more than standing and sitting (the bed has its own lying figure).
- Rooms seen at an angle (the back wall always faces the camera); houses seen from the side.
- Changing the look within a scene (night to dawn on one plate).
- Portrait: the props lay out for a wide frame; a 9:16 plate needs its own composition with `T.L`.
- Needs WebGL2 (any current Chrome with hardware acceleration).
