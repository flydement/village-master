// 事件 when 条件的公共小工具。事件文件只用这些 + GameState 字段。
import type { GameState } from '../../engine/types';

/** 某设施已建成数量（引擎在建成时写 flags['built:<id>']） */
export const built = (s: GameState, id: string) => s.flags[`built:${id}`] ?? 0;
/** 某设施在建（引擎写 flags['building:<id>']） */
export const building = (s: GameState, id: string) => (s.flags[`building:${id}`] ?? 0) > 0;
/** 投资合同状态 */
export const contract = (s: GameState, investorId: string) => s.contracts.find((c) => c.investorId === investorId);
export const running = (s: GameState, investorId: string) => contract(s, investorId)?.status === 'running';
export const flag = (s: GameState, k: string) => s.flags[k] ?? 0;
/** 某事件选了第几个选项（引擎写 flags['opt:<eventId>'] = index+1；没选过为 0） */
export const picked = (s: GameState, eventId: string) => s.flags[`opt:${eventId}`] ?? 0;
export const fam = (s: GameState, id: string) => s.families.find((f) => f.id === id);
/** 第几年 1..5 */
export const yearOf = (s: GameState) => Math.ceil(s.month / 12);
/** 一年中的月份 1..12 */
export const moy = (s: GameState) => ((s.month - 1) % 12) + 1;
