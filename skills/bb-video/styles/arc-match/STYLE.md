# Arc match / 弧线匹配剪辑 (`arc-match`)

Carry **only the curve** across cuts. **One full-frame picture per shot, and the arc is an edge that already exists inside it**: the rim of a dish, a dome, a crab shell, a river bend, the edge of a leaf. The eye believes the match because nobody drew it.

The failure to avoid: two ordinary photos stacked with a curved band or line between them. That reads as a slide template with a curved divider, however good the photos are. If a picture has no arc of its own, it does not belong in this film; do not add one.

## 0. Safety
Keep adjacent exposures close during rapid passages. Break up strong contrasts with a midtone shot. No strobe, one-frame inserts or alternating negatives. Review at playback speed.

## 1. When to use
Short brand films about discovery, making, materials or collections. A detailed UI tutorial needs the narrated mode with sustained pictures.

## 2. What it is
The top centre of the object is a registration point. Keep the silhouette in the same place through each edit, even if everything from the light to the apparent magnification changes. Each new plate starts in motion.

## 3. Color
Sample the palette from the subject, including the site, artwork, packaging and paper. Check type against each image while the arc moves. Reserve a quiet field for the name.

## 4. Type
Use a Song or book serif. Three phrases or fewer, each larger than the last, sitting on the crest over quiet ground. No place-name pills, captions or labels on the shots. Time the first phrase to the story. Keep one short phrase in place across several cuts and bend the baseline along the edge. Keep a gap for ascenders in the subject and for punctuation in the text.

## 5. Motion
Over 32 beats use 24 to 30 shots: about 2.5 beats each at the start, 0.75 at the end. Show the first ten or so without any words, so the eye learns the arc before it reads. Drift around the circle centre. Start with long beats and shorten the intervals as the radius shrinks. Let a living detail occasionally travel across the tangent. At the release push the horizon down, let the name settle, then let the first sky rise back into frame.

## 6. Camera and transitions
Hard cuts preserve the arc. Never crossfade two materials. Portrait crops a taller field around a steeper arc. Keep the important details close to the crest.

## 7. Sound
Give each cut a short pitched breath. Let them become a melody, add a low pulse and a swell, then leave space around the signature. The starter uses a synthesized voice-like reed, with no recorded samples.

## 8. Signature moves
Find a curve in the subject, such as a page, a print roller or a flight path. Cut from a process to its result at that point. Let one line of copy bridge changes in medium. Accelerate the pictures while the reading pace stays steady.

## 9. Images and video
Start every new subject with a fresh shortlist. Keep the registration point and pacing from the reference. Leave the reference objects and the sample film’s illustrations out, and anything that imitates them.

1. **Every shot belongs to the subject.** Before adding a picture, finish the sentence "this is ... in/of [subject]". If the honest answer is "a similar thing from elsewhere" or "it stands for the material", leave it out. A shorter film beats a filler shot.
2. **Choose the kind of material from the brief.** For a city, tourism or venue film, or whenever the user asks for real footage, use photographs taken there: buildings, bridges, interiors, streets, river, food. For a product, use the product, its parts and its making. For a collection, use its own objects.
3. **List round things before searching.** Write 30 parts of the subject that own an arc. For Shanghai: the Nanpu Bridge spiral, the Pearl Tower's sphere, the Shanghai Museum's ring, the Expo Axis glass funnel, Fangsheng Bridge, a corner of the Wukang Mansion, the dome mosaics on the Bund. Landmarks are welcome as a close crop of their curve; a wide skyline is not, because it has no edge to match.
4. **Do not copy the reference film's pictures.** Only its method carries over: one registration point, hard cuts, accelerating rhythm. Blueprints, X-rays, heat maps, glowing planet horizons, bronzes on black and similar signature images make any new film look like a copy, even when you sourced or drew them yourself. Use a map, drawing or archive print only when it is a real document of the subject, and no more than one or two. Do not recolour photographs with `ramp` to imitate another medium.
5. **Go close.** The object runs off both sides of the frame; the space above it stays quiet (sky, plain wall, plain colour). The type lives in that space.
6. **Contrast neighbours** through the subject itself: day and night, outside and inside, stone and glass, old and new, near and far. In the fast final passage keep the grounds in one brightness range (see Safety).
7. **Verify where each picture was taken** from its file page (description, category, coordinates), not from the search term. If it cannot be confirmed, leave it out and tell the user which subject is missing, so they can supply their own photograph.
8. Prefer originals where the arc's radius is at least 600 px in the source. `--check` reports pictures enlarged more than 3×.
9. Record each file, author, licence, link, and what and where it shows in `brief.md`. Keep third-party material inside the local project.
10. Set `guide: true`, render one still per shot, and look at the contact sheet: the edge must lie on the guide line. Then hide the end card and ask two questions: can a viewer name the subject, and does any frame look as if it came from another film? Check both aspects; give a shot `tall: {...}` when 9:16 needs another crop or picture.

## 10. Pitfalls and self-check
Is there any shot whose arc you drew on top of a photo? Replace it. Can you tell the subject from the pictures alone, with no label? Does every picture really come from the subject, and does none resemble the reference film? Check the crest in adjacent frames, watch for seams at corners, verify ink contrast in each shot and compare the first and last frames. A dense texture under a letter or an image sliding off its registration point calls for recomposition.

## 11. Variation
Change the order of materials, design new plates for the topic, write a new phrase in three parts and tune the cadence. Quick and narrated projects use the same curved type and horizon with the common UI and chart layouts.

## 12. API quick reference

### New subject

```sh
node skills/bb-video/promo/scripts/new.mjs videos/commission --style arc-match --topic "subject or URL"
```

The flag creates a clean [topic template](topic.html) and fact sheet. The agent researches the topic, saves the images and fills `story` in the generated `index.html`. The command itself makes no network requests. An empty story raises an error. No sample images are substituted.

```js
const story = [
  {beat: 0,   draw: skyline},                                                              // a drawn plate, dark: it returns at the end
  {beat: 2.5, src: 'assets/img/dish.jpg', arc: [[.25,.28],[.5,.2],[.75,.28]]},             // plain backdrop: keep it
  {beat: 4.5, src: 'assets/img/bun.jpg',  arc: [[.54,.48],[.6,.45],[.68,.48]], cut: true, ground: '#1f7f86'},  // busy backdrop: cut out
];
```

`arc.photo(image, options)` returns a painter for `sequence`:

- `arc`: three `[x,y]` points on the edge (start, crest, end) as fractions of the image. The crest goes to the top centre and the picture turns so the object lies below, so any stretch of a rim works, including its side. The points snap to the strongest edge within `snap` (default .03 of the image, 0 for a ragged edge you placed by eye).
- `radius` multiplies the shared radius. Below 1 shows more of the object; above 1 enlarges a picture that does not fill the frame.
- `cut: true` drops everything outside the circle and needs a `ground` (one colour, or a list for a vertical gradient). `inset` trims a dirty rim. The cut is circular: rectify an object photographed at an angle first.
- Without `ground` a backdrop that stops short is continued in its own colours. This suits studio backdrops and clear sky only; over streets, water or buildings it shows as a smeared band, so raise `radius` or use another crop.
- `ramp: 'hex hex …'` maps dark to light, for one-colour prints whose ink you need to match. It is not a way to add variety to photographs. `grade` takes a canvas filter. `shade` darkens a flat cut-out away from its rim. `ink` sets the type colour for the shot.

`sequence` takes `radius: [first, last]` in 1920-wide units; `[2400,1200]` suits photographs. The cuts fill the film up to the last eight beats, so a longer film only needs a larger `beats`. A drawn painter may carry `lift` to raise the type above a scalloped or spiky edge.

### Two pictures along one curve

`PROMO.arcMatch(F).reel({shots, crest:.44, radius:1.2})` clips two pictures to either side of the arc. Use it only when the comparison itself is the message (before / after, sketch / result), never as the default for a topic. Each shot is `{beat,draw}`, sorted from beat zero. Each `draw(view)` receives canvas context `g`, dimensions `w,h`, time `t`, absolute `beat`, progress `u`, shot index `i`, crest `y`, radius `r` and a contour `edge(x)`. `above` and `below` clip to the same contour (second argument: vertical offset in pixels); `cover` takes `crop`, `focus`, `target` and `zoom`; `type` sets a line on the arc. For a 2D film with intermittent black frames in Chrome, use `--software` for the draft and final render and recheck every frame.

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
There is no automatic object segmentation: `cut` is a circle, not a silhouette. For an irregular outline supply a transparent PNG with a `ground`. The three arc points still have to be read off the picture.
