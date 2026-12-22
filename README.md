<div align="center">

<h1>BB Video</h1>

<h3>An agent skill for making videos in pure code</h3>

<p>No editing app, no stock footage. You pick <b>the style</b>; narration, storyboard, voice, music, sound, layout and checks are the agent's job.</p>

<p>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-97ca00" alt="MIT license"></a>
<a href="#style-gallery"><img src="https://img.shields.io/badge/styles-49-fe7d37" alt="49 styles"></a>
<a href="#install-and-requirements"><img src="https://img.shields.io/badge/npm%20deps-0-44cc11" alt="no npm dependencies"></a>
<a href="#what-it-makes"><img src="https://img.shields.io/badge/aspect-16%3A9%20%C2%B7%209%3A16-007ec6" alt="16:9 and 9:16"></a>
<a href="README.zh-CN.md"><img src="https://img.shields.io/badge/README-%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-8250df" alt="简体中文 README"></a>
</p>

<a href="#style-gallery"><img src="examples/hero.gif" width="100%" alt="Samples in six styles: popup, ink, goldenage, blueprint, watercolour, manga"></a>

<p><a href="#quick-start">Quick start</a> · <a href="#what-it-makes">What it makes</a> · <a href="#style-gallery">Style gallery</a> · <a href="#how-it-works">How it works</a> · <a href="#install-and-requirements">Install</a></p>

</div>

## Quick start

Install the [`bb-video`](skills/bb-video) skill:

```bash
npx skills add BubbleBrainBB/BB-Video
```

Then just ask your agent:

> Make a whiteboard explainer: why is the sky blue?<br>
> Turn this geometry problem into a walkthrough video (attach a screenshot)<br>
> Make a launch video for https://example.com, 16:9 and 9:16<br>
> Tell the story of Liu Bang slaying the white snake as a shadow-puppet video<br>
> Tell a historical anecdote as a chat-log video

The agent shows you the facts, narration and storyboard first, then voices, draws and renders. Output goes to `videos/<name>/out/` (mp4, cover, and for whiteboard / riso a board overview image). Open `videos/<name>/index.html` in a browser to preview and scrub.

Before the first run, check [what it needs](#install-and-requirements).

## What it makes

<table>
<tr>
<td width="50%" valign="top"><b>Explainers</b><br>Phenomena ("why is the sky blue"), problem walkthroughs (including screenshots of problems), vocabulary, concepts, historical stories, how-tos, trivia, news and data. With voiceover, captions and background music.</td>
<td width="50%" valign="top"><b>Promos</b><br>Give it a URL; it researches the site (text, numbers, colours), captures screenshots, and builds a beat-driven promo with the product's real UI and brand colours. For websites, apps and software.</td>
</tr>
<tr>
<td width="50%" valign="top"><b>Everything built in</b><br>edge-tts voiceover with word-level timing, captions, music and sound effects synthesized in code, a cover frame, landscape (16:9) and portrait (9:16).</td>
<td width="50%" valign="top"><b>Self-checking</b><br>Before rendering, a lint check reports overlaps, text that leaves before it can be read, things off-frame, facts on screen that aren't in the brief, thin information, motion problems; after rendering, a frame check reports jumps, one-frame flashes and dead air (seconds of music with nothing new on screen).</td>
</tr>
</table>

The video follows the language of your request. Chinese and English are fully tuned; other languages work with any [edge-tts voice](https://github.com/rany2/edge-tts).

<!-- gallery:start -->
## Style gallery

**New [Blue-green landscape](examples/qinglu/)** — Tell Chinese history inside a Tang-style painting: ride into the picture, cross a real map, watch the beacons light at night. Start with `--style qinglu`. [Watch the GIF](examples/qinglu/preview.gif) · [Style guide](skills/bb-video/styles/qinglu/STYLE.md)

**[Arc match cuts](examples/arc-match/)** — Match scenes from your subject along one curve. Start a project with `--style arc-match --topic "subject or URL"`. Omit `--topic` to try *In the Round*, a 20-second study inspired by [Anthropic’s Claude Opus 5.5 launch film](https://x.com/claudeai/status/2102435511222890900). [Watch the GIF](examples/arc-match/preview.gif) · [Style guide](skills/bb-video/styles/arc-match/STYLE.md)

**[Y2K pocket chrome](skills/bb-video/styles/y2k/STYLE.md)** — Render the SPIN starter locally with `--style y2k` for a pink digital camera, iridescent CD and shutter cuts.

**[Signal glitch](skills/bb-video/styles/glitch/STYLE.md)** — Run the 8-second starter locally with `--style glitch`. Red and cyan waveforms slip out of sync, then lock together on the beat.

Choose from 49 styles. The [samples release](https://github.com/BubbleBrainBB/BB-Video/releases/tag/samples) hosts 44 full videos. [Kinetic print](examples/kinetic-print/) includes a locally renderable sample. The top row of each group plays a 7 s GIF and the other rows show stills. Expand each group for descriptions and sources. Narration is mostly in Chinese.

### Hand-drawn & painted · 9 styles

<table>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/whiteboard.mp4"><img src="examples/whiteboard/preview.gif" width="100%" alt="whiteboard"></a><br>
<b><code>whiteboard</code></b><br>
<sub>Handwriting, arrows, formulas</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/marker.mp4"><img src="examples/marker/preview.gif" width="100%" alt="marker"></a><br>
<b><code>marker</code></b><br>
<sub>Dry-erase markers, drawn live</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/pencil.mp4"><img src="examples/pencil/preview.gif" width="100%" alt="pencil"></a><br>
<b><code>pencil</code></b><br>
<sub>Pencil test on animation paper</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/hudson.mp4"><img src="examples/hudson/preview.gif" width="100%" alt="hudson"></a><br>
<b><code>hudson</code></b><br>
<sub>Ridge behind ridge, fading blue</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/drawnworld.mp4"><img src="examples/drawnworld/poster.jpg" width="100%" alt="drawnworld"></a><br>
<b><code>drawnworld</code></b><br>
<sub>One pen draws a whole world</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/storybook.mp4"><img src="examples/storybook/poster.jpg" width="100%" alt="storybook"></a><br>
<b><code>storybook</code></b><br>
<sub>Crayon mascots act it out</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/ink.mp4"><img src="examples/ink/poster.jpg" width="100%" alt="ink"></a><br>
<b><code>ink</code></b><br>
<sub>Ink-wash handscroll and seals</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/watercolour.mp4"><img src="examples/watercolour/poster.jpg" width="100%" alt="watercolour"></a><br>
<b><code>watercolour</code></b><br>
<sub>Washes, glazes, bare paper</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/impressionist.mp4"><img src="examples/impressionist/poster.jpg" width="100%" alt="impressionist"></a><br>
<b><code>impressionist</code></b><br>
<sub>Impasto oil, no black shadows</sub>
</td>
<td width="25%"></td>
<td width="25%"></td>
<td width="25%"></td>
</tr>
</table>

<details>
<summary>Full descriptions, samples and sources for these 9 styles</summary>

- **`whiteboard`**: an infinite hand-drawn board: handwriting, arrows, KaTeX formulas, cartoon characters that talk and point; ends on a numbered "knowledge map"<br>Sample: Liu Bang slays the white snake (a Han-dynasty legend) · [GIF](examples/whiteboard/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/whiteboard.mp4)
- **`marker`**: a glossy dry-erase whiteboard drawn in smooth, saturated liquid marker ink (no floating hand/pen): bold black felt-tip outlines, broad overlapping translucent chisel-tip marker fills (`multiply` layering), flat-tip highlighter sweeps, real stroke-order English and Chinese handwriting with subtle alcohol-ink overlap darkening, round magnets pinning cards/photos, and clean dry-erase S-sweep wipes between boards that leave faint ghosting streaks behind<br>Sample: The 25-Minute Rule (English narration): why the Pomodoro technique works — scrolling vs a 25:00 sprint, the 23-minute interruption cost charted in broad red and green marker fills, the Zeigarnik effect, and three magnet-pinned steps separated by dry-erase S-sweep wipes that leave faint ghosting streaks · [GIF](examples/marker/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/marker.mp4)<br><sub>Drawn in code · sources: Francesco Cirillo, Gloria Mark et al. (CHI 2008), Bluma Zeigarnik (1927)</sub>
- **`pencil`**: a hand-drawn pencil test: warm animation paper with peg holes and the drawing number, light blue construction lines under a pressure-weighted graphite line, smudge and hatching, drawings on twos with a gentle line boil; one drawing redraws itself into the next instead of a cut, machines really turn (wheels, cranks, chains geared by their teeth), faceless gesture figures, light pools in a graphite haze, one warm bloom at the peak; steps, numbers and contrast are drawn by hand<br>Sample: How the bicycle got its shape: one rider on one road, the machine redrawn into its next generation on the move — the running machine, pedals on the front wheel, the high wheel, the chain, air in the tyres, the diamond frame; each change has a mechanical reason, and every wheel and gear is computed · [GIF](examples/pencil/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/pencil.mp4)<br><sub>Faceless figures, machines drawn in code · sources: Science Museum Group, Stadt Mannheim, Cycling UK, Grace's Guide, DPMA, Library Company of Philadelphia</sub>
- **`drawnworld`**: one continuous picture drawn by a pen: a black stylus draws a whole invented world stroke by stroke in clean ink on warm white paper, growing outward from one small thing while the camera follows the pen and eases back; lines behind nearer parts never show through, every sign is lettered by the pen in real stroke order, a tag gets crossed out and rewritten as the story moves on; once the whole mechanism is on the page, a colour wash spreads across it and reveals sky, hills and trees, and the held wide shot comes alive as its machines start one by one<br>Sample: Why inflation happens: one bread stall and one price tag grow into a whole invented town, one area per cause — more money, more buyers than goods, rising costs, expectations feeding themselves; the colour arrives only when the whole mechanism is on the page · [GIF](examples/drawnworld/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/drawnworld.mp4)<br><sub>Invented town, nothing real drawn · sources: IMF, U.S. BLS, Federal Reserve History, Hanke &amp; Krus, PBS, National Bureau of Statistics of China</sub>
- **`storybook`**: a hand-drawn storybook with its own mascots: warm grey paper with fibres, ink outlines with a slight hand wobble, coloured-pencil hatching with a soft rim; each project defines its own cast of original cute characters (bean, round, blob, gem, star, capsule or pillar bodies, a sprout or antenna on top) that squash, stretch, blink and hop, acting an invisible process out with tangible props on little stages along one ground line — filing cabinets, an easel sheet, a monitor, a big button, stacking blocks, signposts, paper planes, cards flipping to ✓; small dark monospace tags float above them with a ✓ result line; one character splits into clones that each carry a task card, then they merge back into one; the camera travels from stage to stage<br>Sample: How the body beats a cold: a rhinovirus copies itself in the cells of the nose, the cells raise the alarm, white cells arrive, one T cell becomes thousands, memory cells stay — and why the next cold still comes · [GIF](examples/storybook/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/storybook.mp4)<br><sub>General health information, not medical advice · original characters drawn in code · sources: CDC, NHS, Jacobs et al. 2013, Foxman et al. 2015, Eccles 2005, Barclay et al. 1989</sub>
- **`ink`**: ink-wash handscroll: brush strokes, seals, figures in Chinese painting style<br>Sample: The Tang poem "On Stork Tower" · [GIF](examples/ink/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/ink.mp4)
- **`watercolour`**: a watercolour being painted on cold-press paper, with no outlines: colour makes the shapes. Washes are transparent and darken each other like real glazes, so bare paper is the only white; pigment gathers into a slightly darker, uneven rim where a wash dried and settles into the paper's tooth; the painting's ragged edge stays inside the frame. Paint blooms out from where the brush touched, follows a stroke or grows along a branch, dark and soft while wet, then dry and hard-edged. Colour can be washed out again by a wet front that leaves a pale stain, and comes back as a new glaze. Information is told in paint: a counted field of dabs where a share loses or takes colour, swatches whose depth is the number, strokes pulled up from a pencil baseline, a pencil-ringed close-up, one glaze over the whole scene. A slow camera over one sheet, a fresh sheet per chapter, serif notes that soak in, a painted title<br>Sample: Why corals are turning white: a reef is painted in, then washed white patch by patch; a pencil-ringed close-up of one polyp shows the algae that give it colour and food being pushed out by warm water; the four global bleaching events as swatches that deepen (21% → 37% → 68% → 84% of reef area under bleaching-level heat) and a hundred dabs of which 84 lose their colour; then what recovery takes · [GIF](examples/watercolour/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/watercolour.mp4)<br><sub>Painted in code, no photos · sources: NOAA Coral Reef Watch, NOAA Ocean Service, NOAA NESDIS, ICRI, AIMS, GBRMPA, GCRMN</sub>
- **`impressionist`**: an impressionist impasto oil painting on primed woven linen canvas: thick, opaque hog-bristle brushstrokes that blend two pigments on the brush with fine bristle grooves and subtle 3D impasto ridge highlights and shadows. Shadows are painted in luminous cobalt blue and violet rather than black (broken colour / optical mixing); harbour water shimmers horizontally, sunlit fields sway, starry skies swirl, and the exact same scene can shift continuously across hours of light. Information is told in thick oil paint — squeezed pigment swatches, side-by-side colour studies and palette-knife impasto bars — with diagonal palette-knife sweeps between canvases and Debussy-inspired Lydian piano and strings<br>Sample: Why Shadows Aren't Black (English narration): how the 1841 tin paint tube and vivid new pigments took artists outdoors — shimmering harbour sunrise, four sculpted oil swatches, a Monet haystack shifting into violet-amber dusk beside a studio-vs-outdoor shadow study, and Rouen Cathedral transforming from golden stone into starry cobalt night · [GIF](examples/impressionist/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/impressionist.mp4)<br><sub>Painted in code, no photos · sources: Musée Marmottan Monet, Metropolitan Museum of Art, Smithsonian, National Gallery, Musée d'Orsay</sub>
- **`hudson`**: a 19th-century American wilderness panorama in smooth oil glazes, built in depth: a low sun veiled in haze, ridge behind ridge fading paler and bluer (aerial perspective), light rays in the valley air, a mirror lake with a path of glitter, a dark foreground of framing pines, a blasted tree and rocks, and one tiny figure for scale; canvas weave, fine age cracks and amber varnish over the paint, a gilt frame on a burgundy museum wall. The canvas is glazed in over an umber underpainting and the light comes up last; the air is a dial — thicken it, thin it, or take it away (the sky goes black and the far ridge is as dark and sharp as the near one); one picture turns from noon to sunset to dusk; the camera pushes in with real parallax and walks along the wall from one framed painting to the next. Information is told as engraved labels on leader lines, a surveyor's sight line, oil colour chips matched to the painting's own air, and museum wall labels (WebGL2)<br>Sample: Why Distant Mountains Look Blue (English narration): the same forest is deep green nearby and pale blue far away, and the blue is in the air between; one green seen through more and more air becomes three colour chips; the air is taken out of the painting — a black sky, every ridge equally dark and sharp — before a walk to a painting of the Moon; the Cherokee name for the Great Smoky Mountains, Shaconage, means “place of the blue smoke”; Leonardo named it aerial perspective, and a last canvas is glazed in ridge by ridge, near to far, and turns to sunset · [GIF](examples/hudson/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/hudson.mp4)<br><sub>All four paintings are original and drawn in code; none copies an existing painting · Sources: Encyclopaedia Britannica, AMS Glossary of Meteorology, U.S. National Park Service, NASA Earth Observatory, BBC Sky at Night Magazine, The Metropolitan Museum of Art</sub>

</details>

### Paper & craft · 7 styles

<table>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/origami.mp4"><img src="examples/origami/preview.gif" width="100%" alt="origami"></a><br>
<b><code>origami</code></b><br>
<sub>Paper unfolds into each scene</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/cutout.mp4"><img src="examples/cutout/preview.gif" width="100%" alt="cutout"></a><br>
<b><code>cutout</code></b><br>
<sub>Matisse-style paper cut-outs</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/collage.mp4"><img src="examples/collage/preview.gif" width="100%" alt="collage"></a><br>
<b><code>collage</code></b><br>
<sub>Torn-paper desk, one long take</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/shadow.mp4"><img src="examples/shadow/preview.gif" width="100%" alt="shadow"></a><br>
<b><code>shadow</code></b><br>
<sub>Shadow puppets by lamplight</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/popup.mp4"><img src="examples/popup/poster.jpg" width="100%" alt="popup"></a><br>
<b><code>popup</code></b><br>
<sub>A pop-up paper world unfolds</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/tapestry.mp4"><img src="examples/tapestry/poster.jpg" width="100%" alt="tapestry"></a><br>
<b><code>tapestry</code></b><br>
<sub>A medieval scroll, stitched</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/tarot.mp4"><img src="examples/tarot/poster.jpg" width="100%" alt="tarot"></a><br>
<b><code>tarot</code></b><br>
<sub>One push, and the deck falls on the beat</sub>
</td>
<td width="25%"></td>
</tr>
</table>

<details>
<summary>Full descriptions, samples and sources for these 7 styles</summary>

- **`origami`**: folded paper: creases, shading, paper unfolding into the next scene<br>Sample: Why is the sky blue? · [GIF](examples/origami/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/origami.mp4)
- **`cutout`**: Matisse paper cut-outs<br>Sample: Why is the sky blue? · [GIF](examples/cutout/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/cutout.mp4)
- **`collage`**: a paper-collage news explainer: one take across a table covered in torn paper — halftone photos with credits, faded poster layers, red rubber stamps, a typewriter quote with a highlighter sweep, tape and push pins; the camera floats, pushes in and travels with depth of field; numbers and history are told with paper props — a paper-doll grid that turns red, a red thread pinned along a timeline, cut-paper bars on notebook paper, a line chart on graph paper with pins riding the lines, a big character printed on a certificate; a fixed frame with channel, date and a source line<br>Sample: Gold, from $35 to $5,318: the 1934 peg, Bretton Woods, Nixon closing the gold window, central banks buying, and 2026's record and sell-off · [GIF](examples/collage/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/collage.mp4)<br><sub>Photos via Wikimedia Commons: NARA, Oliver F. Atkins (public domain), Stevebidmead (CC0) · prices: COMEX, World Gold Council, Reuters</sub>
- **`shadow`**: shadow puppetry: carved, translucent leather puppets on a lamp-lit screen<br>Sample: Liu Bang slays the white snake, with character voices · [GIF](examples/shadow/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/shadow.mp4)
- **`popup`**: a 3D pop-up paper craft diorama unfolding from a sepia-sketched architectural blueprint sheet (Three.js + tilt-shift macro depth of field): a folk-art paper steam train travels along a curved 3D spline track as square painted paper tiles flip from sepia ink into vivid grass, cobblestones and river water ahead of it, while flat cutouts of barns, windmills, multi-arch stone viaducts, crossed-card trees, patterned hills, streetlamps and harbour houses hinge 90° upright with crisp shadows. Lighting shifts smoothly from bright afternoon to amber dusk to a glowing twilight harbour before sweeping back into an aerial overview of the entire unfolded world<br>Sample: How Railways Shrank Time (English narration): a 3D pop-up paper diorama unfolding from a sepia blueprint sheet — painted grass, river and cobble tiles flip over ahead of a folk-art steam train while barns, spinning windmills, a six-arch stone viaduct, crossed-card trees, lanterns and a glowing twilight harbour town hinge 90° upright under a miniature tilt-shift lens · [GIF](examples/popup/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/popup.mp4)<br><sub>Built in Three.js + procedural paper textures, no photos · sources: Encyclopaedia Britannica, National Railway Museum, Royal Museums Greenwich</sub>
- **`tapestry`**: a Bayeux-Tapestry embroidered scroll: undyed linen with a visible weave, everything stitched in a few wool colours — stem-stitch outlines, laid-and-couched fills, bare linen for faces and hands; upper and lower borders of birds and beasts between diagonal bars; stylised trees divide the scenes; flat side-on figures with big gestures; act titles under a branch arch and running captions stitched in Chinese; figures and objects stitch themselves on thread by thread while one long cloth scrolls past, pushing in until single threads show<br>Sample: How the book came to be: clay tablets, papyrus scrolls, the parchment codex, Cai Lun's paper, the Diamond Sutra, Bi Sheng's movable type, Gutenberg's Bible, the steam press, the first e-book · [GIF](examples/tapestry/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/tapestry.mp4)<br><sub>Generic stitched figures · sources: British Museum, The Met, Britannica, Book of the Later Han, Dream Pool Essays, British Library, Library of Congress, Project Gutenberg</sub>
- **`tarot`**: tarot domino: thick gilt-edged Tarot cards drawn in code on a mirror-dark velvet table with an inlaid golden astrolabe, candles and stars. One card is tipped and everything knocks itself down on the beat, each contact a mallet note: runs and curves, a gate that forks into three lanes, a spiral that counts up, a last card hanging on the edge — then every card leaves the floor, comes back as giant letters and flips to show its picture. The domino physics is solved every frame (box against box), so cards rest on, push and carry each other and never pass through one another (Three.js)<br>Sample: BB Video — Tarot Domino (128 BPM, music-only, 16:9 &amp; 9:16): you tip one card ("you only pick the style") and the workflow falls into place, splits into 16:9 / 1:1 / 9:16, counts through a spiral of all 44 style samples and rebuilds itself as a giant BB · [GIF](examples/tarot/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/tarot.mp4)<br><sub>Original procedural Tarot engravings drawn in code · pictures are this repository's samples · facts from this repository</sub>

</details>

### Print & graphic · 9 styles

<table>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/pop.mp4"><img src="examples/pop/preview.gif" width="100%" alt="pop"></a><br>
<b><code>pop</code></b><br>
<sub>Ben-Day dots, comic panels</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/bauhaus.mp4"><img src="examples/bauhaus/preview.gif" width="100%" alt="bauhaus"></a><br>
<b><code>bauhaus</code></b><br>
<sub>Geometry and primary colours</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/ascii.mp4"><img src="examples/ascii/preview.gif" width="100%" alt="ascii"></a><br>
<b><code>ascii</code></b><br>
<sub>Pictures built from characters</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/riso.mp4"><img src="examples/riso/preview.gif" width="100%" alt="riso"></a><br>
<b><code>riso</code></b><br>
<sub>Spot colours and halftone</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/swiss.mp4"><img src="examples/swiss/poster.jpg" width="100%" alt="swiss"></a><br>
<b><code>swiss</code></b><br>
<sub>Giant grotesk type on a grid</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/op.mp4"><img src="examples/op/poster.jpg" width="100%" alt="op"></a><br>
<b><code>op</code></b><br>
<sub>Moving black-and-white illusions</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/grain.mp4"><img src="examples/grain/poster.jpg" width="100%" alt="grain"></a><br>
<b><code>grain</code></b><br>
<sub>Two spot colours, grain, no lines</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/manga.mp4"><img src="examples/manga/poster.jpg" width="100%" alt="manga"></a><br>
<b><code>manga</code></b><br>
<sub>Manga pages that move</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="examples/kinetic-print/"><img src="examples/kinetic-print/poster.jpg" width="100%" alt="kinetic-print"></a><br>
<b><code>kinetic-print</code></b><br>
<sub>Plates spring into type · render locally</sub>
</td>
</tr>
</table>

<details>
<summary>Full descriptions, samples and sources for these 9 styles</summary>

- **`pop`**: pop art: Ben-Day dots, bold outlines, comic panels<br>Sample: Why is the sky blue? · [GIF](examples/pop/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/pop.mp4)
- **`bauhaus`**: constructivism / Bauhaus: geometry, primary colours, diagonal type<br>Sample: The Bauhaus: a school that lasted fourteen years · [GIF](examples/bauhaus/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/bauhaus.mp4)
- **`ascii`**: ASCII character art<br>Sample: What is ASCII? · [GIF](examples/ascii/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/ascii.mp4)
- **`riso`**: risograph print: spot-colour overprint, halftone, slight misregistration, one magazine page per chapter<br>Sample: Grok Bot, a kinetic promo · [GIF](examples/riso/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/riso.mp4)<br><sub>Footage from its public website</sub>
- **`swiss`**: Swiss poster kinetic typography: giant grotesk type cropped by the frame edge on a grid, black plus one accent taken from the brand; letters rise one by one, digits roll into place, the poster pulls out into a wall of its colour variants, a word repeats into a full-screen pattern; the information is typography too: numbered lists, check-chip grids, giant numerals, bar charts, old / new comparisons, real screenshots annotated like poster elements<br>Sample: Artificial Analysis Intelligence Index v5: the AI benchmark launched on October 27, 2026 — nine evaluations, the leaderboard, the open-weights gap, cost per task · [GIF](examples/swiss/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/swiss.mp4)<br><sub>Figures and charts from artificialanalysis.ai</sub>
- **`op`**: op art: moving black-and-white fields (WebGL)<br>Sample: Stripe, from its homepage · [GIF](examples/op/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/op.mp4)<br><sub>Footage from its public website</sub>
- **`grain`**: a flat vector illustration with grain shading: warm off-white paper, two spot colours (coral and navy by default) and their tints, no outlines; volume and light are stipple grain that never boils; round-head figures on a thin ground line, buildings, streets and rooms that transform from era to era; very little text — a timeline ruler whose year ticks over, signs and readouts; information drawn into the picture: circular close-up insets, a small navy diagram card, dial needles and clock wedges that move, counters that roll, rows of repeated things, columns rising from the ground line, a spotlight that dims the rest; the camera pushes, travels and opens an iris onto the next scene<br>Sample: How people lit the night: from stone lamps and tallow candles to gas, the electric bulb, fluorescent tubes and LEDs — light got brighter and far cheaper · [GIF](examples/grain/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/grain.mp4)<br><sub>Illustrative scenes, no real people drawn · sources: Nordhaus 1996, Fouquet &amp; Pearson 2006, Royal Swedish Academy of Sciences 2014, Edison Papers, IEEE</sub>
- **`manga`**: a black-and-white manga page that moves: screentone, panels with gutters, slanted and bleeding frames, speed and focus lines, drawn Japanese sound effects and balloons; the camera reads panel by panel, punches in and shakes on the hits, pages turn or get slashed open, a full-page splash for the climax; original code-drawn characters<br>Sample: Caffeine's 45 minutes: how a cup of coffee keeps you awake, told as a shōnen battle · [GIF](examples/manga/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/manga.mp4)<br><sub>General health information, not medical advice · original characters drawn in code · sources: IOM, EFSA, FDA, Reichert et al. 2022</sub>
- **`kinetic-print`** A registration pin leads the camera through three plates of sun, mountains and waves. The rim becomes a taut line that stops and springs into letters.<br>Paper Tides · [GIF](examples/kinetic-print/preview.gif) · [source and local render](examples/kinetic-print/)

</details>

### Retro film & cartoons · 8 styles

<table>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/newsreel.mp4"><img src="examples/newsreel/preview.gif" width="100%" alt="newsreel"></a><br>
<b><code>newsreel</code></b><br>
<sub>A 1930s cinema newsreel</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/rubberhose.mp4"><img src="examples/rubberhose/preview.gif" width="100%" alt="rubberhose"></a><br>
<b><code>rubberhose</code></b><br>
<sub>1930s rubber-hose cartoon</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/trailer.mp4"><img src="examples/trailer/preview.gif" width="100%" alt="trailer"></a><br>
<b><code>trailer</code></b><br>
<sub>Letterbox, title cards, BRAAM</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/tableau.mp4"><img src="examples/tableau/preview.gif" width="100%" alt="tableau"></a><br>
<b><code>tableau</code></b><br>
<sub>A street at night, one window lit</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/pixel.mp4"><img src="examples/pixel/poster.jpg" width="100%" alt="pixel"></a><br>
<b><code>pixel</code></b><br>
<sub>8-bit game with chiptune</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/goldenage.mp4"><img src="examples/goldenage/poster.jpg" width="100%" alt="goldenage"></a><br>
<b><code>goldenage</code></b><br>
<sub>Gouache city, cel characters</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/mystery.mp4"><img src="examples/mystery/poster.jpg" width="100%" alt="mystery"></a><br>
<b><code>mystery</code></b><br>
<sub>Deadpan retro-TV “science”</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/lumen.mp4"><img src="examples/lumen/poster.jpg" width="100%" alt="lumen"></a><br>
<b><code>lumen</code></b><br>
<sub>A dark room, one light source</sub>
</td>
</tr>
</table>

<details>
<summary>Full descriptions, samples and sources for these 8 styles</summary>

- **`newsreel`**: a 1930s cinema newsreel: archive photos with source tags, supers and rubber stamps on scratchy black-and-white film, intertitles, a brass march<br>Sample: The 2026 Tesla Roadster reveal, as a 1930s newsreel · [GIF](examples/newsreel/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/newsreel.mp4)<br><sub>Photos from Wikimedia Commons (CC0 / public domain / CC BY 2.0 Steve Jurvetson)</sub>
- **`rubberhose`**: a 1930s black-and-white rubber-hose cartoon: grey watercolour washes and pen work behind an inked cast of things that come alive, with white gloves, pie-cut eyes and rubber-hose limbs, all bouncing on the beat to a hot two-beat band, drawn on twos with a boiling line and projected as a worn print (heavy grain, flicker, dust, scratches, a splice bump on every cut). Gags carry the telling: objects wake up and dance, time itself goes wrong, an alarm clock swells and bursts, and the band stops dead while everyone freezes<br>Sample: The Clock Goes Crazy: at midnight a whole clock factory wakes up and dances, time itself goes wrong, an alarm clock explodes, and the night janitor winds the master clock down until everything freezes, except one tiny watch · [GIF](examples/rubberhose/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/rubberhose.mp4)<br><sub>A wordless short with an invented cast, no real people or places named</sub>
- **`pixel`**: 8-bit game: sprites, game UI, chiptune<br>Sample: Why old Famicom games had so few colours · [GIF](examples/pixel/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/pixel.mp4)
- **`trailer`**: a Hollywood movie trailer in a 2.39:1 letterbox: code-painted cinematic shots (space, planets, corridors, rim-lit silhouettes) under a teal-orange grade and grain, black one-phrase cards in metallic type, a lone piano ping and a ticking clock, then BRAAMs and taiko as the cuts speed up, a beat of silence, the title slam, the release date and the billing block<br>Sample: Deep Space Echo, the trailer for an original, fictional sci-fi film · [GIF](examples/trailer/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/trailer.mp4)<br><sub>A fictional film · every shot, sound and name made in code</sub>
- **`goldenage`**: a golden-age American theatrical cartoon: a painted gouache night city of Art Deco towers and warm windows behind inked cel characters, drawn on twos with a boiling line and projected as a film print. Cartoon physics carry the telling: a giant ball flattens to a pancake and rebounds, skyscrapers accordion and ring like springs, an impact frame on every hit, characters hang in mid-air, and dead-still pauses set the laughs up; a small hot band and a slide whistle follow every action<br>Sample: The Moon Fell Down: a tiny worker loosens one screw, the moon drops onto Manhattan and bounces from tower to tower, a crane slings it back into the sky, and then a star comes loose · [GIF](examples/goldenage/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/goldenage.mp4)<br><sub>A wordless short with an invented cast, no real people or places named</sub>
- **`mystery`**: a deadpan mock-science TV show: a blue 4:3 old-TV picture, an outlined title with red key words, numbered "symptoms" in brush script acted out by rubber-hose cartoon stickers, a chat screen, a storm of words, then a test card; or a case-file look (fog, struck-out guesses, an evidence board, a sourced answer)<br>Sample: Why your friend should call you dad (a deadpan mock-science proof) · [GIF](examples/mystery/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/mystery.mp4)<br><sub>Fiction, for fun · cartoons drawn in code</sub>
- **`lumen`**: a dark motivational animated short: a code-drawn room nearly all black, lit by one motivated light — a phone screen on a face, a red alarm clock, a desk lamp, moonlight through blinds, dawn at a window — with rim light, a giant shadow on the wall, haze and grain; one original protagonist (a soft square head, a cowlick that shows the mood) acts everything with eyes and brows; slow push-ins that hold on the face, a low second-person voice, white thumbnail-style title cards; facts told in light: a clock racing, gauges, the night as a line, an x-ray of the head<br>Sample: Five more minutes: revenge bedtime procrastination — the night that won't end, what it costs the next day, and one small decision · [GIF](examples/lumen/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/lumen.mp4)<br><sub>General health information, not medical advice · original character and sets drawn in code · sources: Kroese et al. 2014, CDC / AASM, Williamson &amp; Feyer 2000, Van Dongen et al. 2003, Chang et al. 2015</sub>
- **`tableau`**: a large colour photograph of an ordinary place at the blue hour, staged like a still from a film nobody made: a suburban street after rain, a bedroom or a kitchen at 3 a.m., one figure perfectly still. Every light source is in the frame and does the lighting — a window, a table lamp, an open fridge, a streetlamp's cone, a car's dome light — spilling warm into cold blue dark, with halation round the lamps, a little mist, a wet road that mirrors it all and fine grain. Nothing moves but the light and the air: a window goes dark, a clock turns over a minute, moths circle a lamp, the camera drifts a few percent; plates change with a shutter or a dissolve. Information is a serif title, one large figure with a line under it, a small label on a hairline, and the lights themselves (which window is lit, the time on a clock in the room). Every prop is drawn twice, as colour and as light, and a shader lights the scene (Canvas 2D + WebGL2). It is the look Gregory Crewdson's photographs made familiar, built as original scenes, never a re-staging of an existing photograph<br>Sample: 熬夜的账 (“The Cost of Staying Up”, Mandarin narration): why staying up late is bad for you — at 2 a.m. one window on the street is still lit; 17 hours awake is like a blood alcohol level of 0.05%, 24 hours like 0.10% (a car stopped in the road); the brain clears its waste during sleep, with the space between brain cells growing 60% in mice (rubbish waiting at the kerb under a streetlamp); under 6 hours a night means 4.2 times the chance of catching a cold compared with over 7 (a bedroom, the clock at 03:12); leptin down 18% and ghrelin up 28% (an open fridge); adults need at least 7 hours — and the last window goes dark · [GIF](examples/tableau/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/tableau.mp4)<br><sub>General health information, not medical advice · Scenes are invented and drawn in code · Sources: CDC / NIOSH, OSHA, Xie et al. 2013 (Science), Prather et al. 2015 (Sleep), Spiegel et al. 2004 (Annals of Internal Medicine)</sub>

</details>

### 3D & diagrams · 7 styles

<table>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/toy3d.mp4"><img src="examples/toy3d/preview.gif" width="100%" alt="toy3d"></a><br>
<b><code>toy3d</code></b><br>
<sub>Product UI as a toy 3D set</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/isometric.mp4"><img src="examples/isometric/preview.gif" width="100%" alt="isometric"></a><br>
<b><code>isometric</code></b><br>
<sub>An isometric miniature world</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/parable.mp4"><img src="examples/parable/preview.gif" width="100%" alt="parable"></a><br>
<b><code>parable</code></b><br>
<sub>Wordless stick-figure parable</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/monolith.mp4"><img src="examples/monolith/preview.gif" width="100%" alt="monolith"></a><br>
<b><code>monolith</code></b><br>
<sub>Something colossal in the fog</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/cutaway.mp4"><img src="examples/cutaway/poster.jpg" width="100%" alt="cutaway"></a><br>
<b><code>cutaway</code></b><br>
<sub>Slice it open, tour inside</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/blueprint.mp4"><img src="examples/blueprint/poster.jpg" width="100%" alt="blueprint"></a><br>
<b><code>blueprint</code></b><br>
<sub>Blueprints with moving gears</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/map.mp4"><img src="examples/map/poster.jpg" width="100%" alt="map"></a><br>
<b><code>map</code></b><br>
<sub>Print-style maps from real data</sub>
</td>
<td width="25%"></td>
</tr>
</table>

<details>
<summary>Full descriptions, samples and sources for these 7 styles</summary>

- **`toy3d`**: toy 3D: the product's real UI as physical slabs on a desk, a matte vinyl toy hopping across it (three.js)<br>Sample: Linear website promo · [GIF](examples/toy3d/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/toy3d.mp4)<br><sub>Footage from its public website</sub>
- **`isometric`**: an isometric miniature world: tiles on plinths, low-poly buildings, belts, vans and little people that move on their own; one thing followed through a whole system, its route painted on the ground, a clock on each stage, the part being talked about lifts while the rest fades (three.js)<br>Sample: How a parcel gets to you: one parcel followed from the warehouse to your door · [GIF](examples/isometric/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/isometric.mp4)<br><sub>Figures: China's State Post Bureau, 2025 · the little world and its courier brand are drawn in code</sub>
- **`parable`**: a wordless 3D stick-figure parable: a black void with a glossy floor that mirrors everything, glowing white stick figures with round heads, one fixed wide camera; two figures do the same thing in opposite ways — bricks laid one by one, piles, steps — and the contrast is the whole story; one red object carries the meaning; small monospace labels and counters, a single title at the end; vertical first, 15–45 s, music only by default<br>Sample: Compound interest: one figure builds 30 bricks on day one and sleeps for a year; the other adds 1% a day — slow for months, then it passes him (1.01³⁶⁵ ≈ 37.8) · [GIF](examples/parable/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/parable.mp4)<br><sub>Wordless · the numbers are computed, 1% a day is an illustration</sub>
- **`cutaway`**: a cutaway tour: one complete 3D model of a thing with insides, drawn like a textbook illustration in a single take — flat toon colour in two or three steps with one highlight, outlines in a darker tone of each fill, white paper outside and a cream interior. The closed thing appears with a scale bar tied to the camera, a hole grows in its shell into a cutaway, and the camera flies from part to part: the rest fades back, the part does one small action that shows its job, and a three-row card says its name, what it does and, small and grey, how the drawing differs from the real thing (thicker, larger, fewer, coloured), each with its source in the fact sheet; bordered labels on leader lines, a framed close-up with its own little model, a closing fact on a plate<br>Sample: Inside one eyeball: a human eye opens into a cutaway and a beam of light is followed through nine stops — cornea, pupil, lens, vitreous, retina, macula, rods and cones, blind spot, optic nerve; each card also says how the drawing differs from the real thing · [GIF](examples/cutaway/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/cutaway.mp4)<br><sub>Drawn in code, built in millimetres · sources: EyeWiki (AAO), AAO, Webvision, Purves <i>Neuroscience</i>, StatPearls, Curcio et al. 1990</sub>
- **`blueprint`**: a blueprint engineering drawing: cyanotype paper with a grid, white line work drafted in construction lines first, dimensions, leaders with numbered balloons, hatched sections, a parts list, a title block and one red pencil; mechanisms really work — gear trains mesh and turn at the right ratios, an escapement locks and releases, springs wind down, cams and levers move — in slow motion or time-lapse shown on the sheet; each subject arrives on a new sheet, and the camera pushes into a detail while the rest of the drawing falls back<br>Sample: What happens inside a mechanical watch: mainspring, going train, escapement, balance, motion work — drawn and running at the right ratios · [GIF](examples/blueprint/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/blueprint.mp4)<br><sub>A generic, illustrative movement · facts from Wikipedia</sub>
- **`map`**: an animated map from real geodata: paper land, engraved water lines along the coast, parks, street texture, cartographic labels; routes draw on stroke by stroke, a tram or train travels a line and stops on the word, stations pop in, areas spread like ink, callout cards pinned to places, a year counter and a locator globe; the camera turns the globe, dives to the street, flies between places and tilts to follow a train<br>Sample: The Boston subway: from the 1897 tunnel under Boston Common to today's four-colour network · [GIF](examples/map/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/map.mp4)<br><sub>Map drawn from MassDOT / MBTA data, U.S. Census TIGER/Line and Natural Earth</sub>
- **`monolith`**: something colossal and geometric standing in fog — a slab the height of a tower, a ring a kilometre across, a rough rock four hundred metres long — with a human figure a few pixels tall at its foot; one colour of air per scene (grey-teal mist, amber dust, a white desert, blue dusk, the black of space), a dim veiled sun, hard brutalist forms with long soft shadows and dark shafts through the haze, drifting dust, thin letterbox bars and film grain. Over the picture lies a hairline technical overlay: dimension lines with a figure, small crosses with leaders, orbits and trajectories drawn in true 3D, typed data lines, and titles in thin capitals tracked very wide. The sets are real 3D (sphere-traced in a WebGL2 shader: flat ground, dunes or a mirror floor, up to 10 bodies), each shot is one creeping camera move, and the fog closes between sets. It is the visual language of contemporary monumental sci-fi cinema — the look Denis Villeneuve's films made familiar — built as original sets, never a film's own ships, creatures or logos<br>Sample: The Visitor (English narration): in October 2017 a telescope in Hawaii caught something moving too fast to belong to the Sun — the interstellar object ‘Oumuamua; a scale study in mist (up to 400 m long, about ten times as long as wide, one person beside it); its open curve drawn from the real orbital elements, falling in from the direction of Lyra and passing the Sun at 87.3 km/s; a name that means “a messenger from afar arriving first”; a slight speed-up on the way out with no tail to be seen; it will never return · [GIF](examples/monolith/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/monolith.mp4)<br><sub>Its surface was never seen: the rock is an illustration of the reported proportions and colour, and the scale study never happened · Drawn in code · Sources: NASA Science, NASA / JPL, UC Berkeley (Bergner &amp; Seligman 2023), Wikipedia (orbital elements)</sub>

</details>

### Explainer & promo formats · 5 styles

<table>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/launch.mp4"><img src="examples/launch/preview.gif" width="100%" alt="launch"></a><br>
<b><code>launch</code></b><br>
<sub>Big type and real product UI</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/supercut.mp4"><img src="examples/supercut/preview.gif" width="100%" alt="supercut"></a><br>
<b><code>supercut</code></b><br>
<sub>Real footage cut on the beat</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/chat.mp4"><img src="examples/chat/preview.gif" width="100%" alt="chat"></a><br>
<b><code>chat</code></b><br>
<sub>A story told in a chat app</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/dossier.mp4"><img src="examples/dossier/preview.gif" width="100%" alt="dossier"></a><br>
<b><code>dossier</code></b><br>
<sub>Clippings and source documents</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/filmroom.mp4"><img src="examples/filmroom/poster.jpg" width="100%" alt="filmroom"></a><br>
<b><code>filmroom</code></b><br>
<sub>Freeze, circle, draw the play</sub>
</td>
<td width="25%"></td>
<td width="25%"></td>
<td width="25%"></td>
</tr>
</table>

<details>
<summary>Full descriptions, samples and sources for these 5 styles</summary>

- **`launch`**: launch-event motion design: big type, product screens, light / dark / brand-colour stages<br>Sample: Grok Bot, a launch film · [GIF](examples/launch/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/launch.mp4)<br><sub>Footage from its public website and app</sub>
- **`supercut`**: a beat-cut footage supercut: real-world footage (licence-clean stills with a move and a shutter smear, clips for the holds) hard-cut on the beat two or three shots a second, with one small white caption pill pinned at the exact centre that never moves — a sentence is typed into it word by word across several shots, words arrive scrambled or under a colour bar, its ink takes the colour of the picture under it, hairline guides run from its edges to the frame edges. The key word flashes as giant eroded type, a grid fills cell by cell or splits 1 → 4 → 16, a held shot with two message bubbles says something concrete every few seconds, then single-word end cards. Drums and bass, no sound on ordinary cuts. For brand mood and abstract selling points; promos only, and it needs real footage<br>Sample: Zed, the code editor: "Code at the speed of thought", cut to the beat over fifty pictures of fast things, machines and hands · [GIF](examples/supercut/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/supercut.mp4)<br><sub>Photos and clips from Wikimedia Commons (CC0 / public domain / CC BY 2.0: Bill Bradford, Mark Dumont, Mercado Viagens, Nicholas A. Tonelli, Oregon Department of Transportation, Shixart1985, flowcomm, kennymatic · CC BY 2.5: Greg L. Wright · CC BY 3.0: Gregory Wilson, 极客湾Geekerwan · CC BY 4.0: Henrysz, NOIRLab/NSF/AURA); <a href="examples/supercut/CREDITS.txt">full list</a></sub>
- **`chat`**: the story told in a messaging app: bubbles, typing, voice notes, cards<br>Sample: Lychees for Lady Yang, told as a group chat · [GIF](examples/chat/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/chat.mp4)
- **`dossier`**: finance / news commentary made of paper: newspaper clippings with a highlighted headline and halftone photos, real source documents under an invented masthead with the camera pushing into the quoted line and a translation bar or tag landing on it, sheets flying in, ink-brush wipes, thumbnail title cards, data callouts, a chapter bar and outlined captions<br>Sample: AI's bill: US tech stocks in October 2026, from a record high to the week of the Fed · [GIF](examples/dossier/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/dossier.mp4)<br><sub>News commentary, not investment advice · documents quoted from SEC, TSMC, Federal Reserve and company releases · pictures drawn in code</sub>
- **`filmroom`**: a coach's film session: real footage stops, a pen rings the player and draws her path, rewind and slow-motion replay with a tracked ring; a top-down tactics board and shot charts from game data<br>Sample: How one basket happened: Fenerbahçe vs Samsun Canik, 2018 · [GIF](examples/filmroom/preview.gif) · [full video](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/filmroom.mp4)<br><sub>Game footage: TBF, CC BY 3.0, via Wikimedia Commons</sub>

</details>
<!-- gallery:end -->

## How it works

Every frame is drawn with HTML / SVG / canvas as a pure function of time and rendered frame by frame in headless Chrome; music and sound effects are synthesized in code, and ffmpeg encodes the mp4.

```mermaid
flowchart LR
    A["script.json (narration)"] --> B["tts.py"] --> C["audio + word-level timeline"]
    D["index.html · renderFrame(t)"] --> E["render.mjs"] --> F["Chrome, frame by frame"] --> G["ffmpeg"] --> H["mp4"]
    C --> E
    E --> I["lint check · captions · music + sound effects"]
    H --> J["frame check: jumps · flashes · dead air"]
```

Each frame is a pure function of time, so renders are deterministic and parallel, and the agent can look at any moment as a still before rendering the whole video.

## Install and requirements

With the [`skills`](https://github.com/vercel-labs/skills) CLI (Claude Code, Codex, Cursor, OpenCode and other agents):

```bash
npx skills add BubbleBrainBB/BB-Video                                      # pick interactively
npx skills add BubbleBrainBB/BB-Video --skill bb-video -a claude-code -g   # globally for Claude Code
```

<details>
<summary>Or copy the folder yourself</summary>

```bash
git clone https://github.com/BubbleBrainBB/BB-Video.git
cp -r BB-Video/skills/bb-video ~/.claude/skills/
```

</details>

No npm dependencies. It needs:

| Requirement | What it is for |
|---|---|
| **Node.js 18+** | runs the render scripts |
| **Google Chrome** or Chromium | takes the frames; set `CHROME_PATH` if it is not in the default location |
| **ffmpeg** | encodes the mp4; must be on your `PATH` |
| **Python 3** and **[edge-tts](https://github.com/rany2/edge-tts)** | the voiceover, `pip install edge-tts` |
| An internet connection | the voiceover, web fonts and the few libraries some styles load from jsDelivr (three.js for `toy3d`; GSAP / Matter.js only if a page asks for them) |
| Optional: [Blender](https://www.blender.org) 3.6+ | `toy3d` mascots (otherwise three.js builds them) |

## Privacy & security

- **Narration text is sent to Microsoft's online speech service** (that is how edge-tts works). Don't put confidential material in the narration.
- **Promo research opens the website you give it** in headless Chrome and takes screenshots (no logins, no downloads of site files).
- **Archive photo search** (`footage.mjs`, used when a film needs real photos you didn't supply) sends the search words to the Wikimedia Commons API, and downloads only the files you approve, with their licence and credit.
- Web fonts and libraries come from jsDelivr / unpkg at pinned versions. Nothing else goes over the network: no telemetry, no API keys, no accounts.
- `render.mjs` opens a project's `index.html` in headless Chrome with local file access, which means running that project's code. Render only projects you or your agent made.

## License

[MIT](LICENSE). Bundled third-party code: [KaTeX](https://katex.org) (MIT, see `skills/bb-video/explainer/runtime/katex/LICENSE`).

<details>
<summary>Licenses of the libraries and fonts loaded from CDNs</summary>

three.js (MIT), GSAP (Standard "no charge" license), Matter.js (MIT); fonts LXGW WenKai, Excalifont, Noto Sans / Serif SC, Inter, Oswald and others (SIL OFL 1.1).

</details>
