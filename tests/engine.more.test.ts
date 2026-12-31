import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  acceptChance, canBuild, checkAction, checkEnding, deserialize, doAction, endMonth, monthLabel, rumor, season, serialize, setData,
  slipLabel, slipTier, villageScores, yearTheme,
} from '../src/engine';
import type { GameState } from '../src/engine';
import { D } from '../src/engine/data';
import { useFixtures } from './fixtures/data';
import { clear, mk, withState } from './helpers';

beforeEach(() => useFixtures());
afterEach(() => setData(null));

describe('建设', () => {
  it('canBuild：地块/重叠/资金/上限/地标', () => {
    const s = clear(mk());
    expect(canBuild(s, 'nope', 0, 0).ok).toBe(false);
    expect(canBuild(s, 'toilet', 0, 0).ok).toBe(false);
    expect(canBuild(s, 'toilet', 30, 5).ok).toBe(true);
    expect(canBuild(s, 'culture_square', 30, 5).ok).toBe(false);
    expect(canBuild(s, 'toilet', 47, 31).ok).toBe(false);
    const b = doAction(s, { id: 'build', defId: 'toilet', x: 30, y: 5 }).state;
    expect(canBuild(b, 'toilet', 30, 5).ok).toBe(false);
    expect(canBuild(b, 'greenhouse', 30, 5).ok).toBe(false);
    expect(canBuild(s, 'greenhouse', 41, 26).ok).toBe(false);
  });
  it('建成：flag、诉求了结；village_road 把土路变硬化', () => {
    let s = clear(mk());
    s.families.find((f) => f.id === 'zhao_dongsheng')!.open.push({ kind: 'road', age: 0 });
    s = withState(s, { cash: 300000 });
    s = doAction(s, { id: 'build', defId: 'village_road' }).state;
    expect(s.flags['building:village_road']).toBe(1);
    expect(s.map.some((t) => t.t === 'dirt')).toBe(true);
    for (let i = 0; i < 4; i++) s = endMonth(clear(s)).state;
    expect(s.flags['built:village_road']).toBe(1);
    expect(s.flags['building:village_road']).toBe(0);
    expect(s.map.some((t) => t.t === 'dirt')).toBe(false);
    expect(s.families.find((f) => f.id === 'zhao_dongsheng')!.open.some((q) => q.kind === 'road')).toBe(false);
  });
  it('老黑：质量低、私房钱、风声与物证；公开招标质量高', () => {
    const s0 = withState(clear(mk(8)), { cash: 300000 });
    const open = doAction(s0, { id: 'build', defId: 'toilet', x: 30, y: 5, contractor: 'open' }).state;
    const hei = doAction(s0, { id: 'build', defId: 'toilet', x: 30, y: 5, contractor: 'laohei' }).state;
    expect(hei.buildings[0].quality).toBeLessThan(open.buildings[0].quality);
    expect(hei.private).toBeGreaterThan(0);
    expect(hei.slip).toBeGreaterThan(0);
    expect(hei.evidence.physical).toBeGreaterThan(0);
    expect(open.slip).toBe(0);
  });
  it('检查提高在建工程质量', () => {
    const s0 = withState(clear(mk(8)), { cash: 300000 });
    const s1 = doAction(s0, { id: 'build', defId: 'culture_square', x: 30, y: 5, contractor: 'laohei' }).state;
    const s2 = doAction(s1, { id: 'inspect', buildingUid: s1.buildings[0].uid }).state;
    expect(s2.buildings[0].quality).toBeGreaterThan(s1.buildings[0].quality);
  });
  it('建成后产业收入进月报', () => {
    let s = withState(clear(mk(6)), { cash: 300000 });
    s = doAction(s, { id: 'build', defId: 'greenhouse', x: 30, y: 5 }).state;
    for (let i = 0; i < 3; i++) s = endMonth(clear(s)).state;
    expect(endMonth(clear(s)).report.lines.some((l) => l.label === '产业收入' && l.value > 0)).toBe(true);
  });
  it('现金不足的开支记成负债', () => {
    let s = withState(clear(mk()), { cash: 5000 });
    s = doAction(s, { id: 'build', defId: 'toilet', x: 30, y: 5 }).state;
    expect(s.cash).toBe(0);
    expect(s.debt).toBe(10000);
  });
});

describe('招商', () => {
  it('条件越苛刻接受概率越低', () => {
    const s = clear(mk());
    const inv = D().investors[0];
    const base = acceptChance(s, inv, {});
    expect(acceptChance(s, inv, { rentPerMu: inv.rentPerMu * 1.3 })).toBeLessThan(base);
    expect(acceptChance(s, inv, { envClause: true })).toBeLessThan(base);
    expect(acceptChance(s, inv, { jobs: inv.jobs * 2 })).toBeLessThan(base);
  });
  it('谈成后签合同，运行后每月收租；takeFee 是灰色', () => {
    let signed = 0;
    for (let seed = 1; seed <= 20; seed++) {
      let s = withState(clear(mk(seed)), { month: 8 });
      s.offers = ['pig_farm'];
      s = doAction(s, { id: 'negotiate', investorId: 'pig_farm', terms: { takeFee: true } }).state;
      if (!s.contracts.length) continue;
      signed++;
      expect(s.contracts[0].gray).toBe(true);
      expect(s.private).toBe(20000);
      expect(s.slip).toBeGreaterThan(10);
      expect(s.offers).not.toContain('pig_farm');
      let t = s;
      for (let i = 0; i < 5; i++) t = endMonth(clear(t)).state;
      expect(t.contracts[0].status).toBe('running');
      expect(t.flags['contract:pig_farm']).toBe(1);
      expect(endMonth(clear(t)).report.lines.some((l) => l.label === '合同租金' && l.value > 2000)).toBe(true);
    }
    expect(signed).toBeGreaterThan(5);
  });
  it('没有灰色选项的投资商不能 takeFee；不在 offers 不能谈', () => {
    const s = withState(clear(mk()), { month: 8 });
    s.offers = ['solar'];
    expect(checkAction(s, { id: 'negotiate', investorId: 'solar', terms: { takeFee: true } }).ok).toBe(false);
    expect(checkAction(s, { id: 'negotiate', investorId: 'solar' }).ok).toBe(true);
    s.offers = [];
    expect(checkAction(s, { id: 'negotiate', investorId: 'solar' }).ok).toBe(false);
  });
});

describe('结局', () => {
  const at60 = (s: GameState, p: Partial<GameState> = {}) => withState(s, { month: 60, flags: { ...s.flags, term_end: 1 }, queue: [], ...p });
  it('被带走：风声 100 且证据链完整', () => {
    const s = clear(mk());
    expect(checkEnding(withState(s, { slip: 100, evidence: { physical: 30, witness: 20, gossip: 20 } }))).toBe('arrested');
    expect(checkEnding(withState(s, { slip: 100, evidence: { physical: 5, witness: 5, gossip: 5 } }))).toBeNull();
    expect(checkEnding(withState(s, { slip: 60, evidence: { physical: 50, witness: 50, gossip: 50 } }))).toBeNull();
  });
  it('没到届不判终局结局', () => {
    expect(checkEnding(clear(mk()))).toBeNull();
  });
  it('各终局条件', () => {
    const s = clear(mk());
    expect(checkEnding(at60(s, { trust: 20 }))).toBe('voted_out');
    expect(checkEnding(at60(s, { debt: 600000 }))).toBe('debt_village');
    expect(checkEnding(at60(s, { residents: 580 }))).toBe('hollow_village');
    expect(checkEnding(at60(s, { trust: 80, eval: 75, slip: 5 }))).toBe('reelected');
    expect(checkEnding(at60(s, { trust: 80, eval: 60, slip: 5 }))).toBe('clean_retire');
    expect(checkEnding(at60(s, { trust: 55, eval: 55, slip: 30 }))).toBe('peaceful');
    expect(checkEnding(at60(s, { trust: 55, flags: { ...s.flags, term_end: 1, confessed: 1 } }))).toBe('reformed');
    const failed = (id: string) => ({ investorId: id, rentPerMu: 1, years: 1, jobs: 1, localFirst: false, envClause: false, dividend: false, startMonth: 1, status: 'failed' as const, gray: false, pollution: 0 });
    expect(checkEnding(at60(s, { contracts: [failed('pig_farm'), failed('solar')] }))).toBe('unfinished_village');
  });
  it('全县第一村需要高分且清廉', () => {
    const s = clear(mk());
    const flags: Record<string, number> = { term_end: 1, open_books: 4, supervision: 1, village_rules: 1, fest_count: 8 };
    for (const b of D().buildings) flags[`built:${b.id}`] = 1;
    const rich = at60(s, { trust: 90, eval: 90, slip: 0, flags });
    expect(['county_first', 'reelected']).toContain(checkEnding(rich));
    expect(checkEnding({ ...rich, slip: 40 })).not.toBe('county_first');
    expect(Math.max(...Object.values(villageScores(rich)))).toBeGreaterThan(50);
  });
  it('民心低于 30 连续三个月：联名请辞', () => {
    let s = withState(clear(mk(3)), { trust: 10 });
    for (let i = 0; i < 6 && !s.ending; i++) s = endMonth(clear(s)).state;
    expect(s.ending).toBe('voted_out');
    expect(s.month).toBeLessThan(10);
  });
  it('第 60 月结算后得到结局', () => {
    let s = mk(21);
    for (let i = 0; i < 80 && !s.ending; i++) s = endMonth(clear(s)).state;
    expect(s.ending).not.toBeNull();
    expect(s.month).toBeLessThanOrEqual(60);
    expect(checkEnding(s)).toBe(s.ending);
  });
});

describe('家计', () => {
  it('每月工资 − 生活费进 savings', () => {
    const s = clear(mk(15));
    const o = endMonth(s).state;
    expect(o.savings).toBeLessThanOrEqual(s.savings + 4200 - 2600);
    expect(o.savings).toBeGreaterThan(s.savings - 20000);
  });
  it('清官五年后家底不会崩', () => {
    let s = mk(33);
    for (let i = 0; i < 60 && !s.ending; i++) s = endMonth(clear(s)).state;
    expect(s.savings).toBeGreaterThan(-60000);
  });
});

describe('标签与存档', () => {
  it('风声档位与文案', () => {
    expect([0, 24, 25, 49, 50, 74, 75, 100].map(slipTier)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
    expect(slipLabel(0)).toBe('没人提');
    expect(slipLabel(90)).toBe('快兜不住了');
    expect(rumor(mk())).toBeTruthy();
  });
  it('季节、月份标签、年度阶段', () => {
    expect([3, 7, 10, 12, 14].map(season)).toEqual(['spring', 'summer', 'autumn', 'winter', 'winter']);
    expect(monthLabel(3)).toBe('第一年 · 三月 · 春');
    expect(monthLabel(60)).toBe('第五年 · 腊月 · 冬');
    expect(yearTheme(1)).toBe('摸底');
    expect(yearTheme(60)).toBe('交卷');
  });
  it('序列化往返不丢东西', () => {
    let s = clear(mk(19));
    s = doAction(s, { id: 'meeting', topic: 'open_books' }).state;
    s = endMonth(s).state;
    expect(deserialize(serialize(s))).toEqual(s);
  });
  it('坏档返回 null；新版本存档不读', () => {
    expect(deserialize('not json')).toBeNull();
    expect(deserialize('[]')).toBeNull();
    expect(deserialize('{"month":99}')).toBeNull();
    expect(deserialize(JSON.stringify({ ...mk(), version: 99 }))).toBeNull();
  });
  it('旧档（缺字段、无 version）迁移后字段齐全、无 undefined、能继续玩', () => {
    const s = mk(5);
    const old: Record<string, unknown> = JSON.parse(serialize(s));
    for (const k of ['version', 'private', 'evidence', 'investigation', 'delayed', 'silentMonths', 'grayCount', 'years', 'reports', 'offers', 'jobQuota']) delete old[k];
    (old.families as Array<Record<string, unknown>>).forEach((f) => { delete f.grudge; delete f.visited; });
    old.month = 14;
    old.cash = 123456;
    const back = deserialize(JSON.stringify(old))!;
    expect(back.month).toBe(14);
    expect(back.cash).toBe(123456);
    expect(back.version).toBe(1);
    expect(back.evidence).toEqual({ physical: 0, witness: 0, gossip: 0 });
    expect(back.families).toHaveLength(s.families.length);
    const walk = (x: unknown, path: string) => {
      expect(x, path).not.toBeUndefined();
      if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) walk(v, `${path}.${k}`);
    };
    walk(back, 'state');
    expect(endMonth(clear(back)).state.month).toBe(15);
  });
});
