# 幸蜀 · The Flight to Shu

![Into a mounted landscape, over the capital, along the map, past the beacons and onto a cliff road](preview.gif)

公元 756 年，唐玄宗逃出长安，翻山去往成都。镜头先停在一幅装裱好的青绿山水外，再骑马走进画里。随后是棋盘一样的长安城、沿真实坐标铺开的地图、一座接一座的烽火台，以及钉在崖壁上的栈道。全片带配音和字幕，片长约四分钟。

In 756 the Tang emperor Xuanzong fled Chang'an for Chengdu. The camera rides into a mounted landscape, then moves through the capital, a map, a chain of beacons and a plank road. The GIF plays short passages of the narrated Chinese film at double speed. The [poster](poster.jpg) is a frame from the same film.

## 本地渲染 · Render locally

完整影片没有放进仓库。下面的命令会生成这个风格的起步工程，换上你的事实和旁白就能做新片。需要 Node.js 18+、Python 和 edge-tts、支持 WebGL2 的 Chrome 或 Chromium、ffmpeg。Three.js 与字体从 CDN 加载，渲染时要联网。

The full film is not in the repository. These commands create the style's starter project, ready for your own facts and narration. You need Node.js 18+, Python with edge-tts, Chrome or Chromium with WebGL2, and ffmpeg. Three.js and the fonts load from a CDN, so rendering needs a connection.

```sh
node skills/bb-video/explainer/scripts/new.mjs videos/my-story --style qinglu --title "我的故事"
python3 skills/bb-video/explainer/scripts/tts.py videos/my-story
node skills/bb-video/promo/scripts/render.mjs videos/my-story --check
node skills/bb-video/promo/scripts/render.mjs videos/my-story
```

For English add `--lang en` to the first command. For portrait add `--aspect 9:16` to the last two. For a short piece on the beat, without narration, use `promo/scripts/new.mjs` with the same style.

## 复用 · Adapt the style

按内容挑场景：讲路线用地图，讲人数用军阵，讲决定用殿堂，讲难走的路用栈道。现成场景不够时，可以用同一套山石、屋宇、树木和人物搭新的。不必从一幅真画讲起。

Choose a set for each turn of the story, or build a new one from the same rocks, halls, trees and people. A real painting is optional. The [style guide](../../skills/bb-video/styles/qinglu/STYLE.md) lists every set, view and mark. The [runtime](../../skills/bb-video/promo/runtime/qinglu.js) draws them.

The landscapes, buildings and figures shown here are drawn in code. The [score](../../skills/bb-video/styles/qinglu/score.js) and [sound design](../../skills/bb-video/styles/qinglu/sound.js) are synthesized, under the repository's [MIT license](../../LICENSE). No painting scans, recordings or font files are bundled.
