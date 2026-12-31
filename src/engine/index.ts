// 引擎公共 API（契约）。UI 只能通过这里调用引擎。
// 所有函数都是纯函数风格：不修改入参，返回新 state。
// 【桩】引擎线负责实现；签名不得改动（要改先改 CONTRACT.md）。
import type {
  ActionDef,
  ActionInput,
  ActionResult,
  Difficulty,
  EndingId,
  EventCard,
  Gender,
  GameState,
  MonthReport,
  Origin,
  Season,
  SlipTier,
  YearReport,
} from './types';

export * from './types';

export interface NewGameOptions {
  seed?: number;
  origin: Origin;
  difficulty: Difficulty;
  chiefName: string;
  gender: Gender;
}

const TODO = (): never => {
  throw new Error('engine not implemented');
};

/** 开局：建状态并抽第 1 月事件 */
export function newGame(_o: NewGameOptions): GameState {
  return TODO();
}

/** 当前要处理的事件（queue[0]），没有返回 null */
export function currentEvent(_s: GameState): EventCard | null {
  return TODO();
}

/** 选事件第 i 个选项 */
export function chooseOption(_s: GameState, _i: number): { state: GameState; result: string } {
  return TODO();
}

/** 该选项当前是否可选 */
export function optionEnabled(_s: GameState, _i: number): boolean {
  return TODO();
}

/** 所有行动定义 */
export function actionDefs(): ActionDef[] {
  return TODO();
}

/** 能否执行（含精力、目标合法性），不能时给原因 */
export function checkAction(_s: GameState, _a: ActionInput): ActionResult {
  return TODO();
}

export function doAction(_s: GameState, _a: ActionInput): { state: GameState; result: ActionResult } {
  return TODO();
}

/** 建设合法性：地块、重叠、资金、上限、解锁月 */
export function canBuild(_s: GameState, _defId: string, _x: number, _y: number): ActionResult {
  return TODO();
}

/** queue 清空才可结束月份 */
export function canEndMonth(_s: GameState): boolean {
  return TODO();
}

/** 月末结算 → 进入下个月（抽新事件）。腊月出年报；第 60 月结算后判结局 */
export function endMonth(_s: GameState): { state: GameState; report: MonthReport; year: YearReport | null } {
  return TODO();
}

export function checkEnding(_s: GameState): EndingId | null {
  return TODO();
}

export function slipTier(_slip: number): SlipTier {
  return TODO();
}
export function slipLabel(_slip: number): string {
  return TODO();
}
/** 「村里最近的说法」 */
export function rumor(_s: GameState): string {
  return TODO();
}
export function season(_month: number): Season {
  return TODO();
}
/** 例：「第一年 · 三月 · 春」 */
export function monthLabel(_month: number): string {
  return TODO();
}
/** 当前「年度阶段」：摸底/找钱/上台阶/守成/交卷 */
export function yearTheme(_month: number): string {
  return TODO();
}
/** 村子五项评分（0..100） */
export function villageScores(_s: GameState): YearReport['scores'] {
  return TODO();
}

export const SAVE_KEY = 'cunzhang.save.v1';
export function serialize(_s: GameState): string {
  return TODO();
}
/** 读档并迁移；坏档返回 null */
export function deserialize(_raw: string): GameState | null {
  return TODO();
}
