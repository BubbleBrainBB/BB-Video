# Hand-drawn marker whiteboard (马克笔白板, `marker`)

> Relative paths in this file (`scripts/…`, `references/…`, `runtime/…`) are relative to bb-video's `promo/` folder.

A glossy cool-white dry-erase whiteboard where smooth, saturated liquid dry-erase markers draw bold black outlines, colour shapes in on the spot with broad overlapping translucent chisel-tip marker sweeps (`multiply` layering — smooth alcohol ink, never dry chalk or crayon), swipe flat-tip highlighters, write English and Chinese text in real stroke order with subtle ink-overlap darkening, pin notes or photos with coloured round magnets, and wipe finished boards away with a clean dry-erase S-sweep that leaves faint ghosting streaks behind. No hand or floating pen by default (opt-in with `hand: true`).

Runtime: `runtime/marker.js` (`PROMO.marker(F, opt)`, canvas 2D, no libraries). New project:
- narrated explainer (the usual case): `node explainer/scripts/new.mjs <dir> --style marker`;
- promo on the beat: `node scripts/new.mjs <dir> --style marker`.

Starter pages: `styles/marker/explain.html` (narrated, hand-written) and `styles/marker/index.html` (on the beat).

## 1. When to use
- **Science, psychology, productivity and everyday explainers** where lively dry-erase whiteboard energy (bold black outlines + fast broad colourful marker colouring + crisp stroke-order writing) makes abstract concepts instantly concrete and approachable.
- **Step-by-step stories, habits, "how X works" and listicles** that naturally break into 2–4 clean whiteboard "boards" separated by clean dry-erase S-sweep wipes (`M.wipe`).
- **Friendly product explainers and playful promos** for education, learning, note-taking, productivity and consumer tools.
- **Less suited:**
  - heavy math/physics derivations needing KaTeX formulas and a giant closing "knowledge map" (`whiteboard` is native for that);
  - one continuous dense world that stays on one sheet without erasing (`drawnworld`);
  - real UI screen walkthroughs (`launch`, `toy3d`);
  - solemn or dark emotional stories (`lumen`, `watercolour`).

## 2. What it is (and isn't)
- **A glossy porcelain dry-erase board drawn in smooth liquid marker ink.** Every shape draws bold round-tip black outlines first and then colours itself in with broad overlapping translucent chisel-tip marker sweeps (`multiply` layering), with subtle alcohol-ink overlap darkening at stroke intersections. No floating hand or pen by default (opt-in with `hand: true`).
- **Not `whiteboard`:** `whiteboard` is an infinite warm-paper Excalidraw canvas with SVG lines, font-based text and a closing knowledge-map overview; `marker` is a fixed cool-white enamel board with real stroke-order liquid marker writing, broad translucent marker colouring, round magnets and clean dry-erase S-sweep wipes that leave faint ghosting streaks.
- **Not `drawnworld`:** `drawnworld` is a single dense monochrome ink world coloured only at the end; `marker` colours every icon immediately in bright dry-erase colours and wipes the board clean between scenes.
- **Never** dry chalky/crayon textures, flat solid digital fills (`hatch: false` is only for tiny solid dots like eyes or magnet buttons), or text blocks that pop in without being written.

## 3. Colour
Cool-white glossy enamel board (`#f7f9fb` → `#eaeef3`) with black marker (`ink: #181c22`) for all outlines and body handwriting, plus dry-erase colours by role:
- `red` (`#e53935`): emphasis, circles (`M.ring`), arrows, warnings, key conclusions;
- `blue` (`#1e66e8`): primary concept, structure, calm hero shirt;
- `yellow` (`#f6c324`) / `orange` (`#f47b1f`): ideas, energy, lightbulbs, warmth;
- `green` (`#1ea355`): results, checkmarks (`check`), positive outcomes;
- `pink` (`#e8488a`) / `purple` (`#7e47c8`) / `teal` (`#0d99a6`): secondary icons (e.g. brain, accents);
- Highlighters (`hlYellow`, `hlPink`, `hlCyan`, `hlGreen`): translucent chisel-tip sweeps (`M.highlight`) behind key words or numbers.

Palettes: `classic` (default), `vivid`, `studio`. Keep each board to **black + 2–3 marker colours + 1 highlighter** so the whiteboard stays clean and readable.

## 4. Type
- **Real stroke-order marker handwriting (`M.write`)**: Chinese characters use Make Me a Hanzi stroke medians (`hanzi-writer-data`, fetched at prep time); Latin letters, digits and common symbols use single-stroke marker glyphs.
- Sizes (world units, 1920×1080 at `z = 1`): board title 62–76, main labels 44–54, chart/card labels 32–40. Never go below 30.
- Keep text concise (keywords and short phrases, not narration transcripts) so the hand writes briskly and stays legible.
- Captions sit at the bottom (`y ≈ 87.5%` landscape, `80%` portrait) in dark ink with a thick board-white halo; keep drawings above `y = 360` (landscape) / `y = 480` (portrait).

## 5. Motion
- **Outline → fast broad marker colour:** every filled doodle draws its smooth black outline first, then immediately sweeps across diagonally with a broad translucent colour marker (with a subtle `cap` click on colour change).
- **Clean unobscured strokes (`hand: false` by default):** ink flows directly onto the glossy enamel without a floating hand blocking text; pass `hand: true` only when a visible drawing hand is specifically desired.
- **Timing to speech:** start each `M.draw` on the sentence or keyword (`line: 'l2'` or `at: w('l2', 'brain')`) and finish slightly before the next wipe so the viewer has at least 0.5 s to read.

## 6. Camera and transitions
- **Board-by-board with dry-erase S-sweep wipes (`M.wipe`)**: the signature scene change. Three brisk diagonal S-passes wipe the prior board clean with a soft dry-erase cloth sheen, leaving a faint ghosting trace that gently fades.
- **Subtle framing (`M.cam`)**: keep the camera mostly steady like a tripod overhead camera (`z = 1`), with gentle push-ins (`z = 1.08–1.25`) only when focusing on a detail or key chart.

## 7. Sound
- **Sound effects (`styles/marker/sound.js`)**: light dry-erase felt `squeak` while writing/outlining, brisk `hatch` strokes while colouring, crisp plastic `cap` snap when changing marker colour, soft felt `erase` sweep during `M.wipe`, and a light `tap` when a magnet pins a photo. Light drawing sounds automatically stay out of the way under speech.
- **Score (`styles/marker/score.js`)**: bright, curious acoustic/pluck + light piano & crisp percussion feel (classic YouTube explainer tempo around 108–118 BPM), ducking cleanly under narration.

## 8. Signature moves
- **Smooth liquid dry-erase ink (`multiply` + tip pooling)**: bold smooth marker strokes that subtly darken where strokes cross and pool slightly at stroke ends — never chalky or crayon-like.
- **Two-beat outline + broad translucent marker fill**: shapes draw crisp black outlines then colour themselves in with broad overlapping translucent chisel-tip sweeps.
- **Dry-erase S-sweep with ghosting (`M.wipe`)**: wipes the board clean between chapters and leaves a faint dry-erase smudge memory of the previous board.
- **Teacher annotations (`M.ring`, `M.underline`, `M.highlight`, `M.arrow`)**: circling a keyword in red marker, swiping a flat-tip translucent yellow highlighter behind a title, or connecting cause and effect with a bold curved arrow.
- **Expressive doodles & magnets**: `M.person`, `M.bulb`, `M.brain`, `M.clock`, `M.coffee`, `M.bolt`, `M.phone`, `M.bars`, `M.box({ magnet })`, `M.photo`.

## 9. Pitfalls and self-check
- **Don't crowd a single board**: 2–4 visual groups + short keywords per board, leaving ≥ 30% clean white enamel. Wipe cleanly (`M.wipe`) when moving to the next chapter.
- **Watch the bottom caption band**: keep doodles and labels above `y = 350` in 16:9 (and `y = 480` in 9:16) so captions never collide with drawings.
- **Check `--check` and `--strip`**: verify no missing CJK stroke data (`字没有笔画数据`), no strokes going off-frame (`笔出了画面`), every written string is traceable in `brief.md`, and marker strokes/fills look smooth and clean on sampled frames.

## 10. Variation
Palette (`classic` / `vivid` / `studio`); whether the aluminum bottom rail is shown (`rail: true/false`); `ghost` intensity (0–1.5); whether each chapter wipes clean or pans (`M.cam`); marker colour assignment per concept.

## 11. API quick reference
```js
const M = PROMO.marker(F, { palette: 'classic', seed: 'my-film', rail: true });
const s = F.T.start, e = F.T.end;

M.group('s1', () => {
  M.write('为什么喝咖啡会清醒？', { x: 0, y: -330, size: 64, ink: 'ink' });
  M.person({ x: -340, y: 210, h: 260, shirt: 'blue', mood: 'tired', pose: 'think' });
  M.coffee({ x: 40, y: 40, s: 1.35, fill: 'orange' });
  M.arrow({ from: [160, 40], to: [310, 40], ink: 'red' });
  M.bulb({ x: 420, y: 20, r: 58, fill: 'yellow' });
});
M.draw('s1', { at: s('l1'), until: e('l1') });
M.wipe(e('l1') + 0.15, { dur: 0.9 });
```

## 12. Not supported yet
- Quick mode (`--quick` / `PROMO.film`) is not implemented yet: hand-written only.
- KaTeX mathematical typesetting is not built in (use `whiteboard` for formula-heavy derivations).
