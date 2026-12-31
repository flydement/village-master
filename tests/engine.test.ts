import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  actionDefs, canEndMonth, checkAction, chooseOption, currentEvent, doAction, endMonth, optionEnabled, rumor, serialize, setData,
} from '../src/engine';
import type { GameState } from '../src/engine';
import { D } from '../src/engine/data';
import { fixtureData, useFixtures } from './fixtures/data';
import { clear, mk, withState } from './helpers';

beforeEach(() => useFixtures());
afterEach(() => setData(null));

describe('新游戏', () => {
  it('起点数值符合契约', () => {
    const s = mk();
    expect(s).toMatchObject({ month: 1, cash: 80000, debt: 0, trust: 50, eval: 50, slip: 0, savings: 30000, private: 0, energy: 3, residents: 700, students: 86 });
    expect(s.favor).toEqual({ town: 40, boss: 40, clan: 60 });
    expect(s.families).toHaveLength(D().families.length);
    expect(s.queue.length).toBeGreaterThanOrEqual(1);
    expect(s.queue.length).toBeLessThanOrEqual(3);
  });
  it('出身加成', () => {
    expect(mk(1, { origin: 'returnee' }).favor.town).toBe(55);
    expect(mk(1, { origin: 'veteran' }).trust).toBe(55);
  });
  it('同种子可复现', () => {
    expect(serialize(mk(42))).toBe(serialize(mk(42)));
  });
  it('数据全空也不崩，且 60 个月能走完', () => {
    setData({ families: [], people: [], buildings: [], investors: [], events: [], endings: [], rumors: { 0: [], 1: [], 2: [], 3: [] } });
    let s = mk(3);
    for (let i = 0; i < 70 && !s.ending; i++) {
      s = clear(s);
      expect(canEndMonth(s)).toBe(true);
      s = endMonth(s).state;
    }
    expect(s.ending).not.toBeNull();
    expect(s.month).toBe(60);
    expect(rumor(s).length).toBeGreaterThan(0);
  });
});

describe('月循环', () => {
  it('queue 没处理完不能结束月份', () => {
    const s = mk();
    expect(canEndMonth(s)).toBe(false);
    const r = endMonth(s);
    expect(r.state).toBe(s);
    expect(r.state.month).toBe(1);
  });
  it('结束月份后进入下月、精力重置、有新事件', () => {
    let s = clear(mk());
    s = doAction(s, { id: 'run_project' }).state;
    expect(s.energy).toBe(2);
    const out = endMonth(s);
    expect(out.state.month).toBe(2);
    expect(out.state.energy).toBe(3);
    expect(out.state.queue.length).toBeGreaterThanOrEqual(1);
    expect(out.report.month).toBe(1);
    expect(out.year).toBeNull();
  });
  it('不会连续 6 个月 0 事件', () => {
    let s = mk(11);
    let zero = 0;
    for (let i = 0; i < 59; i++) {
      s = endMonth(clear(s)).state;
      if (s.ending) break;
      zero = s.queue.length === 0 ? zero + 1 : 0;
      expect(zero).toBeLessThan(6);
    }
  });
  it('入参不被修改', () => {
    const s = mk();
    const before = serialize(s);
    chooseOption(s, 0);
    doAction(s, { id: 'run_project' });
    expect(serialize(s)).toBe(before);
  });
  it('腊月出年报', () => {
    let s = mk(5);
    let year = null;
    for (let i = 0; i < 12; i++) {
      const o = endMonth(clear(s));
      s = o.state;
      if (o.year) year = o.year;
    }
    expect(year!.year).toBe(1);
    expect(year!.rank).toBeGreaterThanOrEqual(1);
    expect(year!.rank).toBeLessThanOrEqual(12);
    expect(s.years).toHaveLength(1);
    expect(s.month).toBe(13);
  });
});

const card = (id: string, options: unknown[], extra: object = {}) =>
  ({ id, category: 'affairs' as const, monthRange: [1, 60] as [number, number], title: id, text: id, options, ...extra });
const withCards = (...cs: unknown[]) => setData({ ...fixtureData(), events: [...fixtureData().events!, ...(cs as never[])] });

describe('事件', () => {
  it('选项写入 opt flag、出队', () => {
    const s = mk(2);
    const ev = currentEvent(s)!;
    const out = chooseOption(s, 0);
    expect(out.state.flags[`opt:${ev.id}`]).toBe(1);
    expect(out.state.queue.length).toBe(s.queue.length - 1);
    expect(out.result).toBe(ev.options[0].result);
  });
  it('灰色选项：风声 + 难度倍率 + 留证据 + 计数 + delayed', () => {
    withCards(card('g1', [
      { label: 'a', effects: {}, result: 'ok' },
      { label: 'b', gray: true, effects: { slip: 10, private: 5000 }, result: 'ok', delayed: { months: 2, text: '后来', effects: { trust: -5 } } },
    ]));
    const run = (difficulty: 'easy' | 'normal' | 'hard') => chooseOption(withState(mk(1, { difficulty }), { queue: ['g1'] }), 1).state;
    expect(run('easy').slip).toBeCloseTo(7);
    expect(run('normal').slip).toBe(10);
    expect(run('hard').slip).toBeCloseTo(13);
    const n = run('normal');
    expect(n.private).toBe(5000);
    expect(n.grayCount).toBe(1);
    expect(n.evidence.physical + n.evidence.witness + n.evidence.gossip).toBeGreaterThan(5);
    expect(n.delayed).toHaveLength(1);
  });
  it('delayed 到期生效', () => {
    let s = clear(mk(9));
    s.delayed.push({ month: 2, text: '后续', effects: { trust: -10 } });
    const t0 = s.trust;
    s = endMonth(s).state;
    expect(s.delayed).toHaveLength(0);
    expect(s.trust).toBeLessThan(t0 - 5);
  });
  it('require 不满足的选项置灰、不可选', () => {
    withCards(card('r1', [
      { label: 'a', effects: {}, result: 'x' },
      { label: 'b', effects: { trust: 50 }, require: (s: GameState) => s.cash > 1e9, result: 'y' },
    ]));
    const s = withState(mk(1), { queue: ['r1'] });
    expect(optionEnabled(s, 0)).toBe(true);
    expect(optionEnabled(s, 1)).toBe(false);
    expect(chooseOption(s, 1).state).toBe(s);
  });
  it('事件 setFlags:[confessed] 触发坦白清算', () => {
    withCards(card('c1', [
      { label: 'a', effects: { setFlags: ['confessed'] }, result: 'x' },
      { label: 'b', effects: {}, result: 'y' },
    ]));
    const s = withState(mk(1), { queue: ['c1'], slip: 80, private: 9000, investigation: 2 });
    const o = chooseOption(s, 0).state;
    expect(o.slip).toBeLessThanOrEqual(30);
    expect(o.private).toBe(0);
    expect(o.investigation).toBe(0);
  });
  it('风声 ≥50 每月谈话；≥75 有概率「响」', () => {
    let talked = 0;
    let rang = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const s = withState(clear(mk(seed)), { slip: 80, evidence: { physical: 0, witness: 0, gossip: 0 } });
      const o = endMonth(s).state;
      if (o.queue.includes('sys_talk')) talked++;
      if (o.investigation > 0) rang++;
    }
    expect(talked).toBe(40);
    expect(rang).toBeGreaterThan(4);
    expect(rang).toBeLessThan(25);
  });
  it('「响」只抽 gray_ 开头的卡', () => {
    const e = (id: string) => card(id, [{ label: 'a', effects: {}, result: 'x' }, { label: 'b', effects: {}, result: 'y' }], { category: 'gray' });
    setData({ ...fixtureData(), events: [e('gray_x'), e('evt_gray_y')] as never[] });
    let rings = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const o = endMonth(withState(clear(mk(seed)), { slip: 80 })).state;
      if (o.investigation > 0) {
        rings++;
        expect(o.queue).toContain('gray_x');
        expect(o.queue).not.toContain('sys_ring');
      }
    }
    expect(rings).toBeGreaterThan(0);
  });
});

describe('行动', () => {
  it('行动定义齐全', () => {
    expect(actionDefs().map((a) => a.id).sort()).toEqual(['approve_home', 'build', 'confess', 'dibao_review', 'festival', 'inspect', 'meeting', 'mediate', 'negotiate', 'repay', 'run_project', 'visit'].sort());
  });
  it('精力耗尽后不能再办事', () => {
    let s = clear(mk());
    for (let i = 0; i < 3; i++) s = doAction(s, { id: 'mediate', familyId: 'lin_da' }).state;
    expect(s.energy).toBe(0);
    const r = doAction(s, { id: 'mediate', familyId: 'lin_da' });
    expect(r.result.ok).toBe(false);
    expect(r.state).toBe(s);
  });
  it('非法目标给出原因', () => {
    const s = clear(mk());
    expect(checkAction(s, { id: 'mediate', familyId: 'nobody' }).ok).toBe(false);
    expect(checkAction(s, { id: 'approve_home', familyId: 'lin_da', approve: true }).ok).toBe(false);
    expect(checkAction(s, { id: 'festival' }).ok).toBe(false);
    expect(checkAction(s, { id: 'repay' }).ok).toBe(false);
  });
  it('批宅基地：房子升级、诉求了结', () => {
    let s = clear(mk());
    const f0 = s.families.find((f) => f.id === 'chen_laoer')!;
    f0.open.push({ kind: 'homestead', age: 0 });
    const h0 = f0.house;
    s = doAction(s, { id: 'approve_home', familyId: 'chen_laoer', approve: true }).state;
    const f = s.families.find((x) => x.id === 'chen_laoer')!;
    expect(f.house).toBe(h0 + 1);
    expect(f.open).toHaveLength(0);
  });
  it('诉求挂 2 个月没人理 → grudge+1，mood 下降', () => {
    let s = clear(mk(4));
    const f0 = s.families.find((f) => f.id === 'lin_da')!;
    f0.open.push({ kind: 'dispute', age: 0 });
    f0.mood = 60;
    for (let i = 0; i < 2; i++) s = endMonth(clear(s)).state;
    const f = s.families.find((x) => x.id === 'lin_da')!;
    expect(f.grudge).toBeGreaterThanOrEqual(1);
    expect(f.mood).toBeLessThan(58);
  });
  it('低保评议：非贫困户入名单有风声', () => {
    const s = clear(mk());
    s.families.find((f) => f.id === 'laolai')!.open.push({ kind: 'dibao', age: 0 });
    const r = doAction(s, { id: 'dibao_review', dibaoIds: ['laolai', 'li_fugui'] });
    expect(r.result.ok).toBe(true);
    expect(r.state.families.find((f) => f.id === 'laolai')!.dibao).toBe(true);
    expect(r.state.slip).toBeGreaterThan(0);
    expect(checkAction(r.state, { id: 'dibao_review', dibaoIds: [] }).ok).toBe(false);
  });
  it('公开账目降风声；监督小组与村规民约只能一次', () => {
    let s = withState(clear(mk()), { slip: 20 });
    s = doAction(s, { id: 'meeting', topic: 'open_books' }).state;
    expect(s.slip).toBeLessThan(20);
    expect(s.flags.open_books).toBe(1);
    s = doAction(s, { id: 'meeting', topic: 'supervision' }).state;
    expect(s.flags.supervision).toBe(1);
    expect(checkAction(s, { id: 'meeting', topic: 'supervision' }).ok).toBe(false);
    s = doAction(s, { id: 'meeting', topic: 'village_rules' }).state;
    expect(s.flags.village_rules).toBe(1);
  });
  it('退赔降风声花钱；坦白写 flag', () => {
    let s = withState(clear(mk()), { slip: 60, private: 30000, grayCount: 2 });
    const r = doAction(s, { id: 'repay' });
    expect(r.state.slip).toBeLessThan(60);
    expect(r.state.private).toBe(0);
    s = doAction(s, { id: 'confess' }).state;
    expect(s.flags.confessed).toBe(1);
    expect(s.slip).toBeLessThanOrEqual(30);
  });
  it('跑项目：花家计钱，可能拿到补助', () => {
    let got = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const s = clear(mk(seed));
      const o = doAction(s, { id: 'run_project' }).state;
      expect(o.savings).toBe(s.savings - 800);
      if (o.cash > s.cash) got++;
    }
    expect(got).toBeGreaterThan(5);
  });
  it('办热闹花村里的钱', () => {
    const s = clear(mk());
    const o = doAction(s, { id: 'festival', festival: 'village_gala' }).state;
    expect(o.cash).toBe(s.cash - 6000);
    expect(o.trust).toBeGreaterThan(s.trust);
  });
});
