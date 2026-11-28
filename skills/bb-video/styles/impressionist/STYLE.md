# Impressionist impasto oil painting (印象派油画, `impressionist`)

> Relative paths in this file (`scripts/…`, `references/…`, `runtime/…`) are relative to bb-video's `promo/` folder.

A primed woven linen oil canvas painted alive with thick, opaque hog-bristle brushstrokes: every individual dab blends two pigments on the brush, shows fine bristle grooves, and carries a sunlit 3D impasto ridge highlight and lower-right cast shadow. Shadows are never black or muddy grey — they vibrate in luminous cobalt blue and violet against warm cadmium yellow, apricot and cream (**broken colour / optical mixing**). Strokes paint on live *alla prima*, harbour water shimmers horizontally, sunlit fields sway, starry skies swirl, and the exact same scene can shift continuously from dawn mist to golden light to starry cobalt night. Scenes change with a sweeping diagonal palette-knife oil reveal.

Runtime: `runtime/impressionist.js` (`PROMO.impressionist(F, opt)`, canvas 2D, no libraries). New project:
- narrated explainer (the usual case): `node explainer/scripts/new.mjs <dir> --style impressionist`;
- promo on the beat: `node scripts/new.mjs <dir> --style impressionist`.

Starter pages: `styles/impressionist/explain.html` (narrated, hand-written) and `styles/impressionist/index.html` (on the beat).

## 1. When to use
- **Art, optics, nature, history, literature, music and philosophy explainers** where luminous light, changing mood and painterly craft carry emotional weight.
- **"Same place, different time/light" narratives** — seasons, hours of the day, historical eras, transformation stories.
- **Warm, crafted, evocative brand films** for publishing, travel, food/coffee, wellness, art and creative tools.
- **Less suited:**
  - real UI screen walkthroughs (`launch`, `toy3d`);
  - dense spreadsheets, filings or multi-column tables (`swiss`, `dossier`);
  - step-by-step math derivations (`whiteboard`).

## 2. What it is (and isn't)
- **Thick, opaque impasto oil paint on woven linen.** Every surface is built from directional, overlapping hog-bristle dabs with tactile pigment ridges and broken-colour vibration.
- **Not `watercolour`:** `watercolour` is transparent glaze washes soaking into bare white cold-press paper with hard dried pigment rims; `impressionist` is opaque, sculptural impasto oil paint over warm toned linen, glowing with warm sunlit highlights and cool cobalt/violet shadows.
- **Never** black outlines, flat vector fills, pure black shadows, or harsh UI boxes.

## 3. Colour
Four Impressionist palettes built around warm light vs. cool shadow:
- `sunrise` (default, Monet *Impression, Sunrise*): misty slate-blue & lavender harbour, warm apricot haze, blazing cadmium-orange sun & sparkling reflection;
- `meadow` (Monet *Haystacks / Poppy Field*): cerulean sky, sunlit wheat & emerald grass, vermilion poppies, cobalt-violet cast shadows;
- `starry` (Van Gogh *Starry Night*): deep ultramarine & swirling turquoise currents, blazing chrome yellow stars, flame-indigo cypress;
- `lilies` (Monet *Water Lilies*): emerald-teal pond reflections, wisteria violet, blush rose & warm cream light.

## 4. Type
- **Museum gallery serif typography (`Cormorant Garamond` / `Playfair Display` / `Noto Serif SC`)** via `I.title` (luminous cream serif with soft deep-indigo shadow for legibility over thick paint) and `I.plaque` (Musée d'Orsay exhibition plate on warm linen with thin antique gold border).
- Keep on-screen text poetic and restrained: short titles, years, pigment names and key figures. Captions sit near the bottom in warm cream with a deep-navy halo.

## 5. Motion
- **Live *alla prima* painting:** broad sky & ground underpainting strokes arrive first, mid-tone forms follow, and luminous impasto highlights land last.
- **Living brushwork:** water dabs shimmer horizontally (`shimmer`), sunlit hills sway (`sway`), starry sky vortices softly eddy (`swirl`), and suns/stars breathe gently (`breathe`).
- **Time-of-day light shift (`shiftTo` / `lightShift`):** the exact same haystack, cathedral or sky smoothly shifts colour temperature from dawn mist to golden sunset to cobalt night.

## 6. Camera and transitions
- **Slow, contemplative gallery camera (`I.cam`)**: gentle push-ins (`z = 1.0 → 1.07`) or subtle horizontal pans — never jerky whips.
- **Palette-knife sweep (`I.scene`)**: a diagonal organic impasto wipe sweeps the incoming canvas across the old one with a luminous cream-gold knife rim.

## 7. Sound
- **Sound effects (`styles/impressionist/sound.js`)**: soft hog-bristle `brush` sweeps, tactile oil `dab` touches, palette-`knife` sweep across linen on scene changes, and delicate `chime` glints for stars or light reveals.
- **Score (`styles/impressionist/score.js`)**: Debussy/Ravel-inspired Lydian major-seventh shimmer — flowing piano arpeggios, warm string pad, delicate harp-like plucks and airy bell motif, stepping gently behind narration.

## 8. Signature moves
- **Broken-colour shadows (`I.haystack`, `I.compare`)**: visibly contrast muddy studio black with luminous cobalt-blue + violet outdoor shadows.
- **Shimmering harbour sun reflection (`I.sky` + `I.sun` + `I.water` + `I.boat`)**: glowing orange reflection column dancing across cool blue-lavender water dabs.
- **Time-shifting monument (`I.cathedral` + `lightShift`)**: watch one painted facade transform from golden sun into starry cobalt night while rose windows glow.
- **Information in thick oil paint**: squeezed pigment daubs (`I.swatches`), side-by-side oil studies (`I.compare`), and vertical palette-knife impasto bars (`I.bars`).

## 9. Pitfalls and self-check
- **Keep bottom safe for captions:** place plaques, swatches and bar baselines above `y = 330` (16:9) / `460` (9:16).
- **Don't mix black shadows:** always paint shadows using `shadow` / `violet` / `dark` (deep Prussian blue), never `#000000`.
- **Check `--check` and `--strip`:** verify every `I.title` / `I.plaque` string is traceable in `brief.md`, text stays legible over paint, and palette-knife sweeps land cleanly between narration lines.

## 10. Variation
Palette (`sunrise` / `meadow` / `starry` / `lilies`); `swirl` intensity (`0` calm Monet sky vs `1` Van Gogh vortices); `lightShift` progression across scenes; camera push speed.

## 11. API quick reference
```js
const I = PROMO.impressionist(F, { palette: 'sunrise', seed: 'my-film' });
I.sky({ y0: -560, y1: 110, at: 0, dur: 1.6 });
I.sun({ x: 160, y: -120, r: 58, at: 0.8, dur: 1.0 });
I.water({ y0: 90, y1: 560, sunX: 160, at: 0.4, dur: 1.6 });
I.boat({ x: -240, y: 240, s: 1.2, at: 1.4, dur: 0.9 });
I.title('WHY SHADOWS AREN\'T BLACK', { x: 0, y: -330, size: 68, sub: 'Paris · 1874', at: 1.0 });

I.scene('s2', { palette: 'meadow', at: F.T.end('l1') + 0.1 });
I.sky({ y0: -560, y1: 140, swirl: 0.5, at: F.T.start('l2'), dur: 1.4 });
I.hills({ y0: 120, y1: 560, poppies: 0.25, at: F.T.start('l2') + 0.2, dur: 1.4 });
I.haystack({ x: -160, y: 310, w: 320, h: 250, lightShift: true, shiftStart: F.T.start('l2') + 2, shiftEnd: F.T.end('l2'), at: F.T.start('l2') + 0.6 });
```

## 12. Not supported yet
- Quick mode (`--quick` / `PROMO.film`) is not implemented yet: hand-written only.
