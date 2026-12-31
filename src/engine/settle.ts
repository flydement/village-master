import { settleInvitations } from './invitations';
import type { GameState, MonthReport, Weather, YearReport, FamilyState } from './types';
import { C } from './consts';
import { D, familyDef } from './data';
import { addLog, clamp, moyOf, rint, rnd, rumor, season } from './util';
import { applyEffects, normalizeCash } from './effects';
import { lowQualityRepairs, settleBuildings } from './build';
import { refreshOffers, settleContracts } from './invest';
import { drawMonthEvents } from './events';
import { checkEnding, makeYearReport, villageScores } from './endings';

export const canEndMonth = (s: GameState) => s.queue.length === 0 && !s.ending;

function rollWeather(n: GameState): Weather {
  const m = moyOf(n.month);
  const r = rnd(n);
  const season_ = season(n.month);
  if (season_ === 'spring') return r < 0.08 ? 'drought' : r < 0.33 ? 'rain' : 'sunny';
  if (season_ === 'summer') {
    const levee = (n.flags['built:levee'] ?? 0) > 0 ? 0.4 : 1;
    if (r < 0.1 * levee) return 'flood';
    if (m === 8 && r < 0.16 * levee) return 'typhoon';
    return r < 0.3 ? 'rain' : r < 0.35 ? 'drought' : 'sunny';
  }
  if (season_ === 'autumn') return r < 0.05 ? 'drought' : r < 0.25 ? 'rain' : 'sunny';
  return r < 0.15 ? 'snow' : 'sunny';
}

function settleFamilies(n: GameState, notes: string[]): void {
  const avgTarget = 50 + (n.trust - 50) * 0.3;
  for (const f of n.families) {
    if (f.moved) continue;
    const def = familyDef(f.id);
    // 诉求挂着
    for (const q of f.open) {
      q.age++;
      if (q.age >= C.REQ_GRUDGE_AGE && q.age % 2 === 0) {
        f.grudge++;
        f.mood = clamp(f.mood - 5);
        if (q.age === C.REQ_GRUDGE_AGE) notes.push(`${def?.name ?? '有户人家'}的事挂了两个月没人理，心里有怨了。`);
      }
    }
    const expired = f.open.filter((q) => q.age >= C.REQ_EXPIRE);
    if (expired.length) {
      f.open = f.open.filter((q) => q.age < C.REQ_EXPIRE);
      f.grudge += expired.length;
    }
    // 新诉求
    if (def) {
      const idx = n.flags[`req:${f.id}`] ?? 0;
      if (idx < def.requests.length && f.open.length < 3 && rnd(n) < C.REQ_P) {
        f.open.push({ kind: def.requests[idx], age: 0 });
        n.flags[`req:${f.id}`] = idx + 1;
      }
    }
    // 心情回归
    const target = avgTarget - Math.min(4, f.grudge) * 5 + (f.dibao ? 5 : 0) + (f.job ? 5 : 0) + (f.house - 1) * 2;
    f.mood = clamp(f.mood + (target - f.mood) * C.MOOD_DRIFT);
    // 日子好了，翻新房子
    if (f.mood > 60 && f.house < 3 && rnd(n) < 0.004) f.house = (f.house + 1) as FamilyState['house'];
  }
}

function totalJobs(n: GameState): number {
  let jobs = 0;
  for (const b of D().buildings) jobs += b.jobs * (n.flags[`built:${b.id}`] ?? 0);
  for (const c of n.contracts) if (c.status === 'running') jobs += c.jobs * (c.localFirst ? 1 : 0.4);
  return jobs;
}

function settleResidents(n: GameState, notes: string[]): void {
  const moods = n.families.map((f) => f.mood);
  const avgMood = moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : 50;
  const livable = villageScores(n).livable;
  const delta = -0.9 + totalJobs(n) / 100 + (avgMood - 50) / 35 + (n.trust - 50) / 80 + (livable - 50) / 100;
  const frac = (n.flags.res_frac ?? 0) + delta;
  const whole = Math.trunc(frac);
  n.flags.res_frac = frac - whole;
  n.residents = Math.max(0, n.residents + whole);
  if (n.month % 3 === 0) {
    const target = Math.round(C.START_STUDENTS * (n.residents / C.START_RESIDENTS) * ((n.flags['built:school_reno'] ?? 0) > 0 ? 1.05 : 1));
    n.students += Math.sign(target - n.students);
  }
  if (n.students < 45 && !n.flags.school_closed) {
    n.flags.school_closed = 1;
    applyEffects(n, { trust: -3 });
    notes.push('村小学生太少，镇上说要撤并了。');
    addLog(n, 'settle', '村小学生太少，镇上说要撤并了。');
  }
}

function settlePersonal(n: GameState, notes: string[]): void {
  n.savings += C.SALARY - C.LIVING;
  const moy = moyOf(n.month);
  if (C.TUITION_MONTHS.includes(moy)) {
    n.savings -= C.TUITION;
    addLog(n, 'family', '儿子开学，交了学费。');
  }
  if (rnd(n) < C.GIFT_P) {
    const g = rint(n, C.GIFT_MIN, C.GIFT_MAX);
    n.savings -= g;
    addLog(n, 'family', `这个月人情往来，随了 ${g} 元的礼。`);
  }
  if (rnd(n) < C.MEDICAL_P) {
    const m = rint(n, C.MEDICAL_MIN, C.MEDICAL_MAX);
    n.savings -= m;
    notes.push(`家里老人住了院，花了 ${m} 元。`);
    addLog(n, 'family', `家里老人住了院，花了 ${m} 元。`);
  }
  n.savings = Math.round(n.savings);
  n.private = Math.round(n.private);
}

function settleSlip(n: GameState): void {
  if (n.private >= C.BIG_PRIVATE) n.slip = clamp(n.slip + 1);
  if (n.month % C.SLIP_DECAY_EVERY === 0 && n.investigation === 0) n.slip = clamp(n.slip - 1);
  if (n.flags.supervision && n.slip > 0 && n.month % 3 === 0) n.slip = clamp(n.slip - 1);
  n.evidence.gossip = Math.max(0, n.evidence.gossip - C.GOSSIP_DECAY);
  n.slip = Math.round(n.slip * 10) / 10;
  n.flags.lowtrust = n.trust < C.ENDING.votedOutTrust ? (n.flags.lowtrust ?? 0) + 1 : 0;
}

function yearEnd(n: GameState, lines: MonthReport['lines'], notes: string[]): YearReport {
  const yr = makeYearReport(n);
  n.years.push(yr);
  let subsidy = C.SUBSIDY_BASE + n.eval * C.SUBSIDY_PER_EVAL;
  if (n.debt > C.DEBT_WARN) subsidy *= 0.5;
  subsidy = Math.round(subsidy);
  lines.push({ label: '年终补助', value: subsidy, unit: '元' });
  const e = { eval: 0, trust: 0 };
  if (yr.rank <= 3) { e.eval += 4; e.trust += 2; } else if (yr.rank >= 9) e.eval -= 4;
  if (yr.reviewTrust >= 60) e.trust += 2; else if (yr.reviewTrust < 35) e.trust -= 3;
  if (n.slip <= 20 && n.grayCount === 0) { e.eval += 3; e.trust += 1; notes.push('上级给了「清廉村」的好评。'); }
  if (n.debt > C.DEBT_WARN) e.eval -= 3;
  applyEffects(n, e);
  if (yr.reviewTrust < C.ENDING.votedOutTrust) n.flags.lowtrust = C.ENDING.lowTrustMonths;
  const t = `第 ${yr.year} 年考核：乡镇第 ${yr.rank} 名，村民评议 ${yr.reviewTrust} 分。`;
  notes.push(t);
  addLog(n, 'year', t);
  return yr;
}

export function endMonth(s: GameState): { state: GameState; report: MonthReport; year: YearReport | null } {
  if (!canEndMonth(s)) {
    return { state: s, report: { month: s.month, lines: [], delta: { cash: 0, trust: 0, eval: 0, slip: 0 }, notes: [s.ending ? '任期已结束。' : '还有事没处理完。'], rumor: rumor(s) }, year: null };
  }
  const n = structuredClone(s);
  const before = { cash: n.cash, trust: n.trust, eval: n.eval, slip: n.slip };
  const lines: MonthReport['lines'] = [];
  const notes: string[] = [];
  const line = (label: string, value: number) => value && lines.push({ label, value: Math.round(value), unit: '元' });

  // 1. 集体账
  line('鱼塘发包', C.FISH_INCOME);
  line('林地租金', C.FOREST_INCOME);
  const b = settleBuildings(n, notes);
  line('产业收入', b.income);
  line('工程维护', -b.upkeep);
  line('合同租金', settleContracts(n, notes));
  line('村部运转', -C.OPS_COST);
  line('公益岗补贴', -n.families.filter((f) => f.job).length * C.JOB_PAY);
  line('债务利息', -n.debt * C.INTEREST * (n.debt > C.DEBT_WARN ? 2 : 1));
  lowQualityRepairs(n, () => rnd(n), notes);
  let yr: YearReport | null = null;
  settleFamilies(n, notes);
  settleResidents(n, notes);
  settleInvitations(n, notes);
  settleSlip(n);
  settlePersonal(n, notes);
  if (n.month % 12 === 0) yr = yearEnd(n, lines, notes);

  n.cash += lines.reduce((a, l) => a + l.value, 0);
  normalizeCash(n);
  if (n.debt > 0 && n.cash > C.AUTO_REPAY_KEEP) {
    const r = Math.min(n.debt, n.cash - C.AUTO_REPAY_KEEP);
    n.cash -= r;
    n.debt -= r;
    line('还债', -r);
  }

  const delta = { cash: n.cash - before.cash, trust: n.trust - before.trust, eval: n.eval - before.eval, slip: n.slip - before.slip };

  // 2. 终局 / 下个月
  if (n.month >= 60) {
    n.flags.term_end = 1;
    n.queue = [];
    n.ending = checkEnding(n);
  } else {
    n.ending = checkEnding(n);
    if (n.ending) n.queue = [];
    else {
      n.month++;
      n.energy = n.maxEnergy;
      n.weather = rollWeather(n);
      refreshOffers(n, D().investors);
      drawMonthEvents(n);
      n.ending = checkEnding(n);
      if (n.ending) n.queue = [];
    }
  }
  const report: MonthReport = { month: s.month, lines, delta, notes, rumor: rumor(n) };
  n.reports.push(report);
  if (n.reports.length > 12) n.reports.splice(0, n.reports.length - 12);
  for (const t of notes) if (!n.log.some((l) => l.month === s.month && l.text === t)) addLog(n, 'settle', t);
  return { state: n, report, year: yr };
}
