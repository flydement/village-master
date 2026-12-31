import type { MapTile, Terrain, Zone } from '../engine/types';
import { MAP_W, MAP_H } from '../engine/types';
import { FAMILIES } from './families';

// 柳溪村 48x32 底图（1 格 ≈ 10 米）。示意图见 handover/D.md。
// 生成顺序（后画的覆盖先画的）：底色 → 坡/坟山/窑厂/鱼塘 → 河与河滩 → 省道 → 土路 → 地标场地 → plot → yard。

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 片区：北坡 y<=6，南边农田 y>=24，其余以柳溪河(x=22)为界，河西为西头新村，河东为东头老街。 */
export function zoneAt(x: number, y: number): Zone {
  if (y <= 6) return 'north';
  if (y >= 24) return 'south';
  return x <= 22 ? 'west' : 'east';
}

/** 集体建设用地（terrain 'plot'）。设施放这里。 */
export const PLOTS: Array<Rect & { id: string; name: string }> = [
  { id: 'plot_sq', name: '村部前广场地', x: 10, y: 7, w: 6, h: 5 },
  { id: 'plot_stage', name: '广场东侧空地', x: 16, y: 7, w: 5, h: 5 },
  { id: 'plot_bus', name: '省道口', x: 2, y: 11, w: 2, h: 2 },
  { id: 'plot_clinic', name: '卫生室旁', x: 19, y: 12, w: 3, h: 3 },
  { id: 'plot_n1', name: '北坡脚东段', x: 27, y: 4, w: 12, h: 4 },
  { id: 'plot_n2', name: '北坡脚东头', x: 40, y: 4, w: 7, h: 4 },
  { id: 'plot_eb', name: '老街口空地', x: 28, y: 8, w: 3, h: 3 },
  { id: 'plot_homestay', name: '老街东口', x: 40, y: 20, w: 5, h: 4 },
  { id: 'plot_s1', name: '晒谷场南', x: 26, y: 28, w: 12, h: 4 },
  { id: 'plot_chem', name: '省道南段', x: 2, y: 29, w: 4, h: 3 },
];

/** 预留的空宅基地（3x3，yard）：新批宅基地用。 */
export const SPARE_YARDS: Array<{ x: number; y: number }> = [
  { x: 45, y: 16 },
  { x: 45, y: 21 },
  { x: 37, y: 21 },
  { x: 6, y: 29 },
];

/** 地标：祠堂、村部、村小、卫生室、小卖部、石桥、旧窑厂 等（用于画固定建筑） */
export const LANDMARKS: Array<{ id: string; name: string; x: number; y: number; w: number; h: number }> = [
  { id: 'ancestral_hall', name: '陈氏宗祠', x: 33, y: 8, w: 6, h: 3 },
  { id: 'old_tree', name: '老槐树', x: 31, y: 9, w: 2, h: 2 },
  { id: 'village_office', name: '村部', x: 10, y: 12, w: 5, h: 3 },
  { id: 'school', name: '柳溪村小', x: 6, y: 16, w: 7, h: 4 },
  { id: 'clinic', name: '卫生室', x: 16, y: 12, w: 3, h: 3 },
  { id: 'shop', name: '兰姐小卖部', x: 2, y: 13, w: 3, h: 2 },
  { id: 'stone_bridge', name: '石桥', x: 22, y: 14, w: 2, h: 3 },
  { id: 'old_kiln', name: '旧窑厂', x: 12, y: 2, w: 8, h: 5 },
  { id: 'threshing', name: '晒谷场', x: 26, y: 25, w: 7, h: 3 },
];

const KILN_AREA = { x: 12, y: 2, w: 8, h: 5 };

/** 河道左列：随 y 略有弯折 */
export function riverX(y: number): number {
  return y <= 5 ? 21 : y <= 23 ? 22 : 23;
}

export function baseMap(): MapTile[] {
  const t: Terrain[] = new Array(MAP_W * MAP_H);
  const set = (x: number, y: number, v: Terrain) => {
    if (x >= 0 && x < MAP_W && y >= 0 && y < MAP_H) t[y * MAP_W + x] = v;
  };
  const rect = (x: number, y: number, w: number, h: number, v: Terrain) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, v);
  };

  // 底色
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) set(x, y, y <= 6 ? 'forest' : y >= 24 ? 'paddy' : 'dry');
  // 北坡：荒坡、坟山、旧窑厂；南边鱼塘
  rect(2, 0, 10, 7, 'hill');
  rect(24, 0, 4, 3, 'hill');
  rect(38, 0, 9, 4, 'hill');
  rect(28, 0, 8, 4, 'grave');
  rect(KILN_AREA.x, KILN_AREA.y, KILN_AREA.w, KILN_AREA.h, 'kiln');
  rect(38, 26, 9, 5, 'pond');
  // 柳溪河 + 河滩
  for (let y = 0; y < MAP_H; y++) {
    const rx = riverX(y);
    set(rx - 1, y, 'bank');
    set(rx + 2, y, 'bank');
    set(rx, y, 'river');
    set(rx + 1, y, 'river');
  }
  // 省道（村口西侧）
  rect(0, 0, 2, MAP_H, 'highway');
  // 土路：主路 y=15（过桥），横巷 y=11/20/24，竖巷
  rect(2, 15, MAP_W - 2, 1, 'dirt');
  for (const y of [11, 20, 24]) {
    rect(2, y, 19, 1, 'dirt');
    rect(26, y, MAP_W - 26, 1, 'dirt');
  }
  for (const x of [5, 9, 13, 17]) rect(x, 7, 1, 22, 'dirt');
  for (const x of [28, 32, 36, 40, 44]) rect(x, 7, 1, 18, 'dirt');
  // 地标场地（窑厂保持 kiln、石桥铺成 paved）
  for (const l of LANDMARKS) if (l.id !== 'old_kiln' && l.id !== 'stone_bridge') rect(l.x, l.y, l.w, l.h, 'dirt');
  rect(22, 14, 2, 3, 'paved');
  // 集体建设用地
  for (const p of PLOTS) rect(p.x, p.y, p.w, p.h, 'plot');
  // 宅基地：35 户 + 预留
  for (const f of FAMILIES) rect(f.home.x, f.home.y, 3, 3, 'yard');
  for (const s of SPARE_YARDS) rect(s.x, s.y, 3, 3, 'yard');

  return t.map((tt, i) => ({ t: tt, zone: zoneAt(i % MAP_W, Math.floor(i / MAP_W)) }));
}

/** 主路：village_road 的约定铺设范围（y=15，x=2..47，桥面 x=22..23 已是 paved，不计）。 */
export const MAIN_ROAD = { y: 15, x0: 2, x1: 47 };
