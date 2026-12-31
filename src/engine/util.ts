import type { GameState, LogEntry, Season, SlipTier } from './types';
import { D } from './data';

export const clone = <T>(x: T): T => structuredClone(x);
export const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));

// ---------- mulberry32（状态存在 state.rng） ----------
export function rnd(n: GameState): number {
  n.rng = (n.rng + 0x6d2b79f5) | 0;
  let t = n.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const rint = (n: GameState, a: number, b: number) => Math.floor(a + rnd(n) * (b - a + 1));
export function pick<T>(n: GameState, arr: T[]): T | undefined {
  return arr.length ? arr[Math.floor(rnd(n) * arr.length)] : undefined;
}
/** 无状态哈希随机（用于乡镇排名等不占用 rng 的场合） */
export function hash01(...xs: number[]): number {
  let h = 2166136261;
  for (const x of xs) {
    h ^= x | 0;
    h = Math.imul(h, 16777619);
    h ^= h >>> 13;
  }
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

// ---------- 时间 ----------
export const yearOf = (m: number) => Math.ceil(Math.max(1, m) / 12);
export const moyOf = (m: number) => ((Math.max(1, m) - 1) % 12) + 1;

export function season(month: number): Season {
  const m = moyOf(month);
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'autumn';
  return 'winter';
}
const YEAR_CN = ['一', '二', '三', '四', '五'];
const MONTH_CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '腊'];
const SEASON_CN: Record<Season, string> = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
export function monthLabel(month: number): string {
  const y = Math.min(5, yearOf(month));
  const m = moyOf(month);
  return `第${YEAR_CN[y - 1]}年 · ${MONTH_CN[m - 1]}月 · ${SEASON_CN[season(month)]}`;
}
export function yearTheme(month: number): string {
  return ['摸底', '找钱', '上台阶', '守成', '交卷'][Math.min(5, yearOf(month)) - 1];
}

// ---------- 风声 ----------
export function slipTier(slip: number): SlipTier {
  return slip >= 75 ? 3 : slip >= 50 ? 2 : slip >= 25 ? 1 : 0;
}
const FALLBACK_LABEL: Record<SlipTier, string> = { 0: '没人提', 1: '有一点闲话', 2: '有人盯着', 3: '快兜不住了' };
export function slipLabel(slip: number): string {
  const t = slipTier(slip);
  return D().slipLabels?.[t] || FALLBACK_LABEL[t];
}
const FALLBACK_RUMOR: Record<SlipTier, string[]> = {
  0: ['小卖部里今天只聊天气和收成。', '村里最近挺安静。', '没听谁提起村里的账。'],
  1: ['兰姐那边有人嘀咕，说村里的工程「怎么选的这家」。', '有人在牌桌上问了一句村里的账。', '祠堂门口几个老人说起，说你最近请客多了。'],
  2: ['有人看见镇上的人在村部门口转了两圈。', '德顺叔最近翻旧账翻得勤。', '村里人说话，一见你过来就换了话题。'],
  3: ['都说镇上的人快来了。', '有人连夜把东西搬出了村部。', '兰姐的店里，没人再提你的名字。'],
};
export function rumor(s: GameState): string {
  const t = slipTier(s.slip);
  const pool = D().rumors?.[t]?.length ? D().rumors[t] : FALLBACK_RUMOR[t];
  return pool[Math.abs(s.month * 7 + s.seed + t * 13) % pool.length];
}

// ---------- 日志 ----------
export function addLog(n: GameState, kind: LogEntry['kind'], text: string): void {
  n.log.push({ month: n.month, kind, text });
  if (n.log.length > 400) n.log.splice(0, n.log.length - 400);
}

export const evidenceTotal = (s: GameState) => s.evidence.physical + s.evidence.witness + s.evidence.gossip;
