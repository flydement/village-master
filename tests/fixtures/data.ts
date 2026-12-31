// 最小假数据：引擎测试与模拟用。不依赖 src/data。
import type { BuildingDef, EndingDef, EventCard, FamilyDef, InvestorDef, MapTile, PersonDef, RequestKind, Terrain } from '../../src/engine/types';
import { MAP_H, MAP_W } from '../../src/engine/types';
import type { GameData } from '../../src/engine/data';
import { setData } from '../../src/engine/data';

const look = { skin: 1, hair: 1, shirt: 1, old: false, female: false };

const FAM: Array<[string, string, RequestKind[], number]> = [
  ['chen_laoer', '陈老二', ['homestead', 'canal', 'road'], 42000],
  ['chen_dagen', '陈大根', ['dibao', 'medical'], 15000],
  ['lin_da', '林大', ['dispute', 'light'], 38000],
  ['zhang_shu', '张叔', ['homestead', 'road'], 36000],
  ['wang_tiezhu', '王铁柱', ['job', 'dispute'], 20000],
  ['li_fugui', '李富贵', ['business', 'canal'], 52000],
  ['qishen', '七婶', ['care', 'dibao', 'medical'], 9000],
  ['laolai', '老赖', ['dibao', 'job'], 8000],
  ['zhao_dongsheng', '赵东升', ['school', 'road'], 30000],
  ['liu_changshun', '刘长顺', ['dispute', 'homestead'], 33000],
];

export const fixtureFamilies: FamilyDef[] = FAM.map(([id, name, requests, income], i) => ({
  id,
  name,
  surname: name[0],
  zone: (['east', 'west', 'south', 'north'] as const)[i % 4],
  members: 4,
  labor: 2,
  landMu: 6,
  house: (i % 3) as 0 | 1 | 2,
  income,
  mood: 50,
  traits: [],
  requests,
  relations: {},
  story: '。',
  epilogue: ['好', '中', '差'],
  home: { x: 4 + (i % 5) * 5, y: 4 + Math.floor(i / 5) * 5 },
  look,
}));

export const fixturePeople: PersonDef[] = ['chief', 'laozhou', 'deshun', 'zhaofu', 'laohei', 'wangzong'].map((id) => ({ id, name: id, role: '', age: 40, blurb: '', look }));

const B = (id: string, category: BuildingDef['category'], w: number, cost: number, months: number, extra: Partial<BuildingDef> = {}): BuildingDef => ({
  id,
  name: id,
  category,
  w,
  h: w,
  cost,
  months,
  upkeep: 0,
  income: 0,
  jobs: 0,
  env: 0,
  once: {},
  monthly: {},
  allowOn: ['plot'],
  max: 1,
  unlockMonth: 1,
  desc: '',
  ...extra,
});

export const fixtureBuildings: BuildingDef[] = [
  B('village_road', 'infra', 0, 4300, 1, { linear: true, max: 44, once: { trust: 4, eval: 3 }, allowOn: [] }),
  B('street_lights', 'infra', 0, 1200, 1, { linear: true, max: 50, once: { trust: 3 }, allowOn: [], upkeep: 300 }),
  B('canal', 'infra', 0, 1500, 1, { linear: true, max: 40, once: { trust: 2 }, allowOn: [], env: 1 }),
  B('well', 'infra', 0, 15000, 1, { once: { trust: 1 }, allowOn: [] }),
  B('toilet', 'public', 1, 15000, 1, { env: 1, once: { eval: 1 }, upkeep: 100 }),
  B('garbage_house', 'public', 1, 8000, 1, { env: 1, once: { eval: 1 } }),
  B('notice_board', 'public', 1, 5000, 1, { once: { trust: 1 } }),
  B('culture_square', 'public', 4, 250000, 4, { once: { trust: 4, eval: 2 }, upkeep: 400 }),
  B('clinic_reno', 'public', 3, 60000, 3, { once: { trust: 3 }, upkeep: 300 }),
  B('greenhouse', 'industry', 3, 45000, 3, { income: 1500, jobs: 6, upkeep: 200, max: 3 }),
  B('cold_storage', 'industry', 3, 80000, 3, { income: 2600, jobs: 10, upkeep: 300, env: -1 }),
  B('mural', 'scenery', 2, 12000, 1, { once: { eval: 1 }, max: 2 }),
];

export const fixtureInvestors: InvestorDef[] = [
  { id: 'pig_farm', investor: '王总', personId: 'wangzong', title: '养猪场', text: '', plot: { x: 30, y: 4, w: 6, h: 6 }, needLandMu: 300, years: 30, rentPerMu: 600, investmentWan: 2000, jobs: 100, envRisk: 2, failRisk: 0.1, monthRange: [6, 40], negotiable: ['rentPerMu', 'years', 'jobs', 'envClause', 'dividend'], gray: { kickback: 20000, slip: 18, label: '顾问费' }, risks: [] },
  { id: 'solar', investor: '光伏公司', title: '光伏', text: '', plot: { x: 30, y: 12, w: 6, h: 6 }, needLandMu: 500, years: 25, rentPerMu: 400, investmentWan: 800, jobs: 10, envRisk: 0, failRisk: 0.03, monthRange: [10, 50], negotiable: ['rentPerMu', 'years', 'dividend'], risks: [] },
  { id: 'akai_cold', investor: '阿凯', personId: 'akai', title: '电商冷库', text: '', plot: { x: 20, y: 20, w: 4, h: 4 }, needLandMu: 20, years: 10, rentPerMu: 3000, investmentWan: 60, jobs: 20, envRisk: 0, failRisk: 0.15, monthRange: [4, 50], negotiable: ['rentPerMu', 'jobs', 'localFirst' as never], risks: [] },
  { id: 'chemical', investor: '小化工厂', title: '小化工', text: '', plot: { x: 40, y: 20, w: 3, h: 3 }, needLandMu: 20, years: 10, rentPerMu: 15000, investmentWan: 300, jobs: 30, envRisk: 3, failRisk: 0.15, monthRange: [12, 50], negotiable: ['rentPerMu', 'envClause'], gray: { kickback: 30000, slip: 22, label: '顾问费' }, risks: [] },
];

export function fixtureMap(): MapTile[] {
  const map: MapTile[] = [];
  for (let y = 0; y < MAP_H; y++)
    for (let x = 0; x < MAP_W; x++) {
      let t: Terrain = 'paddy';
      if (y === 15 && x >= 2) t = 'dirt';
      else if (x >= 26 && x < 46 && y >= 2 && y < 14) t = 'plot';
      else if (x >= 2 && x < 26 && y >= 2 && y < 14) t = 'yard';
      else if (x >= 18 && x < 30 && y >= 18 && y < 28) t = 'plot';
      map.push({ t, zone: x < 24 ? (y < 16 ? 'east' : 'south') : y < 16 ? 'north' : 'west' });
    }
  return map;
}

// ---------------- 事件 ----------------
const cats: Array<[EventCard['category'], number]> = [['request', 14], ['dispute', 8], ['official', 8], ['invest', 6], ['disaster', 6], ['media', 6], ['social', 4], ['affairs', 4]];
function mkEvents(): EventCard[] {
  const out: EventCard[] = [];
  let k = 0;
  for (const [cat, count] of cats) {
    for (let i = 0; i < count; i++) {
      k++;
      const a = 1 + ((k * 7) % 50);
      const gray = k % 2 === 0;
      const opts: EventCard['options'] = [
        { label: '按规矩办', effects: { trust: 2, cash: -3000, eval: 1 }, result: '按规矩办了，慢，但稳。' },
        { label: '各让一步', effects: { trust: 1, allMood: 1 }, result: '各让一步，大家都没落到好。' },
      ];
      if (gray) {
        opts.push({
          label: '私下处理',
          gray: true,
          hint: '风声 +',
          effects: { private: 10000, slip: 8 + (k % 5) * 2, favor: { clan: 2 } },
          delayed: { months: 3, text: '有人把这事翻了出来。', effects: { trust: -3, slip: 4 } },
          result: '你收下了，事情也平了。',
        });
      }
      out.push({
        id: `fx_${cat}_${i}`,
        category: cat,
        monthRange: [a, Math.min(60, a + 14)],
        title: `${cat} ${i}`,
        text: '假数据事件。',
        actor: 'chen_laoer',
        options: opts,
        weight: 1,
      });
    }
  }
  // 季节性
  out.push({ id: 'fx_flood', category: 'disaster', monthRange: [1, 60], months: [7], when: (s) => s.weather === 'flood', once: false, title: '夏汛', text: '汛期。', options: [{ label: '抢险', effects: { cash: -5000, trust: 2 }, result: '守了一夜。' }, { label: '听天由命', effects: { trust: -3 }, result: '淹了几块田。' }] });
  out.push({ id: 'fx_year_end', category: 'affairs', monthRange: [1, 60], months: [12], once: false, title: '腊月分红', text: '年底。', options: [{ label: '分红', effects: { cash: -2000, trust: 2 }, result: '大家笑了。' }, { label: '不分', effects: { trust: -1 }, result: '没分。' }] });
  // gray 后续
  out.push({ id: 'gray_report', category: 'gray', monthRange: [1, 60], title: '匿名信', text: '有人写了封信。', actor: 'zhaofu', when: (s) => s.slip >= 50, options: [{ label: '配合调查', effects: { eval: -2, trust: -1 }, result: '说明了情况。' }, { label: '托人说情', gray: true, effects: { slip: 5, private: -3000 }, hint: '风声 +', result: '花了点钱。' }] });
  return out;
}
export const fixtureEvents: EventCard[] = mkEvents();

const ENDING_IDS = ['county_first', 'reelected', 'clean_retire', 'reformed', 'arrested', 'voted_out', 'debt_village', 'hollow_village', 'unfinished_village', 'peaceful'] as const;
export const fixtureEndings: EndingDef[] = ENDING_IDS.map((id) => ({ id, title: id, text: id }));

export function fixtureData(): Partial<GameData> {
  return {
    families: fixtureFamilies,
    people: fixturePeople,
    buildings: fixtureBuildings,
    investors: fixtureInvestors,
    events: fixtureEvents,
    endings: fixtureEndings,
    rumors: { 0: ['安静。'], 1: ['有闲话。'], 2: ['有人盯着。'], 3: ['快兜不住了。'] },
    slipLabels: { 0: '没人提', 1: '有一点闲话', 2: '有人盯着', 3: '快兜不住了' },
    makeMap: fixtureMap,
    landmarks: [{ id: 'temple', name: '祠堂', x: 40, y: 26, w: 4, h: 3 }],
  };
}
export const useFixtures = () => setData(fixtureData());
export const useRealData = () => setData(null);
