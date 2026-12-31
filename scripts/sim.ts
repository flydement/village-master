// npm run sim [-- 局数] [--fixtures]：4 种自动策略各跑 N 局（默认 50）
import { D } from '../src/engine/data';
import { EVENTS } from '../src/data/events';
import { STRATEGIES, runBatch } from './simlib';
import { useFixtures } from '../tests/fixtures/data';

const args = process.argv.slice(2);
const N = Number(args.find((a) => /^\d+$/.test(a)) ?? 50);
if (args.includes('--fixtures')) useFixtures();
const pct = (x: number) => `${(x * 100).toFixed(0)}%`;
const allSeen = new Set<string>();
console.log(`数据：户 ${D().families.length}｜建筑 ${D().buildings.length}｜投资商 ${D().investors.length}｜事件 ${D().events.length}${args.includes('--fixtures') ? '（假数据）' : ''}`);
for (const st of STRATEGIES) {
  const t0 = Date.now();
  const { summary: s } = runBatch(st, N);
  s.seen.forEach((x) => allSeen.add(x));
  console.log(`\n=== ${st} × ${N} 局（${Date.now() - t0}ms）===`);
  console.log('结局分布：', Object.entries(s.endings).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join('  '));
  console.log(`负债结局率 ${pct(s.debtRate)}｜被查率 ${pct(s.investigatedRate)}（被带走 ${pct(s.arrestedRate)}）｜全县第一 ${pct(s.firstRate)}｜未走满 60 月 ${s.deaths} 局`);
  console.log(`终局均分 ${s.avgScore.toFixed(1)}｜终局现金均值 ${Math.round(s.avgEndCash)}｜第一年工程数 平均 ${s.year1BuildsAvg.toFixed(1)} 最多 ${s.year1BuildsMax}｜最长连续无随机事件月 ${s.maxSilent}`);
  console.log('每月事件数分布：', Object.entries(s.perMonth).map(([k, v]) => `${k}件:${v}`).join('  '));
}
const real = EVENTS.length ? D().events : [];
const cover = real.filter((e) => allSeen.has(e.id)).length;
console.log(`\n事件触发覆盖：${cover}/${D().events.length}`);
const miss = D().events.filter((e) => !allSeen.has(e.id)).map((e) => e.id);
if (miss.length) console.log('未触发：', miss.join(' '));
