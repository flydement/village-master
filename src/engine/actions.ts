import { answer, resolveReply } from './invitations';
import { socialBlocked, socialPerform } from './social';
import type { ActionDef, ActionInput, ActionResult, GameState } from './types';
import { CONTRACTORS } from './consts';
import { buildingDef, familyDef, investorDef } from './data';
import { addLog, clamp, rint, rnd, yearOf } from './util';
import { applyEffects, famState, pay } from './effects';
import { canBuild, startBuild } from './build';
import { acceptChance, resolveTerms, sign } from './invest';

const ok = (text: string): ActionResult => ({ ok: true, text });
const no = (text: string): ActionResult => ({ ok: false, text });

export function actionDefs(): ActionDef[] {
  return [
    { id: 'mediate', label: '调解', desc: '去一户人家，把邻里/家里的纠纷说开。成功率随调解经验涨。', cost: 1 },
    { id: 'visit', label: '走访', desc: '登门看看，独居老人、留守孩子、病人。带一袋米会更暖心（自掏腰包）。', cost: 1 },
    { id: 'approve_home', label: '批宅基地', desc: '批或驳回一户的建房申请。批了他高兴，旁人可能说闲话。', cost: 1 },
    { id: 'build', label: '建设', desc: '开会立项、选承包方、签字。', cost: 1 },
    { id: 'inspect', label: '工程检查', desc: '去工地看一圈，在建的工程质量会好一些。', cost: 1 },
    { id: 'meeting', label: '开会', desc: '村民代表会 / 公开账目 / 村规民约 / 监督小组。', cost: 1 },
    { id: 'negotiate', label: '招商谈判', desc: '和投资商坐到谈判桌上，租金、年限、用工、环保条款都能谈。', cost: 1 },
    { id: 'dibao_review', label: '低保评议', desc: '评低保和公益岗名单，每一份都有人在看。', cost: 1 },
    { id: 'run_project', label: '跑项目', desc: '去县里乡里争取补助。饭局人情是自己的开销。', cost: 1 },
    { id: 'festival', label: '办热闹', desc: '庙会、村晚、敬老宴、村 BA。花村里的钱，换人气。', cost: 1 },
    { id: 'repay', label: '退赔', desc: '把不该拿的退回去，风声会降，钱要出血。', cost: 1 },
    { id: 'confess', label: '坦白', desc: '主动向组织说明问题。受处分，但留在村里。', cost: 1 },
  ];
}

const FESTIVALS = {
  temple_fair: { cost: 8000, trust: 3, allMood: 3, eval: 0, clan: 2, label: '庙会' },
  village_gala: { cost: 6000, trust: 3, allMood: 2, eval: 1, clan: 0, label: '村晚' },
  elder_feast: { cost: 5000, trust: 2, allMood: 2, eval: 0, clan: 1, label: '敬老宴' },
  basketball: { cost: 3000, trust: 1, allMood: 1, eval: 0, clan: 0, label: '村 BA' },
} as const;

const isPoor = (id: string) => (familyDef(id)?.income ?? 99999) < 25000;

function validate(s: GameState, a: ActionInput): ActionResult | null {
  if (s.ending) return no('任期已经结束了。');
  if (s.energy < 1) return no('这个月的精力用完了。');
  const needFam = () => {
    if (!a.familyId) return no('要先选一户人家。');
    if (!famState(s, a.familyId)) return no('村里没有这户人家。');
    return null;
  };
  switch (a.id) {
    case 'invitation': return resolveReply(s, a) ? null : no('这条邀约已失效或村集体资金不足。');
    case 'social': { const why = socialBlocked(s, a.personId ?? '', a.socialChoice ?? ''); return why ? no(why) : null; }
    case 'mediate':
    case 'visit':
      return needFam();
    case 'approve_home': {
      const e = needFam();
      if (e) return e;
      if (!famState(s, a.familyId!)!.open.some((q) => q.kind === 'homestead')) return no('这户没有递宅基地申请。');
      return null;
    }
    case 'build': {
      if (!a.defId) return no('要选一项工程。');
      const def = buildingDef(a.defId);
      if (!def) return no('没有这种工程。');
      const ct = a.contractor ?? 'open';
      if (!(ct in CONTRACTORS)) return no('没有这个承包方。');
      const c = canBuild(s, a.defId, a.x ?? 0, a.y ?? 0, CONTRACTORS[ct].cost);
      return c.ok ? null : c;
    }
    case 'inspect': {
      const b = s.buildings.find((x) => x.uid === a.buildingUid);
      if (!b) return no('找不到这个工程。');
      if ((s.flags[`insp:${b.uid}`] ?? 0) >= 3) return no('这个工程已经查过好几遍了。');
      return null;
    }
    case 'meeting': {
      if (!a.topic) return no('要定个议题。');
      if (a.topic === 'village_rules' && s.flags.village_rules) return no('村规民约已经定过了。');
      if (a.topic === 'supervision') {
        if (s.flags.supervision) return no('监督小组已经成立了。');
        if (s.favor.clan < 40) return no('宗族那边不肯出人，监督小组组不起来。');
      }
      return null;
    }
    case 'negotiate': {
      const inv = a.investorId ? investorDef(a.investorId) : undefined;
      if (!inv) return no('没有这个投资商。');
      if (!s.offers.includes(inv.id)) return no('对方现在不在村里谈。');
      const t = resolveTerms(inv, a.terms);
      if (t.rentPerMu <= 0 || t.years < 1 || t.jobs < 0) return no('条件不对。');
      if (t.takeFee && !inv.gray) return no('对方没有这个意思。');
      return null;
    }
    case 'dibao_review': {
      const ids = a.dibaoIds ?? [];
      if (!ids.length) return no('名单是空的。');
      if (ids.some((id) => !famState(s, id))) return no('名单里有不认识的户。');
      if (new Set(ids).size !== ids.length) return no('名单里有重复的户。');
      const dib = ids.filter((id) => !famState(s, id)!.open.some((q) => q.kind === 'job')).length;
      if (dib > s.dibaoQuota) return no(`低保名额只有 ${s.dibaoQuota} 个。`);
      return null;
    }
    case 'run_project':
      return null;
    case 'festival': {
      const f = a.festival ? FESTIVALS[a.festival] : undefined;
      if (!f) return no('要选办什么热闹。');
      if (s.cash < f.cost) return no('村里拿不出这笔钱。');
      return null;
    }
    case 'repay':
      if (s.grayCount === 0 && s.private <= 0 && s.slip <= 0) return no('没什么可退的。');
      return null;
    case 'confess':
      if (s.flags.confessed) return no('已经坦白过了。');
      if (s.grayCount === 0 && s.slip < 10) return no('没什么可坦白的。');
      return null;
    default:
      return no('不认识这个行动。');
  }
}

export function checkAction(s: GameState, a: ActionInput): ActionResult {
  return validate(s, a) ?? ok('可以办。');
}

export function doAction(s: GameState, a: ActionInput): { state: GameState; result: ActionResult } {
  const bad = validate(s, a);
  if (bad) return { state: s, result: bad };
  const n = structuredClone(s);
  n.energy -= 1;
  const text = perform(n, a);
  addLog(n, 'action', text);
  return { state: n, result: ok(text) };
}

function perform(n: GameState, a: ActionInput): string {
  switch (a.id) {
    case 'invitation': return answer(n, a);
    case 'social': return socialPerform(n, a.personId!, a.socialChoice!);
    case 'mediate': {
      const f = famState(n, a.familyId!)!;
      const name = familyDef(f.id)?.name ?? '那户人家';
      const p = clamp(0.55 + n.exp.mediate * 0.004 + (n.origin === 'veteran' ? 0.1 : 0), 0.3, 0.95);
      const had = f.open.find((q) => q.kind === 'dispute');
      if (rnd(n) < p) {
        if (had) f.open = f.open.filter((q) => q !== had);
        f.mood = clamp(f.mood + (had ? 12 : 4));
        f.grudge = Math.max(0, f.grudge - 1);
        applyEffects(n, { trust: had ? 2 : 0, exp: { mediate: 2 } });
        return `你去${name}家把事说开了，两边都给了面子。`;
      }
      f.mood = clamp(f.mood - 3);
      applyEffects(n, { exp: { mediate: 1 } });
      return `你去${name}家劝了半天，没谈拢，两边都不太痛快。`;
    }
    case 'visit': {
      const f = famState(n, a.familyId!)!;
      const name = familyDef(f.id)?.name ?? '那户人家';
      f.visited = n.month;
      f.mood = clamp(f.mood + (a.gift ? 8 : 5));
      if (a.gift) n.savings -= 300;
      const before = f.open.length;
      f.open = f.open.filter((q) => !['care', 'medical', 'school'].includes(q.kind));
      if (f.open.length < before) {
        f.mood = clamp(f.mood + 5);
        pay(n, 800);
        applyEffects(n, { trust: 1 });
      }
      f.grudge = Math.max(0, f.grudge - (a.gift ? 1 : 0));
      applyEffects(n, { exp: { admin: 1 } });
      return `你去${name}家坐了坐${a.gift ? '，带了一袋米' : ''}。`;
    }
    case 'approve_home': {
      const f = famState(n, a.familyId!)!;
      const name = familyDef(f.id)?.name ?? '那户人家';
      f.open = f.open.filter((q) => q.kind !== 'homestead');
      if (a.approve) {
        const over = f.house >= 2;
        f.house = Math.min(3, f.house + 1) as 0 | 1 | 2 | 3;
        f.mood = clamp(f.mood + 15);
        applyEffects(n, { trust: 1, exp: { admin: 2 }, eval: over ? -2 : 0 });
        return over ? `批了${name}家的申请，可他家的院子已经够大了，有人嘀咕。` : `批了${name}家的宅基地。`;
      }
      f.mood = clamp(f.mood - 10);
      f.grudge++;
      applyEffects(n, { exp: { admin: 1 }, eval: 1 });
      return `驳回了${name}家的宅基地申请，他没吭声就走了。`;
    }
    case 'build': {
      const def = buildingDef(a.defId!)!;
      const b = startBuild(n, def, a.x ?? 0, a.y ?? 0, a.contractor ?? 'open');
      return `「${def.name}」立项，工期 ${b.left} 个月。`;
    }
    case 'inspect': {
      const b = n.buildings.find((x) => x.uid === a.buildingUid)!;
      const def = buildingDef(b.defId);
      n.flags[`insp:${b.uid}`] = (n.flags[`insp:${b.uid}`] ?? 0) + 1;
      if (b.left > 0) {
        b.quality = clamp(b.quality + (b.contractor === 'laohei' ? 12 : 8));
        applyEffects(n, { eval: 1, exp: { admin: 1 } });
        return `你去「${def?.name ?? '工地'}」看了一圈，当场指出几处毛病，让返工了。`;
      }
      applyEffects(n, { exp: { admin: 1 } });
      return `你把「${def?.name ?? '工程'}」又检查了一遍，${b.quality < 50 ? '问题不少，得记下来。' : '没什么大问题。'}`;
    }
    case 'meeting':
      return meeting(n, a.topic!);
    case 'negotiate': {
      const inv = investorDef(a.investorId!)!;
      const p = acceptChance(n, inv, a.terms);
      if (rnd(n) < p) {
        sign(n, inv, a.terms ?? {});
        applyEffects(n, { exp: { invest: 3 }, favor: { boss: 2 } });
        const t = resolveTerms(inv, a.terms);
        return `和${inv.investor}谈成了：租金 ${t.rentPerMu} 元/亩·年，${t.years} 年。`;
      }
      applyEffects(n, { exp: { invest: 1 } });
      if (p < 0.15) {
        n.flags[`refused:${inv.id}`] = 1;
        n.offers = n.offers.filter((x) => x !== inv.id);
        return `${inv.investor}看了看条件，起身走了。`;
      }
      return `${inv.investor}摇摇头：「这个条件我回去没法交代。」`;
    }
    case 'dibao_review':
      return dibaoReview(n, a.dibaoIds!);
    case 'run_project': {
      const y = yearOf(n.month);
      n.savings -= 800;
      const got = n.flags[`proj:${y}`] ?? 0;
      const p = clamp(0.35 + n.favor.town / 250 + n.eval / 400 + n.exp.admin * 0.003, 0.1, 0.85) * (got >= 2 ? 0.3 : 1);
      applyEffects(n, { favor: { town: 1 } });
      if (rnd(n) < p) {
        const amt = rint(n, 30, 90) * 1000;
        n.cash += amt;
        n.flags[`proj:${y}`] = got + 1;
        applyEffects(n, { eval: 2, exp: { admin: 2 } });
        return `在县里跑了几趟，争取到一笔补助 ${amt} 元。`;
      }
      return '在县里转了一天，人家说「再研究研究」。';
    }
    case 'festival': {
      const f = FESTIVALS[a.festival!];
      const y = yearOf(n.month);
      const key = `fest:${a.festival}:${y}`;
      const again = (n.flags[key] ?? 0) > 0;
      n.flags[key] = 1;
      pay(n, f.cost);
      const k = again ? 0.4 : 1;
      applyEffects(n, { trust: f.trust * k, eval: f.eval, allMood: f.allMood * k, favor: { clan: f.clan } });
      if (!again) n.flags.fest_count = (n.flags.fest_count ?? 0) + 1;
      return `办了场${f.label}，村里热闹了一回。`;
    }
    case 'repay': {
      const cost = Math.max(n.private, 20000);
      let left = cost;
      const fromPriv = Math.min(n.private, left);
      n.private -= fromPriv;
      left -= fromPriv;
      const fromSav = Math.max(0, Math.min(left, n.savings));
      n.savings -= fromSav;
      left -= fromSav;
      if (left > 0) pay(n, left);
      n.slip = clamp(n.slip - Math.min(25, 10 + cost / 5000));
      n.evidence.physical *= 0.7;
      n.evidence.witness *= 0.8;
      n.flags.repaid = (n.flags.repaid ?? 0) + 1;
      applyEffects(n, { eval: -2 });
      return `把不该拿的钱退了回去，一共 ${cost} 元。`;
    }
    case 'confess': {
      n.flags.confessed = 1;
      n.slip = Math.min(n.slip, 30);
      n.evidence = { physical: n.evidence.physical * 0.3, witness: n.evidence.witness * 0.3, gossip: n.evidence.gossip * 0.3 };
      n.private = 0;
      n.investigation = 0;
      applyEffects(n, { eval: -10, trust: -3 });
      return '你把事情原原本本说了，受了处分，但留在了村里。';
    }
  }
  return '';
}

function meeting(n: GameState, topic: NonNullable<ActionInput['topic']>): string {
  if (topic === 'open_books') {
    const cnt = n.flags.open_books ?? 0;
    n.flags.open_books = cnt + 1;
    const cloudy = n.evidence.physical >= 20;
    n.slip = clamp(n.slip - (cloudy ? 1 : 4));
    applyEffects(n, { trust: 3 / (1 + cnt * 0.3), eval: 2 / (1 + cnt * 0.3), exp: { admin: 1 } });
    return '把这个月的账贴到了公告栏上，村里人围着看了半天。';
  }
  if (topic === 'village_rules') {
    n.flags.village_rules = 1;
    applyEffects(n, { trust: 2, eval: 2, exp: { admin: 2 }, allMood: 1 });
    return '村民会议通过了村规民约，门前三包、河道禁倒垃圾写进了纸。';
  }
  if (topic === 'supervision') {
    n.flags.supervision = 1;
    applyEffects(n, { trust: 2, eval: 1, favor: { clan: 2 }, exp: { admin: 1 } });
    return '陈三公和林家人一起坐到了账本前，村民监督小组成立了。';
  }
  applyEffects(n, { trust: 2, allMood: 1, exp: { admin: 1 } });
  return '村民代表会开了半天，大事小事都过了一遍。';
}

function dibaoReview(n: GameState, ids: string[]): string {
  const listed = new Set(ids);
  let dibao = 0;
  let jobs = 0;
  for (const f of n.families) {
    const inList = listed.has(f.id);
    const reqJob = f.open.find((q) => q.kind === 'job');
    const reqDib = f.open.find((q) => q.kind === 'dibao');
    if (inList) {
      if (reqJob && (n.families.filter((x) => x.job).length < n.jobQuota)) {
        f.job = true;
        f.open = f.open.filter((q) => q !== reqJob);
        f.mood = clamp(f.mood + 12);
        jobs++;
      } else {
        if (!f.dibao) dibao++;
        f.dibao = true;
        f.open = f.open.filter((q) => q.kind !== 'dibao');
        f.mood = clamp(f.mood + (reqDib ? 15 : 8));
        f.grudge = Math.max(0, f.grudge - 1);
        if (!isPoor(f.id) && !reqDib && !n.flags[`dibao_g:${f.id}`]) {
          n.flags[`dibao_g:${f.id}`] = 1;
          n.grayCount++;
          applyEffects(n, { slip: 5, favor: { clan: 3 }, evidence: { witness: 2, gossip: 2 } });
          addLog(n, 'gray', '低保名单里有人本不该在里面。');
        }
      }
    } else {
      if (f.dibao) {
        f.dibao = false;
        f.mood = clamp(f.mood - 10);
      }
      if (reqDib) {
        f.mood = clamp(f.mood - 8);
        f.grudge++;
      }
    }
  }
  applyEffects(n, { exp: { admin: 2 }, eval: 1 });
  return `评议定下了名单：低保新增 ${dibao} 户${jobs ? `，公益岗 ${jobs} 个` : ''}。`;
}


