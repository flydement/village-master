# 《村长》多线开发契约

设计依据：`docs/村长_项目规划_v1.0.md`（下称「规划」）。网页像素原型：Vite + React 19 + TypeScript，单机，localStorage 存档，GitHub Pages 发布。

## 1. 文件归属（只改自己的文件；要动别人的文件，写进交接说明让总控合并）

| 线 | 拥有的文件 |
|---|---|
| E 引擎 | `src/engine/**`（`types.ts` 只能**增加**字段，不能改删）、`scripts/**`、`tests/**` |
| D 世界数据 | `src/data/families.ts` `people.ts` `buildings.ts` `investors.ts` `map.ts` `text.ts` |
| V1 事件甲 | `src/data/events/requests.ts` `disputes.ts` `official.ts` `affairs.ts` |
| V2 事件乙 | `src/data/events/invest.ts` `disaster.ts` `media.ts` `social.ts` `gray.ts`、`src/data/endings.ts` |
| M 地图像素 | `src/ui/map/**` |
| A 美术音频 | `src/ui/art/**`、`src/ui/audio.ts` |
| S 界面外壳 | `src/App.tsx`、`src/styles.css`、`src/ui/*.tsx`、`src/ui/panels/**`、`src/ui/modals/**`、`index.html`、`public/**` |

总控（主会话）拥有：`CONTRACT.md`、`src/data/events/index.ts`、`src/data/events/helpers.ts`、`package.json`、`README.md`、git。

**不要 git commit、不要 push、不要 npm install 新依赖。** 完成后在 `handover/<线>.md` 写交接（做了什么、未完成、需要别的线配合的地方）。

## 2. 硬性约定

- 金额单位：元（整数）。规划里的「万」请换算。
- 时间：`state.month` 1..60；每年 12 月为腊月，做年终考核。一回合 = 一个月，**绝不一次跳多年**。
- 四本账：`cash/debt`（村集体）、`trust` 民心 0..100、`eval` 上级分 0..100、`slip` 风声 0..100。风声在 UI 上**只显示档位**（`slipLabel`）和一句说法（`rumor`），永不显示数字。
- 起点：cash 80000、debt 0、trust 50、eval 50、slip 0、savings 30000、private 0、energy 3、residents 700、students 86、favor 各 40（本村能人 clan 60、返乡 town 55、退伍 trust+5）。
- 精力 3 点/月；每个行动耗 1 点（`build` 签字也耗 1）。
- 诉求挂 2 个月没人理 → 该户 `grudge+1`、mood −5。
- 风声：每档 25。`≥50` 每月一次「谈话提醒」事件；`≥75` 每月 30% 概率「响」（gray.ts 里的 `gray_*` 事件），扣民心与上级分，`investigation+1`；`slip>=100` 且 `evidence` 三项合计 ≥ 60 → 结局 arrested。难度倍率：easy 0.7 / normal 1.0 / hard 1.3。
- 灰色选项：`gray: true` 必须 `effects.slip > 0`（或带 `delayed`），`hint` 写「风声 +」或更暗的暗示。选项文字只写「做什么」，**不写手法、金额话术、规避调查的细节**。
- 全部虚构：槐水县、柳溪村、乡镇统称「镇上」。不引用真实政策条文，不出现真实地名与机构标志。
- 灰色不爽：灰色收益要小于它五年内的代价期望；清官线要有自己的回报（公开账目、监督小组、清廉考核）。

## 3. ID 约定（各线共用，别自己发明同义 id）

**关键人物 `PersonDef.id`**：`chief`（村长本人）、`laozhou` 老周、`deshun` 德顺叔、`chensangong` 陈三公、`akai` 阿凯、`qishen` 七婶、`laolai` 老赖、`lilaoshi` 李老师、`zhaofu` 赵副镇长、`laohei` 老黑、`wangzong` 王总、`xiaoman` 小满、`lanjie` 兰姐。

**30 户 `FamilyDef.id`**（D 线定名字与细节，id 固定）：
`chen_laoer` `chen_dagen` `chen_shuifa` `chen_guiying` `chen_ermao` `chen_xiuzhi` `chen_youcai` `chen_jinbao`（陈姓 8 户，东头为主）、
`lin_da` `lin_ermei` `lin_shan` `lin_qiaoyun`（林姓 4）、`zhang_shu` `zhang_hu` `zhang_lanfang`（张 3）、
`wang_tiezhu` `wang_cuihua` `wang_xiaolong`（王 3）、`li_fugui` `li_mei` `li_laogen`（李 3）、
`zhao_dongsheng` `zhao_juan`（赵 2）、`liu_changshun` `liu_yan`（刘 2）、`huang_bo` `huang_sinian`（黄 2）、
`he_wenhua` `zhou_xiaoqin` `sun_laosi`（3 户杂姓）。
关键人物里七婶、老赖、阿凯、兰姐、李老师也有家：用 `qishen` `laolai` `akai` `lanjie` `lilaoshi` 作为额外 5 户，`FAMILIES` 共 **35 户**（30 + 5）。

**建筑 `BuildingDef.id`**（D 线写数值，id 固定）：
- 网络工程（`w=0,h=0`，不占格，建成后引擎改地图或设 flag）：`village_road` 村道硬化、`home_paths` 入户路、`street_lights` 路灯 50 盏、`canal` 水渠、`pond_dredge` 清淤、`levee` 防洪堤、`well` 机井
- 公共：`school_reno` 村小翻修、`kindergarten` 幼儿园、`clinic_reno` 卫生室改造、`culture_square` 文化广场、`stage` 戏台礼堂、`toilet` 公厕、`garbage_house` 垃圾屋、`sewage_pool` 污水处理池、`bus_stop` 公交站亭、`bridge` 新桥、`elder_canteen` 养老食堂、`notice_board` 村务公开栏
- 产业：`greenhouse` 蔬菜大棚、`orchard` 果园、`cold_storage` 冷库、`express_point` 快递点、`live_room` 直播间、`machine_shed` 农机库、`kiln_reuse` 旧窑厂改建、`fish_upgrade` 鱼塘提质、`processing` 加工厂、`homestay` 民宿
- 景观：`arch` 牌坊、`viewpoint` 观景台、`mural` 墙绘、`history_hall` 村史馆
- 民居 4 级是 `FamilyState.house`，不进 BUILDINGS。

**投资商 `InvestorDef.id`**：`pig_farm` 王总养猪场、`solar` 光伏、`akai_cold` 阿凯电商冷库、`homestay_co` 文旅民宿、`agri_corp` 农业公司流转、`chemical` 小化工厂、`fruit_coop` 水果合作社、`water_park` 农家乐垂钓园。

**引擎写入的 flags**：`built:<defId>`（数量）、`building:<defId>`（在建 1/0）、`opt:<eventId>`（选了第几项，从 1 起）、`contract:<investorId>`（1 运行中 / -1 失败）、`open_books`（公开账目次数）、`supervision`（监督小组 1）、`village_rules`（村规民约 1）、`confessed`、`talk:<month>`。事件可用 `setFlags` 写自己的 flag，命名 `<eventId>:<词>`。

**插画 id**（A 线画，事件 `art` 字段引用）：`meeting` 村民大会、`ribbon` 剪彩、`signing` 签约、`flood` 防汛、`livestream` 直播带货、`seal` 贴封条、`gala` 村晚、`dividend` 年终分红、`epilogue` 五年后的村口、`harvest` 秋收、`drought` 春旱、`snow` 大雪、`reporter` 记者来访、`funeral` 白事、`wedding` 喜事、`construction` 施工、`pigfarm` 养猪场、`solar` 光伏板、`school` 村小、`oldstreet` 东头老街。

## 4. 组件接口（UI 线之间）

```ts
// src/ui/map/VillageMap.tsx  (M 线)
export type MapMode = 'view' | 'build' | 'land' | 'mood';
export function VillageMap(props: {
  state: GameState;
  mode: MapMode;
  placing?: string | null;          // 正在放置的 BuildingDef.id（w>0）
  selected?: string | null;         // 选中的 familyId 或 building uid
  onTile?: (x: number, y: number) => void;
  onFamily?: (familyId: string) => void;
  onBuilding?: (uid: string) => void;
  onLandmark?: (id: string) => void;
}): JSX.Element;

// src/ui/art/Portrait.tsx  (A 线) —— 像素头像，id 为人物/户 id 或 'chief'
export function Portrait(props: { id: string; size?: number; mood?: 'happy' | 'normal' | 'sad' | 'angry'; gender?: Gender }): JSX.Element;
// src/ui/art/Illustration.tsx  (A 线) —— 事件插画 320x120 像素风（canvas 或 svg），季节可选
export function Illustration(props: { id: string; season?: Season; width?: number }): JSX.Element;
// src/ui/art/Icon.tsx  (A 线) —— 16x16 像素图标
export function Icon(props: { name: 'cash' | 'trust' | 'eval' | 'slip' | 'energy' | 'map' | 'people' | 'ledger' | 'project' | 'board' | 'phone' | 'stamp' | 'house' | 'road' | 'factory' | 'tree'; size?: number }): JSX.Element;
// src/ui/audio.ts  (A 线)
export function sfx(name: 'stamp' | 'sign' | 'abacus' | 'phone' | 'envelope' | 'firecracker' | 'horn' | 'click' | 'coin' | 'alert' | 'bell'): void;
export function music(track: 'morning' | 'day' | 'dusk' | 'winter' | 'crisis' | 'ending' | null): void;
export function setMuted(m: boolean): void;
export function isMuted(): boolean;
```

## 5. 美术基调

- 像素风，最近邻放大，`image-rendering: pixelated`；字体 `public/fonts/fusion-pixel-12.woff2`（family 名 `FusionPixel`）。
- 四季色板见规划 4.2，季节由 `season(month)` 决定（3-5 春 6-8 夏 9-11 秋 12-2 冬）。
- UI 质感：木牌、红纸通知、粉笔黑板、铁皮喇叭。不用真实公文版式与标志。
- 用户对「粗糙」很敏感：对齐、间距、阴影、过渡、空状态、长文本换行都要处理好。

## 变更记录
- v1 初版（总控）

## 独立家庭成员扩展（2026-12-31）
- `src/data/householdMembers.ts`：35 户的固定身份、亲缘、年龄、职业与返乡节奏；`FamilyState.members` 继续保留原经济口径，不改全村汇总人口及引擎结算平衡。
- `GameState.personContacts` 新增可选的独立人物熟悉月份记录，新档默认空对象，旧档读入时按原迁移逻辑补齐，不改变 SAVE_KEY、旧户主 ID 或原存档 schema 版本。
## 人物交往扩展

ActionId 增加 social，ActionInput 增加可选 personId、socialChoice。交往关系、上次交谈月份、记忆、秘密关系和路线计数使用 flags 的 social: 前缀，旧存档缺省为零。正式选择仍通过 doAction 扣除精力并记录日志。

## 手机私信邀约

新增 invitation 行动，使用 invitationId 和 reply。invite: 前缀的 flags 保存处理结果和月份。接受后于下月月底检查是否逾期。
