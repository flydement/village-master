// 数据访问层：真实数据未就绪（空数组）时，开发模式下回退到 devState 的假数据，方便看界面。
import { FAMILIES } from '../data/families';
import { PEOPLE } from '../data/people';
import { BUILDINGS } from '../data/buildings';
import { INVESTORS } from '../data/investors';
import { ENDINGS } from '../data/endings';
import { EVENT_BY_ID } from '../data/events';
import { CHAT_LINES, ORIGINS, RUMORS } from '../data/text';
import { LANDMARKS } from '../data/map';
import type { BuildingDef, EndingDef, EventCard, FamilyDef, InvestorDef, PersonDef } from '../engine/types';
import { DEV_BUILDINGS, DEV_EVENTS, DEV_FAMILIES, DEV_INVESTORS, DEV_PEOPLE, useRealFamilies } from './devState';

const dev = import.meta.env.DEV;
export const FAMS: FamilyDef[] = FAMILIES.length || !dev ? FAMILIES : DEV_FAMILIES;
if (FAMILIES.length) useRealFamilies(FAMILIES);
export const PEOPLE_LIST: PersonDef[] = PEOPLE.length || !dev ? PEOPLE : DEV_PEOPLE;
export const BLDGS: BuildingDef[] = BUILDINGS.length || !dev ? BUILDINGS : DEV_BUILDINGS;
export const INVS: InvestorDef[] = INVESTORS.length || !dev ? INVESTORS : DEV_INVESTORS;
export const ENDING_LIST: EndingDef[] = ENDINGS;
export { CHAT_LINES, ORIGINS, RUMORS, LANDMARKS };

export const FAMILY_BY_ID: Record<string, FamilyDef> = Object.fromEntries(FAMS.map((f) => [f.id, f]));
export const PEOPLE_BY_ID: Record<string, PersonDef> = Object.fromEntries(PEOPLE_LIST.map((p) => [p.id, p]));
export const BUILDING_BY_ID: Record<string, BuildingDef> = Object.fromEntries(BLDGS.map((b) => [b.id, b]));
export const INVESTOR_BY_ID: Record<string, InvestorDef> = Object.fromEntries(INVS.map((b) => [b.id, b]));
export function eventById(id: string): EventCard | undefined {
  return EVENT_BY_ID[id] ?? DEV_EVENTS.find((e) => e.id === id);
}
export function nameOf(id: string): string {
  return FAMILY_BY_ID[id]?.name ?? PEOPLE_BY_ID[id]?.name ?? (id === 'chief' ? '你' : id);
}
