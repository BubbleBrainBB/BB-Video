# 3D pop-up paper diorama (立体书纸雕世界, `popup`)

> Relative paths in this file (`scripts/…`, `references/…`, `runtime/…`) are relative to bb-video's `promo/` folder.

A miniature tabletop pop-up book world on a warm cream sepia-sketched architectural blueprint sheet. As a travelling subject — such as a folk-art red-and-cobalt paper steam train — glides along a 3D spline railway, painted paper ground tiles flip over in a wave from sepia line art into vivid grass, cobblestones and teal river, while flat paper cutouts of barns, windmills, multi-arch stone viaducts, intersecting crossed-card trees, patterned hills, streetlamps and harbour houses hinge upright (90° pop-up fold) ahead of it with crisp cast shadows. Shot through a miniature tilt-shift macro lens (GLSL bokeh depth-of-field), the world shifts smoothly from golden sunlit afternoon through amber dusk into a cozy glowing twilight harbour with warm lit windows and streetlamps, ending in a sweeping wide pull-back over the whole unfolded miniature world.

Runtime: `runtime/popup.js` (`await PROMO.popup(F, opt)`, Three.js + procedural folk-art `CanvasTexture`s + custom GLSL tilt-shift pass, no external images or 3D models). New project:
- narrated explainer: `node explainer/scripts/new.mjs <dir> --style popup`;
- beat-synced journey / promo: `node scripts/new.mjs <dir> --style popup`.

Starter pages: `styles/popup/explain.html` (narrated) and `styles/popup/index.html` (music-driven journey / promo).

## 1. When to use
- **Journeys, networks, infrastructure and "follow one thing across a world" stories**: railways, supply chains, trade routes, energy grids, travel, postal delivery, urban growth.
- **Warm, crafted, storytelling explainers and brand films** where watching a whole paper miniature world literally unfold ahead of the subject creates instant wonder.
- **Less suited:**
  - real UI screen walkthroughs (`launch`, `toy3d`);
  - dense charts, tables or filings (`swiss`, `dossier`);
  - fast social hard-cut promos (`supercut`).

## 2. What it is (and isn't)
- **A studio-photographed pop-up book unfolding on an architectural paper sheet.** Built on a dead-matte Lambert paper BRDF (zero plastic gloss, soft wrap terminator, coloured shadow leak, back-lit translucency, shared fibrous cardstock normal map), contact-hardening PCSS soft shadows, warm-tinted contact AO, real cardstock slab thickness with darkened kraft core and lit-side-only cut edges (never white sticker halos), layered paper collage textures, true hinged box-fold & slotted-cross unfolding with damped paper quiver and subtle wind sway, and a depth + screen-height tilt-shift macro lens.
- **Not `isometric`:** `isometric` is an orthographic, razor-sharp flat-shaded low-poly diorama on thick plinths; `popup` is perspective macro-lens papercraft with layered folk-art collage textures, hinged cross-card trees/hills, flipping blueprint tiles, depth-aware tilt-shift bokeh, and a four-stage day → golden → dusk → twilight lighting arc.
- **Not `origami`:** `origami` is 2D/2.5D folded solid-colour sheets; `popup` is a full 3D miniature world built from thick illustrated paper cutouts.

## 3. Colour
Warm cream blueprint paper (`#f2e8d2`) with sepia line work (`#6e5438`) unfolding into rich European folk-art craft colours:
- Spring meadow greens (`#95bf4b`, `#82ae40`), warm cobblestone cream (`#ddd3bd`), deep teal river (`#1f8a88`);
- Folk-art red (`#c83226`), cobalt blue (`#335399`), warm ochre gold (`#f5c542`), terracotta orange (`#d97828`), plum & emerald accents;
- Night glow: deep twilight indigo sky (`#1e2842`) contrasting against warm luminous amber windows, clock dial, headlamp and streetlamps (`#ffd56b`).

## 4. Type
- Keep the miniature world unobstructed: minimal cream paper-ribbon chapter banners (`W.banner`) at the top (`Fraunces` / `Cormorant Garamond` / `Noto Serif SC`) with dark sepia ink and border, plus warm cream captions at the foot when narrated.

## 5. Motion
- **Advancing pop-up wave:** drive each tile's `at` and each prop's `at` from its position ahead of the travelling train (`waveOf`), so the paper world literally flips and hinges upright just in time to meet the moving subject!
- **Springy 90° hinge unfold:** buildings, trees, hills, bridge piers and lamps fold upright (`-90° → 0°`) with crisp `backOut` paper bounce; windmills spin, sailboats glide, and curly white paper steam puffs rise continuously from the locomotive.

## 6. Camera and transitions
- **One continuous macro camera (`W.camera`)**: tracks smoothly beside and slightly ahead of the travelling train (passing farm → viaduct bridge → forest close-up → harbour town), then executes a **breathtaking high wide pull-back** at twilight revealing the entire illuminated paper landscape in one shot.

## 7. Sound
- **Sound effects (`styles/popup/sound.js`)**: crisp paper `flip` and `pop` folds as tiles and buildings hinge upright, soft warm brass `bell` at milestones.
- **Score (`styles/popup/score.js`)**: warm nostalgic piano motif over gentle strings and music-box plucks (like a handcrafted European miniature film), stepping softly behind narration.

## 8. Signature moves
- **Blueprint-to-colour tile flip wave (`W.tiles`)**: sepia architectural paper flipping into painted grass, cobbles and teal river ahead of the train.
- **Multi-arch paper viaduct over a teal river (`W.track` + `W.bridge` + `W.sailboat`)**: train climbing across arched stone piers while sailboats glide underneath.
- **Day → Dusk → Glowing Twilight Harbour (`W.sky` + `W.lamp` + `W.clocktower`)**: streetlamps and folk-art house windows switching on into warm amber bloom as evening falls, followed by a wide aerial pull-back.

## 9. Pitfalls and self-check
- Keep props slightly outside the track clearance (`|dist from track| ≥ 2.0`) so trees and houses never clip into the passing train.
- Set `waveOf` so tiles and props pop up **1.5–2.5 s ahead of the train** — never popping up behind the train.
- Inspect `--strip` across all four acts (farm unfold, viaduct bridge, close-up forest dusk, glowing twilight harbor + final wide pull-back).

## 10. Variation
Track spline & elevation; colour palette of folk-art harbour houses; pace of the day-to-night sky curve; tilt-shift blur strength (`tiltBlur`); pure music journey vs. narrated explainer.

## 11. API quick reference
```js
const W = await PROMO.popup(F, { seed: 'my-world', tiltBlur: 3.2 });
// Railway or Merchant Road + Mover:
const track = W.track([[-28, 0, 2], [-8, 0, 1], [4, 3.2, -1], [16, 0, -2], [32, 0, 4]], { waveOf: (u) => u * 20 - 2 });
const train = W.train({ track, cars: 2, start: 0, end: 28 });
// Or non-railway road + caravan: W.road(pts, { width, waveOf }) + W.caravan({ track: road, camels: 3, start, end })
W.tiles({ x0: -32, x1: 38, z0: -18, z1: 18, waveOf: (x) => (x + 28) * 0.4 }); // kinds: grass, grass2, cobble, water, sand, sand2, stone
W.bridge({ track, u0: 0.36, u1: 0.56, piers: 5, waveOf: (u) => u * 20 - 3 });
W.barn({ x: -16, z: -6, at: 3 }); W.windmill({ x: -7, z: -7, at: 6 });
// More structures & trees: W.house, W.station, W.clocktower, W.pagoda, W.dome, W.arch, W.tree({ kind: 'pine'|'blossom'|'autumn'|'oak'|'palm'|'cypress' }), W.hill, W.lamp, W.sailboat
W.birds({ count: 7, y: 7.4 }); W.smoke({ x: -16, y: 3.4, z: -6, at: 3.2 }); W.fireflies({ count: 22 });
W.sky([[0, 'day'], [12, 'golden'], [18, 'dusk'], [24, 'night']]);
W.camera([{ at: 0, follow: train, offset: [8, 10, 15] }, { at: 32, pos: [6, 36, 46], look: [4, 0, 2], dur: 5 }]);
W.run();
```

## 12. Not supported yet
- Quick mode (`--quick` / `PROMO.film`) is not implemented yet: hand-written only.
