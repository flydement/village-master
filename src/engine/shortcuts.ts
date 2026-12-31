import type { GameState } from './types';

export const shortcuts = [
  { key: 'energy', name: '精力', label: '一键补满' },
  { key: 'trust', name: '名声（民心）', label: '增加 10 点' },
  { key: 'savings', name: '个人家计', label: '增加 1 万元' },
  { key: 'cash', name: '村集体资金', label: '增加 10 万元' },
] as const;
export type Shortcut = typeof shortcuts[number]['key'];

export function applyShortcut(s: GameState, key: Shortcut): GameState {
  if (s.ending) return s;
  switch (key) {
    case 'energy': return s.energy >= s.maxEnergy ? s : { ...s, energy: s.maxEnergy };
    case 'trust': return { ...s, trust: Math.min(100, s.trust + 10) };
    case 'savings': return { ...s, savings: s.savings + 10000 };
    case 'cash': return { ...s, cash: s.cash + 100000 };
  }
}
