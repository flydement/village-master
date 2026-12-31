// 地图线自带的假数据：数据线没写完（桩为空）时，预览与组件仍然能画出一个完整的柳溪村。
import type { BuildingDef, BuildingCategory, Contract, FamilyDef, FamilyState, GameState, HouseLevel, InvestorDef, MapTile, PlacedBuilding, Terrain, Weather, Zone } from '../../engine/types';
import { MAP_H, MAP_W } from '../../engine/types';
import { baseMap } from '../../data/map';
import { INVESTORS } from '../../data/investors';
import { FAMILIES } from '../../data/families';
import { BUILDINGS } from '../../data/buildings';

type Rect = { x: number; y: number; w: number; h: number };
const rect = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });

/** 河道中心列：村里一段笔直，上下游微弯 */
export function riverCenter(y: number): number {
  if (y >= 8 && y <= 22) return 23;
  return 23 + Math.round(1.6 * Math.sin(y * 0.45));
}

const LM = {
  office: rect(19, 11, 3, 3),
  school: rect(3, 19, 6, 3),
  clinic: rect(15, 15, 3, 3),
  shop: rect(11, 15, 3, 3),
  shrine: rect(32, 11, 5, 3),
  tree: rect(25, 16, 2, 2),
  bridge: rect(22, 14, 3, 1),
  bridge2: rect(riverCenter(29) - 1, 29, 3, 2),
  kiln: rect(38, 2, 4, 3),
  yard: rect(17, 24, 5, 3),
};

export const DEMO_LANDMARKS = [
  { id: 'office', name: '村委会', ...LM.office },
  { id: 'school', name: '柳溪村小', ...LM.school },
  { id: 'clinic', name: '卫生室', ...LM.clinic },
  { id: 'shop', name: '小卖部', ...LM.shop },
  { id: 'ancestral_hall', name: '陈氏宗祠', ...LM.shrine },
  { id: 'old_tree', name: '老槐树', ...LM.tree },
  { id: 'stone_bridge', name: '石桥', ...LM.bridge },
  { id: 'highway_bridge', name: '省道桥', ...LM.bridge2 },
  { id: 'old_kiln', name: '旧窑厂', ...LM.kiln },
  { id: 'threshing_yard', name: '晒谷场', ...LM.yard },
];

const PLOTS = {
  p1: rect(10, 23, 6, 4),
  p2: rect(39, 22, 7, 5),
  solar: rect(28, 0, 8, 3),
  cold: rect(28, 23, 5, 4),
  pig: rect(3, 24, 6, 4),
  homestay: rect(43, 7, 4, 6),
  chem: rect(6, 0, 6, 2),
};
const POND = rect(33, 23, 5, 4);
const GRAVE = rect(43, 0, 4, 3);

const SLOTS_X_W = [3, 7, 11, 15, 19];
const SLOTS_X_E = [28, 32, 36, 40];
function houseSlots(): Array<{ x: number; y: number }> {
  const s: Array<{ x: number; y: number }> = [];
  for (const x of [3, 7, 11, 15]) s.push({ x, y: 3 });
  for (const y of [7, 11, 15, 19]) {
    for (const x of [...SLOTS_X_W, ...SLOTS_X_E]) s.push({ x, y });
    if (y >= 15) s.push({ x: 44, y });
  }
  const taken = [LM.office, LM.school, LM.clinic, LM.shop, LM.shrine];
  return s.filter((p) => !taken.some((r) => p.x < r.x + r.w && p.x + 3 > r.x && p.y < r.y + r.h && p.y + 3 > r.y));
}

function fillRect(m: MapTile[], r: Rect, t: Terrain): void {
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (x >= 0 && y >= 0 && x < MAP_W && y < MAP_H) m[y * MAP_W + x].t = t;
}

let cachedMap: MapTile[] | null = null;
export function demoMap(): MapTile[] {
  if (cachedMap) return cachedMap;
  const m: MapTile[] = [];
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const zone: Zone = y <= 8 ? 'north' : y >= 20 ? 'south' : x < 23 ? 'west' : 'east';
      let t: Terrain = 'dry';
      const n = ((x * 7 + y * 13 + x * y) % 10) / 10;
      if (y <= 6) t = n > 0.78 ? 'hill' : 'forest';
      else if (y >= 22 && y <= 28) t = 'paddy';
      else if (y === 28) t = 'dry';
      else if (y >= 31) t = 'bank';
      m.push({ t, zone });
    }
  }
  fillRect(m, rect(2, 2, 18, 5), 'hill');
  fillRect(m, rect(0, 29, MAP_W, 2), 'highway');
  for (let y = 0; y < MAP_H; y++) {
    const c = riverCenter(y);
    for (const dx of [-2, 2]) if (m[y * MAP_W + c + dx].t !== 'highway') m[y * MAP_W + c + dx].t = 'bank';
    for (let dx = -1; dx <= 1; dx++) m[y * MAP_W + c + dx].t = 'river';
  }
  const road = (r: Rect, t: Terrain) => {
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (m[y * MAP_W + x].t !== 'river' && m[y * MAP_W + x].t !== 'highway') m[y * MAP_W + x].t = t;
  };
  road(rect(0, 14, MAP_W, 1), 'dirt');
  road(rect(0, 10, MAP_W, 1), 'dirt');
  road(rect(0, 18, MAP_W, 1), 'dirt');
  road(rect(2, 2, 1, 27), 'dirt');
  road(rect(27, 7, 1, 22), 'dirt');
  fillRect(m, rect(0, 28, MAP_W, 1), 'dry');
  road(rect(2, 28, 1, 1), 'dirt');
  road(rect(27, 28, 1, 1), 'dirt');
  for (const s of houseSlots()) fillRect(m, rect(s.x, s.y, 3, 3), 'yard');
  for (const k of ['p1', 'p2', 'solar', 'cold', 'pig', 'homestay', 'chem'] as const) fillRect(m, PLOTS[k], 'plot');
  fillRect(m, POND, 'pond');
  fillRect(m, GRAVE, 'grave');
  fillRect(m, LM.kiln, 'kiln');
  for (const k of ['office', 'school', 'clinic', 'shop', 'shrine', 'tree', 'yard'] as const) fillRect(m, LM[k], 'yard');
  // 河滩：鱼塘周边
  for (let y = POND.y - 1; y <= POND.y + POND.h; y++) for (let x = POND.x - 1; x <= POND.x + POND.w; x++) if (m[y * MAP_W + x].t === 'paddy') m[y * MAP_W + x].t = 'bank';
  cachedMap = m;
  return m;
}

const FAM_NAMES: Array<[string, string, string]> = [
  ['chen_laoer', '陈', '陈老二'], ['chen_dagen', '陈', '陈大根'], ['chen_shuifa', '陈', '陈水发'], ['chen_guiying', '陈', '陈桂英'],
  ['chen_ermao', '陈', '陈二毛'], ['chen_xiuzhi', '陈', '陈秀芝'], ['chen_youcai', '陈', '陈有才'], ['chen_jinbao', '陈', '陈金宝'],
  ['lin_da', '林', '林大'], ['lin_ermei', '林', '林二妹'], ['lin_shan', '林', '林山'], ['lin_qiaoyun', '林', '林巧云'],
  ['zhang_shu', '张', '张叔'], ['zhang_hu', '张', '张虎'], ['zhang_lanfang', '张', '张兰芳'],
  ['wang_tiezhu', '王', '王铁柱'], ['wang_cuihua', '王', '王翠花'], ['wang_xiaolong', '王', '王小龙'],
  ['li_fugui', '李', '李富贵'], ['li_mei', '李', '李梅'], ['li_laogen', '李', '李老根'],
  ['zhao_dongsheng', '赵', '赵东升'], ['zhao_juan', '赵', '赵娟'], ['liu_changshun', '刘', '刘长顺'], ['liu_yan', '刘', '刘燕'],
  ['huang_bo', '黄', '黄波'], ['huang_sinian', '黄', '黄四念'], ['he_wenhua', '何', '何文华'], ['zhou_xiaoqin', '周', '周小琴'],
  ['sun_laosi', '孙', '孙老四'], ['qishen', '陈', '七婶'], ['laolai', '赖', '老赖'], ['akai', '陈', '阿凯'], ['lanjie', '兰', '兰姐'], ['lilaoshi', '李', '李老师'],
];

function mkFamilies(): FamilyDef[] {
  const slots = houseSlots();
  return FAM_NAMES.map(([id, surname, name], i) => {
    const p = slots[i % slots.length];
    const zone: Zone = p.y <= 5 ? 'north' : p.x < 23 ? 'west' : 'east';
    const old = i % 5 === 1 || i % 9 === 4;
    return {
      id, name, surname, zone, members: 2 + (i % 4), labor: 2, landMu: 3 + (i % 5), house: ((i * 7) % 4) as HouseLevel, income: 20000 + i * 1500,
      mood: 30 + ((i * 17) % 60), traits: [], requests: [], relations: {}, story: '', epilogue: ['', '', ''], home: { x: p.x, y: p.y },
      look: { skin: i % 6, hair: (i * 5) % 6, shirt: (i * 3) % 6, old, female: i % 3 === 0 },
    };
  });
}
export const DEMO_FAMILIES: FamilyDef[] = mkFamilies();

const bd = (id: string, name: string, category: BuildingCategory, w: number, h: number, allowOn: Terrain[], months = 3, cost = 50000): BuildingDef => ({
  id, name, category, w, h, cost, months, upkeep: 0, income: 0, jobs: 0, env: 0, once: {}, monthly: {}, allowOn, max: 1, unlockMonth: 1, desc: '',
});
const PLOT: Terrain[] = ['plot'];
export const DEMO_BUILDINGS: BuildingDef[] = [
  bd('village_road', '村道硬化', 'infra', 0, 0, ['dirt']), bd('home_paths', '入户路', 'infra', 0, 0, ['yard']), bd('street_lights', '路灯', 'infra', 0, 0, ['dirt', 'paved']),
  bd('canal', '水渠', 'infra', 0, 0, ['paddy']), bd('pond_dredge', '清淤', 'infra', 0, 0, ['pond']), bd('levee', '防洪堤', 'infra', 0, 0, ['bank']), bd('well', '机井', 'infra', 0, 0, ['paddy', 'dry']),
  bd('school_reno', '村小翻修', 'public', 6, 3, PLOT), bd('kindergarten', '幼儿园', 'public', 4, 3, PLOT), bd('clinic_reno', '卫生室改造', 'public', 3, 3, PLOT),
  bd('culture_square', '文化广场', 'public', 4, 4, PLOT), bd('stage', '戏台礼堂', 'public', 4, 3, PLOT), bd('toilet', '公厕', 'public', 1, 1, [...PLOT, 'yard']),
  bd('garbage_house', '垃圾屋', 'public', 1, 1, [...PLOT, 'yard']), bd('sewage_pool', '污水处理池', 'public', 2, 2, PLOT), bd('bus_stop', '公交站亭', 'public', 2, 1, ['plot', 'dirt']),
  bd('bridge', '新桥', 'public', 3, 1, ['river']), bd('elder_canteen', '养老食堂', 'public', 3, 3, PLOT), bd('notice_board', '村务公开栏', 'public', 1, 1, [...PLOT, 'yard']),
  bd('greenhouse', '蔬菜大棚', 'industry', 4, 3, [...PLOT, 'dry']), bd('orchard', '果园', 'industry', 4, 4, ['dry', 'hill', 'plot']), bd('cold_storage', '冷库', 'industry', 3, 3, PLOT),
  bd('express_point', '快递点', 'industry', 2, 2, PLOT), bd('live_room', '直播间', 'industry', 2, 2, PLOT), bd('machine_shed', '农机库', 'industry', 3, 2, PLOT),
  bd('kiln_reuse', '旧窑厂改建', 'industry', 4, 3, ['kiln']), bd('fish_upgrade', '鱼塘提质', 'industry', 3, 3, ['pond']), bd('processing', '加工厂', 'industry', 5, 4, PLOT), bd('homestay', '民宿', 'industry', 4, 3, PLOT),
  bd('arch', '牌坊', 'scenery', 3, 2, [...PLOT, 'dirt']), bd('viewpoint', '观景台', 'scenery', 2, 2, ['hill', 'plot']), bd('mural', '墙绘', 'scenery', 3, 1, [...PLOT, 'yard']), bd('history_hall', '村史馆', 'scenery', 4, 3, PLOT),
];

const inv = (id: string, investor: string, plot: Rect): InvestorDef => ({
  id, investor, title: investor, text: '', plot, needLandMu: 50, years: 10, rentPerMu: 600, investmentWan: 300, jobs: 20, envRisk: 1, failRisk: 0.1, monthRange: [1, 60], negotiable: [], risks: [],
});
export const DEMO_INVESTORS: InvestorDef[] = [
  inv('pig_farm', '王总养猪场', PLOTS.pig), inv('solar', '光伏电站', PLOTS.solar), inv('akai_cold', '阿凯电商冷库', PLOTS.cold), inv('homestay_co', '文旅民宿', PLOTS.homestay),
  inv('agri_corp', '农业公司流转', rect(10, 22, 12, 1)), inv('chemical', '小化工厂', PLOTS.chem), inv('fruit_coop', '水果合作社', rect(28, 23, 5, 4)), inv('water_park', '农家乐垂钓园', rect(33, 22, 6, 5)),
];

const contract = (investorId: string, status: Contract['status']): Contract => ({
  investorId, rentPerMu: 600, years: 10, jobs: 20, localFirst: true, envClause: true, dividend: false, startMonth: 1, status, gray: false, pollution: 0,
});
const placed = (uid: string, defId: string, x: number, y: number, w: number, h: number, left: number): PlacedBuilding => ({
  uid, defId, x, y, w, h, left, quality: 70, builtMonth: 1, contractor: 'open',
});

export interface DemoOpts {
  month?: number;
  weather?: Weather;
  flags?: string[];
}

/** 找一块能放 w x h 的空 plot（避开已占格），给预览摆几栋建筑用 */
function findPlot(map: MapTile[], used: boolean[], w: number, h: number): { x: number; y: number } | null {
  for (let y = 0; y + h <= MAP_H; y++) for (let x = 0; x + w <= MAP_W; x++) {
    let ok = true;
    for (let j = 0; j < h && ok; j++) for (let i = 0; i < w; i++) if (map[(y + j) * MAP_W + x + i].t !== 'plot' || used[(y + j) * MAP_W + x + i]) { ok = false; break; }
    if (ok) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used[(y + j) * MAP_W + x + i] = true;
      return { x, y };
    }
  }
  return null;
}

export function demoState(opts: DemoOpts = {}): GameState {
  const month = opts.month ?? 7;
  const flags: Record<string, number> = {};
  for (const f of opts.flags ?? []) flags[f] = 1;
  const realData = FAMILIES.length > 0;
  let map = demoMap();
  try {
    const b = baseMap();
    if (new Set(b.map((t) => t.t)).size >= 4) map = b;
  } catch { /* 桩 */ }
  const fams = realData ? FAMILIES : DEMO_FAMILIES;
  const families: FamilyState[] = fams.map((d, i) => ({
    id: d.id, mood: d.mood, house: d.house, members: d.members,
    open: i % 6 === 2 ? [{ kind: 'road', age: 1 }] : i % 11 === 3 ? [{ kind: 'canal', age: 3 }, { kind: 'light', age: 2 }] : [],
    grudge: i % 11 === 3 ? 3 : i % 13 === 5 ? 1 : 0, dibao: false, job: false, visited: 0, moved: i === 14,
  }));
  const invs = INVESTORS.length ? INVESTORS : DEMO_INVESTORS;
  const status: Contract['status'][] = ['running', 'building', 'running', 'running', 'failed', 'stopped', 'running', 'running'];
  const contracts = invs.slice(0, 6).map((v, i) => contract(v.id, status[i % status.length]));
  const used: boolean[] = new Array(MAP_W * MAP_H).fill(false);
  for (const v of invs) for (let y = v.plot.y; y < v.plot.y + v.plot.h; y++) for (let x = v.plot.x; x < v.plot.x + v.plot.w; x++) used[y * MAP_W + x] = true;
  const defs = new Map<string, BuildingDef>();
  for (const d of DEMO_BUILDINGS) defs.set(d.id, d);
  for (const d of BUILDINGS) defs.set(d.id, d);
  const buildings: PlacedBuilding[] = [];
  const wants: Array<[string, number]> = [['culture_square', 0], ['express_point', 0], ['greenhouse', 2], ['stage', 0], ['toilet', 0], ['mystery_hut', 0]];
  wants.forEach(([id, left], i) => {
    const d = defs.get(id) ?? { w: 2, h: 2 };
    const pos = findPlot(map, used, Math.max(1, d.w), Math.max(1, d.h));
    if (pos) buildings.push(placed(`b${i}`, id, pos.x, pos.y, Math.max(1, d.w), Math.max(1, d.h), left));
  });
  return {
    version: 1, seed: 1, rng: 1, month, difficulty: 'normal', origin: 'local', chiefName: '村长', gender: 'm',
    cash: 80000, debt: 0, trust: 50, eval: 50, slip: 0, private: 0, savings: 30000, energy: 3, maxEnergy: 3,
    favor: { town: 40, boss: 40, clan: 60 }, exp: { mediate: 0, invest: 0, operate: 0, admin: 0 }, evidence: { physical: 0, witness: 0, gossip: 0 },
    residents: 700, students: 86, weather: opts.weather ?? 'sunny',
    map, families, buildings, contracts,
    offers: [], dibaoQuota: 12, jobQuota: 6, queue: [], seen: [], delayed: [], flags,
    log: [], reports: [], years: [], grayCount: 0, silentMonths: 0, ending: null, investigation: 0,
  };
}
