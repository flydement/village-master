// 自动策略 + 批量模拟（sim.ts 与 tests/sim.test.ts 共用）
import {
  MAP_H, MAP_W, canBuild, canEndMonth, checkAction, chooseOption, currentEvent, doAction, endMonth, newGame, optionEnabled,
} from '../src/engine';
import type { ActionInput, EndingId, EventCard, GameState, Origin } from '../src/engine';
import { D } from '../src/engine/data';

export type StrategyName = 'clean' | 'capable' | 'greedy' | 'random';
export const STRATEGIES: StrategyName[] = ['clean', 'capable', 'greedy', 'random'];

export interface GameResult {
  strategy: StrategyName;
  seed: number;
  ending: EndingId | null;
  months: number;
  debt: number;
  cash: number;
  maxSlip: number;
  maxInvestigation: number;
  slipAtEnd: number;
  investigated: boolean; // investigation>=1 或被带走
  arrested: boolean;
  eventsPerMonth: number[];
  maxSilent: number;
  seenIds: string[];
  builtCount: number;
  year1Builds: number;
  year1MinCash: number;
  scoreAvg: number;
  endCash: number;
}

// 简单可复现随机（策略自己的，不动引擎 rng）
function mk(seed: number) {
  let t = seed | 0;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let x = Math.imul(t ^ (t >>> 15), t | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function utility(o: EventCard['options'][number]): number {
  const e = o.effects;
  const d = o.delayed?.effects;
  return (e.trust ?? 0) * 2 + (e.eval ?? 0) * 1.5 + (e.cash ?? 0) / 15000 + (e.allMood ?? 0) + (d?.trust ?? 0) * 2 - (e.slip ?? 0) * 3 - (d?.slip ?? 0) * 3;
}

function chooseIndex(s: GameState, ev: EventCard, strat: StrategyName, r: () => number): number {
  const idx = ev.options.map((_, i) => i).filter((i) => optionEnabled(s, i));
  if (!idx.length) return -1;
  if (strat === 'random') return idx[Math.floor(r() * idx.length)];
  const clean = idx.filter((i) => !ev.options[i].gray && !((ev.options[i].effects.slip ?? 0) > 0));
  const best = (xs: number[], f: (i: number) => number) => xs.reduce((a, b) => (f(b) > f(a) ? b : a), xs[0]);
  if (strat === 'clean') return best(clean.length ? clean : idx, (i) => utility(ev.options[i]));
  if (strat === 'capable') {
    const gray = idx.filter((i) => ev.options[i].gray && (ev.options[i].effects.slip ?? 0) <= 8);
    if (gray.length && r() < 0.35 && s.slip < 40) return gray[0];
    return best(clean.length ? clean : idx, (i) => utility(ev.options[i]));
  }
  // greedy
  const gray = idx.filter((i) => ev.options[i].gray);
  if (gray.length) return best(gray, (i) => (ev.options[i].effects.private ?? 0) - (ev.options[i].effects.slip ?? 0) * 100);
  return best(idx, (i) => (ev.options[i].effects.cash ?? 0) + (ev.options[i].effects.private ?? 0));
}

const PRIORITY = ['village_road', 'street_lights', 'canal', 'toilet', 'garbage_house', 'notice_board', 'clinic_reno', 'school_reno', 'greenhouse', 'well', 'cold_storage', 'culture_square', 'sewage_pool', 'elder_canteen', 'express_point', 'orchard', 'mural', 'home_paths', 'pond_dredge', 'levee', 'stage', 'kindergarten', 'bus_stop'];

function findSpot(s: GameState, defId: string, mult: number): { x: number; y: number } | null {
  const def = D().buildings.find((b) => b.id === defId);
  if (!def) return null;
  if (def.w === 0) return canBuild(s, defId, 0, 0).ok ? { x: 0, y: 0 } : null;
  void mult;
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (canBuild(s, defId, x, y).ok) return { x, y };
  return null;
}

function act(s: GameState, a: ActionInput): GameState {
  const r = doAction(s, a);
  return r.result.ok ? r.state : s;
}
function can(s: GameState, a: ActionInput): boolean {
  return checkAction(s, a).ok;
}

function planActions(s0: GameState, strat: StrategyName, r: () => number): GameState {
  let s = s0;
  const poorOpen = () => s.families.filter((f) => f.open.some((q) => q.kind === 'dibao' || q.kind === 'job')).map((f) => f.id);
  let guard = 0;
  while (s.energy > 0 && guard++ < 8) {
    let did = false;
    const try_ = (a: ActionInput): boolean => {
      if (!can(s, a)) return false;
      s = act(s, a);
      did = true;
      return true;
    };
    if (strat === 'random') {
      const k = Math.floor(r() * 7);
      const f = s.families[Math.floor(r() * Math.max(1, s.families.length))];
      if (k === 0 && f) try_({ id: 'mediate', familyId: f.id });
      else if (k === 1 && f) try_({ id: 'visit', familyId: f.id, gift: r() < 0.5 });
      else if (k === 2) {
        const defs = D().buildings;
        const d = defs[Math.floor(r() * Math.max(1, defs.length))];
        if (d) {
          const spot = findSpot(s, d.id, 1);
          if (spot) try_({ id: 'build', defId: d.id, x: spot.x, y: spot.y, contractor: (['open', 'laohei', 'cousin', 'self'] as const)[Math.floor(r() * 4)] });
        }
      } else if (k === 3 && s.offers.length) try_({ id: 'negotiate', investorId: s.offers[0], terms: { takeFee: r() < 0.5 } });
      else if (k === 4) try_({ id: 'run_project' });
      else if (k === 5) try_({ id: 'meeting', topic: (['open_books', 'rep_meeting', 'village_rules', 'supervision'] as const)[Math.floor(r() * 4)] });
      else if (k === 6 && f) try_({ id: 'approve_home', familyId: f.id, approve: r() < 0.5 });
      if (!did) {
        s = { ...s, energy: s.energy - 1 }; // 随机策略有时就是闲着
      }
      continue;
    }

    // 1. 制度（清/能人）
    if (strat === 'clean' || strat === 'capable') {
      if (!s.flags.supervision && try_({ id: 'meeting', topic: 'supervision' })) continue;
      if (!s.flags.village_rules && s.month > 2 && try_({ id: 'meeting', topic: 'village_rules' })) continue;
      if (strat === 'clean' && s.month % 2 === 0 && (s.flags[`ob:${s.month}`] ?? 0) === 0) {
        s.flags[`ob:${s.month}`] = 1;
        if (try_({ id: 'meeting', topic: 'open_books' })) continue;
      }
    }
    // 2. 诉求
    const dj = poorOpen();
    if (dj.length) {
      const list = strat === 'greedy' ? [...dj, ...s.families.filter((f) => !f.dibao).slice(0, 3).map((f) => f.id)] : dj;
      const ids = [...new Set([...s.families.filter((f) => f.dibao).map((f) => f.id), ...list])].slice(0, s.dibaoQuota);
      if (try_({ id: 'dibao_review', dibaoIds: ids })) continue;
    }
    const withReq = s.families.filter((f) => f.open.length);
    const hom = withReq.find((f) => f.open.some((q) => q.kind === 'homestead'));
    if (hom && try_({ id: 'approve_home', familyId: hom.id, approve: true })) continue;
    const dis = withReq.find((f) => f.open.some((q) => q.kind === 'dispute'));
    if (dis && strat !== 'greedy' && try_({ id: 'mediate', familyId: dis.id })) continue;
    const care = withReq.find((f) => f.open.some((q) => ['care', 'medical', 'school'].includes(q.kind)));
    if (care && strat !== 'greedy' && try_({ id: 'visit', familyId: care.id, gift: true })) continue;
    // 3. 招商
    const limit = strat === 'clean' ? 3 : strat === 'capable' ? 4 : 8;
    if (s.offers.length && s.month > 4 && s.contracts.length < limit) {
      const id = s.offers.find((o) => !(s.flags[`neg:${o}:${s.month}`] ?? 0));
      if (id) {
        s.flags[`neg:${id}:${s.month}`] = 1;
        const terms = strat === 'clean' ? { envClause: true, localFirst: true } : strat === 'capable' ? { envClause: true, takeFee: r() < 0.25 } : { takeFee: true };
        if (try_({ id: 'negotiate', investorId: id, terms })) continue;
      }
    }
    // 4. 建设
    const contractor = strat === 'greedy' ? 'laohei' : strat === 'capable' && r() < 0.3 ? 'cousin' : 'open';
    const mult = contractor === 'open' ? 1 : 1;
    const defs = [...D().buildings].sort((a, b) => {
      const pa = PRIORITY.indexOf(a.id), pb = PRIORITY.indexOf(b.id);
      return (pa < 0 ? 99 : pa) - (pb < 0 ? 99 : pb) || a.cost - b.cost;
    });
    let built = false;
    for (const d of defs) {
      if (d.cost * mult > s.cash * 0.9 && !(d.id === 'village_road' && s.cash > 60000)) continue;
      if (!can(s, { id: 'build', defId: d.id, x: 0, y: 0, contractor }) && d.w === 0) continue;
      const spot = findSpot(s, d.id, mult);
      if (!spot) continue;
      if (try_({ id: 'build', defId: d.id, x: spot.x, y: spot.y, contractor })) {
        built = true;
        break;
      }
    }
    if (built) continue;
    // 5. 在建工程检查 / 跑项目 / 办热闹
    const site = s.buildings.find((b) => b.left > 0 && (b.quality < 70));
    if (site && strat === 'clean' && try_({ id: 'inspect', buildingUid: site.uid })) continue;
    if (try_({ id: 'run_project' })) continue;
    if (s.cash > 40000 && try_({ id: 'festival', festival: (['village_gala', 'elder_feast', 'temple_fair', 'basketball'] as const)[s.month % 4] })) continue;
    if (strat === 'capable' && s.slip > 30 && try_({ id: 'repay' })) continue;
    if (!did) break;
  }
  return s;
}

export function playGame(strategy: StrategyName, seed: number, origin?: Origin): GameResult {
  const r = mk(seed * 31 + 7);
  const origins: Origin[] = ['returnee', 'veteran', 'local'];
  let s = newGame({ seed, origin: origin ?? origins[seed % 3], difficulty: 'normal', chiefName: '测试', gender: 'm' });
  const eventsPerMonth: number[] = [s.queue.length];
  const seen = new Set<string>();
  let maxSlip = 0, maxInv = 0, maxSilent = 0, year1Builds = 0, year1MinCash = Infinity;
  let guard = 0;
  while (!s.ending && guard++ < 400) {
    let ev = currentEvent(s);
    let g2 = 0;
    while (ev && g2++ < 10) {
      seen.add(ev.id);
      const i = chooseIndex(s, ev, strategy, r);
      if (i < 0) {
        // 全部置灰：死锁风险，强行出队以防测试卡住
        throw new Error(`deadlock: no enabled option in ${ev.id}`);
      }
      s = chooseOption(s, i).state;
      ev = currentEvent(s);
    }
    if (s.ending) break;
    s = planActions(s, strategy, r);
    if (s.month <= 12) {
      year1Builds = s.buildings.length;
      year1MinCash = Math.min(year1MinCash, s.cash);
    }
    maxSlip = Math.max(maxSlip, s.slip);
    maxInv = Math.max(maxInv, s.investigation);
    if (!canEndMonth(s)) throw new Error('cannot end month with empty queue? ' + s.queue.join(','));
    const out = endMonth(s);
    s = out.state;
    maxSilent = Math.max(maxSilent, s.silentMonths);
    if (!s.ending) eventsPerMonth.push(s.queue.length);
  }
  const sc = (await_sc(s));
  return {
    strategy,
    seed,
    ending: s.ending,
    months: s.month,
    debt: s.debt,
    cash: s.cash,
    maxSlip,
    maxInvestigation: maxInv,
    slipAtEnd: s.slip,
    investigated: maxInv >= 1 || s.ending === 'arrested',
    arrested: s.ending === 'arrested',
    eventsPerMonth,
    maxSilent,
    seenIds: [...seen],
    builtCount: s.buildings.length,
    year1Builds,
    year1MinCash: Number.isFinite(year1MinCash) ? year1MinCash : 0,
    scoreAvg: sc,
    endCash: s.cash,
  };
}

import { villageScores } from '../src/engine';
function await_sc(s: GameState): number {
  const v = villageScores(s);
  return (v.industry + v.environment + v.livable + v.culture + v.governance) / 5;
}

export interface Summary {
  strategy: StrategyName;
  n: number;
  endings: Record<string, number>;
  debtRate: number;
  investigatedRate: number;
  arrestedRate: number;
  firstRate: number;
  avgScore: number;
  avgEndCash: number;
  maxSilent: number;
  perMonth: Record<number, number>;
  seen: Set<string>;
  deaths: number; // 没走完 60 个月的局数（被带走/请辞）
  year1BuildsMax: number;
  year1BuildsAvg: number;
}

export function runBatch(strategy: StrategyName, n: number, seed0 = 1000): { summary: Summary; results: GameResult[] } {
  const results: GameResult[] = [];
  for (let i = 0; i < n; i++) results.push(playGame(strategy, seed0 + i));
  const endings: Record<string, number> = {};
  const perMonth: Record<number, number> = {};
  const seen = new Set<string>();
  for (const r of results) {
    endings[r.ending ?? 'none'] = (endings[r.ending ?? 'none'] ?? 0) + 1;
    for (const c of r.eventsPerMonth) perMonth[c] = (perMonth[c] ?? 0) + 1;
    for (const id of r.seenIds) seen.add(id);
  }
  const rate = (f: (r: GameResult) => boolean) => results.filter(f).length / n;
  return {
    results,
    summary: {
      strategy,
      n,
      endings,
      debtRate: rate((r) => r.ending === 'debt_village'),
      investigatedRate: rate((r) => r.investigated),
      arrestedRate: rate((r) => r.arrested),
      firstRate: rate((r) => r.ending === 'county_first'),
      avgScore: results.reduce((a, r) => a + r.scoreAvg, 0) / n,
      avgEndCash: results.reduce((a, r) => a + r.endCash, 0) / n,
      maxSilent: Math.max(...results.map((r) => r.maxSilent)),
      perMonth,
      seen,
      deaths: results.filter((r) => r.months < 60).length,
      year1BuildsMax: Math.max(...results.map((r) => r.year1Builds)),
      year1BuildsAvg: results.reduce((a, r) => a + r.year1Builds, 0) / n,
    },
  };
}
export { MAP_H, MAP_W };
