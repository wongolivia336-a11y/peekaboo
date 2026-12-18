# 寂寞的游戏 · 网页放映室

**离线看两分钟有声版**　打开项目根目录的 [index.html](index.html) 即可。要单独携带放映页，保留 index.html 及同级 public 文件夹中的 film 和 paper 两个目录。支持 H.264 与 AAC 的浏览器可直接播放 [A05](public/film/peekaboo.mp4)。离线模式下「分层实验说明」链接到 GitHub，读网站里的故事和播放影片无需联网。

**看分镜**　点绿色本子，用左右键、翻页箭头或触屏横滑翻页。点时间可从对应画面看起。编号以 Blender 的 1 为首帧，播放时间按 (帧号 − 1) / 24 计算。退出放映会暂停并保留当前页内的播放位置。故事或主创页可从头播放。按 Esc 合上当前页。

**开发与打包**　执行下文的安装与开发命令。根路径进入放映室，/studio.html 进入早期 90 秒的七镜工作台。运行 `npm run build` 后可用 `npx vite preview` 预览 dist。构建产物的资源使用相对路径。仅放映页支持直接打开本地文件，工作台需要 HTTP 服务。源码里的封面脚本和样式在 [public/paper](public/paper/)，与 [分镜渲染帧](public/paper/stills/) 和本地字体一同载入。换新文案可按 [字体说明](production/experiments/EXP-005-paper-theatre.md) 更新字库。

**复查网页**　先执行 `npm run build`。另在本地安装测试工具 `npm install --no-save --package-lock=false playwright` 并准备可播放 H.264 的 Chromium。可用 `CHROME_PATH` 指向已有浏览器，或执行 `npx playwright install chromium`。运行 `node scripts/review-cover.cjs`，截图默认保存到 edits/evidence/paper，可将 `REVIEW_DIR` 设为其他目录。脚本创建和关闭本地服务器，测试时请留出 Vite 开发端口。

---

## 摄影表实验 v5

直接看 [MP4 预演](exports/PEEKABOO-exposure-v5-animatic.mp4) 或 [浏览器审片表](edits/evidence/exposure-v5/seven-shots.jpg)。要改动作请使用本分支的源码。启动前确认终端在含 package-lock.json 的项目根目录。

## 交互预览

本机使用 Node 24、npm、Edge 和 WebGL 2。页面从 public/vendor 加载现有的 PixiJS 8.22.0，npm 提供对应类型、TypeScript 和 Vite。开发时运行

```sh
npm ci
npm test
npm run dev
```

进入 [七镜工作台](http://127.0.0.1:5173/studio.html) 或直接定位 [试踩](http://127.0.0.1:5173/?frame=322)、[原画中性帧](http://127.0.0.1:5173/?frame=480)、[遮光](http://127.0.0.1:5173/?frame=915)、[旧剪辑同帧](http://127.0.0.1:5173/?cut=v4&frame=915)。带 frame 参数或系统开启减少动态时从暂停开始。点击镜头条、拖动滑块或按 ±1f。焦点在画面上时，空格切换播放，左右键逐帧。原图 A/B 会去掉演员替换、变形和摄影机。切回分层合成后可以单看底板、表演区和遮罩。调试标记中的椭圆是作用范围，黄圈是定位点。SH07 无空底，单看背景时故意保留空洞。

调整本镜局部形变只影响当前镜头次动作。浏览器调节值仅本次预览有效。持久修改在以下位置完成。

- [时间轴](production/shotlist-v1.json) 规定七镜起止、时长、帧率、尺寸及母版路径。旧版备注与 transition_frames 供 v4 参考。v5 的演出与镜头状态在 [场景](src/film/createExposureScene.ts) 管理，切点用硬切。调整时长要同步调整后续入出点、总长、验收帧和局部节拍。
- [摄影表](src/film/exposure.ts) 每条写入局部起始帧、画稿号、画内支点和场景目标点。[跑步](src/film/runners.ts) 与 [遮光](src/film/shadeEyes.ts) 存放关节切片和步态。局部起始帧从零起算，画稿号从 1 起算。
- 控制台 `window.__PEEKABOO__.seekFrame(933)` 和 `window.__PEEKABOO__.renderAtTime(38.875)` 对应同一格。加 `?capture=1` 隐藏操作区。可导入本地音乐试听，网页 WebM 是实时录制，可能丢帧。仓库不含 Swallow 录音。

## 离线审片与导出

需要 Python、Playwright 和支持 libx264 的 FFmpeg。脚本优先调用 PATH 上的 ffmpeg，找不到时用 imageio-ffmpeg。默认使用本机已安装的 Edge，无需下载浏览器。其他 Chromium 环境可在命令后加 `-- --browser chrome` 或安装 Playwright Chromium 后加 `-- --browser chromium`。每次修改源码后先 build，导出仅读取 dist。

```sh
python -m pip install playwright imageio-ffmpeg
npm run build
npm run review:film
npm run export:film
```

仅导出 SH03 的前 10 秒，或单独存一组无损原尺寸 PNG 做放大检查

```sh
npm run export:film -- --start 480 --stop 720
npm run export:frames -- --start 907 --stop 922
```

stop 为排他端点。MP4 写入 exports，PNG 写入 edits/exports/exposure-frames。审片会刷新 edits/evidence/exposure-v5。先复制需要保留的旧输出或修改版本名再重跑。Python 只提供本机静态服务器、控制浏览器并传送帧。影片图像由同一 WebGL 场景按整数帧生成。默认 MP4 走高质量 JPEG 中间流和 H.264 4:2:0 有损压缩。原画保真检验取自压缩前的画布，不能用 MP4 做逐像素对比。

---

## 旧版 Canvas 工作记录

下文保留早期交接记录。旧代理图、临时路径、旧的启动和导出命令不适用于上面的摄影表分支。

**Status:** seven-shot, 90-second code-animated **WORKPRINT**, not a finished character-animated film. No sound is shipped. All seven picture assets come from the 2026-11-11 chat upload. All original paintings remain unaltered in `assets/frames/` in the downloadable handoff. GitHub hosts explicitly labeled JPEG painting proxies until original PNG upload can be completed.

## Run the interactive director's preview

Requirements: Python 3, a modern Chromium-based browser. The browser application uses **native Canvas 2D** and needs no npm packages.

```bash
cd peekaboo-delivery
python -m http.server 4173
# open http://127.0.0.1:4173/studio.html
```

Use Play/Pause; the timeline slider seeks any of 2160 frames; ←/→ steps frames. Check Original A/B to compare the unmodified supplied still to the composite. Toggle Foliage, Actors, Motion and Shadow to inspect passes. UI is development-only, not burned into the movie.

If you have Node and npm you may also use `npm install && npm run dev`. Offline environments can use the Python server instead.

## Production / render commands

Requires `skia-canvas` (v3.0.8 tested), Node v22.16.0, FFmpeg v7.1.5. To install on a normal online computer:

```bash
npm install
python -m pip install pillow opencv-python numpy
python tools/prepare_layers.py
npm run check
node tools/snapshot.cjs
node tools/export-video.cjs --width=720 --frames=2160 --out=edits/renders/720-workprint.mp4
```

For exact source resolution `1448×1086` the exporter runs the **same deterministic renderFrame** function. On constrained systems export seven independent clips and concatenate without transcoding:

```bash
node tools/export-video.cjs --width=1448 --start=0 --frames=240 --out=edits/renders/segment-SH01.mp4
node tools/export-video.cjs --width=1448 --start=240 --frames=240 --out=edits/renders/segment-SH02.mp4
node tools/export-video.cjs --width=1448 --start=480 --frames=288 --out=edits/renders/segment-SH03.mp4
node tools/export-video.cjs --width=1448 --start=768 --frames=336 --out=edits/renders/segment-SH04.mp4
node tools/export-video.cjs --width=1448 --start=1104 --frames=384 --out=edits/renders/segment-SH05.mp4
node tools/export-video.cjs --width=1448 --start=1488 --frames=360 --out=edits/renders/segment-SH06.mp4
node tools/export-video.cjs --width=1448 --start=1848 --frames=312 --out=edits/renders/segment-SH07.mp4
cd edits/renders
printf "file 'segment-SH%s.mp4'\n" 01 02 03 04 05 06 07 > segments.txt
ffmpeg -f concat -safe 0 -i segments.txt -c copy -movflags +faststart PEEKABOO-90s-fullres-WORKPRINT.mp4
```

## Existing export & verification

- `edits/renders/PEEKABOO-90s-fullres-WORKPRINT.mp4`: verified H.264, 1448×1086, 24 fps, 2160 frames / 90.00 sec, no audio. (A workprint, not a polished final.)
- `edits/previews/contact-sheet.png`: all seven shots, extracted from source-equivalent render.
- `edits/previews/frame-XXXX.png`: frame checkpoints for every shot.
- `edits/previews/browser-verified-SH03-600.png`, `...SH04-890.png`, `...SH06-1660.png`: actual Chromium Canvas screenshots.

In this execution environment, direct Playwright navigation to `localhost`, `file:` and arbitrary test hosts returned `ERR_BLOCKED_BY_ADMINISTRATOR`. Instead, `tools/browser-smoke.py` ran the **same real JS renderFrame function** in Chromium via `about:blank` script injection, supplied decoded PNG assets locally, and captured frames. Browser Canvas rendering passed for SH03, SH04, SH06 with no JS page errors. This is evidence of browser rendering, **not** an end-to-end browser navigation acceptance test; repeat that separately on a normal dev workstation.

## Artistic limitations / do not misrepresent

**Stage 1 reached:** 2160-frame score, seven supplied shot keyframes, original PNGs preserved, frame previews, source/overlay A/B, exported silent workprint.

**Stage 2 partial:** independently animated masked leaves (different phase per group), inpainted moving background children, subtly articulated lifted head in SH04, hand/shadow partials in SH05, falling paper detail in SH03, foreground parallax in SH06. All motion paths are pure time functions, not generative video.

**Still missing for final:** hand-drawn alternate pose(s) for the tree climb SH02, cleaner hand/eye performance in SH05, tree/hand precise roto, correction of background inpaint artifacts, stronger multi-plane viewpoint change in SH06, and a cross-shot character/location continuity cleanup. The original generated backgrounds are slightly different between shots and are not implicitly guaranteed to share exact architectural geometry. Source images have NOT been redrawn as generic vectors.

## Sound and rights

Swallow — *Peekaboo* is **reference-only**. No download, audio embedding or reproduction has been performed. Add a local, appropriately licensed recording in editing only after verifying usage rights.

## GitHub proxy preview

The GitHub branch includes lightweight `assets/frames/SHxx-proxy.jpg` files so the interactive browser player can show the seven actual paintings even before binary PNG/layer assets are uploaded. Missing mattes are explicitly skipped; a proxy-only checkout is an **artwork animatic**, not the full code-motion workprint. The handoff ZIP contains the original PNG files, all masks/restored backgrounds, and fully rendered MP4. Copy the entire `assets/` folder from the ZIP into the checkout to restore the full editable layered version.
