// 引擎公共 API（契约）。UI 只能通过这里调用引擎。
// 所有函数都是纯函数风格：不修改入参，返回新 state。
import type { EndingId, GameState, MonthReport, Season, SlipTier, YearReport } from './types';
import * as U from './util';
import * as Ev from './events';
import * as Ac from './actions';
import * as Bd from './build';
import * as St from './settle';
import * as En from './endings';
import * as Sv from './save';
import * as Ns from './state';

export * from './types';
export type { NewGameOptions } from './state';

/** 开局：建状态并抽第 1 月事件 */
export const newGame = Ns.newGame;

/** 当前要处理的事件（queue[0]），没有返回 null */
export const currentEvent = Ev.currentEvent;
/** 选事件第 i 个选项 */
export const chooseOption = Ev.chooseOption;
/** 该选项当前是否可选 */
export const optionEnabled = Ev.optionEnabled;

/** 所有行动定义 */
export const actionDefs = Ac.actionDefs;
/** 能否执行（含精力、目标合法性），不能时给原因 */
export const checkAction = Ac.checkAction;
export const doAction = Ac.doAction;
/** 建设合法性：地块、重叠、资金、上限、解锁月 */
export const canBuild = (s: GameState, defId: string, x: number, y: number) => Bd.canBuild(s, defId, x, y);

/** queue 清空才可结束月份 */
export const canEndMonth = St.canEndMonth;
/** 月末结算 → 进入下个月（抽新事件）。腊月出年报；第 60 月结算后判结局 */
export const endMonth = (s: GameState): { state: GameState; report: MonthReport; year: YearReport | null } => St.endMonth(s);
export const checkEnding = (s: GameState): EndingId | null => En.checkEnding(s);

export const slipTier = (slip: number): SlipTier => U.slipTier(slip);
export const slipLabel = (slip: number): string => U.slipLabel(slip);
/** 「村里最近的说法」 */
export const rumor = (s: GameState): string => U.rumor(s);
export const season = (month: number): Season => U.season(month);
/** 例：「第一年 · 三月 · 春」 */
export const monthLabel = (month: number): string => U.monthLabel(month);
/** 当前「年度阶段」：摸底/找钱/上台阶/守成/交卷 */
export const yearTheme = (month: number): string => U.yearTheme(month);
/** 村子五项评分（0..100） */
export const villageScores = (s: GameState): YearReport['scores'] => En.villageScores(s);

export const SAVE_KEY = Sv.SAVE_KEY;
export const serialize = Sv.serialize;
/** 读档并迁移；坏档返回 null */
export const deserialize = Sv.deserialize;

// ---- 额外导出（契约之外，UI 可选用） ----
/** 谈判桌：对方当前接受这组条件的概率 0..1 */
export { acceptChance } from './invest';
/** 下个月起，建设最多可垫资（贷）多少 */
export { borrowRoom } from './build';
export { setData } from './data';
