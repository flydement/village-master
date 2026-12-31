import { describe, it, expect } from 'vitest';
import { FAMILIES } from '../src/data/families';
import { PEOPLE } from '../src/data/people';
import { BUILDINGS } from '../src/data/buildings';
import { INVESTORS } from '../src/data/investors';
import { baseMap, LANDMARKS, PLOTS, SPARE_YARDS, zoneAt } from '../src/data/map';
import { RUMORS, CHAT_LINES } from '../src/data/text';
import { MAP_W, MAP_H } from '../src/engine/types';
import type { Terrain } from '../src/engine/types';

const FAMILY_IDS = ['chen_laoer','chen_dagen','chen_shuifa','chen_guiying','chen_ermao','chen_xiuzhi','chen_youcai','chen_jinbao','lin_da','lin_ermei','lin_shan','lin_qiaoyun','zhang_shu','zhang_hu','zhang_lanfang','wang_tiezhu','wang_cuihua','wang_xiaolong','li_fugui','li_mei','li_laogen','zhao_dongsheng','zhao_juan','liu_changshun','liu_yan','huang_bo','huang_sinian','he_wenhua','zhou_xiaoqin','sun_laosi','qishen','laolai','akai','lanjie','lilaoshi'];
const PEOPLE_IDS = ['chief','laozhou','deshun','chensangong','akai','qishen','laolai','lilaoshi','zhaofu','laohei','wangzong','xiaoman','lanjie'];
const BUILDING_IDS = ['village_road','home_paths','street_lights','canal','pond_dredge','levee','well','school_reno','kindergarten','clinic_reno','culture_square','stage','toilet','garbage_house','sewage_pool','bus_stop','bridge','elder_canteen','notice_board','greenhouse','orchard','cold_storage','express_point','live_room','machine_shed','kiln_reuse','fish_upgrade','processing','homestay','arch','viewpoint','mural','history_hall'];
const INVESTOR_IDS = ['pig_farm','solar','akai_cold','homestay_co','agri_corp','chemical','fruit_coop','water_park'];
const LANDMARK_IDS = ['ancestral_hall','village_office','school','clinic','shop','stone_bridge','old_kiln','threshing','old_tree'];

const map = baseMap();
const at = (x: number, y: number) => map[y * MAP_W + x];
const inMap = (x: number, y: number) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H;
const overlap = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('世界数据：id 与数量', () => {
  it('35 户 id 齐全且唯一', () => {
    expect(FAMILIES.map((f) => f.id).sort()).toEqual([...FAMILY_IDS].sort());
  });
  it('13 位关键人物 id 齐全', () => {
    expect(PEOPLE.map((p) => p.id).sort()).toEqual([...PEOPLE_IDS].sort());
  });
  it('建筑 id 齐全且唯一', () => {
    expect(BUILDINGS.map((b) => b.id).sort()).toEqual([...BUILDING_IDS].sort());
  });
  it('投资商 id 齐全', () => {
    expect(INVESTORS.map((i) => i.id).sort()).toEqual([...INVESTOR_IDS].sort());
  });
  it('地标 id 齐全', () => {
    expect(LANDMARKS.map((l) => l.id)).toEqual(expect.arrayContaining(LANDMARK_IDS));
  });
  it('文案条数', () => {
    for (const t of [0, 1, 2, 3] as const) expect(RUMORS[t].length).toBeGreaterThanOrEqual(8);
    for (const k of Object.keys(CHAT_LINES) as Array<keyof typeof CHAT_LINES>) expect(CHAT_LINES[k].length).toBeGreaterThanOrEqual(6);
  });
});

describe('户数据合理性', () => {
  const ids = new Set([...FAMILY_IDS, ...PEOPLE_IDS]);
  it('数值范围与诉求 3-5 个', () => {
    for (const f of FAMILIES) {
      expect(f.members, f.id).toBeGreaterThanOrEqual(1);
      expect(f.members, f.id).toBeLessThanOrEqual(7);
      expect(f.labor, f.id).toBeGreaterThanOrEqual(0);
      expect(f.labor, f.id).toBeLessThanOrEqual(f.members);
      expect(f.landMu, f.id).toBeGreaterThanOrEqual(0);
      expect(f.landMu, f.id).toBeLessThanOrEqual(40);
      expect([0, 1, 2, 3], f.id).toContain(f.house);
      expect(f.income, f.id).toBeGreaterThan(0);
      expect(f.mood, f.id).toBeGreaterThanOrEqual(0);
      expect(f.mood, f.id).toBeLessThanOrEqual(100);
      expect(f.requests.length, f.id).toBeGreaterThanOrEqual(3);
      expect(f.requests.length, f.id).toBeLessThanOrEqual(5);
      expect(f.traits.length, f.id).toBeGreaterThan(0);
      expect(f.story.length, f.id).toBeGreaterThan(40);
      expect(f.epilogue.every((e) => e.length > 10), f.id).toBe(true);
      for (const v of Object.values(f.look)) if (typeof v === 'number') expect(v).toBeLessThanOrEqual(5);
    }
  });
  it('独居/单人户不会带一堆孩子；无劳力户不超 3 人', () => {
    for (const f of FAMILIES) if (f.members === 1) expect(f.labor, f.id).toBeLessThanOrEqual(1);
    for (const f of FAMILIES) if (f.labor === 0) expect(f.members, f.id).toBeLessThanOrEqual(2);
  });
  it('关系目标存在，值 -2..2，不指向自己', () => {
    for (const f of FAMILIES)
      for (const [k, v] of Object.entries(f.relations)) {
        expect(ids.has(k), `${f.id}->${k}`).toBe(true);
        expect(k).not.toBe(f.id);
        expect(Math.abs(v)).toBeLessThanOrEqual(2);
      }
  });
  it('陈姓多在东头，zone 与坐标一致', () => {
    const chen = FAMILIES.filter((f) => f.id.startsWith('chen_'));
    expect(chen.filter((f) => f.zone === 'east').length).toBeGreaterThanOrEqual(5);
    for (const f of FAMILIES) expect(f.zone, f.id).toBe(zoneAt(f.home.x + 1, f.home.y + 1));
  });
});

describe('地图', () => {
  it('尺寸 48x32，每格都有地形', () => {
    expect(map.length).toBe(MAP_W * MAP_H);
    expect(map.every((t) => !!t.t && !!t.zone)).toBe(true);
  });
  it('35 户 home 3x3 全部落在 yard 上且互不重叠', () => {
    const rects = FAMILIES.map((f) => ({ id: f.id, x: f.home.x, y: f.home.y, w: 3, h: 3 }));
    for (const r of rects) {
      expect(inMap(r.x, r.y) && inMap(r.x + 2, r.y + 2), r.id).toBe(true);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) expect(at(r.x + i, r.y + j).t, `${r.id}@${r.x + i},${r.y + j}`).toBe('yard');
    }
    for (let a = 0; a < rects.length; a++) for (let b = a + 1; b < rects.length; b++) expect(overlap(rects[a], rects[b]), `${rects[a].id}/${rects[b].id}`).toBe(false);
  });
  it('预留宅基地在 yard 上，且不压住民居', () => {
    expect(SPARE_YARDS.length).toBeGreaterThanOrEqual(4);
    for (const s of SPARE_YARDS) {
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) expect(at(s.x + i, s.y + j).t).toBe('yard');
      for (const f of FAMILIES) expect(overlap({ ...s, w: 3, h: 3 }, { ...f.home, w: 3, h: 3 })).toBe(false);
    }
  });
  it('地标不压住民居与 plot，且在图内', () => {
    for (const l of LANDMARKS) {
      expect(inMap(l.x, l.y) && inMap(l.x + l.w - 1, l.y + l.h - 1), l.id).toBe(true);
      for (const f of FAMILIES) expect(overlap(l, { ...f.home, w: 3, h: 3 }), `${l.id}/${f.id}`).toBe(false);
      for (const p of PLOTS) expect(overlap(l, p), `${l.id}/${p.id}`).toBe(false);
    }
  });
  it('plot 够放 15+ 个 3x3 设施，且全是 plot 地形', () => {
    let slots = 0;
    for (const p of PLOTS) {
      for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) expect(at(p.x + i, p.y + j).t, p.id).toBe('plot');
      slots += Math.floor(p.w / 3) * Math.floor(p.h / 3);
    }
    expect(slots).toBeGreaterThanOrEqual(15);
  });
  it('关键地形都有：河、省道、鱼塘、坟山、旧窑厂、荒坡、水田、旱地', () => {
    const have = new Set(map.map((t) => t.t));
    for (const t of ['river', 'highway', 'pond', 'grave', 'kiln', 'hill', 'paddy', 'dry', 'forest', 'dirt', 'paved', 'bank'] as Terrain[]) expect(have.has(t), t).toBe(true);
  });
  it('主路 y=15 从省道一直通到东头（含桥面）', () => {
    for (let x = 2; x < MAP_W; x++) expect(['dirt', 'paved'], `x=${x}`).toContain(at(x, 15).t);
  });
});

describe('建筑', () => {
  it('数值范围', () => {
    for (const b of BUILDINGS) {
      expect(b.cost, b.id).toBeGreaterThan(0);
      expect(b.months, b.id).toBeGreaterThanOrEqual(1);
      expect(b.upkeep, b.id).toBeGreaterThanOrEqual(0);
      expect(b.income, b.id).toBeGreaterThanOrEqual(0);
      expect(Math.abs(b.env), b.id).toBeLessThanOrEqual(3);
      expect(b.max, b.id).toBeGreaterThanOrEqual(1);
      expect(b.unlockMonth, b.id).toBeGreaterThanOrEqual(1);
      expect(b.unlockMonth, b.id).toBeLessThanOrEqual(60);
      expect(b.desc.length, b.id).toBeGreaterThan(5);
      expect(b.w >= 0 && b.h >= 0 && (b.w === 0) === (b.h === 0), b.id).toBe(true);
    }
  });
  it('规划 5.5 的关键价格', () => {
    const by = (id: string) => BUILDINGS.find((b) => b.id === id)!;
    const road = by('village_road');
    expect(road.linear).toBe(true);
    expect(road.cost * road.max).toBeGreaterThanOrEqual(180000);
    expect(road.cost * road.max).toBeLessThanOrEqual(200000);
    expect(by('street_lights').cost * by('street_lights').max).toBe(60000);
    expect(by('culture_square').cost).toBe(250000);
    expect(by('sewage_pool').cost).toBe(400000);
    expect(by('bridge').cost).toBe(600000);
    expect(by('school_reno').cost).toBe(300000);
  });
  it('网络工程不占格；其余占格建筑的 allowOn 非空且基础地图上放得下', () => {
    const net = ['village_road', 'home_paths', 'street_lights', 'canal', 'pond_dredge', 'levee', 'well'];
    for (const id of net) expect(BUILDINGS.find((b) => b.id === id)!.w).toBe(0);
    const blocked = new Set<number>();
    for (const l of LANDMARKS) for (let j = 0; j < l.h; j++) for (let i = 0; i < l.w; i++) blocked.add((l.y + j) * MAP_W + l.x + i);
    for (const b of BUILDINGS.filter((x) => x.w > 0)) {
      expect(b.allowOn.length, b.id).toBeGreaterThan(0);
      let fit = false;
      for (let y = 0; y + b.h <= MAP_H && !fit; y++)
        for (let x = 0; x + b.w <= MAP_W && !fit; x++) {
          let ok = true;
          for (let j = 0; j < b.h && ok; j++)
            for (let i = 0; i < b.w && ok; i++) {
              const k = (y + j) * MAP_W + x + i;
              if (!b.allowOn.includes(map[k].t) || (b.allowOn.includes('plot') && b.id !== 'bridge' && blocked.has(k) && map[k].t !== 'plot')) ok = false;
            }
          if (ok) fit = true;
        }
      expect(fit, `${b.id} 在底图上找不到位置`).toBe(true);
    }
  });
});

describe('投资商', () => {
  const okTerrain: Record<string, Terrain[]> = {
    pig_farm: ['hill', 'forest'], solar: ['hill'], akai_cold: ['kiln'], homestay_co: ['plot'], agri_corp: ['paddy', 'dry', 'dirt'],
    chemical: ['plot'], fruit_coop: ['hill', 'dry'], water_park: ['pond', 'bank'],
  };
  it('plot 在图内且落在合适地块', () => {
    for (const i of INVESTORS) {
      const p = i.plot;
      expect(inMap(p.x, p.y) && inMap(p.x + p.w - 1, p.y + p.h - 1), i.id).toBe(true);
      for (let j = 0; j < p.h; j++) for (let k = 0; k < p.w; k++) expect(okTerrain[i.id], `${i.id}@${p.x + k},${p.y + j}=${at(p.x + k, p.y + j).t}`).toContain(at(p.x + k, p.y + j).t);
    }
  });
  it('数值范围', () => {
    for (const i of INVESTORS) {
      expect(i.needLandMu, i.id).toBeGreaterThan(0);
      expect(i.years, i.id).toBeGreaterThanOrEqual(5);
      expect(i.rentPerMu, i.id).toBeGreaterThan(0);
      expect(i.envRisk, i.id).toBeGreaterThanOrEqual(0);
      expect(i.envRisk, i.id).toBeLessThanOrEqual(3);
      expect(i.failRisk, i.id).toBeGreaterThanOrEqual(0);
      expect(i.failRisk, i.id).toBeLessThanOrEqual(1);
      expect(i.monthRange[0], i.id).toBeLessThan(i.monthRange[1]);
      expect(i.monthRange[1], i.id).toBeLessThanOrEqual(60);
      expect(i.risks.length, i.id).toBeGreaterThanOrEqual(2);
      if (i.personId) expect(PEOPLE_IDS, i.id).toContain(i.personId);
      if (i.gray) expect(i.gray.slip, i.id).toBeGreaterThan(0);
    }
    expect(INVESTORS.find((i) => i.id === 'pig_farm')).toMatchObject({ needLandMu: 300, years: 30, rentPerMu: 600, investmentWan: 2000, jobs: 100 });
  });
});
