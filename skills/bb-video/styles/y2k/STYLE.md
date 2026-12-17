# Y2K • pocket chrome (y2k)
A translucent pink shell, polished lens rings and a charm catch moving softboxes. A focus chirp pulls us into the lens. A shutter exposes a pair of images, which return as a print in a chrome frame.

## 1. When to use it
Music, personal electronics, photos, creative tools and playful interfaces. Use another treatment for long tables or fine print. Check the source and rights for every photograph, screenshot and logo. Keep original author credits legible.
## 2. The signature
Make one physical action drive the cut. Start with the object at an angle, let a reflection travel across it, and push into a part of the object that can contain the next image. Match the same artwork across the cut. For a CD the moving cue is diffraction across the grooves. For a camera it is a butterfly or product reflected in the lens.
## 3. Colour
Pearl, lilac and peach grounds, near-black plum type and one sharp berry accent. A brand colour can replace the accent. Check contrast at the brightest point in the moving light. Keep true colour on screens.
## 4. Type
Use short heavy oblique headlines. Set technical labels upright in monospace. Give the main phrase and its answer separate beats. Scale to the available width, especially in portrait.
## 5. Motion
Work at 120 BPM. Let the case rock gently while the lens extends. A charm swings on a slower arc. Keep the horizon moving just a little under a held phrase.
## 6. Camera and transitions
Show the hero for eight beats. The final push accelerates through the lens or hub. Flash for a fraction of a beat, cut on the shutter, then hold each pair long enough to compare. Use left/right splits in landscape, top/bottom in portrait. Keep controls clear of the split.
## 7. Sound
Glass keys, offbeat bass and a two-step drum pattern. Pair the double focus ping with a settling lens. Mechanical shutter and a falling glass note lead back to the print. Align the attacks with F.beat and keep the tail under the final hold.
## 8. Material-specific motion
The lens samples the first image. The silver uses view-dependent strips of sky and dark flags. The disc rotates a spectral highlight through fine concentric grooves. Chrome stays lit as the print tilts. Echo a shape from the photograph in the next cut.
## 9. Checks
Review the push at half speed. Check both sides of the split, long copy, the edges of the frame and the mark on the camera. Verify that any screenshot is a real result of the action shown. Use F.fact for canvas text, inspect the rendered frames for collisions, and check all requested ratios. All motion must seek from time alone.
## 10. Variations
Use a camera for optical subjects or a CD for music. Replace the procedural plates with a sourced pair of images, a detail and a full shot, or two states of a verified UI. Set a different palette and change the closing copy for each project.
## 11. Interface
Run `node promo/scripts/new.mjs videos/prism --style y2k` from the skill folder. Edit the project index.html, brief.md, score.js and sound.js. Check with `node promo/scripts/render.mjs videos/prism --check` and render without --check. Add --aspect 9:16 or --aspect 1:1 for other formats.
The starter uses PROMO.y2k(F) and an editable 24-beat timeline. Pass decoded local images or canvases to the drawing methods. Keep the camera art square and wordmark transparent, about 3.6:1. Use explicit scene times for F.info, F.fact, F.cut and F.sfx.
- `Y.bg(seconds, palette?)` fills the stage with a moving pearl wash. `Y.orbits(seconds, x, y, radius)` adds the tilted metal rails.
- `await Y.camera(art, mark)` returns a draw function or null. Pass 0–4 seconds for the hero shot or 15.5–18 with the second argument true for the orbit framing the end card. `Y.disc(seconds, x, y, radius, art)` draws the alternative CD.
- `Y.split(imageA, imageB, progress)` fills the stage with two cropped views. `Y.print(image, x, y, width, height, radians, zoom)` centres a tilted print. `Y.focus(progress, x, y, radius)` uses a 0–1 progress value. `Y.flash(elapsedSeconds)` fades over 0.27 seconds.
- `Y.title(text,x,y,maxWidth,size,colour,progress,align)` fits to width. `Y.badge(seconds,x,y,radius,colour)` adds a rotating foil star. Positions and dimensions are in canvas pixels. The caller owns the clock and sound cues.
- For the 3D hero, make Three.js available above or inside the generated project (tested with `npm install --no-save three@0.183.2` in the project). After installation run `node promo/scripts/new.mjs videos/prism --update-lib` from the skill folder. This copies the two browser modules and their licence into the project's lib/y2k-three. No network requests at render time. Use the renderer or a local HTTP server for modules. Chrome may block dynamic imports on direct file opens.
- Set hero to `'camera'` to require 3D, `'disc'` for the Canvas CD or `'auto'` for automatic selection. When local modules or WebGL are unavailable, auto uses the CD. The **quick** and **narrated** kit paths use the animated pearl field, orbit, foil star, flash and standard UI gestures. Use the native starter for the camera choreography.

## 12. Limits
The 3D camera needs WebGL 2 and a local Three.js ES module. The optical effects approximate a studio. The print is a flat crop. No external look, product, logo or screenshot is bundled.
