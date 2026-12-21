# Kinetic print / 动态印刷 (`kinetic-print`)

A single moving pin pulls circular printing plates apart. Through the changing view, a registration mark becomes a taut line. The line bends, stops and releases into the strokes of a word.

## 1. When to use
Use for illustrations, identities, maps or products whose parts read well both separately and in register. Keep long explanations or interface walkthroughs in the common kit.

## 2. What it is
The position of the pin explains the next change in the image. A change in speed carries the edit. Keep the pin in view and preserve its direction through the move.

## 3. Color
Pick warm stock, a dark ink, one quieter ink and a contrasting spot for the pin. Set bg, fg, muted and accent in the theme. Use transparent areas on each plate so the ink below shows through.

## 4. Type
Use a local serif with substantial strokes. Give the opening title one or two short lines and keep the final word short enough to see the ribbons inside each glyph. Size is fitted from the measured text width.

## 5. Motion
Compose in beats. Let the pin orbit, accelerate into the stack, touch each plate in turn, then travel along the reassembled rim. Hold the compressed drawing still for 0.10 s by default (six frames at 60 fps). Start the spring and impact sound together.

## 6. Camera and transitions
Keep one camera over the plate axis. The tilt exposes the layers, the orbit closes them, and the camera follows the rim until its tangent fills the frame. Tall and square frames place the title above the art. Keep important marks inside the circle.

## 7. Sound
The starter pairs a restrained D minor score with synthesized paper friction, a pluck per layer, a damped impact and a final chord. Let the pull fade over the stop and land the impact on release. Changing BPM also changes the visual clock. Use the included sound.js for the named cues.

## 8. Signature moves
Pull apart two to five separations. Bind the plates with a single passing pin. Transfer its momentum to the rim, then to a ribbon of sampled glyph strokes. The landing can be a word, initials or a single symbol.

## 9. Drawing a plate
Each draw callback runs once on a transparent canvas in local coordinates with centre (0,0) and radius 500. Draw back to front. The runtime clips the edge, caches the ink and handles projection. A callback may draw a decoded local image you have permission to distribute. Keep clear margins around small details.

## 10. Pitfalls and self-check
Check the open stack at beat 9, the return at 14, the stop at 19, the release and the final type at 26. Inspect all target aspects. A blank or missing glyph, unreadable plate label, extra dot or audible hit during the stop needs correction.

## 11. Variation
Change the drawing callbacks, text, typeface, inks, tempo or the number of separations. For instance, split a map into coastlines, contour lines and routes, or split a mark into two inks. Keep the registration point shared.

## 12. API quick reference
Load lib/core.js, lib/promo.js and lib/kinetic-print.js in order. Inside a PROMO.compose build, call the following once for the full film.

```js
PROMO.kineticPrint(F, {
  title: ['Half', 'Tone'], subtitle: 'Two inks', word: 'Tone',
  plates: [
    { label: 'Field', draw(g, theme) { g.fillStyle = theme.muted; g.fillRect(-400, -300, 800, 600); } },
    { label: 'Axis', draw(g, theme) { g.fillStyle = theme.fg; g.fillRect(-24, -480, 48, 960); } }
  ]
});
```

Use duration = 28 * 60 / bpm. Options are title (one string or an array of 1–2 lines), subtitle (optional), word, plates, font (CSS font family list) and hold (seconds, 0.04–0.25). The result exposes canvas, contact and release (seconds). Match brief.md to the new copy. For independent cues use PROMO.kit(F, 'kinetic-print') with kit.js, including the moving pin accent and split paper transition. The quick and narration templates use the common kit.

## 13. Not supported yet
The full composition has one 28-beat arc. Plate artwork is static in local space. Separation, tracing and artwork licensing are the author's responsibility. The quick kit lays out individual scenes and does not infer an entire separation sequence.
