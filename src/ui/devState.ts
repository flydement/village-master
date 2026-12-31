// 开发用假数据 + 假引擎：真实引擎/数据线未就绪时，开发模式（vite dev）下自动回退，方便看界面。
// 生产构建不会回退（engine.ts 里 import.meta.env.DEV 判断）。URL 加 ?dev=1 可强制使用。
import type {
  ActionDef, ActionInput, ActionResult, BuildingDef, EndingId, EventCard, FamilyDef, FamilyState,
  GameState, InvestorDef, MapTile, MonthReport, PersonDef, RequestKind, Season, SlipTier, YearReport, Zone,
} from '../engine/types';
import { MAP_H, MAP_W } from '../engine/types';
import type { NewGameOptions } from '../engine';

const ZONES: Zone[] = ['east', 'west', 'south', 'north'];
const NAMES: Array<[string, string, string[]]> = [
  ['陈', '陈老二', ['homestead', 'canal']], ['陈', '陈大根', ['road']], ['陈', '陈水发', ['dibao']],
  ['林', '林大', ['light', 'job']], ['林', '林二妹', ['medical']], ['张', '张叔', ['care']],
  ['张', '张虎', ['business']], ['王', '王铁柱', ['dispute']], ['王', '王翠花', ['school']],
  ['李', '李富贵', ['homestead']], ['李', '李梅', ['job']], ['赵', '赵东升', ['canal']],
  ['赵', '赵娟', ['dibao']], ['刘', '刘长顺', ['road']], ['黄', '黄波', ['business']], ['孙', '孙老四', ['care']],
];
export let DEV_FAMILIES: FamilyDef[] = NAMES.map(([surname, name, reqs], i) => ({
  id: `dev_${i}`, name, surname, zone: ZONES[i % 4], members: 2 + (i % 5), labor: 1 + (i % 3), landMu: 4 + (i % 7) * 1.5,
  house: (i % 4) as 0 | 1 | 2 | 3, income: 24000 + i * 3100, mood: 28 + ((i * 17) % 60), traits: ['爱占小便宜', '怕事', '热心肠', '嘴碎'].slice(i % 3, (i % 3) + 2),
  requests: reqs as RequestKind[], relations: { dev_0: ((i % 5) - 2) as number, dev_3: ((i % 3) - 1) as number },
  story: `${name}一家在柳溪村住了三代，种着几亩水田，农闲出去打零工。去年家里添了一口人，日子紧巴巴，但见了村干部总是笑呵呵的。`,
  epilogue: [`${name}家盖了新房，门口的路修好了，逢人就夸。`, `${name}家日子还是老样子，不好不坏。`, `${name}一家去了城里，老屋的门锁生了锈。`],
  home: { x: 4 + (i % 8) * 5, y: 4 + Math.floor(i / 8) * 9 }, look: { skin: 1, hair: 1, shirt: i % 6, old: i % 4 === 3, female: i % 3 === 1 },
}));
export const DEV_PEOPLE: PersonDef[] = [
  { id: 'laozhou', name: '老周', role: '老支书', age: 66, blurb: '干了一辈子村里的事。', look: { skin: 1, hair: 3, shirt: 1, old: true, female: false } },
  { id: 'zhaofu', name: '赵副镇长', role: '镇上分管领导', age: 46, blurb: '说话慢，办事稳。', look: { skin: 1, hair: 0, shirt: 2, old: false, female: false } },
  { id: 'xiaoman', name: '小满', role: '本地记者', age: 27, blurb: '做乡村短视频的记者。', look: { skin: 1, hair: 0, shirt: 4, old: false, female: true } },
  { id: 'laohei', name: '老黑', role: '施工队老板', age: 48, blurb: '路子野。', look: { skin: 2, hair: 0, shirt: 0, old: false, female: false } },
];
const baseB = { upkeep: 0, income: 0, jobs: 0, env: 0, once: {}, monthly: {}, allowOn: ['plot' as const], max: 1, unlockMonth: 1 };
export const DEV_BUILDINGS: BuildingDef[] = [
  { ...baseB, id: 'village_road', name: '村道硬化', category: 'infra', w: 0, h: 0, cost: 60000, months: 3, desc: '全村主干道水泥硬化，下雨不再一脚泥。', once: { trust: 4, eval: 3 } },
  { ...baseB, id: 'street_lights', name: '路灯 50 盏', category: 'infra', w: 0, h: 0, cost: 30000, months: 2, upkeep: 300, desc: '晚上能出门了。', once: { trust: 3 } },
  { ...baseB, id: 'culture_square', name: '文化广场', category: 'public', w: 5, h: 4, cost: 80000, months: 3, upkeep: 200, desc: '跳广场舞、办村晚的地方。', once: { trust: 5, eval: 2 } },
  { ...baseB, id: 'toilet', name: '公厕', category: 'public', w: 2, h: 2, cost: 12000, months: 1, upkeep: 100, desc: '小事，但每年检查都看。', once: { eval: 2 } },
  { ...baseB, id: 'greenhouse', name: '蔬菜大棚', category: 'industry', w: 4, h: 3, cost: 50000, months: 2, income: 1800, jobs: 4, max: 3, desc: '每月稳定进账，需要人手。' },
  { ...baseB, id: 'express_point', name: '快递点', category: 'industry', w: 2, h: 2, cost: 15000, months: 1, income: 600, jobs: 1, desc: '网购的东西不用去镇上取。' },
  { ...baseB, id: 'arch', name: '牌坊', category: 'scenery', w: 3, h: 2, cost: 40000, months: 2, desc: '村口的脸面。', once: { eval: 3 } },
];
export const DEV_INVESTORS: InvestorDef[] = [
  { id: 'pig_farm', investor: '王总', personId: 'wangzong', title: '养猪场 · 300 亩 30 年', text: '王总带着 2000 万想在北岗建一个大型养猪场，岗位多，租金给得痛快。', plot: { x: 30, y: 4, w: 10, h: 8 }, needLandMu: 300, years: 30, rentPerMu: 600, investmentWan: 2000, jobs: 100, envRisk: 3, failRisk: 0.2, monthRange: [3, 40], negotiable: ['rentPerMu', 'years', 'jobs', 'envClause', 'dividend'], gray: { kickback: 200000, slip: 20, label: '顾问费' }, risks: ['臭气、污水，下游村民可能闹事', '遇猪瘟或行情崩盘可能停产'] },
  { id: 'solar', investor: '光伏公司', title: '北坡光伏 · 500 亩 25 年', text: '看中了北坡荒地，租金之外愿意给村集体分红。', plot: { x: 2, y: 2, w: 8, h: 6 }, needLandMu: 500, years: 25, rentPerMu: 400, investmentWan: 800, jobs: 12, envRisk: 1, failRisk: 0.05, monthRange: [1, 50], negotiable: ['rentPerMu', 'years', 'dividend'], risks: ['影响放牛采药', '合同期很长'] },
];
export const DEV_EVENTS: EventCard[] = [
  {
    id: 'dev_flood', category: 'disaster', monthRange: [1, 60], title: '连夜暴雨，河水涨了', art: 'flood', actor: 'laozhou',
    text: '后半夜电话响个不停：柳溪河水位逼近堤顶，东头几户的院坝已经进水。老周问你，要不要现在敲锣组织人上堤。',
    options: [
      { label: '立刻敲锣，全村上堤', effects: { trust: 4, cash: -3000 }, result: '天亮时水退了。大家浑身是泥，但没人出事。老周递给你一支烟。' },
      { label: '先去东头看看再说', effects: { trust: 1 }, hint: '耗时，但能看清情况', result: '你蹚着水挨家敲门，凌晨才回到村部。' },
      { label: '联系老黑带挖机来', effects: { cash: -8000, eval: 2 }, gray: true, hint: '风声 +', result: '老黑很快到了。临走他说：“下次还找我。”' },
      { label: '等镇上通知', effects: { trust: -4 }, require: () => false, requireText: '需要上级分 ≥ 70', result: '' },
    ],
  },
  {
    id: 'dev_request', category: 'request', monthRange: [1, 60], title: '陈老二想批宅基地', actor: 'dev_0',
    text: '陈老二拎着两条鱼站在村部门口：儿子要结婚，想在老屋旁边批一块宅基地。',
    options: [{ label: '按程序受理', effects: { trust: 1 }, result: '他连声道谢，说回去等通知。' }, { label: '婉拒', effects: { trust: -1 }, result: '他提着鱼回去了，没再说话。' }],
  },
];

export const DEV_SLIP: Record<SlipTier, string> = { 0: '没人提', 1: '有一点闲话', 2: '有人盯着', 3: '快兜不住了' };

function devMap(): MapTile[] {
  const out: MapTile[] = [];
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const zone: Zone = x < 24 ? (y < 16 ? 'west' : 'south') : y < 16 ? 'north' : 'east';
    let t: MapTile['t'] = (x * 7 + y * 3) % 5 === 0 ? 'dry' : 'paddy';
    if (Math.abs(y - (14 + Math.sin(x / 5) * 3)) < 1.3) t = 'river';
    else if (y === 20 || x === 24) t = 'dirt';
    else if (y === 30) t = 'highway';
    else if (x > 34 && y < 10) t = 'hill';
    else if (x > 3 && x < 40 && y > 2 && y < 12 && (x + y) % 4 === 0) t = 'plot';
    out.push({ t, zone });
  }
  return out;
}

/** data.ts 在真实户数据就绪时调用，让假引擎也用真实 35 户 */
export function useRealFamilies(list: FamilyDef[]) { if (list.length) DEV_FAMILIES = list; }
export function devNewGame(o: NewGameOptions): GameState {
  const families: FamilyState[] = DEV_FAMILIES.map((f, i) => ({
    id: f.id, mood: f.mood, house: f.house, members: f.members, grudge: i % 6 === 0 ? 1 : 0, dibao: i % 7 === 0, job: false,
    visited: 0, moved: false, open: f.requests.slice(0, i % 3 === 0 ? 0 : 1).map((kind) => ({ kind, age: i % 3 })),
  }));
  return {
    version: 1, seed: o.seed ?? 1, rng: 1, month: 1, difficulty: o.difficulty, origin: o.origin, chiefName: o.chiefName, gender: o.gender,
    cash: 80000, debt: 0, trust: 50, eval: 50, slip: 0, private: 0, savings: 30000, energy: 3, maxEnergy: 3,
    favor: { town: 40, boss: 40, clan: o.origin === 'local' ? 60 : 40 }, exp: { mediate: 0, invest: 0, operate: 0, admin: 0 },
    evidence: { physical: 0, witness: 0, gossip: 0 }, residents: 700, students: 86, weather: 'sunny', map: devMap(), families,
    buildings: [{ uid: 'b1', defId: 'greenhouse', x: 6, y: 24, w: 4, h: 3, left: 1, quality: 70, builtMonth: 1, contractor: 'open' }],
    contracts: [], offers: ['pig_farm', 'solar'], dibaoQuota: 12, jobQuota: 6, queue: ['dev_flood', 'dev_request'], seen: [], delayed: [],
    flags: {}, log: [{ month: 1, kind: 'event', text: '你接过了村长的公章。' }], reports: [], years: [], grayCount: 0, silentMonths: 0, ending: null, investigation: 0,
  };
}
export function devSeason(m: number): Season {
  const k = ((m - 1) % 12) + 1;
  return k >= 3 && k <= 5 ? 'spring' : k >= 6 && k <= 8 ? 'summer' : k >= 9 && k <= 11 ? 'autumn' : 'winter';
}
const CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '腊'];
const SEA = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
export const devMonthLabel = (m: number) => `第${['', '一', '二', '三', '四', '五'][Math.ceil(m / 12)]}年 · ${CN[((m - 1) % 12) + 1]}月 · ${SEA[devSeason(m)]}`;
export const devYearTheme = (m: number) => ['摸底', '找钱', '上台阶', '守成', '交卷'][Math.ceil(m / 12) - 1];
export const devSlipTier = (s: number): SlipTier => (s >= 75 ? 3 : s >= 50 ? 2 : s >= 25 ? 1 : 0);
export const devSlipLabel = (s: number) => DEV_SLIP[devSlipTier(s)];
export const devRumor = (s: GameState) => ['村口老槐树下，大家都说新村长做事还算公道。', '有人说，村部最近的账该公开了。', '镇上有人问起村里的工程。', '有风声说，上面要来人看看。'][devSlipTier(s.slip)];
export const devCurrentEvent = (s: GameState) => DEV_EVENTS.find((e) => e.id === s.queue[0]) ?? null;
export function devChoose(s: GameState, i: number): { state: GameState; result: string } {
  const ev = devCurrentEvent(s)!;
  const o = ev.options[i];
  const e = o.effects;
  const next = { ...s, queue: s.queue.slice(1), seen: [...s.seen, ev.id], cash: s.cash + (e.cash ?? 0), trust: Math.max(0, Math.min(100, s.trust + (e.trust ?? 0))), eval: s.eval + (e.eval ?? 0), slip: s.slip + (o.gray ? 12 : 0), log: [...s.log, { month: s.month, kind: 'event' as const, text: `${ev.title}：${o.label}` }] };
  return { state: next, result: o.result };
}
export const devOptionEnabled = (s: GameState, i: number) => devCurrentEvent(s)?.options[i]?.require?.(s) ?? true;
export const devActionDefs = (): ActionDef[] => [
  { id: 'meeting', label: '开会', desc: '村民代表会 / 公开账目 / 村规民约', cost: 1 },
  { id: 'run_project', label: '跑项目', desc: '去县乡争取补助，饭局人情少不了', cost: 1 },
  { id: 'festival', label: '办热闹', desc: '庙会、村晚、敬老宴、村BA', cost: 1 },
  { id: 'repay', label: '退赔', desc: '把不该拿的退回去，风声会降', cost: 1 },
  { id: 'confess', label: '坦白', desc: '主动说清楚，换一条路', cost: 1 },
];
export const devCheckAction = (s: GameState, _a: ActionInput): ActionResult => (s.energy > 0 ? { ok: true, text: '' } : { ok: false, text: '本月精力用完了' });
export function devDoAction(s: GameState, a: ActionInput): { state: GameState; result: ActionResult } {
  if (s.energy <= 0) return { state: s, result: { ok: false, text: '本月精力用完了' } };
  let next: GameState = { ...s, energy: s.energy - 1 };
  if (a.id === 'build') next = { ...next, cash: next.cash - 30000, buildings: [...next.buildings, { uid: `b${next.buildings.length + 1}`, defId: a.defId!, x: a.x ?? 0, y: a.y ?? 0, w: 2, h: 2, left: 2, quality: 60, builtMonth: s.month, contractor: a.contractor ?? 'open' }] };
  if (a.familyId) next = { ...next, families: next.families.map((f) => (f.id === a.familyId ? { ...f, mood: Math.min(100, f.mood + 6), open: f.open.slice(1), visited: s.month } : f)) };
  return { state: next, result: { ok: true, text: '办妥了。' } };
}
export const devCanBuild = (s: GameState, defId: string, x: number, y: number): ActionResult => (s.cash < 12000 ? { ok: false, text: '现金不够' } : x < 0 || y < 0 || defId === '' ? { ok: false, text: '这里不能建' } : { ok: true, text: '' });
export function devEndMonth(s: GameState): { state: GameState; report: MonthReport; year: YearReport | null } {
  const report: MonthReport = {
    month: s.month, lines: [{ label: '大棚收入', value: 1800 }, { label: '村道维护', value: -300 }, { label: '干部补贴', value: -2400 }, { label: '路灯电费', value: -300 }],
    delta: { cash: -1200, trust: 2, eval: 1, slip: 0 }, notes: ['陈老二的宅基地申请还没有回音。', '大棚进度过半。'], rumor: devRumor(s),
  };
  const year: YearReport | null = s.month % 12 === 0 ? { year: s.month / 12, rank: 5, scores: { industry: 55, environment: 70, livable: 48, culture: 40, governance: 66 }, reviewTrust: 61, verdict: '一年下来，村里有了点起色，但家底还薄。', quotes: ['“新村长肯下田埂。”', '“路还没修呢。”', '“账还是糊涂了点。”'] } : null;
  const m = s.month + 1;
  const next: GameState = { ...s, month: Math.min(60, m), energy: 3, cash: s.cash - 1200, trust: s.trust + 2, reports: [...s.reports, report].slice(-12), years: year ? [...s.years, year] : s.years, queue: ['dev_request'], seen: [], ending: s.month >= 60 ? 'peaceful' : null };
  return { state: next, report, year };
}
export const devCheckEnding = (s: GameState): EndingId | null => s.ending;
export const devScores = (): YearReport['scores'] => ({ industry: 55, environment: 70, livable: 48, culture: 40, governance: 66 });
