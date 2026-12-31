# M 地图像素线 交接

## 做了什么（全部在 `src/ui/map/**`，另加根目录 `map-preview.html`）
- `VillageMap.tsx`：按 CONTRACT 第 4 节签名实现 `VillageMap` / `MapMode`。额外的**可选** props：`night`（夜景：路灯亮、窗亮）、`initialZoom`(1-4)、`style`、`className`。组件撑满父容器（父容器需有高度）。
- 缩放 1x–4x 整数倍（滚轮、右下角按钮、键盘 +/-/方向键），拖动平移，`image-rendering: pixelated`；DPR 取整后仍是整数倍最近邻。
- 模式：
  - `view`：点户 → `onFamily(id)`；点玩家建筑/投资商厂房 → `onBuilding(uid)`（投资商厂房 uid 为 `contract:<investorId>`）；点地标 → `onLandmark(id)`；点空地 → `onTile(x,y)`。有未办诉求的户门口有红边告示。
  - `build`：`placing` 时预览跟随鼠标，绿/红按 `allowOn` + 重叠判断；**只有合法时才触发** `onTile(x,y)`，(x,y) 是建筑左上角格（光标在建筑中心）。w=0 的网络工程预览为 1x1。tooltip 显示「可以建在这里/这里不能建 + 尺寸」。
  - `land`：用地上色 + 图例；点击 → `onTile`。
  - `mood`：每户头顶心情色点（脸）+ 怨气标记（grudge 1-3，≥3 闪烁）；点户 → `onFamily`。
- hover 小牌：户主名（+房型/心情/诉求数）、建筑名（在建显示余月）、地标名、投资商名；land/build 下显示地块类型。
- 画面：每种 Terrain 程序化瓦片；水田稻穗按自然月 4 阶段（插秧→分蘗→抽穗→金黄→收割→冬）、旱地油菜花/蔬菜/玉米、雪；河/塘/水田水光 4 帧；石桥；土路/硬化/省道（含横竖判定）；树四季色；民居 4 级 + 炊烟 4 帧 + 外出(moved)封窗；30+ 设施 + 地标 + 8 类投资商厂房造型（未知 id 用通用厅堂 + 名字牌）；施工中=下半部已建 + 脚手架 + 安全网 + 工人敲打；烂尾/停工=灰罩 + 封条。
- 网络工程 flags：`built:village_road` 土路变灰白硬化；`built:street_lights` 沿路最多 50 盏灯（夜里发光）；`built:canal` 水田上沿水渠；`built:levee` 河滩外沿堤；`built:home_paths` 门前小路。
- 动态：村民小人 8x12 在路网上走（4 帧，下雨打伞）、省道上有车、云影、雨/雪粒子、台风、旱灾黄调、洪水（河滩和近河田变浑水）；8fps，rAF 节流，静态层离屏缓存（`state` 变化且影响静态层才重建）。
- 色板：`palette.ts` 四季各 24 色，前 5 个严格取规划 4.2。
- 数据兜底：`FAMILIES/LANDMARKS/INVESTORS/BUILDINGS` 为空或 `state.map` 看着不像真图时自动用 `demo.ts` 的假数据（含 35 户、地标、设施、投资商）。D 线数据现已落地，预览用的是真数据。
- 预览：`npx vite --host 127.0.0.1 --port 5281` 打开 `/map-preview.html`；参数 `?bare=1&month=7&weather=rain&mode=mood&zoom=2&night=1&flags=built:street_lights,built:canal&placing=stage`。不改 App.tsx。
- 截图：`handover/M-*.png`（夏/春/秋/冬雪/洪水/夜景路灯/用地/民意/悬停/建造预览）。
- 导出：`src/ui/map/index.ts`（VillageMap、MapMode、drawHouse、drawWalker、demoState）。

## 未做 / 需要配合
- `w=0` 的改造类设施（school_reno、clinic_reno、mural、fish_upgrade、well、pond_dredge 等）建成后目前**不改外观**；若要显示（如村小翻新），请引擎在 flags 里设 `built:<id>`，告诉我再接（structures.ts 已有 fish/mural 造型可复用）。
- 村小/祠堂等地标按 `LANDMARKS` 的 id/name 正则匹配造型（structures.ts `KINDS`）；D 线改 id 时请保持含 `school/clinic/shop/ancestral/old_tree/bridge/kiln/threshing/office` 或对应中文名。
- 夜景没有自动昼夜，需要 S 线按需传 `night`。
- 未做触屏双指缩放；未做自动测试（纯渲染）。
- 自己文件 `tsc --noEmit` 零错误；浏览器控制台无报错（CDP 抓取）。
