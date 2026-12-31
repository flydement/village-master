// 事件卡校验器（scripts/check.ts 与测试共用）
import type { EventCard } from './types';

export const ART_IDS = ['meeting', 'ribbon', 'signing', 'flood', 'livestream', 'seal', 'gala', 'dividend', 'epilogue', 'harvest', 'drought', 'snow', 'reporter', 'funeral', 'wedding', 'construction', 'pigfarm', 'solar', 'school', 'oldstreet'];
export const PERSON_IDS = ['chief', 'laozhou', 'deshun', 'chensangong', 'akai', 'qishen', 'laolai', 'lilaoshi', 'zhaofu', 'laohei', 'wangzong', 'xiaoman', 'lanjie'];
export const BUILDING_IDS = ['village_road', 'home_paths', 'street_lights', 'canal', 'pond_dredge', 'levee', 'well', 'school_reno', 'kindergarten', 'clinic_reno', 'culture_square', 'stage', 'toilet', 'garbage_house', 'sewage_pool', 'bus_stop', 'bridge', 'elder_canteen', 'notice_board', 'greenhouse', 'orchard', 'cold_storage', 'express_point', 'live_room', 'machine_shed', 'kiln_reuse', 'fish_upgrade', 'processing', 'homestay', 'arch', 'viewpoint', 'mural', 'history_hall'];
const EFFECT_KEYS = ['cash', 'debt', 'trust', 'eval', 'slip', 'private', 'savings', 'favor', 'exp', 'quality', 'families', 'allMood', 'residents', 'students', 'energy', 'setFlags', 'clearFlags', 'evidence'];
const CATS = ['request', 'dispute', 'official', 'invest', 'disaster', 'media', 'social', 'affairs', 'gray'];

export interface ValidateCtx {
  artIds?: string[];
  actorIds?: string[]; // 人物 + 户 id
  buildingIds?: string[];
}
export interface Issue { level: 'error' | 'warn'; id: string; msg: string }

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);

export function validateEffects(e: unknown, where: string, id: string, ctx: ValidateCtx, out: Issue[]): void {
  const err = (msg: string): void => { out.push({ level: 'error', id, msg: `${where}: ${msg}` }); };
  if (!isObj(e)) return err('effects 不是对象');
  for (const k of Object.keys(e)) {
    if (!EFFECT_KEYS.includes(k)) err(`未知 effects 字段 ${k}`);
    const v = e[k];
    if (['cash', 'debt', 'trust', 'eval', 'slip', 'private', 'savings', 'quality', 'allMood', 'residents', 'students', 'energy'].includes(k) && (typeof v !== 'number' || !Number.isFinite(v))) err(`${k} 必须是数字`);
    if (k === 'favor' && (!isObj(v) || Object.keys(v).some((x) => !['town', 'boss', 'clan'].includes(x)))) err('favor 只能含 town/boss/clan');
    if (k === 'exp' && (!isObj(v) || Object.keys(v).some((x) => !['mediate', 'invest', 'operate', 'admin'].includes(x)))) err('exp 只能含 mediate/invest/operate/admin');
    if (k === 'evidence' && (!isObj(v) || Object.keys(v).some((x) => !['physical', 'witness', 'gossip'].includes(x)))) err('evidence 只能含 physical/witness/gossip');
    if ((k === 'setFlags' || k === 'clearFlags') && (!Array.isArray(v) || v.some((x) => typeof x !== 'string'))) err(`${k} 必须是字符串数组`);
    if (k === 'families') {
      if (!Array.isArray(v)) err('families 必须是数组');
      else for (const f of v as Array<{ id?: string; mood?: number }>) {
        if (typeof f?.id !== 'string' || typeof f?.mood !== 'number') err('families 项需要 id 与 mood');
        else if (ctx.actorIds && !ctx.actorIds.includes(f.id)) err(`families 引用了不存在的户 ${f.id}`);
      }
    }
  }
}

export function validateEvents(events: EventCard[], ctx: ValidateCtx = {}, allIds: string[] = events.map((e) => e.id)): Issue[] {
  const out: Issue[] = [];
  const art = ctx.artIds ?? ART_IDS;
  const seen = new Set<string>();
  for (const ev of events) {
    const id = ev?.id ?? '(无 id)';
    const err = (msg: string): void => { out.push({ level: 'error', id, msg }); };
    const warn = (msg: string): void => { out.push({ level: 'warn', id, msg }); };
    if (!ev.id || typeof ev.id !== 'string') err('缺 id');
    if (seen.has(ev.id)) err('id 重复');
    seen.add(ev.id);
    if (!CATS.includes(ev.category)) err(`category 非法: ${ev.category}`);
    if (!Array.isArray(ev.monthRange) || ev.monthRange.length !== 2 || ev.monthRange[0] < 1 || ev.monthRange[1] > 60 || ev.monthRange[0] > ev.monthRange[1]) err('monthRange 非法（需 1..60 且 a<=b）');
    if (ev.months && (!Array.isArray(ev.months) || ev.months.some((m) => m < 1 || m > 12))) err('months 须在 1..12');
    if (!ev.title) err('缺 title');
    if (!ev.text) err('缺 text');
    if (ev.when && typeof ev.when !== 'function') err('when 不是函数');
    if (ev.art && !art.includes(ev.art)) err(`art 未知: ${ev.art}`);
    if (ev.actor && ctx.actorIds && !ctx.actorIds.includes(ev.actor)) err(`actor 未知: ${ev.actor}`);
    if (ev.building && !(ctx.buildingIds ?? BUILDING_IDS).includes(ev.building)) err(`building 未知: ${ev.building}`);
    if (!Array.isArray(ev.options) || ev.options.length < 2 || ev.options.length > 4) {
      err('选项须 2..4 个');
      continue;
    }
    ev.options.forEach((o, i) => {
      const w = `选项${i + 1}`;
      if (!o.label) err(`${w} 缺 label`);
      if (!o.result) err(`${w} 缺 result`);
      validateEffects(o.effects, w, id, ctx, out);
      if (o.gray && !((o.effects?.slip ?? 0) > 0 || o.delayed)) err(`${w} 是灰色选项，必须 slip>0 或带 delayed`);
      if (o.gray && !o.hint) warn(`${w} 灰色选项建议写 hint`);
      if (!o.gray && (o.effects?.slip ?? 0) > 0) warn(`${w} slip>0 但没标 gray`);
      if (o.require && typeof o.require !== 'function') err(`${w} require 不是函数`);
      if (o.delayed) {
        if (!(o.delayed.months >= 1)) err(`${w} delayed.months 须 >=1`);
        if (!o.delayed.text) err(`${w} delayed 缺 text`);
        validateEffects(o.delayed.effects, `${w}.delayed`, id, ctx, out);
        if (o.delayed.eventId && !allIds.includes(o.delayed.eventId)) err(`${w} delayed.eventId 不存在: ${o.delayed.eventId}`);
      }
    });
  }
  return out;
}
