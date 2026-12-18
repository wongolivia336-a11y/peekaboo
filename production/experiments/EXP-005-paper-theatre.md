# EXP-005 · 把《寂寞的游戏》夹进一本图画书

2026-12-18　网页与放映检查　·　编导、制作　我与多米

[打开入口源码](../../index.html) · [桌面](../../edits/evidence/paper/desktop.png) · [手机](../../edits/evidence/paper/mobile.png) · [片内播放](../../edits/evidence/paper/screen.png) · [旧版工作台](../../edits/evidence/paper/studio.png)

## 为什么把这四件东西摆在树旁

孩子最先听到糖纸，接着看到橘色拖鞋。他要等的那个人来了。封面上，糖果给故事开头，拖鞋把署名带回来。树下那朵花打开拍摄手记。点树或播放键，图画和文字都留在门外。

[分镜本](../../edits/evidence/paper/book.png) 里选了八张成片渲染帧。看 [第六页](../../edits/evidence/paper/leaf-1830.png) 和 [第七页](../../edits/evidence/paper/leaf-1979.png) 时，把注意力放在同一根树枝上。第一次看去只有树叶。翻页后，他已经伸出一只白鞋。翻页时间由观众决定。两页的放映按钮各自跳回这段等待。

## 版本和署名

- [A04](https://github.com/wongolivia336-a11y/peekaboo/blob/7e0770203bffc3578230838918b93650b0015d8c/public/film/peekaboo.mp4) 的 [剪辑表](../shotlist-A04.csv) 含 44 个镜头及两张字卡。896 × 672，24 fps，2,880 帧，H.264 和立体声 AAC。画面和声音沿用 A04。文件 38,427,877 字节，SHA-256 为 `8075d4c8e9f0e221a1e46bb4132adf2146fa29818d1fef28f1eb0c095a61f58e`。
- 文学灵感来自袁哲生《寂寞的游戏》。页面上的第一人称文字为本片创作。数数声是 Microsoft Yaoyao 普通话合成试音。钢琴采用 [Robert Schumann · Kinderszenen, Op. 15, No. 1](https://commons.wikimedia.org/wiki/File:Robert_Schumann_-_scenes_from_childhood,_op._15_-_i._of_foreign_lands_and_peoples.ogg)，Donald Betts 演奏，Courtesy of Musopen。Swallow《Peekaboo》只作早期选曲参考。此处记录放映版本，未核验具体比赛的首发或授权要求。
- 仓库保留早期 90 秒 PixiJS 实验的全部功能。两分钟版本采用 Blender 制作，本站收录有声 MP4、八张放映用原帧及剪辑表。Blender 工程、独立音轨、第三方模型及全部源序列留在本地工作包。
- 中文排印采用 [小赖字体 v3.126](https://github.com/lxgw/kose-font/releases/tag/v3.126)，随附 [SIL OFL 1.1](../../public/paper/OFL.txt)。网页子集重命名为 Peekaboo Notebook。更新文案时用装有 fonttools 和 brotli 的 Python 执行 `python scripts/subset-notebook.py /path/to/Xiaolai-Regular.ttf`。英文片名、发芽的 o、数数和按钮蜡笔底色在 index.html 里用路径绘制。

## 试验和复查

1. 第一版片名和播放按钮的颗粒切掉了太多橙色，小尺寸看不清字。提高纹理遮罩的不透明度下限，让留白集中在笔触边缘。取消内页半透明透底，避免封面透过信纸干扰阅读。
2. 320 × 568 首版需要 608 像素高。重新分配紧凑竖屏上的间距，保留四个独立的插画按钮。手机轻触时原生灰色高亮闪到下一页，改用按下时缩小图标与文字变色。键盘保留焦点轮廓。减少动态偏好下取消悬停动画。
3. 点分镜开播时浏览器可以先回报目标时间，再拿到片长。验证脚本改为等待视频帧就绪。另一次，放完立刻关闭，浏览器先报告关闭再派发 close 事件。现在片终也立即改写重播按钮，并在回归测试中等待事件。
4. Chromium 实测 1440 × 900、1280 × 720、768 × 1024、390 × 844、320 × 568，封面无横向或纵向溢出。触屏为模拟视口。检查本地文件、Vite 开发及构建预览，视频时长 120 秒，检查跳转、暂停、续播、片尾重播、旧参数转入工作台及第 480→481 帧和遮罩开关。未做真机 Safari 测试。
5. `npm test` 复核历史原画和 2,160 帧地址。另用 `npm run build` 和 [浏览器检查脚本](../../scripts/review-cover.cjs) 验证新版网站。复现步骤见 [RUNNING](../../RUNNING.md)。

## 网页画稿与原始生成指令

使用内置 imagegen 分别生成以下两张透明 PNG。它们只在网站封面和内页出现。原参考图用于确定留白、手写字及儿童画质感，没有把参考图里的角色用于本片。分镜本里的 PNG 则直接取自 A04 帧序列。

### [public/paper/tree.png](../../public/paper/tree.png)

```text
One original isolated drawing for the central cover illustration of a tender independent animated short about two children playing hide and seek in an old Taiwanese schoolyard. Make a delightful naïve wax-crayon and colored-pencil drawing by a child with a wonderful design sense. Borderless, transparent background. A full illustration like the cut-out for a printed Japanese indie children's picture book, hand scribbled with uneven pressure, imperfect wiggly orange-brown pencil outlines, little specks of rough white paper showing through coarse crayon crosshatching everywhere. Simplicity and restraint. The dominant simple silhouette is one enormously broad round lumpy treetop in many greens with a cinnamon orange two-prong curving trunk. The leaves are funny naive oversized scribbled patchwork scalloped clouds in fresh pea, yellow-green, jade and forest teal, some clumsy crayon vein marks and a few creamy ochre spots. The tree is the entire picture, clearly centered, with little grass loops, one tiny red flower and just a few small fallen ochre leaves at its foot. TWO SMALL HUMAN children with very black hair, drawn in a flat childlike way, dot eyes, brown sugar skin, rosy cheeks, big ears, funny little thin limbs. A boy in a buttery cream short-sleeved button school shirt, cocoa shorts, white socks and white sneakers sits hidden up inside the right fork, hugging one knee, peeking down out of a gap in foliage. At the bottom LEFT, a second little boy with a black bowl cut, ultramarine blue short-sleeve school shirt, golden brown shorts and vivid tangerine orange sandals is standing facing the trunk covering his eyes completely with both hands, counting. Feet visible, comic shy three-quarter side view. Leave some open space between the boys. The green tree has real character and atmosphere. The tree crown takes up most of the width, old bent trunk left-center. Warm, charming, slightly lonely. Whole art visible tip to root, compact almost square composition, no cropping. Entirely handmade flat crayon strokes on imaginary white paper. No gradients, no shadows, no black ink contouring, no clean vectors, no anime, no polished digital shading, no photorealism, no 3D rendering. No buildings, no landscape background, no background color, no border, no sticker outline, no letters or text anywhere; keep the outside of the drawing genuinely transparent.
```

### [public/paper/things.png](../../public/paper/things.png)

```text
An original small print asset sheet. Square canvas, transparent background. Exactly FOUR separate and complete, individually isolated, adorably naïve wax crayon drawings arranged as a neat 2 by 2 square grid, NO rules or lines or boxes dividing them, very generous blank breathing room on all sides and in between quadrants so they can be separately displayed. Align drawing centers on (25%,25%), (75%,25%), (25%,75%), (75%,75%). EACH object is fully contained in its own quarter. Each object about 32 percent total canvas width. No shadows. The texture is the star: amazingly visible dry crayon grain, small gaps, wobbly vermilion colored-pencil outlines with thick irregular widths, flat unmixed scribbled-in colour, childlike playful proportions and tiny imperfections as if by a real artist making a beloved Taiwanese children's picture book. Limited happy palette tangerine-orange, egg-yellow, cherry red, forest teal green, buttercream, strawberry pink, ultramarine, warm brown. Everything isolated.
TOP LEFT: a charming single big twisted butter candy in a little sunny yellow and strawberry pink GINGHAM checked wrapper with red striped crimped ends and a simple small red heart in the center. Diagonal leaning up to right, oblong.
TOP RIGHT: a chunky closed sketchbook seen at a slight angle, dark turquoise green front cover, bright orange-red spine binding, cream pages, and the single simple drawing of a smiling yellow 5-point star on the cover. A small orange pencil tucked alongside, blue bookmark poking out. No writing.
BOTTOM LEFT: two little orange-red school sandals with broad straps and butter yellow insoles, one a bit further forward than the other. A pair, slightly askew.
BOTTOM RIGHT: one charming little forest green leafy sprig with two leaves, and a single big orange-red 6-petal child's flower with a round sunny yellow center. No other marks. No text anywhere. No letters, no numbers. No characters. No backgrounds, white borders or sticker outlines. No stock vector look, no drippy paint, no 3d. Keep clear fully transparent space between all four and around outer edges.
```
