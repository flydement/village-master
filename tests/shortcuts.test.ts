import { expect, it } from 'vitest';
import { newGame, serialize, deserialize } from '../src/engine';
import { applyShortcut } from '../src/engine/shortcuts';
import { pendingFamilies } from '../src/ui/pendingFamilies';

const fresh = () => newGame({origin:'local', gender:'f', chiefName:'测试', difficulty:'normal', seed:11});
it('每户只提醒一次，排除新诉求，按最久的诉求排序', () => {
  const s = fresh();
  s.families.forEach(f => f.open = []);
  const [a,b,c] = s.families;
  a.open = [{kind:'road',age:1}];
  b.open = [{kind:'care',age:0},{kind:'job',age:2},{kind:'light',age:4}];
  c.open = [{kind:'school',age:0}];
  expect(pendingFamilies(s)).toEqual([{id:b.id,requests:[b.open[2],b.open[1]]},{id:a.id,requests:a.open}]);
  b.open = [];
  expect(pendingFamilies(s).map(f=>f.id)).toEqual([a.id]);
});
it('精力耗尽时也可使用，连续操作分别入账且不改变月份', () => {
  const s = {...fresh(),energy:0,trust:97};
  const n = applyShortcut(applyShortcut(applyShortcut(applyShortcut(applyShortcut(s,'savings'),'savings'),'cash'),'trust'),'energy');
  expect(n).toEqual({...s,energy:s.maxEnergy,trust:100,cash:s.cash+100000,savings:s.savings+20000});
  expect(deserialize(serialize(n))?.cash).toBe(n.cash);
  const bonus = {...s,energy:s.maxEnergy+1};
  expect(applyShortcut(bonus,'energy')).toBe(bonus);
});
