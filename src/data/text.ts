// 【桩】数据线填充
import type { Origin, SlipTier } from '../engine/types';
export const ORIGINS: Record<Origin, { name: string; plus: string; minus: string }> = {
  returnee: { name: '返乡创业者', plus: '懂电商/直播，和镇上熟', minus: '村中根基浅，老周不放心' },
  veteran: { name: '退伍军人', plus: '执行力强，调解有威信', minus: '不懂账，容易信错人' },
  local: { name: '本村能人', plus: '宗族关系认你，招人容易', minus: '旧人情多，一开始就有人求办事' },
};
export const SLIP_LABELS: Record<SlipTier, string> = { 0: '没人提', 1: '有一点闲话', 2: '有人盯着', 3: '快兜不住了' };
/** 每档 6 条以上「村里最近的说法」 */
export const RUMORS: Record<SlipTier, string[]> = { 0: [], 1: [], 2: [], 3: [] };
/** 村务群里村民随口的话，按情境 */
export const CHAT_LINES: Record<'good' | 'bad' | 'flood' | 'harvest' | 'newyear' | 'idle', string[]> = { good: [], bad: [], flood: [], harvest: [], newyear: [], idle: [] };
