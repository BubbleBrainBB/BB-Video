<div align="center">

<h1>BB Video</h1>

<h3>用代码做视频的 Agent 技能</h3>

<p>不用剪辑软件，不用素材库。你只选<b>风格</b>，旁白、分镜、配音、音乐、音效、排版和检查都交给 Agent。</p>

<p>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-97ca00" alt="MIT license"></a>
<a href="#风格画廊"><img src="https://img.shields.io/badge/%E9%A3%8E%E6%A0%BC-49%20%E7%A7%8D-fe7d37" alt="49 种风格"></a>
<a href="#安装与环境"><img src="https://img.shields.io/badge/npm%20%E4%BE%9D%E8%B5%96-0-44cc11" alt="没有 npm 依赖"></a>
<a href="#能做什么"><img src="https://img.shields.io/badge/%E7%94%BB%E5%B9%85-16%3A9%20%C2%B7%209%3A16-007ec6" alt="横屏 16:9，竖屏 9:16"></a>
<a href="README.md"><img src="https://img.shields.io/badge/README-English-8250df" alt="English README"></a>
</p>

<a href="#风格画廊"><img src="examples/hero.gif" width="100%" alt="六种风格的样片：立体书、水墨、黄金卡通、蓝图、水彩、漫画分镜"></a>

<p><a href="#30-秒上手">30 秒上手</a> · <a href="#能做什么">能做什么</a> · <a href="#风格画廊">风格画廊</a> · <a href="#原理">原理</a> · <a href="#安装与环境">安装与环境</a></p>

</div>

## 30 秒上手

装上技能 [`bb-video`](skills/bb-video)：

```bash
npx skills add BubbleBrainBB/BB-Video
```

然后直接跟 Agent 说：

> 用白板动画讲一下：天为什么是蓝的？<br>
> 把这道几何题做成讲解视频（附上截图）<br>
> 给 https://example.com 做一支发布视频，横屏竖屏都要<br>
> 用皮影戏讲刘邦斩白蛇<br>
> 用聊天记录风格讲一个历史典故

Agent 会先给你看事实、旁白和分镜，再配音、画、渲染。成片在 `videos/<名字>/out/`（mp4、封面；白板和孔版还有一张全貌图）。用浏览器打开 `videos/<名字>/index.html` 可以预览、拖动进度。

第一次用之前，先看一眼[需要装什么](#安装与环境)。

## 能做什么

<table>
<tr>
<td width="50%" valign="top"><b>讲解视频</b><br>现象（"天为什么是蓝的"）、解题（可以直接给题目截图）、单词、概念、历史故事和典故、操作教程、冷知识、新闻和数据。带旁白、字幕和垫底配乐。</td>
<td width="50%" valign="top"><b>宣传片</b><br>给一个网址，它先调研网站（文字、数字、颜色），截取素材，再做一支卡拍的宣传片，用产品真实的界面和品牌色。网站、App、软件都行。</td>
</tr>
<tr>
<td width="50%" valign="top"><b>都是内置的</b><br>edge-tts 配音（逐词时间）、字幕、代码合成的配乐和音效、封面，横屏 16:9 和竖屏 9:16。</td>
<td width="50%" valign="top"><b>自己检查</b><br>渲染前查重叠、字没读完就消失、出画、画面上的事实在 brief 里查不到、信息太少、动效问题；渲染后查跳帧、闪一帧、空放（几秒只有音乐、画面上没有新东西）。</td>
</tr>
</table>

用什么语言提要求，视频就用什么语言。中文和英文调得最好，其他语言用任意 [edge-tts 声音](https://github.com/rany2/edge-tts)。

<!-- gallery:start -->
## 风格画廊

**新增 [走进青绿山水](examples/qinglu/)**　在一幅唐风青绿山水里讲历史：镜头骑马入画，沿真实坐标的地图赶路，夜里看烽火一站站亮起。用 `--style qinglu` 创建工程。[看动图](examples/qinglu/preview.gif) · [风格说明](skills/bb-video/styles/qinglu/STYLE.md)

**[弧线匹配剪辑 Arc match](examples/arc-match/)**　根据主题找素材，让不同画面在同一条弧线上交接。用 `--style arc-match --topic "主题或网址"` 创建主题工程。省略 `--topic` 可体验《万物有弧》。这支示例的灵感来自 Anthropic 的 [Claude Opus 5.5 宣传片](https://x.com/claudeai/status/2102435511222890900)。[看动图](examples/arc-match/preview.gif) · [风格说明](skills/bb-video/styles/arc-match/STYLE.md)

**[Y2K 千禧年数码](skills/bb-video/styles/y2k/STYLE.md)**　用 `--style y2k` 在本地渲染《电子花园》，体验粉色数码相机、镭射光盘和快门分屏。

**[信号故障 Glitch](skills/bb-video/styles/glitch/STYLE.md)**　用 `--style glitch` 在本地体验 8 秒示例，红、青两路波形短暂错位，随后踩着节拍重新同步。

共 49 种风格。已有 44 支完整视频可在 [samples 发布页](https://github.com/BubbleBrainBB/BB-Video/releases/tag/samples) 播放或下载。[动态印刷](examples/kinetic-print/) 提供本地渲染示例。每组第一排是 7 秒动图，其余是静态封面。展开各组可查看说明和来源。旁白以中文为主。

### 手绘与笔触 · 9 种

<table>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/whiteboard.mp4"><img src="examples/whiteboard/preview.gif" width="100%" alt="whiteboard"></a><br>
<b><code>whiteboard</code></b> 白板<br>
<sub>手写、箭头、公式和卡通人物</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/marker.mp4"><img src="examples/marker/preview.gif" width="100%" alt="marker"></a><br>
<b><code>marker</code></b> 马克笔白板<br>
<sub>粗马克笔实时画，干擦换页</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/pencil.mp4"><img src="examples/pencil/preview.gif" width="100%" alt="pencil"></a><br>
<b><code>pencil</code></b> 铅笔手绘<br>
<sub>动画纸上的铅笔样片</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/hudson.mp4"><img src="examples/hudson/preview.gif" width="100%" alt="hudson"></a><br>
<b><code>hudson</code></b> 哈德逊河画派<br>
<sub>层层远山，越远越蓝</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/drawnworld.mp4"><img src="examples/drawnworld/poster.jpg" width="100%" alt="drawnworld"></a><br>
<b><code>drawnworld</code></b> 线稿成世界<br>
<sub>一支笔画完，颜色才漫开</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/storybook.mp4"><img src="examples/storybook/poster.jpg" width="100%" alt="storybook"></a><br>
<b><code>storybook</code></b> 手绘绘本<br>
<sub>彩铅小角色演出抽象过程</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/ink.mp4"><img src="examples/ink/poster.jpg" width="100%" alt="ink"></a><br>
<b><code>ink</code></b> 水墨<br>
<sub>手卷、笔触、印章</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/watercolour.mp4"><img src="examples/watercolour/poster.jpg" width="100%" alt="watercolour"></a><br>
<b><code>watercolour</code></b> 水彩<br>
<sub>颜料晕开、叠色、留白</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/impressionist.mp4"><img src="examples/impressionist/poster.jpg" width="100%" alt="impressionist"></a><br>
<b><code>impressionist</code></b> 印象派<br>
<sub>厚涂笔触，影子不用黑</sub>
</td>
<td width="25%"></td>
<td width="25%"></td>
<td width="25%"></td>
</tr>
</table>

<details>
<summary>这 9 种风格的完整说明、样片和资料来源</summary>

- **`whiteboard` 白板**：一块无限大的手绘白板：手写字、箭头、KaTeX 公式、会说话会指的卡通人物；结尾拉远成带编号的"知识地图"<br>样片：刘邦斩白蛇（典故） · [动图](examples/whiteboard/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/whiteboard.mp4)
- **`marker` 马克笔白板**：一块微反光的冷白搪瓷干擦白板，用顺滑饱满的液态白板马克笔实时绘出画面（默认无浮空手/笔）：粗黑马克笔勾勒轮廓、宽头彩色马克笔以半透明叠色斜涂上色（`multiply` 重叠处自然加深，无蜡笔干涩感）、平头荧光笔一扫高亮、英/中文按真实笔顺手写、彩色圆磁铁固定卡片；每讲完一页用干擦 S 形扫过清空并留下极淡的灰印残影<br>样片：《The 25-Minute Rule》（英文旁白）：用液态干擦马克笔讲番茄工作法为什么有效——刷手机对比 25:00 计时、红绿宽马克笔柱状图讲被打断一次恢复需 23 分钟、蔡格尼克效应，以及三张彩色圆磁铁固定的实操卡片，页间用干擦 S 形扫过清空并留淡灰残影 · [动图](examples/marker/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/marker.mp4)<br><sub>用代码画的 · 资料来源：Francesco Cirillo、Gloria Mark 等（CHI 2008）、Bluma Zeigarnik（1927）</sub>
- **`pencil` 铅笔手绘动画**：手绘动画的铅笔样片：带定位孔和张号的暖色动画纸，淡蓝色构造线上压着有轻重的石墨线，晕染加排线，一拍二加轻微的线条抖动；不用硬切，一张画直接重画成下一张；机械真的在转（车轮、曲柄、按齿数咬合的链条），无脸的速写人形，石墨雾里的光池，高潮处一次暖色亮起；步骤、数字和对比都用手画出来<br>样片：《自行车是怎么变成今天这样的》：一个人一条路，车边骑边重画成下一代——跑步机、前轮脚踏、高轮车、链条、充气轮胎、菱形车架；每一次变形都有机械上的原因，每个轮子和齿轮都是算出来的 · [动图](examples/pencil/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/pencil.mp4)<br><sub>无脸人形，机械由代码画出 · 来源：Science Museum Group、Stadt Mannheim、Cycling UK、Grace's Guide、DPMA、Library Company of Philadelphia</sub>
- **`drawnworld` 线稿成世界**：全片只有一幅画，由一支笔画出来：黑色的笔在暖白色的纸上用干净的墨线一笔笔画出整个虚构的世界，从一个小东西开始往外长，镜头跟着笔走，隔一会儿缓缓拉远；被挡住的线不会透出来，所有招牌都由笔按真实笔顺写出，一张价签随着故事推进被划掉重写；整个机制都画完之后，颜色才漫过纸面，露出天空、远山和树，最后的定格全景里机器依次启动，整个世界活了过来<br>样片：《为什么会有通货膨胀》：一个面包摊、一张价签，一路长成一座虚构的小镇，一块区域讲一个原因——钱变多、人抢着买、成本上涨、预期自我实现；整个机制都画完，颜色才漫开 · [动图](examples/drawnworld/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/drawnworld.mp4)<br><sub>虚构的小镇，没有画任何真实的人和机构 · 来源：IMF、美国劳工统计局、Federal Reserve History、Hanke &amp; Krus、PBS、国家统计局</sub>
- **`storybook` 手绘绘本吉祥物**：浅灰纸底带纤维，墨线带一点手抖，彩铅排线上色，右下有一圈暗部；每个项目自己定一组原创的可爱角色（豆子、圆球、软团、多面体、星形、胶囊、柱形的身体，头上一根芽或天线），挤压拉伸、眨眼、一蹦一蹦地走；角色在一条地面线上的小舞台上，用实物道具把看不见的过程演出来——文件柜、画架、显示器、大按钮、积木、路牌、纸飞机、翻成 ✓ 的卡片；头顶浮着深色等宽小标签，下面打出一行 ✓ 结果；一个角色分出几个分身，各拿一张任务卡、各干一件事，最后合回一个；镜头沿着地面线一个舞台一个舞台地走过去<br>样片：《感冒了，身体怎么打败病毒》：鼻病毒钻进鼻子里的细胞复制自己，细胞拉响警报，白细胞赶来，T 细胞一个分成几千个，最后留下记忆细胞——为什么还会再感冒 · [动图](examples/storybook/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/storybook.mp4)<br><sub>一般健康知识，不是医疗建议 · 原创角色，用代码画 · 资料：CDC、NHS、Jacobs et al. 2013、Foxman et al. 2015、Eccles 2005、Barclay et al. 1989</sub>
- **`ink` 水墨**：手卷：笔触、印章、国画人物<br>样片：唐诗《登鹳雀楼》 · [动图](examples/ink/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/ink.mp4)
- **`watercolour` 水彩**：一张正在冷压纸上画出来的水彩，不勾边，颜色自己成形。色层是透明的，像真的罩色一样层层叠深，白色只来自留白的纸；颜料干后在边缘聚成一圈略深、宽窄不均的水痕，沉进纸纹里；画的毛边留在画面里。颜料从落笔处晕开、顺着一笔扫过、或沿着枝干长出来，湿的时候深而软，干了变浅、边缘变硬。颜色还能被一道水线洗掉，留下淡淡的色渍，再罩一层又回来。信息用颜料讲：一片数得清的色点（其中一部分被洗掉或换色）、深浅就是数值的色卡、从铅笔基线往上拉的笔画、铅笔圈起来的特写、罩在整个场景上的一层色。镜头在一张纸上慢慢移，每章换一张新纸；衬线小字渗出来，标题是画上去的<br>样片：《珊瑚为什么在变白》：一片珊瑚礁画出来，再一片片被洗白；铅笔圈起来的特写里，给珊瑚颜色和养分的共生藻被过热的海水逼走；四次全球大白化画成越来越深的色卡（遇到白化级高温的珊瑚礁面积 21% → 37% → 68% → 84%），100 个色点里 84 个被洗掉颜色；最后是恢复要多久 · [动图](examples/watercolour/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/watercolour.mp4)<br><sub>用代码画的，没有照片 · 资料来源：NOAA Coral Reef Watch、NOAA Ocean Service、NOAA NESDIS、ICRI、AIMS、GBRMPA、GCRMN</sub>
- **`impressionist` 印象派油画**：亚麻油画布上的厚涂印象派油画：不透明的猪鬃粗笔触一笔笔堆叠成形，每笔混合双色颜料，带有细腻鬃毛刷纹与微立体厚涂高光阴影。阴影绝不用纯黑，而是用钴蓝与紫罗兰并置（印象派分色光学混色）；港口水面波光粼粼、阳光麦田轻摆、星夜天空漩涡流转，同一建筑还能随日光从金色正午渐变成钴蓝星夜；信息用油画颜料讲——挤出的厚涂色团、并列色彩研究卡、刮刀油画柱状图，换场时以斜向刮刀油彩扫过画布，配德彪西风莉迪亚调式钢琴与弦乐<br>样片：《Why Shadows Aren't Black》（英文旁白）：为什么影子不是黑色的——1874 巴黎雾港日出、1841 锡管颜料与四团厚涂油彩色块、从正午渐变为暮色的莫奈干草堆与钴蓝紫罗兰阴影对比，以及在旋转星夜下从金色石墙化作钴蓝剪影的鲁昂大教堂（25 幅干草堆、30+ 幅大教堂） · [动图](examples/impressionist/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/impressionist.mp4)<br><sub>用代码厚涂绘制，没有照片 · 资料来源：马蒙丹莫奈美术馆、大都会艺术博物馆、史密森学会、英国国家美术馆、奥赛博物馆</sub>
- **`hudson` 哈德逊河画派**：19 世纪美国荒野全景画，用平滑的油画罩染画出纵深：低垂的太阳隐在雾气里，一层层山脊越远越淡、越远越蓝（空气透视），光束落在山谷的雾里，湖面如镜、一道碎金，深色的前景里是当画框用的松树、枯树和岩石，还有一个衬托尺度的小人；画面上有画布纹理、细小的龟裂和琥珀色清漆，外面是鎏金画框，挂在暗红色的美术馆墙上。画是当场画出来的：先是赭色底稿，颜色一层层罩上去，最后光亮起来；空气可以调——变浓、变淡，或者整个拿走（天空变黑，远山和近山一样深、一样清楚）；同一幅画能从正午走到日落再到黄昏；镜头带着真实视差推进画里，再沿着墙从一幅画走到下一幅；信息用雕版式的标注讲：引线上的斜体小字、测量员的视线、按画里的空气算出来的油彩色卡、画框旁的展签（WebGL2）<br>样片：《Why Distant Mountains Look Blue》（英文旁白）：远山为什么是蓝的——同一片森林，近处深绿、远处淡蓝，蓝色不在山上，而在中间的空气里；同一种绿透过越来越多的空气，变成三张色卡；把空气拿走，天空变黑、每道山脊一样深一样清楚，再走到月球那幅画前；大雾山的切罗基语名字 Shaconage 意为“蓝烟之地”；达·芬奇把它叫作空气透视，最后一幅画从近到远一层层罩上颜色，转成日落 · [动图](examples/hudson/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/hudson.mp4)<br><sub>四幅画都是原创、用代码画的，没有临摹任何现有画作 · 资料来源：大英百科全书、美国气象学会术语表、美国国家公园管理局、NASA Earth Observatory、BBC Sky at Night Magazine、大都会艺术博物馆</sub>

</details>

### 纸艺与手工 · 7 种

<table>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/origami.mp4"><img src="examples/origami/preview.gif" width="100%" alt="origami"></a><br>
<b><code>origami</code></b> 折纸<br>
<sub>纸展开成下一个画面</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/cutout.mp4"><img src="examples/cutout/preview.gif" width="100%" alt="cutout"></a><br>
<b><code>cutout</code></b> 剪纸<br>
<sub>马蒂斯式的剪纸拼贴</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/collage.mp4"><img src="examples/collage/preview.gif" width="100%" alt="collage"></a><br>
<b><code>collage</code></b> 纸艺拼贴<br>
<sub>撕边剪报铺满桌面，一镜到底</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/shadow.mp4"><img src="examples/shadow/preview.gif" width="100%" alt="shadow"></a><br>
<b><code>shadow</code></b> 皮影戏<br>
<sub>油灯幕布上的透光人物</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/popup.mp4"><img src="examples/popup/poster.jpg" width="100%" alt="popup"></a><br>
<b><code>popup</code></b> 立体书<br>
<sub>纸雕世界一块块折起来</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/tapestry.mp4"><img src="examples/tapestry/poster.jpg" width="100%" alt="tapestry"></a><br>
<b><code>tapestry</code></b> 刺绣长卷<br>
<sub>一针一线绣出的长卷</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/tarot.mp4"><img src="examples/tarot/poster.jpg" width="100%" alt="tarot"></a><br>
<b><code>tarot</code></b> 塔罗多米诺<br>
<sub>推倒一张，整副牌踩着节拍倒下去</sub>
</td>
<td width="25%"></td>
</tr>
</table>

<details>
<summary>这 7 种风格的完整说明、样片和资料来源</summary>

- **`origami` 折纸**：折痕、明暗，纸展开成下一个画面<br>样片：为什么天空是蓝色的 · [动图](examples/origami/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/origami.mp4)
- **`cutout` 剪纸**：马蒂斯的剪纸拼贴<br>样片：为什么天空是蓝色的 · [动图](examples/cutout/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/cutout.mp4)
- **`collage` 纸艺拼贴新闻解说**：一张铺满撕边纸片的桌面，一镜到底：网点印刷的老照片（底部署名）、褪色的海报底层、红色印章、打字机引语加荧光笔、胶带和图钉；镜头漂移、推近、带景深横移到下一张纸；数字和历史都用纸做的道具讲——纸人方阵变红、红线串起的时间线、笔记本纸上的剪纸柱状图、方格纸上带图钉的折线、印在凭证上的大字；固定的栏目名、日期地点和资料来源行<br>样片：《黄金：从 35 美元到 5318 美元》：1934 年定价、布雷顿森林、尼克松关闭兑换窗口、央行买金，再到 2026 年的纪录与大跌 · [动图](examples/collage/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/collage.mp4)<br><sub>照片来自维基共享资源：美国国家档案馆、Oliver F. Atkins（公有领域）、Stevebidmead（CC0）· 价格：COMEX、世界黄金协会、路透社</sub>
- **`shadow` 皮影戏**：刻花、透光的牛皮人物，油灯照着的幕布<br>样片：刘邦斩白蛇（带角色配音） · [动图](examples/shadow/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/shadow.mp4)
- **`popup` 立体书纸雕世界**：铺在泛黄棕墨建筑蓝图上的 3D 立体书纸雕世界（Three.js + 微距移轴景深）：一辆民艺风红蓝纸雕蒸汽火车沿着 3D 曲线铁轨前行，前方一块块手绘方形纸砖从线稿翻面变成青草地、石板路与碧绿河流，平躺的农舍、风车、多孔石拱高架桥、十字交叉纸板树、波纹纸山、路灯与彩色海港小屋依次 90° 折起立定并投下利落纸影；天色从明朗午后流转到琥珀黄昏与灯火通明的蓝调海港，片尾镜头缓缓拉高俯瞰整座盛开的微缩纸雕世界<br>样片：《How Railways Shrank Time》（英文旁白）：铺在棕墨建筑蓝图上的 3D 立体书纸雕世界——民艺风蒸汽火车沿曲线铁轨前行，前方一块块纸砖从蓝图翻面化作草地、碧绿河流与海港石板，谷仓、风车、六孔石拱高架桥、十字交叉纸板树、路灯与灯火通明的暮色海港依次 90° 折起立定，微距移轴景深最后拉高俯瞰全境 · [动图](examples/popup/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/popup.mp4)<br><sub>Three.js + 程序化纸艺纹理绘制，没有照片 · 资料来源：大英百科全书、英国国家铁路博物馆、格林尼治皇家博物馆</sub>
- **`tapestry` 贝叶挂毯 · 中世纪刺绣长卷**：一整块看得见经纬的亚麻布，所有东西都用几种羊毛线绣上去：轮廓是茎绣，大块颜色是铺线钉线，脸和手露出布底；上下两条花边，斜杠隔开一只只鸟兽；风格化的树分开场景；人物扁平、侧身、动作夸张；每一卷的标题在树枝拱门下，旁白用中文绣字；人物和器物一针一线地绣出来，整条长卷慢慢卷过，推近时能看清一根根线<br>样片：《一本书是怎么来的》：泥板、纸莎草长卷、羊皮纸册子、蔡伦造纸、《金刚经》、毕昇活字、古腾堡《圣经》、蒸汽印刷机、第一本电子书 · [动图](examples/tapestry/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/tapestry.mp4)<br><sub>人物均为通用的刺绣形象 · 资料来源：大英博物馆、大都会艺术博物馆、大英百科全书、《后汉书》、《梦溪笔谈》、大英图书馆、美国国会图书馆、古腾堡计划</sub>
- **`tarot` 塔罗多米诺**：代码画的厚卡烫金塔罗牌，立在嵌着金色星盘的镜面丝绒桌上，四周是烛光和星空。推倒第一张，一切踩着节拍自己倒下去，每一次相撞是一个木琴音：长队与弯道、门牌一撞分成三条线、一圈螺旋边倒边数数、最后一张悬在边缘——然后所有牌离地起飞，拼回巨大的字母，再翻面露出各自的画面。倒牌物理每一帧实时求解（盒体对盒体），牌与牌只会靠着、推着，不会互相穿过（Three.js）<br>样片：《BB Video 塔罗多米诺》（128 BPM 纯配乐，横屏 16:9 与竖屏 9:16）：你只推一张牌（“你只选风格”），流程自己倒到位，分成 16:9 / 1:1 / 9:16 三条线，一圈螺旋数过全部 44 种风格的样片，最后拼成巨大的 BB · [动图](examples/tarot/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/tarot.mp4)<br><sub>原创程序化塔罗雕版，用代码绘制 · 牌面图片是本仓库的样片 · 事实来自本仓库文档</sub>

</details>

### 印刷与平面 · 9 种

<table>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/pop.mp4"><img src="examples/pop/preview.gif" width="100%" alt="pop"></a><br>
<b><code>pop</code></b> 波普<br>
<sub>网点、粗描边、漫画格</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/bauhaus.mp4"><img src="examples/bauhaus/preview.gif" width="100%" alt="bauhaus"></a><br>
<b><code>bauhaus</code></b> 包豪斯<br>
<sub>几何、三原色、斜排大字</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/ascii.mp4"><img src="examples/ascii/preview.gif" width="100%" alt="ascii"></a><br>
<b><code>ascii</code></b> 字符画<br>
<sub>字符拼出的画面</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/riso.mp4"><img src="examples/riso/preview.gif" width="100%" alt="riso"></a><br>
<b><code>riso</code></b> 孔版印刷<br>
<sub>专色套印、网点、轻微错版</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/swiss.mp4"><img src="examples/swiss/poster.jpg" width="100%" alt="swiss"></a><br>
<b><code>swiss</code></b> 瑞士排版<br>
<sub>网格上的巨大无衬线字</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/op.mp4"><img src="examples/op/poster.jpg" width="100%" alt="op"></a><br>
<b><code>op</code></b> 欧普<br>
<sub>会动的黑白错视图案</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/grain.mp4"><img src="examples/grain/poster.jpg" width="100%" alt="grain"></a><br>
<b><code>grain</code></b> 颗粒插画<br>
<sub>两种专色加颗粒，没有描边</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/manga.mp4"><img src="examples/manga/poster.jpg" width="100%" alt="manga"></a><br>
<b><code>manga</code></b> 漫画分镜<br>
<sub>会动的黑白漫画页</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="examples/kinetic-print/"><img src="examples/kinetic-print/poster.jpg" width="100%" alt="kinetic-print"></a><br>
<b><code>kinetic-print</code></b> 动态印刷<br>
<sub>分版、牵引、回弹成字 · 本地渲染</sub>
</td>
</tr>
</table>

<details>
<summary>这 9 种风格的完整说明、样片和资料来源</summary>

- **`pop` 波普**：网点、粗描边、漫画格<br>样片：为什么天空是蓝色的 · [动图](examples/pop/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/pop.mp4)
- **`bauhaus` 构成主义 / 包豪斯**：几何、三原色、斜排的大字<br>样片：包豪斯：一所只办了十四年的学校 · [动图](examples/bauhaus/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/bauhaus.mp4)
- **`ascii` 字符画**：ASCII 字符拼出的画面<br>样片：什么是 ASCII 码 · [动图](examples/ascii/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/ascii.mp4)
- **`riso` 孔版印刷**：专色套印、网点、轻微错版，一章一页杂志<br>样片：Grok Bot 动态文字宣传片 · [动图](examples/riso/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/riso.mp4)<br><sub>画面取自其公开官网</sub>
- **`swiss` 瑞士风动态排版**：瑞士国际主义海报动起来：网格上巨大的无衬线字、被画面边缘裁切，只有黑色加一种从品牌取来的强调色；字母一个个升起，数字按位滚动到位，海报拉远成一面不同配色的海报墙，一个词铺成满屏图案；信息也用排版讲：编号列表、打勾卡片网格、巨型数字、条形图、新旧对比，真实截图像海报元素一样加标注<br>样片：《智能指数 v5》：Artificial Analysis 在 2026 年 10 月 27 日发布的 AI 基准——九项评测、榜单、开放权重差距、每个任务的成本 · [动图](examples/swiss/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/swiss.mp4)<br><sub>数字和图表来自 artificialanalysis.ai</sub>
- **`op` 欧普**：黑白错视图案在动（WebGL）<br>样片：Stripe 官网宣传片 · [动图](examples/op/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/op.mp4)<br><sub>画面取自其公开官网</sub>
- **`grain` 扁平颗粒插画**：暖白纸底、两种专色（默认珊瑚红和藏青）加它们的浅色，没有描边；体积和光全靠颗粒点，颗粒固定不闪；圆脑袋小人站在一条细地平线上，房子、街道、屋子随年代变成下一幕；字很少：底部会跳年份的时间尺、招牌和读数；信息画进画面里：圆形放大镜头、小小的藏青示意卡、转动的表针和时钟扇区、滚动的计数、一排排重复的东西、从地平线升起的柱子、压暗其余部分的聚光；镜头推近、横移，用圆形转场进入下一幕<br>样片：《人类怎么点亮夜晚》：从石灯、牛油蜡烛到煤气灯、电灯泡、荧光灯和 LED——光越来越亮，也便宜了几千倍 · [动图](examples/grain/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/grain.mp4)<br><sub>示意插画，不画真人 · 资料：Nordhaus 1996、Fouquet &amp; Pearson 2006、瑞典皇家科学院 2014、Edison Papers、IEEE</sub>
- **`manga` 日漫 · 漫画分镜**：会动的黑白漫画页：网点、分格和格间距、斜格和出血格、速度线和集中线、画进画面里的拟声词（ドン / ゴゴゴ）和对话框；镜头按阅读顺序一格格读，关键格推进、打击时震屏，翻页或斩切换页，高潮用整页大图；角色全部原创、用代码画<br>样片：《咖啡因的45分钟》：一杯咖啡为什么让人清醒，讲成一场少年漫对决 · [动图](examples/manga/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/manga.mp4)<br><sub>一般健康信息，不构成医疗建议 · 角色原创、由代码绘制 · 资料来源：IOM、EFSA、FDA、Reichert 等 2022</sub>
- **`kinetic-print` 动态印刷**　一枚套准点牵着镜头穿过日轮、山脊和海浪三张印版。合版后，圆边拉成细线，骤停，再回弹成字。<br>《纸上潮汐》 · [动图](examples/kinetic-print/preview.gif) · [源码与本地渲染](examples/kinetic-print/)

</details>

### 复古影像与卡通 · 8 种

<table>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/newsreel.mp4"><img src="examples/newsreel/preview.gif" width="100%" alt="newsreel"></a><br>
<b><code>newsreel</code></b> 老新闻片<br>
<sub>三十年代的影院新闻片</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/rubberhose.mp4"><img src="examples/rubberhose/preview.gif" width="100%" alt="rubberhose"></a><br>
<b><code>rubberhose</code></b> 橡皮管卡通<br>
<sub>黑白老拷贝，踩着爵士弹跳</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/trailer.mp4"><img src="examples/trailer/preview.gif" width="100%" alt="trailer"></a><br>
<b><code>trailer</code></b> 预告片<br>
<sub>遮幅、金属字卡、BRAAM</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/tableau.mp4"><img src="examples/tableau/preview.gif" width="100%" alt="tableau"></a><br>
<b><code>tableau</code></b> 暮色剧照<br>
<sub>夜里的街，只剩一扇窗亮着</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/pixel.mp4"><img src="examples/pixel/poster.jpg" width="100%" alt="pixel"></a><br>
<b><code>pixel</code></b> 像素<br>
<sub>8-bit 游戏和芯片音乐</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/goldenage.mp4"><img src="examples/goldenage/poster.jpg" width="100%" alt="goldenage"></a><br>
<b><code>goldenage</code></b> 黄金卡通<br>
<sub>水粉夜城和赛璐珞角色</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/mystery.mp4"><img src="examples/mystery/poster.jpg" width="100%" alt="mystery"></a><br>
<b><code>mystery</code></b> 悬疑探秘<br>
<sub>老电视里的假正经科普</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/lumen.mp4"><img src="examples/lumen/poster.jpg" width="100%" alt="lumen"></a><br>
<b><code>lumen</code></b> 暗调动画<br>
<sub>黑房间里只有一个光源</sub>
</td>
</tr>
</table>

<details>
<summary>这 8 种风格的完整说明、样片和资料来源</summary>

- **`newsreel` 老新闻片**：上世纪三十年代的影院新闻片：带出处的资料照片、印在胶片上的字幕和橡皮图章、划痕黑白胶片、字幕卡、铜管进行曲<br>样片：特斯拉 2026 Roadster 发布会，做成三十年代新闻片 · [动图](examples/newsreel/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/newsreel.mp4)<br><sub>照片来自 Wikimedia Commons（CC0 / 公有领域 / CC BY 2.0 Steve Jurvetson）</sub>
- **`rubberhose` 黑白橡皮管卡通**：1930 年代美国的黑白橡皮管卡通：灰色水彩打底、钢笔勾线的场景前面，是一群活过来的东西，戴白手套、长着切角圆眼、胳膊腿像橡皮管，全都踩着二拍子的热爵士乐队一起弹跳；一拍二绘制、线条微微抖动，放映出来是一卷老旧的拷贝（重颗粒、闪烁、灰尘、划痕、每个剪接点闪一下）。用一个接一个的笑点讲故事：东西醒过来跳舞，时间本身乱了套，闹钟胀大到炸开，乐队戛然而止，全场冻住<br>样片：《疯狂的时钟》：午夜，整座钟表工厂醒过来跳舞，时间本身乱了套，闹钟炸开了花，值夜班的清洁工把主钟的发条拧停，全场冻住，只剩一只小手表还在走 · [动图](examples/rubberhose/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/rubberhose.mp4)<br><sub>没有台词的短片，角色都是虚构的，没有画任何真实的人</sub>
- **`pixel` 像素**：8-bit 游戏：像素小人、游戏界面、芯片音乐<br>样片：红白机的颜色：为什么老游戏只有这几种颜色 · [动图](examples/pixel/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/pixel.mp4)
- **`trailer` 电影预告片**：好莱坞电影预告片：2.39:1 遮幅里用代码画的电影镜头（太空、行星、走廊、逆光剪影），青橙调色和胶片颗粒；黑底金属字卡，一张一句；孤零零的钢琴单音和滴答声，然后 BRAAM 和太鼓压上来、镜头越切越快，突然全静，片名砸出，定档日期和演职员表<br>样片：《深空回声》：一部原创虚构科幻片的预告片 · [动图](examples/trailer/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/trailer.mp4)<br><sub>虚构电影 · 画面、声音和人名全部由代码生成</sub>
- **`goldenage` 美式黄金卡通**：美国黄金时代的影院卡通：水粉画的午夜城市，装饰艺术风的高楼和暖黄的窗，前面是墨线赛璐珞角色，一拍二绘制、线条微微抖动，带着放映拷贝的质感。用卡通物理讲故事：巨大的球压成薄饼再弹回去，摩天楼像弹簧一样压缩、回弹，每次撞击都有冲击帧，角色悬在半空才发现脚下没路，死寂的定格把笑点垫起来；一支小乐队和滑哨紧跟每个动作<br>样片：《月亮掉下来了》：一个小工人拧松一颗螺丝，月亮砸向曼哈顿，在高楼之间弹来弹去，被起重机一弹射回天上，然后旁边一颗星星也松了 · [动图](examples/goldenage/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/goldenage.mp4)<br><sub>没有台词的短片，角色都是虚构的，没有画任何真实的人</sub>
- **`mystery` 悬疑探秘**：假正经的电视科普：4:3 老电视里的纯蓝画面，黑边白字标题、关键词标红，毛笔字写出"一、二、三"条"症状"，每条由复古卡通贴纸演出来，再配一段聊天截图、满屏大字，最后切到电视测试卡；也可以换成"破案"样子（迷雾、划掉的猜想、证据墙、有出处的答案）<br>样片：为什么你的朋友应该叫你爸爸（假正经科普论证） · [动图](examples/mystery/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/mystery.mp4)<br><sub>虚构内容，仅供娱乐 · 卡通画面由代码绘制</sub>
- **`lumen` 暗调励志动画**：代码画的房间几乎全黑，只有一个有来源的光——照在脸上的手机屏、红色闹钟、台灯、百叶窗的月光、窗外的晨光——带轮廓光、墙上的巨大影子、雾气和颗粒；一个原创主角（方圆脑袋、随情绪变化的呆毛）用眼睛和眉毛演出一切；慢推镜头停在脸上，低沉的第二人称旁白，封面式白色大字卡；事实用光来讲：飞速跳动的时钟、发光仪表、夜晚时间线、头部透视图<br>样片：《再刷五分钟》：报复性熬夜——不想结束的夜晚、第二天的代价，和一个小小的决定 · [动图](examples/lumen/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/lumen.mp4)<br><sub>一般健康信息，不构成医疗建议 · 角色和场景原创、由代码绘制 · 资料来源：Kroese 等 2014、CDC / AASM、Williamson &amp; Feyer 2000、Van Dongen 等 2003、Chang 等 2015</sub>
- **`tableau` 暮色剧照**：一张蓝调时分的大幅彩色照片，拍的是再普通不过的地方，却像一部没人拍过的电影的剧照：雨后的郊区街道，凌晨三点的卧室或厨房，一个一动不动的人；所有光源都在画面里、也只有它们在照明——一扇窗、一盏台灯、打开的冰箱、路灯的光锥、汽车的顶灯——暖光溢进冷蓝色的暗处，灯的周围有光晕，一点薄雾，湿漉漉的路面把一切倒映出来，细细的胶片颗粒。画面里除了光和空气什么都不动：一扇窗暗下去，闹钟跳过一分钟，飞蛾绕着路灯，镜头只极慢地推近几个百分点；换幕是一声快门或一次叠化。信息只有这几样：衬线体的标题、一个大数字配一行说明、细线引出的小标注，以及灯本身（哪扇窗亮着、房间里的钟几点）。每样东西都画两遍——颜色和光——由着色器合成夜景（Canvas 2D + WebGL2）。这是克鲁德逊的摄影让人熟悉的那种样子，但场景全部原创，不重摆任何一张现有的照片<br>样片：《熬夜的账》：为什么不能熬夜——凌晨两点，整条街只剩一扇窗亮着；连续清醒 17 小时相当于血液酒精浓度 0.05%，24 小时相当于 0.10%（一辆车停在路中间）；睡着后大脑才清理代谢废物，小鼠实验里脑细胞间隙增大 60%（路灯下等着收走的垃圾袋）；每晚睡不到 6 小时，感冒几率是睡够 7 小时的 4.2 倍（卧室，闹钟 03:12）；瘦素 −18%、胃饥饿素 +28%（打开的冰箱）；成年人每晚至少 7 小时——最后那扇窗的灯灭了 · [动图](examples/tableau/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/tableau.mp4)<br><sub>一般健康信息，不构成医疗建议 · 场景均为虚构，用代码绘制 · 资料来源：CDC / NIOSH、OSHA、Xie 等 2013（Science）、Prather 等 2015（Sleep）、Spiegel 等 2004（Annals of Internal Medicine）</sub>

</details>

### 三维与图解 · 7 种

<table>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/toy3d.mp4"><img src="examples/toy3d/preview.gif" width="100%" alt="toy3d"></a><br>
<b><code>toy3d</code></b> 玩具三维<br>
<sub>产品界面变成桌上的平台</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/isometric.mp4"><img src="examples/isometric/preview.gif" width="100%" alt="isometric"></a><br>
<b><code>isometric</code></b> 等距微缩<br>
<sub>45° 视角的微缩世界</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/parable.mp4"><img src="examples/parable/preview.gif" width="100%" alt="parable"></a><br>
<b><code>parable</code></b> 火柴人寓言<br>
<sub>无旁白的对照故事</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/monolith.mp4"><img src="examples/monolith/preview.gif" width="100%" alt="monolith"></a><br>
<b><code>monolith</code></b> 巨物科幻<br>
<sub>雾里的庞然大物，脚下一个小人</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/cutaway.mp4"><img src="examples/cutaway/poster.jpg" width="100%" alt="cutaway"></a><br>
<b><code>cutaway</code></b> 剖视图解<br>
<sub>把东西切开，一站站看</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/blueprint.mp4"><img src="examples/blueprint/poster.jpg" width="100%" alt="blueprint"></a><br>
<b><code>blueprint</code></b> 蓝图<br>
<sub>按真实速比转动的工程图</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/map.mp4"><img src="examples/map/poster.jpg" width="100%" alt="map"></a><br>
<b><code>map</code></b> 地图动画<br>
<sub>真实地理数据画的地图</sub>
</td>
<td width="25%"></td>
</tr>
</table>

<details>
<summary>这 7 种风格的完整说明、样片和资料来源</summary>

- **`toy3d` 玩具三维**：产品真实的界面变成桌上的立体平台，一个哑光软胶玩具在上面跳（three.js）<br>样片：Linear 官网宣传片 · [动图](examples/toy3d/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/toy3d.mp4)<br><sub>画面取自其公开官网</sub>
- **`isometric` 等距微缩世界**：45° 等距视角下的一个微缩世界：带底座的一块块地，低多边形的房子、传送带、货车和会自己动的小人；跟着一样东西走完整个系统，路线画在地面上，每一站插一张计时卡，正在讲的那一块抬起来、其余变淡（three.js）<br>样片：《一个快递是怎么到你手里的》：跟着一个包裹，从仓库走到你家门口 · [动图](examples/isometric/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/isometric.mp4)<br><sub>数据：国家邮政局（2025 年）· 微缩世界和快递品牌都由代码画成</sub>
- **`parable` 3D 火柴人寓言**：无旁白的 3D 火柴人寓言：黑色虚空加一面映出倒影的镜面地面，发着微光的白色圆头火柴人，一个固定的远景镜头；两个人用相反的方式做同一件事——一块块垒砖、堆成一堆、爬台阶——对照本身就是整个故事；只有一样红色的东西承载寓意；等宽小标签和计数，片尾一行标题；竖屏优先，15–45 秒，默认只有配乐<br>样片：《复利》：一个人第一天砌了 30 块砖就睡了一整年，另一个人每天多 1%——前几个月几乎不动，后来反超（1.01³⁶⁵ ≈ 37.8） · [动图](examples/parable/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/parable.mp4)<br><sub>无旁白 · 数字均为实算，每天 1% 只是比喻</sub>
- **`cutaway` 剖视图解**：一个有内部结构的东西的完整三维模型，画得像教科书插图，一镜到底：两到三级的平涂色阶加一块高光，描边是填充色的深色版，白底、奶油色内部。先是闭合的整体和一把跟镜头挂钩的比例尺，外壳上一个洞逐渐开大成剖面，然后镜头一站一站飞过去：其余部分变淡，主体做一个演示功能的小动作，左下的三行信息卡写名称、一句功能，以及灰色小字「哪里画得和真实的不一样」（画厚了、画大了、数量画少了、上了颜色），每条在事实表里都有出处；还有带引线的标签、带独立小模型的特写窗、结尾的字卡<br>样片：《一只眼球的里面》：把人的眼球切开，跟着一束光走九站——角膜、瞳孔、晶状体、玻璃体、视网膜、黄斑、视杆和视锥、盲点、视神经；每张信息卡还写明哪里画得和真实的不一样 · [动图](examples/cutaway/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/cutaway.mp4)<br><sub>用代码画的，模型按毫米搭 · 资料来源：EyeWiki（美国眼科学会）、AAO、Webvision、Purves《Neuroscience》、StatPearls、Curcio 等 1990</sub>
- **`blueprint` 蓝图工程图**：蓝晒图纸加网格，白色线条先画辅助线再加粗描线，尺寸标注、带编号气泡的引线、剖面线、零件表、图签，只用一支红铅笔做强调；机构真的会动——齿轮按真实速比啮合转动，擒纵锁住又放开，发条慢慢松开，凸轮和杠杆联动——慢放或快放的倍率标在图上；每个话题换一张新图纸，镜头推近局部时其余部分淡下去<br>样片：《机械表里发生了什么》：发条、轮系、擒纵、摆轮、走针——一边画一边按真实速比转起来 · [动图](examples/blueprint/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/blueprint.mp4)<br><sub>通用示意机芯 · 资料来源：维基百科</sub>
- **`map` 地图动画**：用真实地理数据画的印刷感地图：纸色陆地、沿海岸刻线的水面、公园、街道纹理、按制图规范排的地名；线路一笔笔画出，电车 / 列车沿线开、说到哪站停哪站，车站依次弹出，区域像墨一样晕开，标注卡钉在地点上，年份计数器和定位小地球；镜头转地球、一路推到街道、在地点之间飞行、俯仰着跟车走<br>样片：《波士顿地铁》：从 1897 年波士顿公园底下的一段隧道，讲到今天的四色线网 · [动图](examples/map/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/map.mp4)<br><sub>地图数据来自 MassDOT / MBTA、美国人口普查局 TIGER/Line、Natural Earth</sub>
- **`monolith` 巨物科幻**：雾里立着一个庞大的几何体——一块塔楼那么高的石板、一个直径一公里的环、一块四百米长的粗糙岩石——脚下是一个只有几个像素高的人；每个场景只有一种空气的颜色（灰青色的雾、琥珀色的沙尘、白亮的沙漠、蓝色的黄昏、太空的黑），太阳隐在雾后，粗野主义的硬朗造型拖着又长又软的影子，在雾里投下暗色的光柱，尘埃在光里漂；上下两条细黑边，胶片颗粒。画面上是一层细线的技术标注：带数字的尺寸线、带引线的小十字、在真三维空间里画出来的轨道和轨迹、逐字打出的数据行，标题是字距极宽的细体大写。场景是真三维的（WebGL2 着色器里做光线步进：平地、沙丘或镜面水面，最多 10 个物体），每个镜头只有一次极慢的推移，场景之间是浓雾合上再散开。这是当代巨物科幻电影（维伦纽瓦的电影让人熟悉的那种样子）的视觉语言，但场景全部原创，不照搬任何一部电影里的飞船、生物或标志<br>样片：《The Visitor》（英文旁白）：2017 年 10 月，夏威夷的一台望远镜发现了一个快得不属于太阳的东西——星际天体 ‘Oumuamua；雾中的比例研究（最长约 400 米，长是宽的十倍左右，旁边站一个人）；按真实轨道要素画出的开放曲线，从天琴座方向落进来，以每秒 87.3 公里掠过太阳；它的名字意为“远方最先到达的信使”；离开时略微加速却看不到彗尾；它不会再回来 · [动图](examples/monolith/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/monolith.mp4)<br><sub>从没有人拍到过它的表面，片中的岩石是按报道的比例和颜色画的示意；雾中的比例研究并未发生 · 用代码画的 · 资料来源：NASA Science、NASA / JPL、UC Berkeley（Bergner &amp; Seligman 2023）、维基百科（轨道要素）</sub>

</details>

### 解说与宣传 · 5 种

<table>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/launch.mp4"><img src="examples/launch/preview.gif" width="100%" alt="launch"></a><br>
<b><code>launch</code></b> 发布会动效<br>
<sub>大字加产品真实界面</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/supercut.mp4"><img src="examples/supercut/preview.gif" width="100%" alt="supercut"></a><br>
<b><code>supercut</code></b> 踩点混剪<br>
<sub>真实影像踩着节拍硬切</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/chat.mp4"><img src="examples/chat/preview.gif" width="100%" alt="chat"></a><br>
<b><code>chat</code></b> 聊天记录<br>
<sub>在聊天软件里讲故事</sub>
</td>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/dossier.mp4"><img src="examples/dossier/preview.gif" width="100%" alt="dossier"></a><br>
<b><code>dossier</code></b> 剪报解说<br>
<sub>剪报和原文文件讲时事</sub>
</td>
</tr>
<tr>
<td width="25%" valign="top">
<a href="https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/filmroom.mp4"><img src="examples/filmroom/poster.jpg" width="100%" alt="filmroom"></a><br>
<b><code>filmroom</code></b> 录像分析<br>
<sub>定格、圈人、画跑位</sub>
</td>
<td width="25%"></td>
<td width="25%"></td>
<td width="25%"></td>
</tr>
</table>

<details>
<summary>这 5 种风格的完整说明、样片和资料来源</summary>

- **`launch` 发布会动效**：大字、产品界面，浅色 / 深色 / 品牌色舞台<br>样片：Grok Bot 发布片 · [动图](examples/launch/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/launch.mp4)<br><sub>画面取自其公开官网和 App</sub>
- **`supercut` 踩点混剪**：真实影像踩着节拍硬切（带运动和快门拖影的授权照片，停留镜头用真视频），每秒两三个镜头；画面正中钉着一个小小的白色字幕条，镜头怎么切它都不动——一句话逐词打进去，跨好几个镜头，新词先是乱码或被色条盖住，字的颜色取自下面的画面，四条细线从它的边缘拉到画面边缘。关键词以巨大的、边缘被噪点啃过的粗体闪现，分格一格格填满或 1 → 4 → 16 裂开，每隔几秒一个停留镜头配两个消息气泡讲一条具体的事，最后是一词一张的片尾字卡。鼓和低音为主，普通切镜头不加音效。适合品牌情绪和抽象卖点；只做宣传片，必须有真实素材<br>样片：代码编辑器 Zed："Code at the speed of thought"，五十张快的东西、机器和手，踩着节拍切 · [动图](examples/supercut/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/supercut.mp4)<br><sub>照片和视频来自 Wikimedia Commons（CC0 / 公有领域 / CC BY 2.0: Bill Bradford, Mark Dumont, Mercado Viagens, Nicholas A. Tonelli, Oregon Department of Transportation, Shixart1985, flowcomm, kennymatic · CC BY 2.5: Greg L. Wright · CC BY 3.0: Gregory Wilson, 极客湾Geekerwan · CC BY 4.0: Henrysz, NOIRLab/NSF/AURA）；<a href="examples/supercut/CREDITS.txt">完整清单</a></sub>
- **`chat` 聊天记录**：在聊天软件里讲故事：气泡、正在输入、语音、卡片<br>样片：一骑红尘妃子笑：荔枝的典故 · [动图](examples/chat/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/chat.mp4)
- **`dossier` 剪报解说**：财经 / 时事解说的纸面世界：灰色新闻纸剪报（大标题加荧光笔、半调黑白照片、按事实写的真实短讯），用虚构报头重排的真实原文文件——镜头从整页推到被引用的那一行，红 / 蓝译文条、小标签落在原句上；纸张飞入、墨刷转场、封面式大字标题卡、数据标注、顶部章节条和描边字幕<br>样片：《AI 的账单》：2026 年 10 月美股科技股，从历史新高到美联储议息周 · [动图](examples/dossier/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/dossier.mp4)<br><sub>仅为新闻解读，不构成投资建议 · 原文摘自 SEC、台积电、美联储及各公司公告 · 配图由代码绘制</sub>
- **`filmroom` 录像分析**：教练看录像：真实录像定格，画笔圈出球员、画出跑位，倒带后慢放、圆圈跟着人走；俯视战术板，以及用比赛数据画的投篮分布图<br>样片：一次两分是怎么来的：费内巴切对萨姆松卡尼克，2018 · [动图](examples/filmroom/preview.gif) · [完整视频](https://github.com/BubbleBrainBB/BB-Video/releases/download/samples/filmroom.mp4)<br><sub>比赛录像：土耳其篮协（TBF），CC BY 3.0，来自 Wikimedia Commons</sub>

</details>
<!-- gallery:end -->

## 原理

每一帧都是 HTML / SVG / canvas 画出来的、只由时间决定的画面，在无界面 Chrome 里逐帧渲染；配乐和音效用代码合成，最后由 ffmpeg 编码成 mp4。

```mermaid
flowchart LR
    A["script.json（旁白）"] --> B["tts.py"] --> C["音频 + 逐词时间轴"]
    D["index.html · renderFrame(t)"] --> E["render.mjs"] --> F["Chrome 逐帧截图"] --> G["ffmpeg"] --> H["mp4"]
    C --> E
    E --> I["自动检查 · 字幕 · 配乐和音效"]
    H --> J["成片检查：跳帧 · 闪帧 · 空放"]
```

每一帧只由时间决定，所以渲染结果每次都一样、可以并行；Agent 也能在渲染整支片子之前，先看任意一个时刻的截图。

## 安装与环境

用 [`skills`](https://github.com/vercel-labs/skills) 命令（Claude Code、Codex、Cursor、OpenCode 等都能用）：

```bash
npx skills add BubbleBrainBB/BB-Video                                      # 交互式选择
npx skills add BubbleBrainBB/BB-Video --skill bb-video -a claude-code -g   # 全局装到 Claude Code
```

<details>
<summary>或者自己拷文件夹</summary>

```bash
git clone https://github.com/BubbleBrainBB/BB-Video.git
cp -r BB-Video/skills/bb-video ~/.claude/skills/
```

</details>

没有 npm 依赖。需要：

| 需要 | 用来做什么 |
|---|---|
| **Node.js 18+** | 运行渲染脚本 |
| **Google Chrome** 或 Chromium | 逐帧截图；不在默认位置时设置 `CHROME_PATH` |
| **ffmpeg** | 编码成 mp4；要在 `PATH` 里 |
| **Python 3** 和 **[edge-tts](https://github.com/rany2/edge-tts)** | 配音，`pip install edge-tts` |
| 联网 | 配音、网页字体，以及个别风格从 jsDelivr 加载的库（`toy3d` 用 three.js；GSAP / Matter.js 只在页面用到时加载） |
| 可选：[Blender](https://www.blender.org) 3.6+ | 给 `toy3d` 做吉祥物模型（没有就用 three.js 搭） |

## 隐私与安全

- **旁白文字会发给微软的在线语音服务**（edge-tts 就是这样工作的）。不要把机密内容写进旁白。
- **做宣传片时会用无界面 Chrome 打开你给的网站**并截图（不登录，不下载网站文件）。
- **搜资料照片**（`footage.mjs`，片子需要真实照片而你没提供时才用）会把搜索词发给 Wikimedia Commons 的接口，只下载你同意的文件，并记下许可和署名。
- 网页字体和库从 jsDelivr / unpkg 按固定版本加载。除此之外不联网：没有统计上报、不需要 API key、不需要账号。
- `render.mjs` 会在无界面 Chrome 里打开项目的 `index.html`（可以读本地文件），也就是运行这个项目的代码。只渲染你自己或你的 Agent 做的项目。

## 许可

[MIT](LICENSE)。附带的第三方代码：[KaTeX](https://katex.org)（MIT，见 `skills/bb-video/explainer/runtime/katex/LICENSE`）。

<details>
<summary>从 CDN 加载的库和字体的许可</summary>

three.js（MIT）、GSAP（Standard "no charge" 许可）、Matter.js（MIT）；字体 霞鹜文楷、Excalifont、Noto Sans / Serif SC、Inter、Oswald 等（SIL OFL 1.1）。

</details>
