# Gilded Tarot Domino (塔罗多米诺, `tarot`)

> Relative paths in this file (`scripts/…`, `references/…`, `runtime/…`) are relative to bb-video's `promo/` folder.

Thick gilt-edged Tarot cards, drawn in code, standing on a mirror-dark velvet table with an inlaid golden astrolabe, candles and a starred sky. One card is tipped and the whole story knocks itself down: runs and curves, a gate that forks into lanes, a spiral that counts, one last card that hangs on the edge — then every card leaves the floor and comes back as a figure. Every contact lands on the beat and sounds like a mallet note.

Runtime: `runtime/tarot.js` (`await PROMO.tarot(F, opt)`; Three.js 0.170 with bloom and a mirror floor). The page needs the import map for `three` and `three/addons/` (copy it from `styles/tarot/index.html`). New project:
- promo on the beat (the primary case): `node scripts/new.mjs <dir> --style tarot`;
- narrated explainer: `node explainer/scripts/new.mjs <dir> --style tarot`.

Starter pages: `styles/tarot/index.html` and `styles/tarot/grow.html` (both on the beat) and `styles/tarot/explain.html` (narrated). They show how the parts fit together; **do not ship their shape**. Each film designs its own path, fork, figure and camera.

## Two shapes
`new.mjs` writes `index.html`. For the second shape, copy `styles/tarot/grow.html` over the project's `index.html` and replace `__TITLE__`.

| | `index.html`: it counts up | `grow.html`: it adds up |
|---|---|---|
| Middle | heroes → a fork into lanes → a counted spiral | real work on the cards → a hero → a straight avenue with a ticker → a collector plate → each card bigger than the last |
| Drop | the last card hangs; every card leaves the floor and builds a letter or a figure, then flips to show pictures | a giant card hangs, slams down, and its blast clears the table so the product's own page lies open, then rises to the camera |
| Suits | a collection (N styles, N integrations), a name or initial to build | a product with good screenshots, a community or platform, "small things add up to this" |

## 0. Safety
- **Original engravings only.** Never copy a commercial deck's artwork, characters or trade dress; the emblems are original linework drawn in code.
- **No fortune-telling claims** about real people. The cards are a metaphor for steps, features, choices or chapters.

## 1. When to use
- **"You do one thing, the rest follows"**: automation, pipelines, agent tools, launches where one choice sets everything off.
- Sequences and chains of cause and effect; a collection counted out (N styles, N integrations); a fork into parallel outputs.
- **Less suited:** real UI walkthroughs with a cursor (`launch`, `toy3d`; a screenshot can sit on a card, but it is read for a second, not operated); dense tables and filings (`swiss`, `dossier`); slapstick (`goldenage`, `rubberhose`).

## 2. What it is (and isn't)
- **Real domino physics, solved, never keyframed.** You place cards and say at which beat each one is struck. The angle of every card on every frame is solved: its own free fall, or the first angle at which its box would touch a card ahead of it. Cards rest on, push and carry each other around curves and across lanes.
- **No clipping.** `--check` re-tests every pair of cards and the camera on every frame and reports overlaps (穿模), cards that never reach their target and cards that touch something else first. These are errors or warnings to fix by moving cards, never to ignore.
- **Not a card table.** Nothing is dealt or flipped on a flat 2D desk; the camera is inside the run.
- **Not `popup`** (paper diorama, daylight), **not `monolith`** (one colossal object in fog).

## 3. Colour
`PROMO.tarot(F, { look })`: `midnight` (obsidian indigo, antique gold, vermilion; default), `crimson`, `emerald`, `ivory`. Card tones (`tone`): `dark`, `ivory`, `crimson`, `emerald`. Alternate tones along a run so each contact reads; give hero cards `ivory` or `crimson`.

## 4. Type
`Cinzel` + `Noto Serif SC` for titles and card names, `Noto Sans SC` for sub-lines, `IBM Plex Mono` for commands and figures. Type is kinetic (`T.words`):
- `tip` (default): each character stands up like a domino and falls away again;
- `slam`: one hard hit on a beat (a section's claim);
- `rise`, `type` for sub-lines and commands; `vertical: true` for a tall side column in landscape; `world: [x, y, z]` to pin a label to a place on the table.

The card says **what** (name and sub on its face); the big type says **how** or **why**. Don't print the same words twice.

## 5. Rhythm
The knocks are the percussion, so design them as a drum part (beats from `F.beat`):
- **Push**: one card, close up, 2 beats of quiet, then tipped.
- **Run**: eighth notes (`b(4 + i * 0.5)`).
- **Hero**: struck with an `accent`, falls for a full beat (slow, heavy), then a burst of three eighths. Repeat with a new angle each time.
- **Fork**: a wide `plate` strikes two or three lane heads on one beat; the lanes tick together; one wide card collects them.
- **Climb**: eighths → sixteenths → thirty-seconds as a count rolls up.
- **Hang**: `T.teeter(lastId, t0, t1)`, the music stops, two ticks.
- **Drop**: flash, ring, sparks, `T.burst`, hard cut, `T.mosaic`; then the built figure keeps moving: `T.pulse` on the beats, `T.flip` waves, `T.punch`.

Never leave a card standing still on screen for more than about a bar while nothing else is struck: change the angle, start a type line, or bring the next contact closer.

## 6. Camera
`T.shot(t, (t, u) => ({ pos, look, fov, roll }))` — a hard cut on a beat unless `blend` (seconds) is given. One new angle per idea: macro on the first card; low side profile (every contact visible); high behind a hero as its face tips up; low three-quarter; top-down turning; behind-and-above for a fork; chase into the spiral then crane to straight above; a profile on the hanging card; wide on the figure, then a close pass across it. `T.wave(t)` is the smoothed front of the chain and `T.rel(point, heading, back, side, up)` places a camera relative to it. Landscape and portrait take different distances: `T.L(landscape, portrait)`.

## 7. Sound
The runtime emits `flick` (first push), `knock` (each contact; `ev.note` carries a pitch from a D minor pentatonic ladder, so a run plays as a melody), `hit` (accents), `burst`, `lock` (mosaic cards landing), plus your own `flip`, `chime`, `tick`. `styles/tarot/sound.js` and `score.js` are starting points in D minor: keep the music under the knocks while the chain runs. `--check` warns that there are many sound effects per second; here the contacts are the beat.

## 8. Signature moves
Pick the ones the story needs:
- **One push**: macro, a flick of light, the first card creeps and goes.
- **Hero cards** (`hero: true`): taller, name plate at the **top** (the card that strikes it leans on its lower part), light up just before they are struck.
- **The fork**: gate → lanes → collector; lanes can differ in width (16:9 / 1:1 / 9:16) as long as their **heights** match.
- **The counted spiral** (`T.spiral` + `T.counter` + `T.ticker`): real posters on the cards (`poster:`), seen close at first, then the whole figure from above.
- **The hanging card** (`T.teeter`).
- **Cards become a figure**: `T.burst` then `T.mosaic` into `T.letters(rows)` slots (an initial, a word, an arrow), then a flip wave that shows the pictures (`mosaic:` image per card).
- **Real work on the cards**: `img` + `imgCrop` + `nameTop: true` turns a run into a gallery. Name each card what its picture really is (its own tag or title). Shoot this run from behind and above the wave, where the faces turn up as they fall; from in front only the backs show.
- **The avenue**: a straight line of name plates (`nameTop`) with the camera skimming their tops and a `T.ticker` calling each name as it is struck.
- **It adds up** (`T.grow`): six cards from knee-high to taller than a house, each 1.45× the one before, struck on a slowing rhythm (halves, then wholes, then one and a half) with notes stepping down and `size` up; the camera backs away from the side as they grow, then looks up at the giant while it hangs.
- **The blast** (`T.shockwave`): the giant lands, the whole chain is blown off the table, and the giant lies alone under a top-down camera with the type beside it (landscape) or around it (portrait). `T.burst([giant], …, { lift, spread: 0 })` a few bars later raises it to the camera.

## 9. Pitfalls and self-check
- **Spacing**: the gap between two cards sets the contact angle, about `asin(gap / height)`. Small cards 3.2 high: gap ≈ 1.5–1.7 for fast runs; into a hero ≈ 2.1; out of a hero ≈ 2.5. A gap near the height never reaches (error 够不着).
- **Curves**: turn ≤ 0.2 rad per card. Leave a spiral's turns ≥ 3 apart (`pitch`).
- **Forks**: the gate must be wide enough to touch every lane head, and the lane heads must be the same height, or one starts before it is touched.
- **Contacts on the grid**: every `T.hit` time is `F.beat(n)` with n on halves, quarters or eighths.
- **Letters**: one card per cell. A readable 5-wide `B` is 8 rows (`####.`, `#...#`, `#...#`, `####.`, `#...#`, `#...#`, `#...#`, `####.`) = 22 cells; pull the right-hand column in by about 0.4 of a cell to round it.
- **Glare**: ivory cards close to the camera on an accent can blow out; check stills at the accents.
- **Hero faces**: check stills that the name plate is in frame and not covered by the big type.
- **Lifting cards off a pile**: cards that rest on each other must leave together. Burst only some and they rise into the ones still lying on them (error 穿模). `T.shockwave` takes everything but the giant; run `--check` after changing its `lift` or `spread`.
- **Facts**: card names, subs, ticker items and counter values must be in `brief.md`.
- Run `--check` in both 16:9 and 9:16, then `--strip` across the contacts and the drop.

## 10. Variation
Path (straight, S, circle, spiral, several forks), what the cards carry (steps, features, posters, screenshots via `img`), the figure at the end, the look, the tempo (108–132 BPM; narrated films about 84), where type sits.

## 11. API quick reference
```js
const T = await PROMO.tarot(F, { look: 'midnight', seed: 'my-film', center: [x, z], inlays: [{ x, z, r }], candles: 70, bloom: 0.46, exposure: 1 });

// cards (world units; a standard card is 1.86 × 3.2 × 0.1; heading 0 = away toward -z)
const w = T.walk(0, 0, 0);
w.put('c0', { hero: true, h: 3.9, w: 2.27, name: 'ONE', art: 'magician', tone: 'ivory' });
w.put('r0', { art: 'sun', name: 'Step', turn: 0.15 }, 2.0);            // turn, then move 2.0 and stand a card there
T.card('gate', { kind: 'plate', x, z, w: 7, h: 3.2, name: 'Fork', heading: 0 });
const sp = T.spiral({ ids, entry: [x, z], heading: 0, r0: 10, pitch: 3.2, step: 1.62, spec: (i) => ({ kind: 'poster', poster: 'shots/a.jpg', mosaic: 'shots/a.jpg', name: 'A', h: 2.6, w: 1.5, d: 0.09 }) });
const G = T.grow({ x, z, heading: 0, n: 6, h0: 1, ratio: 1.45, spec: (i, h) => ({ name: 'A', nameTop: true }), giant: { name: 'Product', img: 'shots/home-m.jpg' } });
//   (x, z) = the first small card, about 1.6 beyond the card that strikes it · G.ids, G.giant, G.center, G.height
// art: sun | moon | star | wheel | magician | world | deck | quill | waveform | mirror | eye | check | prism | hourglass | scales | key · img: screenshot in the arch (imgCrop [x, y, w, h] 0–1) · hero or nameTop: name plate at the top

// chain
T.push('c0', F.beat(2));
T.hit(F.beat(4), 'c0', 'r0', { accent: true });                           // from and to may be arrays (forks, collectors); note, gain, sparks, sound: false
T.fall('end', 0.45);  T.teeter('last', F.beat(26.4), F.beat(28));

// flight
T.burst(ids, t, { center, lift: 6, spread: 0.55, dur: 0.5 });
T.shockwave(t, G.giant, { lift: 6, spread, dur: 0.75, keep: [] });       // everything but the giant flies from the giant's centre
const slots = T.letters(['##.', '#.#', '##.'], { x, y, z, cw: 2.72, ch: 1.62 });
T.mosaic(ids, t, { slots, lands, travel: 0.7, depth: 34 });              // cards arrive from behind, showing their backs
T.flip(id, t, 0.5);  T.pulse(t, 1, 0.03);                                 // flip to the picture · hop on the beat, column by column

// camera, light, effects
T.shot(t, (t, u) => ({ pos, look, fov, roll }), { blend: 0 });  T.wave(t, ids);  T.at(id);  T.rel(p, heading, back, side, up);
T.punch(t, 1);  T.flash(t, 0.8);  T.fade(a, b, 1, 0);  T.ring(t, pos, { r });  T.sparks(t, pos, { n, speed, size });  T.halo(t, { pos, r });

// type
T.words('Title', { at, until, size, x, y, mode: 'tip' | 'slam' | 'rise' | 'type', vertical, plate, gold, font: 'mono', world });
T.counter({ times, at, until, final: 24, size, x, y });  T.ticker({ items, times, y });

// checks of your own
T.audit(30);   // { pairs, camera, floor }   T.boxes(t);   // every card's box at t
```

## 12. Not supported yet
- Quick mode (`--quick` / `PROMO.film`): hand-written only.
- Video playing on a card (stills via `img` / `poster` only).
- Cards standing back up, curved or bent cards, cards stacked on top of each other before they fall.
- Characters (use `shadow`, `ink`, `manga` or `tapestry`).
