import type { EndingId, GameState, YearReport } from './types';
import { C } from './consts';
import { D, familyDef } from './data';
import { clamp, evidenceTotal, hash01, yearOf } from './util';
import { failedContracts, runningContracts } from './invest';

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export function villageScores(s: GameState): YearReport['scores'] {
  let industryBuilt = 0, publicInfra = 0, scenery = 0, envSum = 0, jobs = 0;
  const has = (id: string) => (s.flags[`built:${id}`] ?? 0) > 0;
  for (const b of D().buildings) {
    const n = s.flags[`built:${b.id}`] ?? 0;
    if (!n) continue;
    envSum += b.env * n;
    jobs += b.jobs * n;
    if (b.category === 'industry') industryBuilt += n;
    else if (b.category === 'public' || b.category === 'infra') publicInfra += n;
    else if (b.category === 'scenery') scenery += n;
  }
  const running = runningContracts(s);
  for (const c of s.contracts) if (c.status === 'running') jobs += c.jobs;
  const pollution = sum(s.contracts.map((c) => c.pollution));
  const moods = s.families.map((f) => f.mood);
  const avgMood = moods.length ? sum(moods) / moods.length : 50;
  const houses = s.families.map((f) => f.house);
  const avgHouse = houses.length ? sum(houses) / houses.length : 1;
  const ob = s.flags.open_books ?? 0;

  const industry = 20 + 9 * industryBuilt + 14 * running + Math.min(20, jobs / 8);
  const environment = 62 + envSum * 4 - pollution * 4 - failedContracts(s) * 2;
  const livable = 25 + Math.min(45, 6 * publicInfra) + avgHouse * 5 + (avgMood - 50) * 0.3;
  const culture = 20 + Math.min(32, (s.flags.fest_count ?? 0) * 4) + scenery * 8 + 8 * ['culture_square', 'stage', 'history_hall'].filter(has).length + (s.flags.village_rules ? 6 : 0);
  const governance =
    30 + s.trust * 0.25 + s.eval * 0.2 - s.slip * 0.3 + Math.min(8, ob * 2) + (s.flags.supervision ? 8 : 0) + (s.flags.village_rules ? 4 : 0) + (s.grayCount === 0 ? 5 : 0);
  const r = (v: number) => Math.round(clamp(v));
  return { industry: r(industry), environment: r(environment), livable: r(livable), culture: r(culture), governance: r(governance) };
}

export const scoreAvg = (sc: YearReport['scores']) => (sc.industry + sc.environment + sc.livable + sc.culture + sc.governance) / 5;

/** 乡镇年终排名（12 个村）。其他 11 村按种子+年份生成，不占 rng。 */
export function townshipRank(s: GameState, year: number, mine: number): number {
  let better = 0;
  for (let i = 0; i < 11; i++) {
    const g = (hash01(s.seed, year, i, 1) + hash01(s.seed, year, i, 2) + hash01(s.seed, year, i, 3)) / 3; // 近似正态
    const other = 40 + 2.5 * year + (g - 0.5) * 36;
    if (other > mine) better++;
  }
  return 1 + better;
}

export const assessScore = (s: GameState) => scoreAvg(villageScores(s)) * 0.75 + s.eval * 0.25;

export function reviewTrust(s: GameState): number {
  const moods = s.families.map((f) => f.mood);
  const avg = moods.length ? sum(moods) / moods.length : s.trust;
  return Math.round(clamp(s.trust * 0.6 + avg * 0.4));
}

export function makeYearReport(s: GameState): YearReport {
  const year = yearOf(s.month);
  const scores = villageScores(s);
  const rank = townshipRank(s, year, assessScore(s));
  const rt = reviewTrust(s);
  const verdict =
    rank <= 2 ? '全乡拔了头筹，镇上点名表扬。' : rank <= 5 ? '排在前列，镇上说「还要再加把劲」。' : rank <= 8 ? '不上不下，镇上提醒要补短板。' : '排名靠后，镇上在会上点了你的名。';
  // 评语：取心情最好/最差的几户
  const fams = [...s.families].sort((a, b) => b.mood - a.mood);
  const quotes: string[] = [];
  const nameOf = (id: string) => familyDef(id)?.name ?? '一位村民';
  if (fams.length) {
    quotes.push(`${nameOf(fams[0].id)}：${fams[0].mood >= 60 ? '这一年，日子比往年顺。' : '还行吧，没出什么大乱子。'}`);
    const w = fams[fams.length - 1];
    quotes.push(`${nameOf(w.id)}：${w.mood < 40 ? '我家的事，到现在也没人管。' : '有点意见，不过也能过。'}`);
    if (fams.length > 2) quotes.push(`${nameOf(fams[Math.floor(fams.length / 2)].id)}：${s.trust >= 55 ? '这个村长，还算靠谱。' : '再看看吧。'}`);
  } else {
    quotes.push(s.trust >= 55 ? '村里人说：这个村长，还算靠谱。' : '村里人说：再看看吧。');
  }
  return { year, rank, scores, reviewTrust: rt, verdict, quotes };
}

// ---------------- 结局 ----------------
/** 随时可能发生的结局（被带走、联名请辞） */
function immediate(s: GameState): EndingId | null {
  const E = C.ENDING;
  if (s.slip >= 100 && evidenceTotal(s) >= E.arrestedEvidence) return 'arrested';
  if (s.investigation >= 3 && s.slip >= C.SLIP_RING && evidenceTotal(s) >= E.arrestedEvidence) return 'arrested';
  if ((s.flags.lowtrust ?? 0) >= E.lowTrustMonths) return 'voted_out';
  return null;
}

export function checkEnding(s: GameState): EndingId | null {
  if (s.ending) return s.ending;
  const im = immediate(s);
  if (im) return im;
  if (!s.flags.term_end) return null;
  const E = C.ENDING;
  if (s.trust < E.votedOutTrust) return 'voted_out';
  if (s.debt > C.DEBT_END) return 'debt_village';
  if (failedContracts(s) >= E.unfinishedContracts) return 'unfinished_village';
  if (s.residents < E.hollowResidents) return 'hollow_village';
  if (s.flags.confessed) return 'reformed';
  if (scoreAvg(villageScores(s)) >= E.firstScore && s.slip <= E.firstSlip) return 'county_first';
  if (s.trust >= E.reelectTrust && s.eval >= E.reelectEval && s.slip <= E.reelectSlip) return 'reelected';
  if (s.trust >= E.cleanTrust && s.slip <= E.cleanSlip) return 'clean_retire';
  return 'peaceful';
}


