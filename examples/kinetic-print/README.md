# 纸上潮汐 · Paper Tides

![Three plates separate and spring back into lettering](preview.gif)

一枚朱红色套准点带着镜头穿过日轮、山脊和海浪。三张印版重新叠合后，镜头贴着圆边推进。细线在 9.50 秒压住，9.60 秒回弹，最后织成「潮汐」二字。

The 7-second GIF plays at double speed. The full 14-second sample includes an original synthesized score and effects. Both the [poster](poster.jpg) and GIF come from the Chinese render.

## 本地渲染 · Render locally

在仓库根目录运行以下命令。需要 Node.js 18+、Chrome 或 Chromium、ffmpeg 和支持中文的本地字体。示例无需截图、配音或下载素材。

From the repository root, use Node.js 18+, Chrome or Chromium, ffmpeg and a local CJK font. For English lettering add `--lang en` to the first command. No asset downloads or narration are needed.

```sh
node skills/bb-video/promo/scripts/new.mjs videos/paper-tides --style kinetic-print --title "纸上潮汐"
node skills/bb-video/promo/scripts/render.mjs videos/paper-tides --check --fps 60
node skills/bb-video/promo/scripts/render.mjs videos/paper-tides --fps 60 --workers 1 --blur 1 --encoder cpu
```

Open `videos/paper-tides/out/video-16x9.mp4`. For portrait or square output, add `--aspect 9:16` or `--aspect 1:1` to both render commands.

## 复用 · Adapt the film

在生成的 `index.html` 里替换 2 至 5 个印版绘制函数、短标题、结尾字和色板。每张印版共用半径 500 的圆形画布，按从后到前的顺序绘制。调整 BPM 可改变整段时长，`hold` 单独控制停顿秒数。

Edit the generated [starter](../../skills/bb-video/styles/kinetic-print/index.html) and its brief. The [style guide](../../skills/bb-video/styles/kinetic-print/STYLE.md) documents the plate coordinates, timing and lettering. The [runtime](../../skills/bb-video/promo/runtime/kinetic-print.js) handles projection, the pin and the spring.

All illustration paths, the [score](../../skills/bb-video/styles/kinetic-print/score.js) and [sound design](../../skills/bb-video/styles/kinetic-print/sound.js) were written for this example under the repository's [MIT license](../../LICENSE). Text uses local fonts, so letter shapes vary by system. No font files, samples or recordings are bundled.
