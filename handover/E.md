# 交接：E 引擎线

## 做了什么
- `src/engine/index.ts` 全部函数已实现，签名未改。拆分文件：`data.ts`（数据入口，可 `setData` 注入假数据）、`consts.ts`（全部数值常数）、`util.ts`（mulberry32、季节/月份标签、风声档位、rumor）、`effects.ts`（applyEffects、现金转负债）、`events.ts`（抽卡、选项、引擎自带事件）、`actions.ts`、`build.ts`、`invest.ts`、`settle.ts`（月末结算）、`endings.ts`（五项评分、年报、结局）、`save.ts`、`state.ts`、`validate.ts`（事件校验器）。`types.ts` 未改。
- `index.ts` 额外导出（契约之外，可选用）：`acceptChance(s, investor, terms)`（谈判桌可显示「对方脸色」）、`borrowRoom(s)`（可垫资额度）、`setData`（测试用）。
- `scripts/sim.ts`（`npm run sim [-- 局数] [--fixtures]`）、`scripts/simlib.ts`（4 种自动策略）、`scripts/check.ts`（`npm run check`，已在 package.json 加 `check` 脚本）。
- `tests/engine.test.ts`、`tests/engine.more.test.ts`（48 项，用 `tests/fixtures/data.ts` 假数据）、`tests/sim.test.ts`（假数据流程 + 真数据平衡阈值，数据不足时 skip）、`tests/helpers.ts`。

## API 行为说明
- 所有函数返回新 state，入参不改。`rng` 存在 `state.rng`（mulberry32），同种子同操作序列结果一致。
- **月循环**：`endMonth` 要求 `queue` 为空且无结局，否则原样返回（报告里 notes 写原因）。结算顺序：集体账（鱼塘+林地、产业收入、维护费、合同租金、村部运转、公益岗、利息）→ 工程推进/建成 → 村民（诉求挂龄、新诉求、心情回归）→ 常住人口/学生 → 风声衰减 → 家计 → 腊月年报 → 判结局 → 下月（天气、offers、抽事件）。第 60 月结算后设 `flags.term_end=1` 并判结局，`month` 停在 60。
- **抽卡**：每月目标 1/2/3 张（60/35/5%）。顺序：到期 delayed（含 `eventId`）→ 谈话提醒（slip≥50，引擎自带 `sys_talk`）→ 「响」（slip≥75，30%：民心 −3、上级 −4、investigation +1、证据人证 +3，并从 **id 以 `gray_` 开头**、未被任何 `delayed.eventId` 引用且 when 满足的卡里抽一张，没有则 `sys_ring`）→ 随机卡（monthRange/months/when/once/weight，同类别权重递减 0.5^n；`gray_` 开头的卡不进随机池，`evt_gray_*` 正常进）→ 一张都没有则补一张诉求（`sys_req:<户>:<类型>`，有选项「办/记下/拒」），再没有补 `sys_notice`。所以玩家侧永远 ≥1 件；`silentMonths` 记「随机池抽空」的连续月数。谈话/响/delayed 占用该月配额，实际总数 1–4。
- **事件选项**：写 `opt:<id>`；`effects.slip>0` 乘难度倍率（easy 0.7/hard 1.3，有监督小组再 ×1.25）；`gray` 选项且没给 `evidence` 时，按风声增量自动留证据（物证 30%/人证 30%/闲话 40%，拿私房钱再加物证）；`grayCount++`；`delayed` 入队。`setFlags` 支持 `"name"`（=1）和 `"name=3"`。事件直接 `setFlags:['confessed']` 时引擎补做坦白清算（风声封顶 30、证据×0.3、私房钱清零、investigation=0）。`quality` 作用于 `building` 关联工程最近一座。
- **行动**（每个耗 1 精力）：
  - `mediate` 成功率 0.55+exp.mediate×0.004（退伍 +0.1）；`visit` 了结 care/medical/school 诉求（medical 村里出 800）；`approve_home` 要求该户有 homestead 诉求，批了房子 +1 级（≥2 级再批算超占，上级 −2）。
  - `dibao_review`：名单即全量名单；有 job 诉求的户占公益岗，其他占低保；不贫困（收入≥2.5 万）且没递低保诉求的户进名单 → 灰色（风声 +5、宗族 +3，每户一次）；落选的递过诉求户 mood −8、怨 +1。
  - `build`：`contractor` open（质量 78，信任+1/上级+1）/ self（质量 68、造价×0.9、工期+1）/ cousin（质量 62、风声+4、民心−2）/ laohei（质量 52、工期−1、回扣造价 8% 进私房钱、风声 +12、物证+）。质量 ±6 随机。垫资额度 = 3 万×第几年 − 现有负债，超出现金部分记负债。
  - **线性网络工程（linear 且 w=0：village_road/home_paths/street_lights/canal）一次立项铺完整条**：造价 = `cost × max`（路 4300×44=18.9 万，灯 1200×50=6 万），工期 = `months + ceil(max/20)`，数量上限当作 1。`village_road` 建成只铺 `MAIN_ROAD`（y=15）上的 dirt→paved。
  - `negotiate`：接受概率见 `invest.ts acceptChance`（租金/年限/用工/环保/分红/本村优先各有扣分；不在 `negotiable` 里的条款扣得更重；takeFee 只在投资商有 `gray` 时可用，+5%）。概率 <15% 对方直接走人（`refused:<id>` flag，不再出现）。签约后 4 个月转 `running`（写 `contract:<id>=1`），租金按「面积×租金×留成 20%（单合同每年封顶 12 万）」每月入账。污染、烂尾、停产见常数表。
  - `meeting` 四个议题：open_books（对「糊涂账」，物证<20 时降风声 4，否则 1；民心/上级收益递减）、village_rules（一次）、supervision（一次，要宗族好感≥40；之后风声涨幅 ×1.25，每 3 月额外降 1）、rep_meeting。
  - `repay`：花 max(私房钱,2 万)（私房钱→家计→村账），风声 −(10+金额/5000，≤25)，物证×0.7、人证×0.8。`confess`：风声封顶 30、证据×0.3、私房钱清零、investigation=0、上级 −10、民心 −3，写 `confessed`。
  - `run_project`：花家计 800；成功率 0.35+town/250+eval/400+exp.admin×0.003（每年第 3 次起 ×0.3），成功 +3~9 万。
- **诉求**：每户每月 5% 冒出下一条（顺序取 `FamilyDef.requests`，进度存 `flags['req:<id>']`），最多挂 3 条；挂满 2 个月起每 2 个月 `grudge+1、mood−5`；12 个月自动作废并再加怨。建成 canal/pond_dredge/village_road/home_paths/street_lights/冷库/快递点/直播间/卫生室/村小/幼儿园/养老食堂会自动了结对应诉求（`consts.ts BUILD_RESOLVES`）。
- **结局**（`checkEnding`）：随时：风声≥100 且证据≥60、或（investigation≥3 且风声≥75 且证据≥60）→ arrested；民心<30 连续 3 月（`flags.lowtrust`）或腊月村民评议<30 → voted_out。到届（`flags.term_end`）依次：民心<30 voted_out → 负债>50 万 debt_village → ≥2 个合同 failed/stopped unfinished_village → 常住<600 hollow_village → 有 `confessed` reformed → 五项均分≥82 且风声≤25 county_first → 民心≥70&上级≥70&风声≤50 reelected → 民心≥75&风声≤15 clean_retire → peaceful。
- **年报**：腊月出 `YearReport`；rank 由 `0.75×五项均分+0.25×上级分` 对 11 个按种子生成的邻村排名；rank≤3 上级+4/民心+2，rank≥9 上级−4；评议≥60 民心+2、<35 民心−3；年终补助 = 1.5 万 + 上级分×300（负债超警戒减半）；风声≤20 且从没做过灰色：上级+3、民心+1。
- **存档**：`serialize` 带 `version`（当前 1）；`deserialize` 坏档/更新版本返回 null；旧档以同种子新档为底补齐缺字段（无 undefined），嵌套对象与 families 逐项合并，地图长度不对则重置。
- 家计：月工资 4200 − 生活费 2600；3、9 月学费各 6000；每月 60% 人情 400–1600；每月 3% 住院 6000–18000。清官五年后家底大致在 0 附近，不会为负太多。

## 数值常数表（`src/engine/consts.ts`，改这里调参）
| 常数 | 值 | 常数 | 值 |
|---|---|---|---|
| 鱼塘/林地月收入 | 3500 / 3167 | 村部运转 | 2500/月 |
| 公益岗村里负担 | 300/岗·月 | 年终补助 | 15000 + 上级×300 |
| 负债警戒 / 结局线 | 30 万 / 50 万 | 月息 | 0.4%（超警戒翻倍） |
| 自动还债保留现金 | 6 万 | 垫资额度 | 3 万×年 − 负债 |
| 租金村集体留成 | 20%（单合同封顶 12 万/年） | 分红条款加成 | +10% |
| 合同开工期 | 4 个月 | 烂尾月概率 | failRisk/12×0.3（运行满 1 年后，localFirst/分红 ×0.8） |
| 污染 | envRisk×0.12/月累计，事故概率 envRisk×2%/月，累计≥5 停产 | 风声谈话/响 | ≥50 / ≥75（30%） |
| 风声自然衰减 | 每 2 月 −1（被调查期间不降） | 闲话衰减 | 每月 −1 |
| 诉求出现概率 | 5%/户·月 | 全县第一线 | 五项均分 ≥82 且风声 ≤25 |

## sim 结果（真数据，50 局/策略，`npm run sim`）
- clean：reelected 26、county_first 18（36%，清官+能人合计 18%）、unfinished_village 6；被查 0%；终局均分 80.1；第一年工程均 3.9 个（最多 7，含 8000 公开栏等小工程）。
- capable：reformed 20、reelected 17、unfinished_village 13；被查 0%（只拿小灰色、风声>40 就收手）；全县第一 0%（灰色拉低治理分且风声常>25）。
- greedy：arrested 50（100%）。
- random：unfinished_village 30、reformed 12、arrested 5、reelected 3；被查 26%。
- 负债结局率 0%（4 个策略都没人把村子搞到负债 50 万；`debt_village` 靠单测覆盖）；事件触发覆盖 94/95（未触发 `evt_gray_probe_3`）；每月事件数约 72% 一件、23% 两件、3% 三件。

## 需要数据线 / 总控关注
1. 规划写「负债村 > 500 万」，但同表「警戒 50 万」且村年收入 8 万，500 万不可达。引擎取 50 万。要改见 `C.DEBT_END`。
2. 投资商的 `rentPerMu×needLandMu` 全额入村账会爆炸（agri_corp 2000 亩×800=160 万/年）。引擎只给村集体留 20%、单合同封顶 12 万/年。数据线若想让租金全归村集体，需要把 rentPerMu 调小。
3. 投资商 `failRisk`（0.08–0.3/年）偏高：已用 0.3 倍缩放，仍有 12%（清官策略）~60%（乱签的随机策略）因「≥2 个合同烂尾」落到 unfinished_village。如觉得结局太常见，降 failRisk 或把 `C.FAIL_SCALE` 再调小。
4. `evt_gray_probe_3` 在模拟里没出现，疑似 when 条件太严。`scripts/check.ts` 当前 0 错误、8 条警告：`gray_report_anon/gray_audit/gray_reporter/gray_summon/evt_gray_probe_1-3/evt_gray_confess` 有选项 `slip>0` 但没标 `gray`（可能是有意的，因为是被动后果）。
5. 投资卡只写 flag（如 `evt_inv_pigfarm:talk`）：引擎目前 `offers` 只按 `InvestorDef.monthRange` + 未签约 + 未被拒绝来给，没有读这些 flag 解锁。需要「事件解锁投资商」的话，告诉我 flag 命名规则，或在 `refreshOffers`（`src/engine/invest.ts`）里加一行。
6. `effects.energy:-1` 作用于当月剩余精力（下限 0）。`BuildingDef.monthly` 按浮点累计，不取整。
7. 低质量（<50）工程每月 2% 返修（花造价 10%、民心 −2、物证 +4）；建成时质量 <50 会留物证并风声 +2。
8. 没做：「找关系」降风声（规划 3.6 提到，契约的 ActionId 里没有）；经费型 UI 的「对方脸色」可以用 `acceptChance`；`fish_upgrade/school_reno/clinic_reno/mural` 只设 flag + `once` 效果，没有额外地图变化。
9. 未检查：UI 对 `state.map`/`flags` 的消费；`src/ui` 现有的 tsc 报错不是我的文件。
