// 引擎的数据入口。默认读 src/data/*；测试/模拟可用 setData 注入假数据。
import type { BuildingDef, EndingDef, EventCard, FamilyDef, InvestorDef, MapTile, PersonDef, SlipTier } from './types';
import { FAMILIES } from '../data/families';
import { PEOPLE } from '../data/people';
import { BUILDINGS } from '../data/buildings';
import { INVESTORS } from '../data/investors';
import { baseMap, LANDMARKS } from '../data/map';
import { ENDINGS } from '../data/endings';
import { RUMORS, SLIP_LABELS } from '../data/text';
import { EVENTS } from '../data/events';

export interface GameData {
  families: FamilyDef[];
  people: PersonDef[];
  buildings: BuildingDef[];
  investors: InvestorDef[];
  events: EventCard[];
  endings: EndingDef[];
  rumors: Record<SlipTier, string[]>;
  slipLabels: Record<SlipTier, string>;
  makeMap: () => MapTile[];
  landmarks: Array<{ id: string; name: string; x: number; y: number; w: number; h: number }>;
}

const real = (): GameData => ({
  families: FAMILIES,
  people: PEOPLE,
  buildings: BUILDINGS,
  investors: INVESTORS,
  events: EVENTS,
  endings: ENDINGS,
  rumors: RUMORS,
  slipLabels: SLIP_LABELS,
  makeMap: baseMap,
  landmarks: LANDMARKS,
});

let override: Partial<GameData> | null = null;
/** 注入假数据（传 null 恢复真实数据） */
export function setData(d: Partial<GameData> | null): void {
  override = d;
}
let realCache: GameData | null = null;
let merged: { ov: Partial<GameData>; data: GameData } | null = null;
export function D(): GameData {
  realCache ??= real();
  if (!override) return realCache;
  if (!merged || merged.ov !== override) merged = { ov: override, data: { ...realCache, ...override } };
  return merged.data;
}

const idxCache = new WeakMap<object, Map<string, unknown>>();
function index<T extends { id: string }>(arr: T[]): Map<string, T> {
  let m = idxCache.get(arr) as Map<string, T> | undefined;
  if (!m || m.size !== arr.length) {
    m = new Map(arr.map((x) => [x.id, x]));
    idxCache.set(arr, m);
  }
  return m;
}
export const familyDef = (id: string) => index(D().families).get(id);
export const buildingDef = (id: string) => index(D().buildings).get(id);
export const investorDef = (id: string) => index(D().investors).get(id);
export const personDef = (id: string) => index(D().people).get(id);
export const dataEvent = (id: string) => index(D().events).get(id);
