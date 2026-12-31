import type { ActionInput, Effects, GameState } from './types';
import { applyEffects, grayEvidence } from './effects';

interface Invitation {
  id: string;
  month: number;
  sender: string;
  title: string;
  offer: string;
  demand: string;
  benefit: string;
  reward: Effects;
  loss: number;
  risk: number;
  fallout: string;
}

export const invitations: Invitation[] = [
  {
    id: 'gravel', month: 1, sender: '老黑 · 包工头', title: '现金贿赂 · 茶叶盒',
    offer: '“柜子上那盒茶，底下压了一万二。下回村里补路，砂石料就别再问别人家的价了。”',
    demand: '“料已经拉到村口了，比市价多出来的八千，你给签了吧。”',
    benefit: '私房钱 +12,000', reward: { private: 12000 }, risk: 14, loss: 8000,
    fallout: '两张相差八千元的报价单被贴到了村口。'
  },
  {
    id: 'inn', month: 1, sender: '沈岚 · 民宿经营者，34 岁', title: '性贿赂 · 留宿邀请',
    offer: '“我想独家承办村里的接待。你要肯答应，今晚就留下来吧。”她把房卡推了过来，等你表态。',
    demand: '“说好的独家接待呢？其他几家还在等评选。你今晚就把预付款签了吧。”',
    benefit: '老板人脉 +8', reward: { favor: { boss: 8 } }, risk: 18, loss: 6000,
    fallout: '落选的经营户联名质疑接待安排，要求公开评选记录。'
  },
  {
    id: 'dinner', month: 2, sender: '王总 · 投资人', title: '宴请 · 主桌留了位',
    offer: '“今晚几位老板都在，来认识一下？回头考察团的餐费就让村里一起结了。”',
    demand: '“饭店来催了，四千六的单子给你送去。都是那晚的熟人，别让我难做。”',
    benefit: '老板人脉 +12', reward: { favor: { boss: 12 } }, risk: 8, loss: 4600,
    fallout: '账单上写着二十人用餐，考察团签到簿上却只有六个人。'
  },
  {
    id: 'job', month: 3, sender: '周经理 · 劳务公司', title: '人情贿赂 · 空挂的岗位',
    offer: '“你家属挂个顾问名，首月工资三千，不必来上班。村里的保洁合同，帮我说句话。”',
    demand: '“保洁费里再加一笔管理费吧。你家那份顾问工资，我们也得有个来处。”',
    benefit: '家计 +3,000', reward: { savings: 3000 }, risk: 12, loss: 9000,
    fallout: '保洁员发现管理费涨了，村长家属的名字也出现在工资表上。'
  },
];

export type Reply = 'decline' | 'report' | 'accept' | 'disclose' | 'comply' | 'ignored';
export const outcomes: Record<Reply, string> = {
  decline: '已婉拒，合作仍按公开程序进行。',
  report: '已拒绝并向镇里报备，德顺叔收下了登记表。',
  accept: '你接受了交易。对方下个月会来兑现条件。',
  disclose: '你主动说明了经过，退出审批。镇里记下了这次违纪，原有证据仍在。',
  comply: '你签了字，村集体承担了这笔开支。',
  ignored: '你没有回复。对方将往来消息转给了村民代表。',
};
const codes: Reply[] = ['decline','report','accept','disclose','comply','ignored'];
const key = (inv: Invitation) => 'invite:' + inv.id;
export function history(s: GameState, inv: Invitation) {
  const k = key(inv);
  const reply: Reply | undefined = codes[s.flags[k] - 1];
  const month = s.flags[k + ':month'];
  const due = reply === 'accept' && s.month > month;
  return { reply, month, due, pending: s.month >= inv.month && (!reply || due) };
}

export function replies(s: GameState, inv: Invitation) {
  const { pending, due } = history(s, inv);
  const list: { id: Reply; label: string; effects: Effects }[] = [];
  if (!pending) return list;
  if (due) {
    list.push(
      { id: 'disclose', label: '主动说明并回避审批 · 上级分 −3，风声 −5', effects: { eval: -3, slip: -5 } },
      { id: 'comply', label: '兑现承诺 · 集体支出 ' + inv.loss.toLocaleString('zh-CN') + '，民心 −5，风声上升', effects: { cash: -inv.loss, trust: -5, slip: 14, allMood: -2 } }
    );
  } else {
    list.push(
      { id: 'decline', label: '婉拒，按规矩办 · 行政经验 +1', effects: { exp: { admin: 1 } } },
      { id: 'report', label: '拒绝并报备 · 民心 +2，老板人脉 −3', effects: { trust: 2, favor: { boss: -3 } } }
    );
    if (s.month < 60) list.push({ id: 'accept', label: '接受交易 · ' + inv.benefit + '，风声上升', effects: { ...inv.reward, slip: inv.risk } });
  }
  return list;
}

export function resolveReply(s: GameState, a: ActionInput) {
  const inv = invitations.find(i => i.id === a.invitationId);
  if (!inv) return;
  const option = replies(s, inv).find(o => o.id === a.reply);
  if (!option || (option.effects.cash && s.cash < -option.effects.cash)) return;
  return { inv, option };
}

function record(s: GameState, inv: Invitation, reply: Reply) {
  s.flags[key(inv)] = codes.indexOf(reply) + 1;
  s.flags[key(inv) + ':month'] = s.month;
}

export function answer(s: GameState, a: ActionInput) {
  const { inv, option } = resolveReply(s, a)!;
  const gray = option.id === 'accept' || option.id === 'comply';
  applyEffects(s, option.effects);
  if (gray) {
    s.grayCount++;
    grayEvidence(s, option.effects.slip!, inv.id === 'gravel' ? 3 : 0);
  }
  const route = gray ? 'social:route:gray' : 'social:route:public';
  s.flags[route] = (s.flags[route] ?? 0) + 1;
  record(s, inv, option.id);
  return '【私信】' + inv.title + ' · ' + outcomes[option.id] + (option.id === 'comply' ? inv.fallout : '');
}

export function settleInvitations(s: GameState, notes: string[]) {
  for (const inv of invitations) {
    const { due, reply } = history(s, inv);
    if (due) {
      applyEffects(s, { trust: -3, slip: 10, evidence: { witness: 5, gossip: 5 } });
      record(s, inv, 'ignored');
      notes.push(inv.title + ' · ' + outcomes.ignored + '民心下降，风声上升。');
    } else if (reply === 'accept') notes.push(inv.sender + '下月将来找你，请留意手机私信。');
  }
}
