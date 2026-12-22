# Blue-green landscape (青绿山水, `qinglu`)

> Relative paths in this file (`scripts/…`, `references/…`, `runtime/…`) are relative to bb-video's `promo/` folder.

A Tang blue-green landscape on old silk: azurite and malachite peaks over bare ochre rock, fine ink contours, curled white clouds, halls with deep eaves, riders and people in brush line. The picture is a place. The camera can stand outside the flat, brocade-mounted painting and then ride into it, down to the bridge where the party is crossing. Each part of the story gets its own set: a walled capital, a map with real coordinates, a plank road on a cliff, a chain of beacons, a hall. At night the same silk is dyed indigo and every ink line turns to gold.

Runtime: `runtime/qinglu.js` (`await PROMO.qinglu(F, opt)`; Three.js through the page's import map, WebGL2). Sets are real geometry; one post pass turns them into pigment and ink; labels and brush lines are drawn on a canvas over the picture. New project:
- narrated explainer (the usual case): `node explainer/scripts/new.mjs <dir> --style qinglu`;
- promo on the beat: `node scripts/new.mjs <dir> --style qinglu`.

Starter pages: `styles/qinglu/explain.html` (narrated) and `styles/qinglu/index.html` (on the beat).

## 1. When to use
- **Chinese history and culture told as a story**, with people, places and a route: events, reigns, journeys, wars, a road or a trade, the life of a poet or an official.
- **Paintings, relics, poems and allusions**: what is in the picture, who made it, where the line comes from.
- **Museums, heritage towns, cultural tourism, and brands with a Chinese past**: tea, silk, porcelain, wine, crafts.
- **With changes:** geography and traditional crafts (use the map and custom sets); dynasties other than Tang (redraw clothes, buildings and arms: see section 13).
- **Less suited:**
  - software, AI, finance and dense data (`launch`, `swiss`, `isometric`);
  - loud sales ads, or anything under about 30 s that has to hit at once;
  - current news, medicine, or other subjects where an antique look would mislead;
  - a story carried by faces and dialogue (`ink`, `shadow`, `whiteboard`): people here are small and seen from a distance.

**It does not need a real painting.** By default tell the story directly, inside the style. Opening or closing on a real painting (`Q.painting`) is an option for films that are about that painting, and only with a high-resolution image you may legally use.

## 2. What it is (and isn't)
- **A narrated explainer in a painted world.** The voice explains and the picture shows the place, the people and the route being talked about. A silent film of vertical inscriptions is not this style.
- **One place per idea.** The set changes when the subject does. The camera moves inside a set while one idea is being explained.
- **Mineral colour over warm ground**: blue and green on the upper slopes, bare ochre at the foot, silk weave through everything. Ink lines are thin.
- **Not `ink`**: that style is monochrome wash and empty paper; this one is full, coloured and spatial. **Not `hudson`**: no haze-lit oil depth, no golden-hour sun. **Not `popup`**: nothing is cut paper.
- **Never** neon cyan-and-gold "guochao" gloss, glowing particles, dragons and lanterns as filler, or UI panels floating in the landscape.

## 3. Colour
- **Day**: azurite blue, malachite green, ochre, silk gold. The runtime balances them; there is no palette to choose.
- **Night** (`night: 1`, or keys that dye the silk during a shot): indigo silk, gold line, warm light only from fires and lamps (`lamp`). Use it for night, danger, or a part of the map that has been lost.
- **Vermilion is for the one thing that matters**: the main person's robe, the red slip, the route, the seal. One red person in a group is found at once.
- Give the main person the brightest robe through `cast` or `people`, and keep everyone else muted.

## 4. Type
- Brush lettering for slips and large words (`Ma Shan Zheng`; `Cormorant Garamond` for Latin), `Noto Serif SC` for captions. Change the brush face with `opt.font`.
- **`slip`** is the label: ink on a pale silk slip, one or two short columns. Chinese runs in columns from the right; other scripts run in lines. With `to` it is pinned to the thing it names and follows it.
- Slips name things: a person, a place, a date, a number with its unit. Keep a column to about seven characters. The sentence belongs to the voice and the captions.
- **`write`** puts large characters straight on the picture: a film title or a closing word, once or twice per film. **`seal`** is the last mark.

## 5. Motion
- The world moves by itself: riders walk, clouds drift, water runs, fires burn. The party keeps moving unless `go` holds it.
- Slips unroll, brush lines are drawn from their first point, seals are pressed.
- Tie each slip to the word that names it (`F.T.word('l3', 'word')`), and leave it on screen for at least 1.5 s.
- **Every horse in view has a rider.** A riderless horse reads as a mistake, so there are none in the cast.

## 6. Camera and transitions
- A shot is a set plus camera keys: `cam: [[t, 'view'], [t, 'view']]`. Named views are framed for both 16:9 and 9:16. After the last key the camera keeps creeping, so a held shot is never dead.
- Two or three keys per shot, 3–6 s apart. Start wide to say where we are, then go to the thing.
- **`valley.enter`** goes from the mounted painting into the valley in one move, and **`valley.leave`** flattens it back. Use each at most once.
- **`city.arrive`** starts straight above the grid, drops into the streets while the city rises, and ends at the great hall.
- Scene change: a wet wash runs across the silk (`dir`, about 1 s). Start the shot 0.7–0.8 s before its line, and vary `dir`.

## 7. Sound
- **Effects (`styles/qinglu/sound.js`)**: a painter's desk (silk, brush, ink, a seal on stone) and sounds from inside the picture (hooves, footsteps, fire, timber). The runtime triggers them; `hooves: false` on a shot keeps it quiet.
- **Score (`styles/qinglu/score.js`)**: qin, flute, a little pipa, low strings and drum in a pentatonic minor, stepping behind the voice. It follows `F.section(start, energy, { name })`: 1 calm, 2 story, 3 danger. In a narrated film give each chapter one section instead of `energy` on every shot.

## 8. Signature moves
Pick two or three per film:
- **Into the picture** (`valley.enter`): the mounted painting, then the bridge.
- **The city as a chessboard** (`city.arrive`): the plan first, then the place.
- **The map that goes dark**: `night` is how far the dye has crossed the frame. Keys such as `[[t, 0], [t + 4, 0.55]]` with a `dyeDir` turn lost ground to indigo while the arrow advances.
- **The silk is dyed** (`night` keys): day becomes night in one shot.
- **Beacons**: the news arrives tower by tower.
- **People as units** (`Q.ranks`): "one in seven" is seven soldiers in forty-nine, changing to dark armour and stepping aside.
- **How it was built** (`Q.road`): three slips on the hole, the beam and the plank.

## 9. Telling the story
1. **Open on a question**, on screen within about 8 s: who is this, and what are they doing here? The valley opening suits a person on a road.
2. **Then the place and the time**: the city, or the map with one date slip.
3. **One set per turn of the story**, chosen by what the line says: route → `map`; size of a city → `city`; crowd or proportion → `ranks`; decision or audience → `hall` (`palace`); meal, inn or home → `hall` (`house`); hard road → `road`; defence or ambush → `pass`; signal or waiting → `beacons`; leaving in secret → `gate`.
4. **Close where it began.** The question gets its answer and the picture closes flat, or the camera stays with the road.

A 2–3 minute film usually wants 6–9 sets and 20–35 shots; a one-minute film 4–5 sets. Do not visit all of them because they exist. When a line needs a place the ready sets lack (a dock, a workshop, a kiln), build it with `Q.stage`.

**History is checked before it is drawn.** Dates, distances, numbers and quotations go into `brief.md` with their sources. Mark legend and dispute as such in the narration. The map is schematic: today's rivers and coast, no borders. The lower Yellow River has moved many times; pass your own path when it matters. Do not label a modern border or claim one.

Portrait (9:16): use the named views, and give free slips two positions with `Q.L(landscape, portrait)`.

## 10. Pitfalls and self-check
- **A slip points at nothing**: the camera has moved on. Set `until`, or pin it to something in every key. `--check` reports pins outside the frame, overlapping slips and slips that leave too soon.
- **A slip covers the face it names**: pins from `party.at(k)` sit above the head; push the slip away with `dx` / `dy`.
- **A tree or a hill in front of the person**: with a custom camera, look at stills at both ends of the move and in the middle.
- **Text low in the frame** runs into the captions. Slips are kept above them; `write` and `seal` are not.
- **`until` past the shot** does nothing: marks leave with their shot.
- **Anachronism**: check clothes, chairs, buildings and arms against the period.
- **Missing characters**: the brush face lacks some rare characters. Look at every still that has text.
- Three.js and the fonts come from a CDN: "could not load three" is usually the network. Run it again.
- Look at stills of every shot and a `--strip` of each camera move, including the last half second before every wash.

## 11. Variation
The seed (every valley, cliff and grove changes with it); day, night or a dye between them; who is on the road and what they wear; which sets appear and in what order; opening inside the picture, on the map or on a beacon at night rather than on the mount; custom sets with `Q.stage`. If two films both start with `valley.enter`, change one.

## 12. API quick reference
```js
const Q = await PROMO.qinglu(F, { seed: 'my-film',
  cast: { envoy: { robe: '#b3341f', coat: '#6d4a30', mane: '#2b1c12' } },             // riders of your own
  people: { cook: { robe: '#8a6a44', hat: 'cloth' } } });        // standing people of your own

// a shot: one set, camera keys, and marks tied to the voice
const v = Q.valley({ party: ['guard', 'envoy', 'lady', 'trader'], hero: 1 });
Q.shot({ set: v, at: 0, cam: v.enter({ at: 1.8, dur: 6.8, to: 'bridge' }) })
  .slip(['使者', '往西去'], { at: 5, until: 8, to: v.party.at(1) });

const m = Q.map({ places: { a: { at: [108.94, 34.27], size: 3.2 }, b: [104.07, 30.66] } });
Q.shot({ set: m, at: 9, cam: [[9, m.over('a', 34)], [13, 'all']], dir: [0.2, 1] })
  .slip('长安', { at: 9.8, to: m.at('a') })
  .brush(m.route(['a', [107.2, 33.6], 'b']), { at: 11, dur: 2.5, arrow: true, red: true })
  .slip('成都', { at: 13.2, to: m.at('b'), red: true });
```
**Units.** World: a person is about 2 high, y is up, the camera looks toward −z. Overlay: the frame's short side is 1080 (1920 × 1080 or 1080 × 1920), origin at the top left.

**`Q.shot({ set, at, cam, … })`** — `cam`: `[[t, 'view' | [px, py, pz, lookX, lookY, lookZ, fov]], …]` or a function; `wash` (seconds, 1), `dir` ([x, y] of the wash), `night` (0–1, how far the dye has crossed the frame; `[[t, 0], [t, 1]]`, or a function), `dyeDir` (which way it crosses, `[-1, 0.15]` = from the right), `lamp`, `vol`, `fog`, `energy` + `name` (opens a music section), `hooves: false`. All marks return the shot, so they chain:

| mark | options |
|---|---|
| `.slip(columns, o)` | `at`, `until`, `to` (`[x, y, z]` or a function such as `party.at(k)`), `dx`, `dy`, `x`, `y`, `red`, `size`, `size2` |
| `.brush(points, o)` | points in the set `[x, y, z]` or on the frame `[x, y]`; `at`, `until`, `dur`, `arrow`, `dash`, `red`, `w`, `part` (0–1: stop short) |
| `.ring(to, o)` | `at`, `until`, `rx`, `ry`, `red` |
| `.write(text, o)` | `at`, `until`, `x`, `y`, `size`, `vertical`, `red` |
| `.seal(text, o)` | `at`, `x`, `y`, `size` |

**Sets** (the camera may also use raw coordinates; `set.at.<name>` are points to pin slips to):

| set | options | views | points |
|---|---|---|---|
| `Q.valley` | `party`, `hero`, `go`, `start`, `speed`, `bridge: false`, `mount: false` | `bridge` `riders` `arrive` `river` `wide`; `.enter({ at, dur, to, detail })`, `.leave({ at, dur, from })` | `bridge` `temple` `peak`, `party.at(k)` |
| `Q.city` | – | `top` `over` `streets` `hall` `gate` `palace`; `.arrive({ at, dur, build })` | `hall` `palace` `gate` `market` `westMarket` `pagoda` `wards` |
| `Q.map` | `places: { name: [lon, lat] \| { at, size, kind: 'city' \| 'pass' \| 'hall' } }`, `rivers`, `ranges`, `sea`, `center`, `scale` | `all`, `.over(place, distance, tilt)` | `.at(place)`, `.route([place \| [lon, lat], …])` |
| `Q.road` | `party`, `go`, `start`, `speed`, `hero` | `close` `side` `wide` `below` | `hole` `beam` `plank`, `party.at(k)` |
| `Q.pass` | `party`, `go`, `start`, `speed`, `gap`, `ambush` | `high` `inside` `front` `outside` | `river` `mountain` `fort` `road` |
| `Q.beacons` | `lit: { at, step, until }` or a function, `watcher` | `ridge` `terrace` `near` `high` | `at(i)`: fires 0–7, far to near; 4 is near the middle |
| `Q.gate` | `party`, `lamps`, `town`, `go`, `start`, `speed` (night) | `front` `near` `rise` `over` | `gate` `arch` |
| `Q.hall` | `kind: 'palace'`: `doors` (the second they open), `officials`; `kind: 'house'` (default): `people`, `tree` | palace `front` `low` `doors`; house `front` `people` `near` `high` | `doors` `roof`; `hall` `door` `tree`, `folk.at(k)` |
| `Q.ranks` | `n`, `cols`; `.turn(count, { at, step, apart })`, `.fall(count, { at })` | `front` `low` | `left` `right` |
| `Q.blank` | – (bare silk for a title) | `front` | – |
| `await Q.painting(src, { credit })` | a real painting; camera keys are `[t, [zoom, px, py]]`, points `[px, py, 0]` (0–1 from the top left) | `whole` | – |

`PROMO.qinglu.CHINA` holds the map's rivers (`yellow` `wei` `jialing` `yangtze` `huai` `han` `pearl`), ranges and coast, accurate to about a quarter of a degree. Pass `rivers` or `ranges` to choose or replace them.

**Riders** (`party`): `emperor` `guard` `lady` `hood` `groom` `scholar` `monk` `trader` `pale`. `go: [[t, distance], …]` moves the first rider; equal distances make the party stand still.
**People** (`people`): `emperor` `official` `clerk` `scholar` `lady` `monk` `elder` `villager` `farmer` `child` `trader` `soldier` `guard`. Each is `{ who, x, z, face: 'left' | 'right', back, size, pose: 'stand' | [[t, pose], …], move: [[t, x, z], …], look }`; poses `stand` `offer` `bowl` `eat` `bow`.

**A set of your own** (all solid things first, then the ground and what stands on it):
```js
const s = Q.stage({ seed: 3, views: { front: [0, 3, 14, 0, 2.4, -6, 40] } });
s.peak(-14, -26, 4, 20, 0.8); s.peak(16, -30, 5, 24, 0.3);       // x, z, radius, height, blue 0–1
s.hall(0, 0, -7, 9, 5);                                          // x, y, z, width, depth
s.ground({ clear: [0, 0, 9, 5], road: [3, 1.4], water: [9, 2] });              // clear [x, z, rx, rz], road / water [z, half width]
s.trees([[-6, -3, 4, 'pine'], [7, -4, 3.4, 'blossom']]); s.pines(); s.clouds([[-10, 12, -24, 12]]);
s.folk = s.people([{ who: 'elder', x: -1, face: 'right' }, { who: 'child', x: 0.4 }]);
s.party = s.riders(['scholar', 'groom'], { path: (d) => [d - 8, 0, 3], speed: 0.6 });
Q.shot({ set: s, at: 20, cam: 'front' }).slip('老人', { at: 21, to: s.folk.at(0) });
```
Also `s.box`, `s.blade` (a single slab of rock), `s.roof`, `s.glow`, `s.sprites`. Helpers: `Q.L(landscape, portrait, square)`, `Q.track(keys)`, `Q.fade({ in, out })`.

## 13. Not supported yet
- Quick mode (`--quick` / `PROMO.film`): hand-written only.
- Clothes, buildings and arms of dynasties other than Tang are not built in: change colours and hats through `cast` / `people`, and draw the rest.
- Close-ups of faces, expressions and lip-sync. Standing people glide with a small step when they move; their legs are not animated.
- Photos, screenshots and video inside the landscape; charts beyond ranks, maps and routes.
- Chinese map data only.
- Needs WebGL2, and a network connection for Three.js and the fonts.
