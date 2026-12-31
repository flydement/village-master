import type { GameState } from './types';
import { MAP_H, MAP_W } from './types';
import { SAVE_VERSION } from './consts';
import { D } from './data';
import { blankState } from './state';

export const SAVE_KEY = 'cunzhang.save.v1';

export function serialize(s: GameState): string {
  return JSON.stringify({ ...s, version: SAVE_VERSION });
}

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);

/**
 * 读档并迁移；坏档返回 null。
 * 迁移方式：以同种子/出身的新档为底，把存档里的字段盖上去，缺的字段用默认值补齐（旧档不丢进度、无 undefined）。
 */
export function deserialize(raw: string): GameState | null {
  let o: unknown;
  try {
    o = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isObj(o)) return null;
  const ver = typeof o.version === 'number' ? o.version : 0;
  if (ver > SAVE_VERSION) return null; // 来自更新版本的存档，不敢读
  if (typeof o.month !== 'number' || o.month < 1 || o.month > 60) return null;
  const base = blankState({
    seed: typeof o.seed === 'number' ? o.seed : 1,
    origin: (['returnee', 'veteran', 'local'] as const).includes(o.origin as never) ? (o.origin as GameState['origin']) : 'local',
    difficulty: (['easy', 'normal', 'hard'] as const).includes(o.difficulty as never) ? (o.difficulty as GameState['difficulty']) : 'normal',
    chiefName: typeof o.chiefName === 'string' ? o.chiefName : '村长',
    gender: o.gender === 'f' ? 'f' : 'm',
  });
  const out: Record<string, unknown> = { ...base };
  for (const k of Object.keys(base) as Array<keyof GameState>) {
    const v = o[k];
    if (v === undefined || v === null) {
      if (k === 'ending' && v === null) out.ending = null;
      continue;
    }
    const b = base[k];
    if (Array.isArray(b) ? Array.isArray(v) : isObj(b) ? isObj(v) : typeof v === typeof b) out[k] = v;
  }
  const s = out as unknown as GameState;
  // 嵌套对象补默认
  s.favor = { ...base.favor, ...(isObj(o.favor) ? (o.favor as object) : {}) };
  s.exp = { ...base.exp, ...(isObj(o.exp) ? (o.exp as object) : {}) };
  s.evidence = { ...base.evidence, ...(isObj(o.evidence) ? (o.evidence as object) : {}) };
  if (!Array.isArray(s.map) || s.map.length !== MAP_W * MAP_H) s.map = base.map;
  // 户：补上新增的户，丢掉不认识的字段缺失
  const have = new Map((Array.isArray(o.families) ? (o.families as GameState['families']) : []).map((f) => [f.id, f]));
  s.families = D().families.length
    ? base.families.map((b) => ({ ...b, ...(have.get(b.id) ?? {}), open: Array.isArray(have.get(b.id)?.open) ? have.get(b.id)!.open : [] }))
    : (Array.from(have.values()).map((f) => ({ ...base.families[0], ...f })) as GameState['families']).filter((f) => f && f.id);
  const contacts: NonNullable<GameState['personContacts']> = {};
  if (isObj(o.personContacts)) for (const [id, value] of Object.entries(o.personContacts)) {
    if (['__proto__','constructor','prototype'].includes(id) || !/^[a-z0-9_-]{1,64}$/.test(id) || !isObj(value) || typeof value.months !== 'number' || typeof value.lastMonth !== 'number' || !Number.isInteger(value.months) || !Number.isInteger(value.lastMonth) || value.months < 1 || value.lastMonth < value.months || value.lastMonth > s.month) continue;
    contacts[id] = { months: value.months, lastMonth: value.lastMonth };
  }
  s.personContacts = contacts;
  s.version = SAVE_VERSION;
  return s;
}
