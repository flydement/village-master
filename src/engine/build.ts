import type { ActionResult, BuildingDef, GameState, PlacedBuilding } from './types';
import { MAP_H, MAP_W } from './types';
import { BUILD_RESOLVES, C, CONTRACTORS } from './consts';
import { D, buildingDef } from './data';
import { MAIN_ROAD } from '../data/map';
import { addLog, clamp, rint, yearOf } from './util';
import { addEvidence, applyEffects, grayEvidence, pay } from './effects';

const fail = (text: string): ActionResult => ({ ok: false, text });

/** 不占格的线性工程（路/渠/路灯）：一次立项铺完整条，造价 = 每格价 × max，工期 = 每格工期 + max/20 */
const wholeNetwork = (def: BuildingDef) => !!def.linear && def.w === 0;
export const buildCost = (def: BuildingDef) => (wholeNetwork(def) ? def.cost * def.max : def.cost);
export const buildMonths = (def: BuildingDef) => (wholeNetwork(def) ? def.months + Math.ceil(def.max / 20) : def.months);
const maxCount = (def: BuildingDef) => (wholeNetwork(def) ? 1 : def.max);

export const borrowRoom = (s: GameState) => Math.max(0, C.BORROW_PER_YEAR * yearOf(s.month) - s.debt);
export const builtCount = (s: GameState, id: string) => s.flags[`built:${id}`] ?? 0;
export const buildingCount = (s: GameState, id: string) => s.flags[`building:${id}`] ?? 0;

function overlaps(ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number) {
  return ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
}

/** 建设合法性：地块、重叠、资金、上限、解锁月 */
export function canBuild(s: GameState, defId: string, x: number, y: number, mult = 1): ActionResult {
  const def = buildingDef(defId);
  if (!def) return fail('没有这种工程。');
  if (s.month < def.unlockMonth) return fail(`这项工程要到第 ${def.unlockMonth} 个月之后才能立项。`);
  if (builtCount(s, defId) + buildingCount(s, defId) >= maxCount(def)) return fail('这种工程已经到上限了。');
  const cost = Math.round(buildCost(def) * mult);
  if (cost > s.cash + borrowRoom(s)) return fail('钱不够，也贷不到这么多。');
  if (def.w > 0 && def.h > 0) {
    if (x < 0 || y < 0 || x + def.w > MAP_W || y + def.h > MAP_H) return fail('超出了村子的范围。');
    for (let j = y; j < y + def.h; j++)
      for (let i = x; i < x + def.w; i++) {
        const t = s.map[j * MAP_W + i]?.t;
        if (!t || !def.allowOn.includes(t)) return fail('这块地不能建这个。');
      }
    for (const b of s.buildings) {
      if (b.w > 0 && overlaps(x, y, def.w, def.h, b.x, b.y, b.w, b.h)) return fail('这里已经有东西了。');
    }
    for (const l of D().landmarks) if (overlaps(x, y, def.w, def.h, l.x, l.y, l.w, l.h)) return fail(`挡着「${l.name}」了。`);
    for (const f of D().families) if (overlaps(x, y, def.w, def.h, f.home.x, f.home.y, 3, 3)) return fail('那是别人家的院子。');
  }
  return { ok: true, text: '可以建。' };
}

export function startBuild(n: GameState, def: BuildingDef, x: number, y: number, contractor: PlacedBuilding['contractor']): PlacedBuilding {
  const ct = CONTRACTORS[contractor];
  const cost = Math.round(buildCost(def) * ct.cost);
  pay(n, cost);
  const seq = (n.flags.uid_seq = (n.flags.uid_seq ?? 0) + 1);
  const b: PlacedBuilding = {
    uid: `b${seq}`,
    defId: def.id,
    x: def.w > 0 ? x : 0,
    y: def.w > 0 ? y : 0,
    w: def.w,
    h: def.h,
    left: Math.max(1, buildMonths(def) + ct.months),
    quality: clamp(ct.quality + rint(n, -6, 6)),
    builtMonth: 0,
    contractor,
  };
  n.buildings.push(b);
  n.flags[`building:${def.id}`] = buildingCount(n, def.id) + 1;
  if (contractor === 'laohei') {
    const kick = Math.round(cost * ct.kickback);
    n.private += kick;
    applyEffects(n, { slip: ct.slip });
    grayEvidence(n, ct.slip, 6);
    addEvidence(n, { witness: 3 });
    n.grayCount++;
    addLog(n, 'gray', `「${def.name}」交给了老黑。`);
  } else if (contractor === 'cousin') {
    applyEffects(n, { slip: ct.slip, trust: -2, favor: { clan: 4 }, evidence: { gossip: 3 } });
    n.grayCount++;
    addLog(n, 'gray', `「${def.name}」交给了表弟，村里有议论。`);
  } else {
    if (contractor === 'open') applyEffects(n, { trust: 1, eval: 1 });
    addLog(n, 'build', `「${def.name}」开工，工期 ${b.left} 个月。`);
  }
  return b;
}

function completeBuilding(n: GameState, b: PlacedBuilding, def: BuildingDef, notes: string[]): void {
  b.left = 0;
  b.builtMonth = n.month;
  n.flags[`building:${def.id}`] = Math.max(0, buildingCount(n, def.id) - 1);
  n.flags[`built:${def.id}`] = builtCount(n, def.id) + 1;
  applyEffects(n, def.once);
  if (def.id === 'village_road') {
    // 只铺主路（MAIN_ROAD，y=15）；没有这条路的假地图就铺所有土路
    const main = n.map.filter((_, i) => Math.floor(i / MAP_W) === MAIN_ROAD.y && i % MAP_W >= MAIN_ROAD.x0 && i % MAP_W <= MAIN_ROAD.x1);
    const hasMain = main.some((t) => t.t === 'dirt');
    for (const t of hasMain ? main : n.map) if (t.t === 'dirt') t.t = 'paved';
  }
  const kinds = BUILD_RESOLVES[def.id];
  if (kinds) {
    for (const f of n.families) {
      const before = f.open.length;
      f.open = f.open.filter((q) => !kinds.includes(q.kind));
      if (f.open.length < before) f.mood = clamp(f.mood + 6);
    }
  }
  if (def.jobs) n.residents += Math.round(def.jobs * 0.2);
  const text = `「${def.name}」建成了。`;
  notes.push(text);
  addLog(n, 'build', text);
  if (b.quality < 50) {
    addEvidence(n, { physical: 6 });
    applyEffects(n, { slip: 2 });
    const t2 = `「${def.name}」验收时发现不少毛病，村里有人拍了照片。`;
    notes.push(t2);
    addLog(n, 'gray', t2);
  }
}

/** 月末：工期推进、建成；返回 [收入, 维护费]（均为本月数） */
export function settleBuildings(n: GameState, notes: string[]): { income: number; upkeep: number } {
  let income = 0;
  let upkeep = 0;
  for (const b of n.buildings) {
    const def = buildingDef(b.defId);
    if (!def) continue;
    if (b.left > 0) {
      b.left--;
      if (b.left === 0) completeBuilding(n, b, def, notes);
      continue;
    }
    income += def.income * (0.7 + 0.3 * (b.quality / 100));
    upkeep += def.upkeep;
    if (def.monthly && Object.keys(def.monthly).length) applyEffects(n, def.monthly);
  }
  return { income: Math.round(income), upkeep: Math.round(upkeep) };
}

/** 低质量工程每月 2% 概率返修（用 state.rng，保证可复现） */
export function lowQualityRepairs(n: GameState, rand: () => number, notes: string[]): void {
  for (const b of n.buildings) {
    if (b.left > 0 || b.quality >= 50) continue;
    const def = buildingDef(b.defId);
    if (!def || rand() >= 0.02) continue;
    pay(n, Math.round(buildCost(def) * 0.1));
    applyEffects(n, { trust: -2, eval: -1, evidence: { physical: 4 } });
    const t = `「${def.name}」出了毛病，返修花了一笔。`;
    notes.push(t);
    addLog(n, 'build', t);
    b.quality = clamp(b.quality + 15);
  }
}
