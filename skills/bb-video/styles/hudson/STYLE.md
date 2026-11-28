# Hudson River School luminous landscape (哈德逊河画派, `hudson`)

> Relative paths in this file (`scripts/…`, `references/…`, `runtime/…`) are relative to bb-video's `promo/` folder.

A 19th-century American wilderness panorama in smooth oil glazes: a low sun veiled in haze, ridge behind ridge fading paler and bluer into the distance, light rays caught in the valley air, a mirror lake with a path of glitter, a dark detailed foreground of framing pines, a blasted tree and rocks, and one tiny figure for scale. Fine canvas weave, a few age cracks and amber varnish lie over the paint; around it is a gilt frame on a burgundy museum wall, and the camera walks from one framed canvas to the next. Depth is the subject: every painting is built in layers, and the air between the layers is something the film can thicken, thin, tint or take away.

Runtime: `runtime/hudson.js` (`PROMO.hudson(F, opt)`; WebGL2, no libraries). The landscape — sky, clouds, rays, up to 8 terrain layers, air, water — is one fragment shader; trees, rocks and figures are painted once in Canvas 2D and composited as depth-sorted textures; a last pass adds the paint surface, the frame and the wall. New project:
- narrated explainer (the usual case): `node explainer/scripts/new.mjs <dir> --style hudson`;
- promo on the beat: `node scripts/new.mjs <dir> --style hudson`.

Starter pages: `styles/hudson/explain.html` (narrated, hand-written) and `styles/hudson/index.html` (on the beat).

## 1. When to use
- **The natural world at the scale of a landscape**: light and weather, air and sky, mountains, rivers, lakes, forests, seasons, geology, national parks and conservation.
- **Anything whose story is depth, distance or time of day**: how far, how high, what lies behind what; the same place at noon, sunset, dusk and night.
- **Journeys and exploration, and history told through a place**: expeditions, frontiers, a valley before and after.
- **Reflective, unhurried pieces** and brand films that want grandeur and calm rather than punch: outdoors and travel, wine and spirits, heritage, finance or insurance told as "the long view".
- **Less suited:**
  - close-up subjects and anything with an inside (`cutaway`), real screens and UI (`launch`, `toy3d`);
  - dense tables, filings and rankings (`swiss`, `dossier`);
  - stories carried by named characters and dialogue (`whiteboard`, `ink`, `shadow`) — the figures here are tiny, anonymous and seen from behind;
  - fast, loud or comic subjects: nothing in this style moves quickly.

## 2. What it is (and isn't)
- **A deep space made of layers and air.** At least three terrain layers (near, middle, far) and usually six or seven; each one is paler, bluer and softer than the one in front. If the far range is as dark as the near one, it is not this style (unless the film is taking the air away on purpose).
- **Luminous, not bright.** One light source, low and veiled; the brightest thing is the sky around the sun, and the light reaches the eye through haze. The foreground is the darkest part of the picture.
- **Smooth finish.** Glazes and soft edges, no visible impasto.
- **Not `impressionist`**: that style is thick broken-colour dabs and the moment's light on one motif; this one is blended glazes, deep space and a composed panorama. **Not `watercolour`**: no bare paper, no washes. **Not `trailer`**: painted, calm, no letterbox, no cuts.
- **Never** flat poster bands of colour, black outlines, a clear cloudless sky edge to edge, a centred symmetrical composition, or more than a few tiny figures. Never copy an existing painting: compositions are the film's own.

## 3. Colour
Light is a preset for a whole hour of the day (`H.sky({ light })`, `H.scene(…, { light })`, `H.light(t, …)`). Each one sets the sky, the sun, the tint of lit and shaded ground and the colour of the air:
- `golden` (default): late afternoon — gold-cream horizon, soft blue above, warm lit faces, blue-grey distance;
- `noon`: a clear luminist day — blue sky, white light, pale blue distance;
- `dawn`: pink-cream mist;
- `sunset`: orange horizon, violet distance, glowing cloud undersides;
- `dusk`: the sun gone, crimson clouds over a teal-violet sky, first stars;
- `storm`: slate clouds with one break of light;
- `night`: moonlight, stars, blue-silver;
- `vacuum`: no air at all (the Moon) — black sky, hard white sun, nothing between the eye and the far ridge.

A light can be adjusted in place: `{ base: 'noon', haze: '#a6c2e3', key: '#fff0d4', glow: 0.55 }`.

Ground materials (`H.range({ mat })`): `forest`, `autumn`, `meadow`, `rock`, `earth`, `moon`, or `colors: [tone, tone, accent, amount]`. A layer's colour is what the ground is; what the eye sees is that colour through the air at the layer's `depth`. Keep the palette to greens, earths and rock; let the air and the light do the rest. Autumn foliage is the style's one loud colour — use it in the near and middle distance only.

The wall: `opt.wall` = `'burgundy'` (default), `'green'`, `'slate'` or a hex colour.

## 4. Type
- **Engraved capitals** (`Cinzel`) for titles, wall-label headings and small-caps tags; **an old-style serif** (`Libre Caslon Text`, italic for labels) for everything else; `Noto Serif SC` for Chinese. All text is warm cream with a dark halo when it sits on the painting, and dark on cream when it sits on a wall label.
- `H.title`: capitals that settle from wide tracking, a hairline rule, an italic line under it.
- `H.note`: a naturalist's label — a small ring on the thing, a hairline leader, italic text, an optional small-caps tag.
- `H.measure`: a surveyor's sight line — dashes, end ticks, a small-caps figure.
- `H.card`: a museum wall label beside the frame. `H.plate`: a brass plate under the frame.
- Text is sparse: a painting carries one title or two or three labels at a time. Keep `H.note` at its default size or larger (smaller is unreadable on a phone).

## 5. Motion
- **Slow.** Clouds drift, mist moves in the valleys, water ripples, trees sway a little, a flock crosses the sky, a canoe drifts. Nothing snaps.
- **The canvas is painted** (`H.paintIn`): it begins as an umber underpainting; colour is glazed over it stroke by stroke, sky first and then range by range to the foreground (`order: 'near'` goes the other way), trees grow from the ground up, and the light comes up last.
- **Time passes in one picture**: `H.light(t, …)` turns the hour, `H.sun(t, [x, y])` moves the sun, `H.air(t, amount)` thickens or thins the haze (0 = none, 1 = normal, 2 = heavy), `H.rays(t, amount)` brings the light rays up.
- **Information arrives quietly**: a ring pops and its leader draws; a sight line runs out to the far ridge; colour chips are brushed on one after another.

## 6. Camera and transitions
- **The painting's own camera** (`H.cam(t, { x, y, z })`) is a real push-in: near layers slide and grow more than far ones, so the picture opens in depth. Keep `z` between 1 and about 1.2 and moves long (several seconds). A push moves foreground trees outwards: check the last frame still has its framing trees.
- **The gallery camera** (`H.wall(t, { x, y, z })`) steps back from the canvas: `z < 1` shows the gilt frame and the wall (0.6 leaves room beside the frame for a wall label).
- **Scene change = a walk along the wall** (`H.scene(name, { trans: 'gallery' })`, about 2 s): the camera pulls back, the next frame slides in, and it steps into the new canvas. `trans: 'dissolve'` lets the next painting soak through the same frame instead (the same place at another hour or season).
- Open on the framed canvas being painted, then step through the frame; return to the frame for the ending when there is time.

## 7. Sound
- **Effects (`styles/hudson/sound.js`)**: a quiet picture gallery — bristle on canvas (`brush`), a breath of air when the light or the haze changes (`glaze`), a steel nib for labels (`nib`), footsteps on a wooden floor between frames (`steps`), a brass tick for plates and wall labels (`plate`), a glass chime when the light comes up (`chime`).
- **Score (`styles/hudson/score.js`)**: a slow pastoral in E-flat — warm strings, a distant horn call, sparse piano; it steps behind the voice and comes up in the gallery walks and the ending.

## 8. Signature moves
Pick one or two per film:
- **Air as a dial** (`H.air`): take the air out of a painting and every ridge turns equally dark and sharp (with `H.light(t, 'vacuum')` the sky goes black); put it back and the depth returns.
- **Painted before your eyes** (`H.paintIn`): underpainting to finished canvas, in the frame on the wall.
- **One canvas, a whole day** (`H.light` keys): noon to golden to sunset to dusk without a cut.
- **The gallery walk**: each idea is its own framed painting; the wall label beside it (`H.card`) carries the definition, the date or the list.
- **Matching chips** (`H.swatches` + `H.hazed`): colour chips computed from the painting's own air and light, so the diagram and the picture agree.
- **The tiny figure**: a wanderer with a staff, or a painter at an easel, a few dozen pixels tall — and a sight line from them to the far ridge (`H.measure`).

## 9. Composition
A painting is built far to near; call the components in that order.
1. **Sky** (`H.sky`): put the sun low and off-centre, often just behind a notch in the far range (`peak: { h: negative }` cuts one). `clouds` 0.4–0.6 for evening bars lit from below; `rays` 0.5–0.8 only when something partly hides the sun.
2. **Far ranges** (depth 0.8–0.97): `kind: 'peaks'` with `mat: 'rock'` (add `snow`) for alpine drama, `'hills'` for old rounded mountains. Give one range a dominant summit with `peak: { x, w, h }`, off-centre.
3. **Middle ranges** (depth 0.45–0.75): two or three overlapping `'hills'`, each lower in the frame than the one behind.
4. **Water** (`H.water`): optional; everything added before it is mirrored, every range after it stands in front as the near shore.
5. **Near ranges** (depth 0.12–0.35): `kind: 'forest'` — a tree-top skyline.
6. **Foreground** (depth 0.02–0.05): a dark ledge, raised on one side with `peak` so the figure has somewhere to stand.
7. **Staffage** on the foreground handle (`{ on: layer, x }`): a tall pine or two on one edge and a broadleaf on the other (the framing trees), a dead tree, rocks, bushes, one figure; a deer on the shore, a canoe on the lake, a flock in the sky.

Ridge lines should step down the frame from far to near and never run parallel across the whole width. Leave the upper third to the sky.

Portrait (9:16): the same layers; give `x` values with `H.L(landscape, portrait)`, stand the framing trees at about ±400 and lower the foreground (`y` around 760).

## 10. Pitfalls and self-check
- **Captions own the strip under the frame.** In a narrated film the brass plate (`H.plate`) sits where the captions are: use a wall label beside the frame (`H.card` with `H.wall(t, { x: 385, y: 70, z: 0.6 })`) or a title on the canvas instead. Keep labels and chips above `y = 330` (16:9).
- **Flat bands**: if the ranges read as stacked strips, give them different `amp` and `freq`, add a `peak`, and check the air (`air` near 1, far layers at depth > 0.8).
- **Too much haze**: a far range that vanishes into the sky needs less `air` or a smaller `mist`.
- **Sprites hanging in the air**: stand them on a layer with `on:`; a `y` typed by hand will not follow the ridge.
- **A lone ray**: with the sun in open sky, `rays` shows single beams; keep it at 0 until the moment light is the subject.
- **The push-in loses the frame**: check the last frame of every `H.cam` move for the framing trees.
- **Check `--check`, `--stills` and `--strip`**: every title, label, chip and wall-label line is in `brief.md`; look at the paint-in and every gallery walk as a strip.

## 11. Variation
Light (eight presets and adjusted ones); terrain (alpine peaks with snow, rounded forested hills, a lake or none, an airless moonscape); season (`forest` / `autumn`); the wall colour; the paint-in order; whether scenes change by gallery walk or by dissolve; how many paintings the film hangs (one long canvas that changes through the day, or a wall of four).

## 12. API quick reference
```js
const H = PROMO.hudson(F, { light: 'golden', seed: 'my-film', wall: 'burgundy' });

// paint, far to near
H.sky({ sun: [-250, 20], clouds: 0.55, cirrus: 0.3, rays: 0.7, horizon: 70 });
H.range({ y: 20, amp: 150, depth: 0.96, kind: 'peaks', mat: 'rock', snow: -40, peak: { x: 420, w: 340, h: 190 } });
H.range({ y: 160, amp: 90, depth: 0.7, kind: 'hills', mat: 'forest' });
H.water({ y: 262 });
const shore = H.range({ y: 345, amp: 50, depth: 0.3, kind: 'forest', mat: 'autumn' });
const fg = H.range({ y: 505, amp: 30, depth: 0.03, kind: 'hills', mat: 'earth', peak: { x: -580, w: 460, h: 100 } });
H.tree({ on: fg, x: -850, h: 880, kind: 'pine' });           // 'pine' | 'broadleaf' | 'birch' | 'dead' | 'bush'; autumn: true
H.rocks({ on: fg, x: -640, h: 84 });
H.figure({ on: fg, x: -440, h: 74, kind: 'painter' });       // 'wanderer' | 'painter' | 'pair'
H.deer({ on: shore, x: 250 }); H.canoe({ x: 60, y: 300 }); H.birds({ x: -60, y: -210, n: 7 });
H.falls({ x: 300, y: 40, w: 60, h: 320, depth: 0.5 });       // a waterfall
H.paintIn({ at: 0.1, dur: 3.3 });                            // order: 'near' glazes the foreground first

// time
H.light(t1, 'golden'); H.light(t2, 'sunset');                // the hour turns between the two keys
H.air(t1, 1); H.air(t2, 0);                                  // the haze thins to nothing
H.rays(t, 0.8); H.sun(t, [x, y]);
H.cam(t1, { z: 1 }); H.cam(t2, { x: 40, y: -8, z: 1.15 });   // push in, with parallax
H.wall(0, { x: 385, y: 70, z: 0.6 }); H.wall(4.7, { z: 1 }); // from the framed canvas into the picture

// information
H.title('TITLE', { y: -335, size: 56, sub: 'one line', at, until });
H.note('pale blue', { sub: 'FAR', to: [430, far.yAt(430) + 16], depth: 0.95, dx: 100, dy: -78, at, until });
H.measure({ from: [x, y], to: [x, y], fromDepth: 0.03, toDepth: 0.95, label: 'THE AIR BETWEEN', at, until });
H.swatches({ x: 150, y: -300, items: [['NEAR', (t) => H.hazed('#3b5a2c', 0.14, t), 'a little air'], …], ats: [t1, t2, t3] });
H.card({ x: 1470, y: -40, w: 760, size: 78, textSize: 46, title: 'AERIAL PERSPECTIVE', lines: ['…', '…'], at, until });
H.plate('TITLE', { sub: 'one line', at, until });            // under the frame: films without captions

// a new painting further along the wall
H.scene('moon', { at: t, trans: 'gallery', dur: 2.1, light: 'vacuum', air: 0 });
```
`layer.yAt(x)` is the y of a layer's skyline at x (the same arithmetic as the shader). `H.L(landscape, portrait, square)` picks a value by aspect. World units: 1 unit = 1 px of a 1080-short-side frame; (0, 0) is the centre of the painting, y grows downward. `depth` runs from 0 (here) to 1 (the far distance).

## 13. Not supported yet
- Quick mode (`--quick` / `PROMO.film`): hand-written only.
- Photos, screenshots and video inside the painting.
- Buildings, ships and animals other than deer and birds; figures seen close up.
- Reflections of sprites in the water (the canoe carries its own shadow; trees on the near shore are not mirrored).
- Needs WebGL2 (any current Chrome with hardware acceleration).
