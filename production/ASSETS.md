# Assets Manifest / 素材清单

## 2026-12-15 · 摄影表实验 v5

本版读取已有 PNG。SHA-256 与时间轴由 `npm test` 复验，母版 `assets/images/IMG-001-tree-hide-v01.png` 为 `5bdda3d0d314a20af09df6ef1480ccc888a002ee5a3054228e88857c2c9730f4`。第三张分镜图继续独立归档。其他镜头用 `assets/frames/SH0N-v01.png`。手绘补画和空底需求见 [EXP-004](experiments/EXP-004-exposure-sheet.md)。

|镜头|读取的分层材料与用途|
|---|---|
|01、02|film-v2/SH01、SH02 的 plate-clean-v2.png。旧底板含推断像素。原画按路径裁出四个远景小孩与跑步女孩，关节位置见 runners.ts。左侧数数的孩子在底板上。|
|02|concepts/characters/climb-frames-v3 原有 40 张透明画稿，本版择用 26 张，画号在 exposure.ts。|
|03、04、05、06|layers/film-v2/generated-plates 的对应 PNG 仅在局部遮罩内使用。03 和 06 以原画区块覆盖推断区域，人物与周围纹理一起固定边缘。05 前景人物与树干共用保留区。|
|04、05|concepts/characters/searcher-frames-v1 的 16 张中用 1 至 5。shadeEyes.ts 从 3、4 号切出肩肘腕，运行时生成六张过渡姿势。|
|07|原画内已有男孩。使用原位置裁片，未虚构被遮住的树皮。|

遮罩、裁片与形变权重在 src/film 下以源码保存，运行时由 Canvas 和 PixiJS 组合。没有改写母版。所有截图、裁切审片表、重复寻帧数据见 [evidence](../edits/evidence/exposure-v5/)。

## IMG-001 · tree hide

- **本次用户实际提供**：2026-11-11，聊天中上传的一张 PNG。
- **源文件名**：`cac5adfd-e8cb-4b91-be36-bc5dd5f6ef7e.png`
- **尺寸**：1448 × 1086 像素，4:3，RGBA。
- **画面内容**：男孩穿白衬衫、深色短裤与运动鞋，坐在右上方的粗树枝上；树冠遮天，旧学校水泥地与低矮走廊居下，暖黄光与偏紫树影交错。
- **角色设定**：此时只能视为首版造型探索，尚未做统一的正面、侧面、背面人物设定。
- **用途提议**：SH03 / SH07 的场景和美术参考，非 SH04 完整树下抬头镜头。
- **实际 prompt**：未知；见 `prompts/image-v01.md` 的前期提议版本，不能确认是否一字不差被用于生成。
- **原始 PNG SHA-256**：`5bdda3d0d314a20af09df6ef1480ccc888a002ee5a3054228e88857c2c9730f4`（对用户本次上传的字节计算）。
- **GitHub 原图上传状态**：pending — 尚未上传二进制原图，相关追踪见 [Issue #1](https://github.com/wongolivia336-a11y/peekaboo/issues/1)。
- **目标相对路径**：`assets/images/IMG-001-tree-hide-v01.png`。
- **保留原图，不通过覆盖/转码替换正式档案**。

## VID-001 · first MiniMax test

- **状态**：generating（据用户 2026-11-11 描述）
- **模型/版本**：等待实际生成记录
- **对应镜头**：待核实
- **实际提示词**：待核实
- **文件/时长/生成设置**：尚未提供
- **目标路径**：`assets/video/VID-001-first-test-run01.mp4`（如大文件，使用 Git LFS）
- **重要**：此清单不表示视频已获得或已提交。

## 新增素材时

在这里写下模型、日期、源文件、版本、输入来源、是否采用/废弃，再补一行至 `generation-log.csv`。如上传原始 PNG，可顺手补充 SHA-256；相同名称的不同实验不得互相覆盖。
