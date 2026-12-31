import type { Effects, GameState, FamilyState } from './types';
import { C } from './consts';
import { clamp } from './util';

export const famState = (n: GameState, id: string): FamilyState | undefined => n.families.find((f) => f.id === id);

/** 现金不够时记成负债（垫资） */
export function normalizeCash(n: GameState): void {
  if (n.cash < 0) {
    n.debt += -n.cash;
    n.cash = 0;
  }
  n.cash = Math.round(n.cash);
  n.debt = Math.round(Math.max(0, n.debt));
}
export function pay(n: GameState, amount: number): void {
  n.cash -= amount;
  normalizeCash(n);
}

export function slipMult(n: GameState): number {
  return (C.DIFF_SLIP[n.difficulty] ?? 1) * ((n.flags.supervision ?? 0) > 0 ? C.SUPERVISION_SLIP_MULT : 1);
}

export function addEvidence(n: GameState, e: Partial<GameState['evidence']>): void {
  for (const k of ['physical', 'witness', 'gossip'] as const) {
    if (e[k]) n.evidence[k] = Math.max(0, n.evidence[k] + (e[k] as number));
  }
}

/** 灰色行为的默认留痕：风声增量按 物证 30% / 人证 30% / 闲话 40% 摊 */
export function grayEvidence(n: GameState, slipAmount: number, physicalBias = 0): void {
  addEvidence(n, {
    physical: slipAmount * 0.3 + physicalBias,
    witness: slipAmount * 0.3,
    gossip: slipAmount * 0.4,
  });
}

export function applyEffects(n: GameState, e: Effects, o: { building?: string } = {}): void {
  if (e.cash) n.cash += e.cash;
  if (e.debt) n.debt = Math.max(0, n.debt + e.debt);
  normalizeCash(n);
  if (e.trust) n.trust = clamp(n.trust + e.trust);
  if (e.eval) n.eval = clamp(n.eval + e.eval);
  if (e.slip) n.slip = clamp(n.slip + (e.slip > 0 ? e.slip * slipMult(n) : e.slip));
  if (e.private) n.private = Math.max(0, n.private + e.private);
  if (e.savings) n.savings += e.savings;
  if (e.favor) for (const k of Object.keys(e.favor) as Array<keyof typeof n.favor>) n.favor[k] = clamp(n.favor[k] + (e.favor[k] ?? 0));
  if (e.exp) for (const k of Object.keys(e.exp) as Array<keyof typeof n.exp>) n.exp[k] = clamp(n.exp[k] + (e.exp[k] ?? 0));
  if (e.quality && o.building) {
    for (let i = n.buildings.length - 1; i >= 0; i--) {
      if (n.buildings[i].defId === o.building) {
        n.buildings[i].quality = clamp(n.buildings[i].quality + e.quality);
        break;
      }
    }
  }
  if (e.families) for (const f of e.families) {
    const fs = famState(n, f.id);
    if (fs) fs.mood = clamp(fs.mood + f.mood);
  }
  if (e.allMood) for (const f of n.families) f.mood = clamp(f.mood + e.allMood);
  if (e.residents) n.residents = Math.max(0, n.residents + e.residents);
  if (e.students) n.students = Math.max(0, n.students + e.students);
  if (e.energy) n.energy = clamp(n.energy + e.energy, 0, n.maxEnergy + 2);
  if (e.evidence) addEvidence(n, e.evidence);
  if (e.setFlags) for (const f of e.setFlags) {
    const m = /^(.+?)=(-?\d+)$/.exec(f);
    if (m) n.flags[m[1]] = Number(m[2]);
    else n.flags[f] = 1;
  }
  if (e.clearFlags) for (const f of e.clearFlags) delete n.flags[f];
}
