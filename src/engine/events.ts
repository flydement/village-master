import type { EventCard, EventOption, GameState } from './types';
import { C, REQUEST_LABEL } from './consts';
import { D, dataEvent, familyDef } from './data';
import { addLog, moyOf, rnd } from './util';
import { applyEffects, famState, grayEvidence, normalizeCash } from './effects';

// ---------------- 引擎自带事件（数据线没写也能转起来） ----------------
const NOTICE: EventCard = {
  id: 'sys_notice',
  category: 'affairs',
  monthRange: [1, 60],
  title: '平常的一个月',
  text: '这个月没有大事。兰姐的小卖部里闲话照旧，谁家的鸡又跑到别人菜地里去了。你可以出去走走，也可以在村部把账理一理。',
  options: [
    { label: '到各家转转，听听话', effects: { allMood: 1, exp: { mediate: 1 } }, result: '走了几家，坐了坐，喝了几口茶。' },
    { label: '留在村部把账理一理', effects: { eval: 1, exp: { admin: 1 } }, result: '账本合上的时候，天已经黑了。' },
  ],
};
const TALK: EventCard = {
  id: 'sys_talk',
  category: 'official',
  monthRange: [1, 60],
  title: '有人跟你「提个醒」',
  text: '德顺叔把茶杯推到你面前，说得很慢：「最近村里有些话，你自己心里要有数。」',
  actor: 'deshun',
  options: [
    { label: '记在心里，往后收敛些', effects: { slip: -4 }, result: '你点点头，没再多说。' },
    { label: '笑笑，当没听见', effects: { evidence: { gossip: 2 } }, result: '德顺叔叹了口气，没再劝。' },
    { label: '请他一起把近期的账理一遍', effects: { slip: -6, exp: { admin: 1 } }, result: '两个人对着账本，一页一页翻到半夜。' },
  ],
};
const RING: EventCard = {
  id: 'sys_ring',
  category: 'gray',
  monthRange: [1, 60],
  title: '镇上来人了',
  text: '赵副镇长的电话打进来，语气比平时淡：「有人反映了点情况，你到镇上来一趟，把材料带上。」',
  actor: 'zhaofu',
  options: [
    { label: '带着账本去说明情况', effects: { eval: -1 }, result: '你在镇上坐了一下午，把能说的都说了。' },
    { label: '先托人问问是什么情况', effects: { slip: 3 }, gray: true, hint: '风声 +', result: '托的人说「先别慌」，可你怎么也放不下心。' },
  ],
};

function reqCard(famId: string, kind: string): EventCard {
  const def = familyDef(famId);
  const who = def ? `${def.name}` : '村里一户人家';
  return {
    id: `sys_req:${famId}:${kind}`,
    category: 'request',
    monthRange: [1, 60],
    title: `${who}登门`,
    text: `${who}一早就来了，${REQUEST_LABEL[kind] ?? '有件事想请你拿个主意'}。`,
    actor: famId,
    options: [
      { label: '当场应下，想办法办', effects: { cash: -1500, trust: 1, exp: { admin: 1 }, families: [{ id: famId, mood: 8 }] }, result: '你在本子上记下，当天就去跑了。' },
      { label: '先记下，过阵子再说', effects: { families: [{ id: famId, mood: -1 }] }, result: '对方点点头，说「那我等你信儿」。' },
      { label: '把难处讲清楚，这事办不了', effects: { trust: -1, families: [{ id: famId, mood: -6 }] }, result: '对方沉着脸走了。' },
    ],
  };
}

/** 事件 id → 卡（数据线 + 引擎自带） */
export function getEvent(id: string): EventCard | undefined {
  if (id === 'sys_notice') return NOTICE;
  if (id === 'sys_talk') return TALK;
  if (id === 'sys_ring') return RING;
  if (id.startsWith('sys_req:')) {
    const [, fid, kind] = id.split(':');
    return reqCard(fid, kind);
  }
  return dataEvent(id);
}

export function currentEvent(s: GameState): EventCard | null {
  return s.queue.length ? getEvent(s.queue[0]) ?? null : null;
}

// ---------------- 抽卡 ----------------
function whenOk(ev: EventCard, s: GameState): boolean {
  if (!ev.when) return true;
  try {
    return !!ev.when(s);
  } catch {
    return false;
  }
}
function eligible(ev: EventCard, s: GameState): boolean {
  const moy = moyOf(s.month);
  if (s.month < ev.monthRange[0] || s.month > ev.monthRange[1]) return false;
  if (ev.months && ev.months.length && !ev.months.includes(moy)) return false;
  if ((ev.once ?? true) && s.seen.includes(ev.id)) return false;
  if (s.queue.includes(ev.id)) return false;
  return whenOk(ev, s);
}

function weightedPick(n: GameState, items: Array<{ ev: EventCard; w: number }>): number {
  const total = items.reduce((a, b) => a + b.w, 0);
  if (total <= 0) return -1;
  let r = rnd(n) * total;
  for (let i = 0; i < items.length; i++) {
    r -= items[i].w;
    if (r <= 0) return i;
  }
  return items.length - 1;
}

function enqueue(n: GameState, id: string): void {
  n.queue.push(id);
  if (!n.seen.includes(id)) n.seen.push(id);
}

function referencedByDelayed(): Set<string> {
  const set = new Set<string>();
  for (const e of D().events) for (const o of e.options) if (o.delayed?.eventId) set.add(o.delayed.eventId);
  return set;
}

/** 在 n.month 已经是新月份时调用：到期 delayed、谈话/响、随机抽卡、补诉求 */
export function drawMonthEvents(n: GameState): { fresh: number } {
  n.queue = [];
  const reserved: string[] = [];

  // 1. 到期的 delayed
  const due = n.delayed.filter((d) => d.month <= n.month);
  n.delayed = n.delayed.filter((d) => d.month > n.month);
  for (const d of due) {
    applyEffects(n, d.effects);
    addLog(n, 'gray', d.text);
    if (d.effects.slip && d.effects.slip > 0) grayEvidence(n, d.effects.slip);
    if (d.eventId && getEvent(d.eventId)) reserved.push(d.eventId);
  }

  // 2. 谈话提醒（≥50）与「响」（≥75）
  if (n.slip >= C.SLIP_TALK && n.flags[`talk:${n.month}`] === undefined) {
    n.flags[`talk:${n.month}`] = 1;
    reserved.push('sys_talk');
  }
  if (n.slip >= C.SLIP_RING && rnd(n) < C.RING_P) {
    ring(n, reserved);
  }

  // 3. 随机抽卡
  const w = C.EVENT_COUNT_WEIGHTS;
  const r = rnd(n);
  const target = r < w[0] ? 1 : r < w[0] + w[1] ? 2 : 3;
  const need = Math.max(0, target - reserved.length);
  for (const id of reserved) enqueue(n, id);

  const cats: Record<string, number> = {};
  let drawn = 0;
  const pool = D().events.filter((e) => !e.id.startsWith('gray_') && eligible(e, n));
  for (let i = 0; i < need && pool.length; i++) {
    const items = pool.map((ev) => ({ ev, w: Math.max(0, ev.weight ?? 1) * Math.pow(0.5, cats[ev.category] ?? 0) }));
    const k = weightedPick(n, items);
    if (k < 0) break;
    const ev = pool.splice(k, 1)[0];
    cats[ev.category] = (cats[ev.category] ?? 0) + 1;
    enqueue(n, ev.id);
    drawn++;
  }
  n.silentMonths = drawn + reserved.length === 0 ? n.silentMonths + 1 : 0;

  // 4. 保底：一件都没有就补一张诉求，没诉求补通知
  if (n.queue.length === 0) {
    let id = 'sys_notice';
    const cand: Array<[string, string]> = [];
    for (const f of n.families) for (const q of f.open) cand.push([f.id, q.kind]);
    if (cand.length) {
      const c = cand[Math.floor(rnd(n) * cand.length)];
      id = `sys_req:${c[0]}:${c[1]}`;
    }
    n.queue.push(id);
  }
  return { fresh: n.queue.length };
}

function ring(n: GameState, reserved: string[]): void {
  applyEffects(n, { trust: C.RING_TRUST, eval: C.RING_EVAL, evidence: { witness: 3 } });
  n.investigation = Math.min(3, n.investigation + 1);
  n.flags.rings = (n.flags.rings ?? 0) + 1;
  addLog(n, 'gray', '风声传到了镇上：有人反映了情况，你被叫去说明。');
  const refd = referencedByDelayed();
  const gray = D().events.filter((e) => e.id.startsWith('gray_') && !refd.has(e.id) && eligible(e, n));
  if (gray.length) reserved.push(gray[Math.floor(rnd(n) * gray.length)].id);
  else reserved.push('sys_ring');
}

// ---------------- 选项 ----------------
export function optionEnabled(s: GameState, i: number): boolean {
  const ev = currentEvent(s);
  if (!ev) return false;
  const o = ev.options[i];
  if (!o) return false;
  if (!o.require) return true;
  try {
    return !!o.require(s);
  } catch {
    return false;
  }
}

export function chooseOption(s: GameState, i: number): { state: GameState; result: string } {
  const ev = currentEvent(s);
  const o: EventOption | undefined = ev?.options[i];
  if (!ev || !o || !optionEnabled(s, i)) return { state: s, result: '' };
  const n = structuredClone(s);
  n.queue.shift();
  n.flags[`opt:${ev.id}`] = i + 1;
  if (!n.seen.includes(ev.id)) n.seen.push(ev.id);

  const wasConfessed = !!n.flags.confessed;
  applyEffects(n, o.effects, { building: ev.building });
  if (!wasConfessed && n.flags.confessed) {
    // 事件直接 setFlags:['confessed'] 时，补上坦白的清算
    n.slip = Math.min(n.slip, 30);
    for (const k of ['physical', 'witness', 'gossip'] as const) n.evidence[k] *= 0.3;
    n.private = 0;
    n.investigation = 0;
  }
  if (o.gray) {
    n.grayCount++;
    const sl = o.effects.slip ?? 0;
    if (!o.effects.evidence && sl > 0) grayEvidence(n, sl, (o.effects.private ?? 0) > 0 ? 3 : 0);
    addLog(n, 'gray', `${ev.title}：${o.result}`);
  } else {
    addLog(n, 'event', `${ev.title}：${o.result}`);
  }
  if (o.delayed) {
    n.delayed.push({ month: n.month + Math.max(1, o.delayed.months), text: o.delayed.text, effects: o.delayed.effects, eventId: o.delayed.eventId });
  }
  // 引擎自带诉求卡：办/拒 → 诉求了结
  if (ev.id.startsWith('sys_req:')) {
    const [, fid, kind] = ev.id.split(':');
    const f = famState(n, fid);
    if (f && i !== 1) {
      f.open = f.open.filter((q) => q.kind !== kind);
      if (i === 2) f.grudge++;
    }
  }
  normalizeCash(n);
  return { state: n, result: o.result };
}

