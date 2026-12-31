// 把 GameState + 静态数据整理成地图渲染需要的形状；数据线没写完时自动退回 demo 数据。
import type { BuildingDef, FamilyDef, FamilyState, GameState, InvestorDef, MapTile, Terrain } from '../../engine/types';
import { MAP_H, MAP_W } from '../../engine/types';
import { BUILDINGS } from '../../data/buildings';
import { FAMILIES } from '../../data/families';
import { INVESTORS } from '../../data/investors';
import { LANDMARKS } from '../../data/map';
import { DEMO_BUILDINGS, DEMO_FAMILIES, DEMO_INVESTORS, DEMO_LANDMARKS, demoMap } from './demo';

export interface Landmark {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface World {
  map: MapTile[];
  families: FamilyDef[];
  landmarks: Landmark[];
  defs: Map<string, BuildingDef>;
  investors: Map<string, InvestorDef>;
  fam: Map<string, FamilyState>;
  usingDemoMap: boolean;
}

export const isRoad = (t: Terrain): boolean => t === 'dirt' || t === 'paved' || t === 'highway';
export const isWater = (t: Terrain): boolean => t === 'river' || t === 'pond';

function mapLooksReal(map: MapTile[]): boolean {
  if (!map || map.length !== MAP_W * MAP_H) return false;
  const seen = new Set<string>();
  for (const t of map) seen.add(t.t);
  return seen.size >= 4;
}

export function resolveWorld(state: GameState): World {
  const real = mapLooksReal(state.map);
  const families = FAMILIES.length > 0 ? FAMILIES : DEMO_FAMILIES;
  const landmarks = LANDMARKS.length > 0 ? LANDMARKS : DEMO_LANDMARKS;
  const defs = new Map<string, BuildingDef>();
  for (const d of DEMO_BUILDINGS) defs.set(d.id, d);
  for (const d of BUILDINGS) defs.set(d.id, d);
  const investors = new Map<string, InvestorDef>();
  for (const i of DEMO_INVESTORS) investors.set(i.id, i);
  for (const i of INVESTORS) investors.set(i.id, i);
  const fam = new Map<string, FamilyState>();
  for (const f of state.families ?? []) fam.set(f.id, f);
  for (const d of families) {
    if (!fam.has(d.id)) {
      fam.set(d.id, { id: d.id, mood: d.mood, house: d.house, members: d.members, open: [], grudge: 0, dibao: false, job: false, visited: 0, moved: false });
    }
  }
  return { map: real ? state.map : demoMap(), families, landmarks, defs, investors, fam, usingDemoMap: !real };
}

export function terrainAt(w: World, x: number, y: number): Terrain | null {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return null;
  return w.map[y * MAP_W + x]?.t ?? null;
}

/** 已被占用的格（民居、地标、已放置建筑、投资商地块） */
export function occupancy(w: World, state: GameState): Uint8Array {
  const g = new Uint8Array(MAP_W * MAP_H);
  const fill = (x: number, y: number, ww: number, hh: number) => {
    for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (i >= 0 && j >= 0 && i < MAP_W && j < MAP_H) g[j * MAP_W + i] = 1;
  };
  for (const f of w.families) fill(f.home.x, f.home.y, 3, 3);
  for (const l of w.landmarks) fill(l.x, l.y, l.w, l.h);
  for (const b of state.buildings ?? []) if (b.w > 0 && b.h > 0) fill(b.x, b.y, b.w, b.h);
  for (const c of state.contracts ?? []) {
    const inv = w.investors.get(c.investorId);
    if (inv && c.status !== 'ended') fill(inv.plot.x, inv.plot.y, inv.plot.w, inv.plot.h);
  }
  return g;
}

export function placeSize(def: BuildingDef): { w: number; h: number } {
  return { w: Math.max(1, def.w), h: Math.max(1, def.h) };
}

/** 放置是否合法：全部格在地图内、地形在 allowOn、不与已有占用重叠 */
export function canPlace(w: World, occ: Uint8Array, def: BuildingDef, x: number, y: number): boolean {
  const { w: ww, h: hh } = placeSize(def);
  if (x < 0 || y < 0 || x + ww > MAP_W || y + hh > MAP_H) return false;
  for (let j = y; j < y + hh; j++) {
    for (let i = x; i < x + ww; i++) {
      if (occ[j * MAP_W + i]) return false;
      const t = w.map[j * MAP_W + i]?.t;
      if (!t) return false;
      if (def.allowOn.length > 0 && !def.allowOn.includes(t)) return false;
    }
  }
  return true;
}

export type Hit =
  | { kind: 'family'; id: string; name: string; x: number; y: number; w: number; h: number }
  | { kind: 'building'; id: string; name: string; x: number; y: number; w: number; h: number }
  | { kind: 'landmark'; id: string; name: string; x: number; y: number; w: number; h: number };

const inRect = (tx: number, ty: number, x: number, y: number, w: number, h: number) => tx >= x && ty >= y && tx < x + w && ty < y + h;

export function hitTest(w: World, state: GameState, tx: number, ty: number): Hit | null {
  for (const b of state.buildings ?? []) {
    const bw = Math.max(1, b.w);
    const bh = Math.max(1, b.h);
    if (inRect(tx, ty, b.x, b.y, bw, bh)) {
      const d = w.defs.get(b.defId);
      return { kind: 'building', id: b.uid, name: (d?.name ?? b.defId) + (b.left > 0 ? `（在建，余${b.left}月）` : ''), x: b.x, y: b.y, w: bw, h: bh };
    }
  }
  for (const f of w.families) {
    if (inRect(tx, ty, f.home.x, f.home.y, 3, 3)) return { kind: 'family', id: f.id, name: f.name, x: f.home.x, y: f.home.y, w: 3, h: 3 };
  }
  for (const c of state.contracts ?? []) {
    const inv = w.investors.get(c.investorId);
    if (inv && c.status !== 'ended' && inRect(tx, ty, inv.plot.x, inv.plot.y, inv.plot.w, inv.plot.h)) {
      return { kind: 'building', id: `contract:${inv.id}`, name: inv.investor, x: inv.plot.x, y: inv.plot.y, w: inv.plot.w, h: inv.plot.h };
    }
  }
  for (const l of w.landmarks) {
    if (inRect(tx, ty, l.x, l.y, l.w, l.h)) return { kind: 'landmark', id: l.id, name: l.name, x: l.x, y: l.y, w: l.w, h: l.h };
  }
  return null;
}

export const flagOn = (state: GameState, key: string): boolean => (state.flags?.[key] ?? 0) > 0;
