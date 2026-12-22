# Arc match / 弧线匹配剪辑 (`arc-match`)

Carry **only the curve** across cuts. Find the pictures from the user's topic. A picture-book film can pair a photograph with its drawing. A print film can turn a row of posters on a drum. A travel film can trace a route. All three share a tangent while depicting different things.

## 0. Safety
Keep adjacent exposures close during rapid passages. Break up strong contrasts with a midtone shot. No strobe, one-frame inserts or alternating negatives. Review at playback speed.

## 1. When to use
Short brand films about discovery, making, materials or collections. A detailed UI tutorial needs the narrated mode with sustained pictures.

## 2. What it is
The top centre of the object is a registration point. Keep the silhouette in the same place through each edit, even if everything from the light to the apparent magnification changes. Each new plate starts in motion.

## 3. Color
Sample the palette from the subject, including the site, artwork, packaging and paper. Check type against each image while the arc moves. Reserve a quiet field for the name.

## 4. Type
Use a Song or book serif. Time the first phrase to the story. Keep one short phrase in place across several cuts and bend the baseline along the edge. Keep a gap for ascenders in the subject and for punctuation in the text.

## 5. Motion
Drift around the circle centre. Start with long beats and shorten the intervals as the radius shrinks. Let a living detail occasionally travel across the tangent. At the release push the horizon down, let the name settle, then let the first sky rise back into frame.

## 6. Camera and transitions
Hard cuts preserve the arc. Never crossfade two materials. Portrait crops a taller field around a steeper arc. Keep the important details close to the crest.

## 7. Sound
Give each cut a short pitched breath. Let them become a melody, add a low pulse and a swell, then leave space around the signature. The starter uses a synthesized voice-like reed, with no recorded samples.

## 8. Signature moves
Find a curve in the subject, such as a page, a print roller or a flight path. Cut from a process to its result at that point. Let one line of copy bridge changes in medium. Accelerate the pictures while the reading pace stays steady.

## 9. Images and video
Start every new subject with a fresh shortlist. Keep the registration point and pacing from the reference. Leave the reference objects and the sample film’s illustrations out.

1. Identify two to four things a viewer should understand. For a URL, research the public site, open representative works and find their inputs, finished pieces and visible methods. For another topic, start with the user's assets, then find relevant primary sources or create original topic-specific illustrations.
2. Capture the visible material locally. Use ordinary public views and screenshots. Record each file, author, link, access date, the point it illustrates and any limits on distribution in `brief.md`. Keep third-party material inside the local project.
3. Pair each shot with a reason to use the curve. A border can reveal a before/after pair, change the scale of one image, line up a subject's eyes or become a path. Find a new image if a crop conceals the subject. Preserve the aspect ratio.
4. Review a contact sheet with the end card hidden. If a viewer cannot identify what the subject offers, reselect the material before rendering. Check both aspects for cut-off faces, controls from screenshots, low contrast and single-frame flashes.

## 10. Pitfalls and self-check
Check the crest in adjacent frames, watch for seams at corners, verify ink contrast in each shot and compare the first and last frames. A dense texture under a letter or an image sliding off its registration point calls for recomposition.

## 11. Variation
Change the order of materials, design new plates for the topic, write a new phrase in three parts and tune the cadence. Quick and narrated projects use the same curved type and horizon with the common UI and chart layouts.

## 12. API quick reference

### New subject

```sh
node skills/bb-video/promo/scripts/new.mjs videos/commission --style arc-match --topic "subject or URL"
```

The flag creates a clean [topic template](topic.html) and fact sheet. The agent researches the topic, captures the images and fills `story` in the generated `index.html`. The command itself makes no network requests. An empty story raises an error. No sample images are substituted. A row can use two images, or separate regions of one image.

```js
{beat: 0, above: 'shots/photo.jpg', below: 'shots/illustration.jpg',
 text: 'From a photo to a page', top: {focus:[.45,.4]}, bottom: {zoom:1.08}}
```

Compose different layouts by calling `PROMO.arcMatch(F).reel({shots, crest:.44, radius:1.2})`. Each shot is `{beat,draw}`, sorted from beat zero. Each `draw(view)` receives a fresh frame with canvas context `g`, dimensions `w,h`, time in seconds `t`, absolute `beat`, progress `u`, shot index `i`, crest `y`, radius `r` and a pixel contour `edge(x)`. Set `crest` as a fraction of frame height and `radius` as a fraction of width. Override either per shot, or supply a function of `{u,beat,i,t}`.

```js
function draw(v) {
  v.above(box => v.cover(photo, {box, focus:[.55,.42]}));
  v.below(box => v.cover(drawing, {box, zoom:1.12 - .1*v.u}), 118);
  v.type('Sketchbook', {offset:87, size:73, ink:'#fff9ed'});
}
```

Decode images in `build` before drawing. `above` and `below` clip to the same contour. Their second argument is the vertical offset in pixels. `cover` takes an optional source `crop:[x,y,width,height]` in fractions, a focal point inside the crop, a matching `target` in the output box and a zoom of at least one. Register copy with `F.fact` and sound with `F.sfx`. The reel registers its cuts. For a 2D film with intermittent black frames in Chrome, use `--software` for the draft and final render and recheck every frame.

### Standalone material study

The idea for *In the Round* came from [Anthropic’s Claude Opus 5.5 launch film](https://x.com/claudeai/status/2102435511222890900). The study keeps one curve aligned across cuts and draws each image in code.

From the repository root, run `node skills/bb-video/promo/scripts/new.mjs videos/arc --style arc-match`. Load `core.js`, `promo.js` and `arc-match.js` in order. The [starter](index.html) sets the duration to `40 * 60 / bpm`. At 120 BPM this is 20 seconds.

| Beats | What happens |
| --- | --- |
| 0 to 32 | Cut to each material on its start beat. A phrase may bridge any number of cuts. |
| 32 to 35 | Return to the opening sky and centre `title`. |
| 35 to 40 | Show `name`, optional `mark` and `url`. Bring the opening shot back up for the loop. |

Inside `build(F)`, replace a single plate while keeping the starter's rhythm.

```js
const arc = PROMO.arcMatch(F);
function eclipse(g, { X, Y, w, h, R }) {
  g.fillStyle = '#131126';
  g.fillRect(-X, -Y, w, h);
  g.beginPath();
  g.arc(0, R, R, 0, 2 * Math.PI);
  g.fillStyle = '#36151e';
  g.fill();
  g.strokeStyle = '#f8ce8b';
  g.lineWidth = 8;
  g.stroke();
}
const shots = arc.plates.map(([beat, material, ink]) =>
  material === 'peony' ? [beat, eclipse, '#fff3e0'] : [beat, material, ink]);
arc.sequence({
  shots,
  phrases: [[17.5, 21.25, 'One curve', 73], [21.25, 25, 'How many', 89], [25, 32, 'worlds?', 122]],
  title: 'In the Round', name: 'BB Video'
});
```

- `arc.plates` lists the built-in shots. Each takes `[startBeat, materialOrPainter, ink]`. Start at zero and use strictly increasing beats below 32. The first shot supplies the returning sky, so keep it dark. The optional ink colour defaults to ivory. For a light sky use dark ink.
- `painter(g, {X, Y, w, h, R, edge, rng})` draws one still plate. The origin is the crest, x increases to the right and y increases down. Cover the rectangle from `(-X,-Y)` to `(X,Y)`. The circle centre is `(0,R)` and the upper contour is `y = edge(x)`. Use the supplied seeded `rng()` for identical output on a seek. Camera movement and stock grain are applied after drawing.
- `phrases` takes `[startBeat, endBeat, text, sizeInPixels]` tuples. Keep each phrase short and the intervals disjoint. Manual calls to `arc.curve(g, text, {x, y, radius, size, ink, maxWidth})` place the centre of the baseline at `(x,y)`.
- `mark` accepts a decoded square image or canvas. Prepare it before calling `sequence`. The optional `notes` array holds MIDI pitches in shot order and repeats when shorter than the shot list.
- For separate cues use `--quick` or the explainer entry point. In a hand-written scene `arc.horizon(layer, {material:'dawn', top:.87})` draws the arc behind a layout. Here `top` is a fraction of frame height. Keep the 40-beat `sequence` for a full native composition.

## 13. Not supported yet
There is no automatic object segmentation or horizon recognition. Author the match explicitly.
