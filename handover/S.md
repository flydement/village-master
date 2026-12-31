# S 界面外壳线 交接

## 做了什么
- 文件：`src/App.tsx`、`src/styles.css`、`src/ui/*.tsx|ts`（adapters/ctx/data/devState/engine/format/widgets/StartScreen/TopBar/SideNav/Tutorial/EndingScreen/MapFallback）、`src/ui/panels/*`（Map/Villagers/Ledger/Projects/Board/Phone/FamilyCard）、`src/ui/modals/*`（Modal/Event/Settle(含年报)/Negotiate）、`index.html`、`public/favicon.svg`。
- 流程：开局页（三出身、性别、名字、三档难度、读档继续）→ 主界面（四本账、左栏、六个面板、户卡侧栏）→ 事件弹窗队列 → 月末结算 → 腊月年报 → 结局页（大事记 + 35 户五年后 + 再来一局）。
- 第 1 月只显示现金/民心，第 2 月起上级分，第 3 月（或风声>0）起风声；3 步新手引导；风声只显示档位和一句说法。
- 自动存档（`SAVE_KEY`）每月结算后写；结局时清档。快捷键：空格结束月份/关结算、1-4 选项、Esc 关户卡/弹窗。
- 响应式：1280 桌面；<=1100 户卡变抽屉；<=820 底部标签栏；375 可用。四季 CSS 变量随 `season(month)` 切换（`<html data-season>`）。
- 截图：`handover/S-*-1280.png`、`S-*-375.png`（start/map/people/ledger/projects/board/phone/family/build/neg/event/settle/year/end）。

## 与别线的接口（需知道）
- `src/ui/adapters.tsx` 用 `import.meta.glob` 软引用 `art/*`、`audio.ts`、`map/VillageMap.tsx`：文件在则用真实实现，不在则用占位（`MapFallback.tsx` 等）。A/M 线现已落地，截图里用的是真实版本。M 线落地后 `MapFallback.tsx` 可删。
- `src/ui/engine.ts` 是 UI 唯一引擎入口：转发 `src/engine/index.ts`。**仅开发模式**（vite dev）下，引擎抛 `engine not implemented` 时逐函数回退到 `src/ui/devState.ts` 的假引擎；`?dev=1` 强制用假引擎；生产构建不回退。E 线实现完后无需改动。
- `?dev=1&shot=map|people|ledger|projects|board|phone|family|build|neg|settle|year|event|end&m=月` 仅 dev 下用于截图。

## 假设 / 未完成
- 引擎目前仍是桩，所以全部界面是用假引擎 + 真实数据看的；真引擎的 `MonthReport.lines` 单位、`optionEnabled` 在无当前事件时的行为、`checkAction` 的 `text` 文案未实测。
- 手机页「赵副镇长来电」按钮调用 `run_project`；「小满采访」列表由 `seen`/`queue` 里 `category==='media'` 的事件生成，没有独立数据；群聊用 `CHAT_LINES` + 当月 log 按确定性哈希生成，`CHAT_LINES` 为空时用内置兜底句。
- 建设：w>0 的工程先点地图格再签字，线性设施可连点；`canBuild` 结果展示在签字框。承包方文案是 UI 自写（老黑/表弟标「风声 +」）。
- 谈判：灰色『顾问费』仅在 `InvestorDef.gray` 存在时出现，只写「风声 +」，不显示金额。
- 未做：地图拖动缩放（交给 M 线）、年度回放、存档导出。未跑真引擎联调，未在真机/Safari 测试。
- 截图里偶见半透明/重影是 headless 动画抓拍，非 bug（已用 `--force-prefers-reduced-motion` 重拍）。
