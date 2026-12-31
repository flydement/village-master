# A 线交接（美术音频）

## 完成
- `src/ui/art/Portrait.tsx`：32x32 像素头像（SVG path，整数倍放大）。12 位关键人物 + chief（男/女，`gender`）各有特征：老周中山装+公文包、德顺叔老花镜+算盘、陈三公白须长衫、阿凯耳机、七婶白发发髻+拐杖、老赖笑脸、李老师眼镜+粉笔、赵副镇长夹克+工牌、老黑安全帽+金链、王总墨镜西装、小满马尾+相机、兰姐卷发围裙。户 id 走 `FAMILIES[].look`（有则读 skin/hair/shirt/old/female），缺则 id 哈希。`mood` 改眉/眼/嘴。另导出 `KEY_PORTRAIT_IDS`。
- `src/ui/art/Illustration.tsx` + `scenes.ts`：20 张 160x60 插画（前中远景、四季色板），未知 id 回退村口远景。`width` 取 160 的整数倍（默认 320）。harvest/drought/snow/flood/gala 自带固定季节，不随 `season` 变；其余按 `season`（缺省有各自默认）。导出 `ILLUSTRATION_IDS`。
- `src/ui/art/Icon.tsx`：16 个 16x16 图标，导出 `ICON_NAMES`。
- `src/ui/audio.ts`：`sfx`（11 种）、`music`（morning/day/dusk/winter/crisis/ending，五声音阶，方波+三角波+噪声鼓）、`setMuted/isMuted`（localStorage `cunzhang.muted`）。AudioContext 在首次 pointerdown/keydown/touchstart 后才创建；之前调用 `music(x)` 只记意图，解锁/取消静音后自动开始。
- 预览：`src/ui/art/Gallery.tsx`、`src/ui/art/gallery-main.tsx`、根目录 `art-gallery.html`（`npx vite --host 127.0.0.1 --port 5282` 后访问 /art-gallery.html）。
- 截图：`handover/A-gallery.png`（全页）、`A-portraits.png`、`A-illust-1.png`。
- 辅助：`src/ui/art/px.tsx`（像素画布）。

## 验证
`tsc` 对 src/ui/art/** 与 audio.ts 零错误。项目里其它线的现存错误（engine/actions.ts、settle.ts、map/world.ts 缺 ./demo、BoardPanel.tsx）不属于 A 线。

## 未验证 / 注意
- 音频无法在 headless 环境听，只做了代码层检查；音量与听感需要人工试听（Gallery 页有按钮）。
- 截图用 `--no-sandbox` 的 Chrome headless。
- `Illustration` 带 `maxWidth:100%`，容器小于设定宽度时会缩成非整数倍。
- 不含 App.tsx 接入；S 线需在 `styles.css` 中保证 FusionPixel 字体可用（Gallery 自带 @font-face）。
