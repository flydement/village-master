// 规划 8.3 自动模拟：假数据跑通流程；真数据到位后再核对平衡阈值（数据为空时 skip）
import { afterEach, describe, expect, it } from 'vitest';
import { setData } from '../src/engine';
import { FAMILIES } from '../src/data/families';
import { BUILDINGS } from '../src/data/buildings';
import { INVESTORS } from '../src/data/investors';
import { EVENTS } from '../src/data/events';
import { D } from '../src/engine/data';
import { STRATEGIES, runBatch } from '../scripts/simlib';
import type { GameResult } from '../scripts/simlib';
import { useFixtures } from './fixtures/data';

afterEach(() => setData(null));

describe('流程（假数据）', () => {
  it('四种策略都能走到结局，无死锁；被带走只发生在风声 ≥75 之后；清官不被查', () => {
    useFixtures();
    for (const st of STRATEGIES) {
      const { results } = runBatch(st, 6, 500);
      for (const r of results) {
        expect(r.ending, `${st}#${r.seed}`).not.toBeNull();
        expect(r.eventsPerMonth.every((c) => c >= 1)).toBe(true);
        if (r.arrested) expect(r.maxSlip).toBeGreaterThanOrEqual(75);
      }
      if (st === 'clean') expect(results.every((r) => !r.investigated)).toBe(true);
      if (st === 'greedy') expect(results.filter((r) => r.investigated).length / results.length).toBeGreaterThanOrEqual(0.6);
    }
  }, 120000);
});

const dataReady = FAMILIES.length >= 30 && BUILDINGS.length >= 20 && INVESTORS.length >= 6 && EVENTS.length >= 60;

describe.skipIf(!dataReady)('平衡（真数据，规划 8.3）', () => {
  const N = 40;
  const all: GameResult[] = [];
  const by: Record<string, ReturnType<typeof runBatch>['summary']> = {};
  const seen = new Set<string>();
  it('跑批', () => {
    setData(null);
    for (const st of STRATEGIES) {
      const { summary, results } = runBatch(st, N, 2000);
      by[st] = summary;
      all.push(...results);
      summary.seen.forEach((x) => seen.add(x));
    }
    expect(all.length).toBe(N * 4);
  }, 280000);
  it('每局都走到结局，每月 1..4 件（含谈话/响）', () => {
    for (const r of all) {
      expect(r.ending).not.toBeNull();
      expect(Math.min(...r.eventsPerMonth)).toBeGreaterThanOrEqual(1);
      expect(Math.max(...r.eventsPerMonth)).toBeLessThanOrEqual(4);
    }
  });
  it('风声平衡：纯贪被查率 ≥60%，纯清 =0；被带走只在风声 ≥75 后', () => {
    expect(by.greedy.investigatedRate).toBeGreaterThanOrEqual(0.6);
    expect(by.clean.investigatedRate).toBe(0);
    for (const r of all) if (r.arrested) expect(r.maxSlip).toBeGreaterThanOrEqual(75);
  });
  it('经济平衡：负债结局 ≤25%，现金不会堆到没处花', () => {
    for (const st of STRATEGIES) {
      expect(by[st].debtRate).toBeLessThanOrEqual(0.25);
      expect(by[st].avgEndCash).toBeLessThan(2_000_000);
    }
  });
  it('第一年没有哪局一口气铺开十几个工程', () => {
    for (const r of all) expect(r.year1Builds).toBeLessThanOrEqual(12);
  });
  it('结局分布：清官+能人里「全县第一村」占 10–30%', () => {
    const pool = all.filter((r) => r.strategy === 'clean' || r.strategy === 'capable');
    const rate = pool.filter((r) => r.ending === 'county_first').length / pool.length;
    expect(rate).toBeGreaterThanOrEqual(0.1);
    expect(rate).toBeLessThanOrEqual(0.3);
    expect(new Set(all.map((r) => r.ending)).size).toBeGreaterThanOrEqual(5);
  });
  it('事件覆盖：绝大多数事件卡在模拟中触发过', () => {
    const total = D().events.length;
    const hit = D().events.filter((e) => seen.has(e.id)).length;
    expect(hit / total).toBeGreaterThanOrEqual(0.9);
  });
});
