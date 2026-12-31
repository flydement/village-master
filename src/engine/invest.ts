import type { ActionInput, Contract, GameState, InvestorDef } from './types';
import { C } from './consts';
import { investorDef } from './data';
import { addLog, clamp, rnd } from './util';
import { addEvidence, applyEffects, grayEvidence } from './effects';

type Terms = NonNullable<ActionInput['terms']>;

export function resolveTerms(inv: InvestorDef, t: Terms = {}): Required<Omit<Terms, 'takeFee'>> & { takeFee: boolean } {
  return {
    rentPerMu: t.rentPerMu ?? inv.rentPerMu,
    years: t.years ?? inv.years,
    jobs: t.jobs ?? inv.jobs,
    localFirst: t.localFirst ?? false,
    envClause: t.envClause ?? false,
    dividend: t.dividend ?? false,
    takeFee: !!t.takeFee,
  };
}

/** 对方接受的概率（0..1）。谈判桌 UI 可用来给出「对方脸色」 */
export function acceptChance(s: GameState, inv: InvestorDef, terms: Terms = {}): number {
  const t = resolveTerms(inv, terms);
  const neg = new Set(inv.negotiable);
  let p = 0.85;
  p -= 1.2 * Math.max(0, t.rentPerMu / Math.max(1, inv.rentPerMu) - 1);
  p -= 0.6 * Math.max(0, (inv.years - t.years) / Math.max(1, inv.years));
  p -= 0.8 * Math.max(0, t.jobs / Math.max(1, inv.jobs) - 1);
  if (t.localFirst) p -= 0.06;
  if (t.envClause) p -= neg.has('envClause') ? 0.12 : 0.35;
  if (t.dividend) p -= neg.has('dividend') ? 0.15 : 0.4;
  // 不在可谈清单里的条款，动了就更难
  if (!neg.has('rentPerMu') && t.rentPerMu > inv.rentPerMu) p -= 0.25;
  if (!neg.has('years') && t.years < inv.years) p -= 0.2;
  if (!neg.has('jobs') && t.jobs > inv.jobs) p -= 0.2;
  p += 0.002 * s.exp.invest + 0.002 * s.favor.boss;
  p += s.difficulty === 'hard' ? -0.08 : s.difficulty === 'easy' ? 0.05 : 0;
  if (t.takeFee && inv.gray) p += 0.05;
  return clamp(p, 0.02, 0.97);
}

export function sign(n: GameState, inv: InvestorDef, terms: Terms): Contract {
  const t = resolveTerms(inv, terms);
  const c: Contract = {
    investorId: inv.id,
    rentPerMu: t.rentPerMu,
    years: t.years,
    jobs: t.jobs,
    localFirst: t.localFirst,
    envClause: t.envClause,
    dividend: t.dividend,
    startMonth: n.month,
    status: 'building',
    gray: false,
    pollution: 0,
  };
  if (t.takeFee && inv.gray) {
    c.gray = true;
    n.private += inv.gray.kickback;
    applyEffects(n, { slip: inv.gray.slip });
    grayEvidence(n, inv.gray.slip, 8);
    addEvidence(n, { witness: 4 });
    n.grayCount++;
    addLog(n, 'gray', `和${inv.investor}签约时，另有一笔「顾问费」。`);
  }
  n.contracts.push(c);
  n.offers = n.offers.filter((x) => x !== inv.id);
  addLog(n, 'invest', `和${inv.investor}签了「${inv.title}」。`);
  return c;
}

/** 本期可谈的投资商 */
export function refreshOffers(n: GameState, all: InvestorDef[]): void {
  n.offers = all
    .filter((i) => n.month >= i.monthRange[0] && n.month <= i.monthRange[1])
    .filter((i) => !n.contracts.some((c) => c.investorId === i.id))
    .filter((i) => (n.flags[`refused:${i.id}`] ?? 0) === 0)
    .map((i) => i.id);
}

/** 月末：合同推进。返回本月租金收入 */
export function settleContracts(n: GameState, notes: string[]): number {
  let rent = 0;
  for (const c of n.contracts) {
    const inv = investorDef(c.investorId);
    if (!inv) continue;
    if (c.status === 'building') {
      if (n.month - c.startMonth >= C.CONTRACT_BUILD_MONTHS) {
        c.status = 'running';
        n.flags[`contract:${inv.id}`] = 1;
        const t = `${inv.investor}的项目开工运行了。`;
        notes.push(t);
        addLog(n, 'invest', t);
        n.residents += Math.round(c.jobs * (c.localFirst ? 0.35 : 0.15));
      }
      continue;
    }
    if (c.status !== 'running') continue;
    // 租金
    // 租金大头归承包户，村集体留成 RENT_SHARE，且每份合同每年最多 RENT_CAP_YEAR
    const yearRent = Math.min(C.RENT_CAP_YEAR, c.rentPerMu * inv.needLandMu * C.RENT_SHARE);
    rent += (yearRent / 12) * (c.dividend ? 1 + C.RENT_DIVIDEND : 1);
    // 污染
    const risk = inv.envRisk * (c.envClause ? 0.35 : 1);
    c.pollution += risk * 0.12;
    if (risk > 0 && rnd(n) < risk * 0.02) {
      c.pollution += 1;
      applyEffects(n, { trust: -3, eval: -3, allMood: -1 });
      const t = `${inv.investor}那边出了污染的事，村里人不干了。`;
      notes.push(t);
      addLog(n, 'invest', t);
      if (c.pollution >= 5) {
        c.status = 'stopped';
        n.flags[`contract:${inv.id}`] = -1;
        applyEffects(n, { eval: -3 });
        notes.push(`${inv.investor}被责令停产。`);
        addLog(n, 'invest', `${inv.investor}被责令停产。`);
        if (c.gray) { applyEffects(n, { slip: 8 }); grayEvidence(n, 8); }
        continue;
      }
    }
    // 烂尾/停产
    if (n.month - c.startMonth >= 12 + C.CONTRACT_BUILD_MONTHS && rnd(n) < (inv.failRisk / 12) * C.FAIL_SCALE * (c.localFirst || c.dividend ? 0.8 : 1)) {
      c.status = 'failed';
      n.flags[`contract:${inv.id}`] = -1;
      applyEffects(n, { trust: -5, eval: -3 });
      const t = `${inv.investor}撂了挑子，项目烂尾了。`;
      notes.push(t);
      addLog(n, 'invest', t);
      if (c.gray) { applyEffects(n, { slip: 15 }); addEvidence(n, { witness: 10 }); n.grayCount++; }
      continue;
    }
    if (n.month - c.startMonth >= c.years * 12) {
      c.status = 'ended';
      n.flags[`contract:${inv.id}`] = 0;
    }
  }
  return Math.round(rent);
}

export const failedContracts = (s: GameState) => s.contracts.filter((c) => c.status === 'failed' || c.status === 'stopped').length;
export const runningContracts = (s: GameState) => s.contracts.filter((c) => c.status === 'running').length;
