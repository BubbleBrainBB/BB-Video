# 万物有弧 · In the Round

![A single arc connects a sunrise, a meniscus, a star chart and a flock of birds on paper](preview.gif)

一颗露珠和一轮太阳有多像？把它们的边缘叠在同一条弧线上，画面一切，尺度就变了。《万物有弧》用 37 个镜头做了这个实验。前半段留给眼睛，后半段的字沿着弧顶排开，一行字读完，画面已经换了好几次。

The full film lasts 20 seconds. A pitched breath marks each change of material. The silent preview shows selected shots at their original pace. [View the poster](poster.jpg).

## 创作灵感 · Inspiration

《万物有弧》的灵感来自 Anthropic 的 [Claude Opus 5.5 宣传片](https://x.com/claudeai/status/2102435511222890900)。原片里，地平线、叶片的边缘和插画中的山坡先后落在同一条弧线上。我们沿用了这个剪辑创意，用代码绘制画面、创作配乐并合成音效。

[Anthropic’s Claude Opus 5.5 launch film](https://x.com/claudeai/status/2102435511222890900) inspired *In the Round*. In the launch film, the horizon, the edge of a leaf and an illustrated hillside all follow the same curve across cuts. We borrowed that editing idea and created the artwork, music and sound effects in code.

## 本地渲染 · Render locally

在仓库根目录运行。使用 Node.js 18+、Chrome 或 Chromium、ffmpeg 和本地中文字体。首次运行前按仓库说明装好依赖。英文版在第一条命令后加 `--lang en`。

Run from the repository root with the dependencies installed. Add `--lang en` to the first command for English lettering.

```sh
node skills/bb-video/promo/scripts/new.mjs videos/in-the-round --style arc-match --title "万物有弧"
node skills/bb-video/promo/scripts/render.mjs videos/in-the-round --offline --check --fps 25
node skills/bb-video/promo/scripts/render.mjs videos/in-the-round --offline --fps 25 --workers 1 --blur 1
```

打开 `videos/in-the-round/out/video-16x9.mp4`。在检查与渲染命令末尾加 `--aspect 9:16` 或 `--aspect 1:1` 可生成竖版或方版。

## 改作 · Adapt the film

为新主题制作时，先用 `--style arc-match --topic "主题或网址"` 新建工程。到作品页找能说明主题的素材，把来源和用途记在 `brief.md` 中，再用弧线衔接这些画面。[主题模板](../../skills/bb-video/styles/arc-match/topic.html) 中的 `story` 接受本地图片和裁切位置。

仅改作《万物有弧》时，在生成的 `index.html` 中修改 `phrases`、`title`、`name` 和 `shots`，同步更新 `brief.md` 的文字出处。镜头和字幕分别按拍计时。可保留开场地平线，换成自己绘制的纹理或图案。

See the [starter](../../skills/bb-video/styles/arc-match/index.html), [drawing guide](../../skills/bb-video/styles/arc-match/STYLE.md) and [runtime](../../skills/bb-video/promo/runtime/arc-match.js). All the artwork, [music](../../skills/bb-video/styles/arc-match/score.js) and [effects](../../skills/bb-video/styles/arc-match/sound.js) are generated from code under the repository's [MIT license](../../LICENSE). Local fonts determine the glyph shapes. The example includes no recordings, screenshots, external footage or bundled fonts.
