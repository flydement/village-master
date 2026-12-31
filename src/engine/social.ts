import type { Effects, GameState } from './types';
import { FAMILIES } from '../data/families';
import { PEOPLE } from '../data/people';
import { applyEffects, grayEvidence } from './effects';

// These characters are adults in their authored biographies. Orientation is left to the player.
export const RELATIONSHIP_PROFILES: Record<string, { threshold: number; boundary: string }> = {
  lanjie: { threshold: 6, boundary: '我在意真心，也在意旁人的眼光。' },
  lin_qiaoyun: { threshold: 8, boundary: '我有自己的家庭，任何决定都得想清楚。' },
  li_mei: { threshold: 10, boundary: '我先把孩子和自己的生活安顿好，你别替我作主。' },
  akai: { threshold: 8, boundary: '事业归事业，私下的感情不能拿订单交换。' },
  zhao_juan: { threshold: 10, boundary: '我有自己的工作和家人，不接受拿职位换感情。' },
  chen_jinbao: { threshold: 10, boundary: '家里还有人等我，走到这一步得自己承担后果。' },
};
export const SOCIAL_CHOICES = ['listen', 'develop', 'refuse', 'bribe', 'bond', 'affair', 'breakup', 'favor'] as const;
export type SocialChoice = typeof SOCIAL_CHOICES[number];
export function personality(id: string) {
  const special: Record<string, [string, string, string]> = {
    lin_qiaoyun: ['温柔要强、重视家人', '孩子托管与手艺收入', '我愿意谈自己的心事，但不愿被当成谁的附属。'],
    laozhou: ['老成谨慎', '规矩与班子稳定', '事情可以慢，章程不能乱。'],
    deshun: ['耿直较真', '账目透明', '人情归人情，每一笔钱都得对得上。'],
    laohei: ['圆滑逐利', '工程与私人交情', '熟人办事，总得留点余地嘛。'],
    wangzong: ['精明强势', '利润与土地条件', '我看回报，你看岗位，咱们把条件摆出来。'],
    lanjie: ['热络敏锐', '信任与体面', '我记得谁来听过，也记得谁只会许愿。'],
    xiaoman: ['敏锐独立', '事实与公开监督', '采访要听各方，私交不能替事实作主。'],
    akai: ['急性敢闯', '销路与青年机会', '先试出一单，再谈一百单。'],
    qishen: ['要强念旧', '陪伴与养老', '别光送东西，坐下来陪我说两句。'],
    lilaoshi: ['温厚执着', '孩子与村小', '路能修宽，孩子的路也得留着。'],
    chensangong: ['重礼重公道', '宗族体面', '给人留面子，也得把理讲明白。'],
    zhaofu: ['务实重政绩', '项目进度', '账算清楚了，进度也要跟得上。'],
    laolai: ['嘴甜怕吃苦', '补助与活计', '真给我活干，可得先说清工钱怎么结。'],
  };
  const f = FAMILIES.find(f => f.id === id);
  return special[id] ?? [f?.traits.join(' · ') || '朴实直爽', f?.requests.map(x => (({road:'道路',care:'养老',job:'就业'} as Record<string,string>)[x] ?? x)).join(' · ') || '自家日子', '你说的事我记着，往后得看怎么做。'];
}
export function socialOptions(s: GameState, id: string): Array<{id: SocialChoice; label: string; effects: Effects; reply: string}> {
  if (!PEOPLE.some(p => p.id === id && p.id !== 'chief') && !s.families.some(f => f.id === id && !f.moved)) return [];
  const opts: ReturnType<typeof socialOptions> = [
    {id:'listen',label:'认真听取意见 · 民心 +1，关系 +2', effects:{trust:1},reply:personality(id)[2] + '这回你肯听我说完，我领这份情。'},
    {id:'develop',label:'商议产业计划 · 集体支出 2000，行政经验 +2，关系 +1',effects:{cash:-2000,exp:{admin:2},eval:1},reply:id === 'akai' ? '我去收集订单和运费，咱们用数据说话。' : '先做需求和成本调查，再决定是否立项。别把讨论当成工程已经开工。'},
  ];
  if (['laohei','wangzong'].includes(id)) opts.push(
    {id:'refuse',label:'拒绝红包并登记 · 民心 +2，风声 -2',effects:{trust:2,slip:-2},reply:'行，红包拿回去，公事按公开程序走。'},
    {id:'bribe',label:'收下红包 · 私房钱 +5000，风声 +10，民心 -3',effects:{private:5000,slip:10,trust:-3},reply:'信封你收好。往后来谈合作，我可记着这份交情。'});
  if (RELATIONSHIP_PROFILES[id]) {
    opts.push({id:'bond',label:'下班后相约谈心 · 家计支出 300，关系 +3',effects:{savings:-300},reply:RELATIONSHIP_PROFILES[id].boundary + '今天愿意多跟你聊聊自己的心事。'});
    if ((s.flags['social:relation:'+id] ?? 0) >= RELATIONSHIP_PROFILES[id].threshold && !s.flags['social:affair:'+id])
      opts.push({id:'affair',label:'双方同意发展秘密情人关系 · 家计支出 1000，风声 +12，民心 -4',effects:{savings:-1000,slip:12,trust:-4},reply:RELATIONSHIP_PROFILES[id].boundary + '我愿意尝试这段秘密关系，但家人、名声和信任都可能因此受伤。'});
    if (s.flags['social:affair:'+id] && (s.flags['social:relation:'+id] ?? 0) >= 4) opts.push({id:'favor',label:'借秘密关系安排关联采购，收取回扣 · 集体 -3000，私房钱 +1500，风声 +15，民心 -5，关系 -2',effects:{cash:-3000,private:1500,slip:15,trust:-5,allMood:-2},reply:'你把私情带进了采购。款项和转账都留了记录，旁人的议论也传到了家里。我不想再替你遮掩。'});
    if (s.flags['social:affair:'+id]) opts.push({id:'breakup',label:'结束秘密关系 · 风声 -3，关系 -4',effects:{slip:-3},reply:'到这里吧。过去的事不会消失，往后各自把日子过好。'});
  }
  return opts;
}
export function socialBlocked(s: GameState, id: string, choice: string): string | null {
  const o = socialOptions(s,id).find(o => o.id === choice);
  if (!o) return '当前人物或关系不支持这项选择。';
  if (s.flags['social:last:'+id] === s.month) return '这个月已经认真谈过一次，下个月再来。';
  if (o.effects.cash && s.cash < -o.effects.cash) return '集体资金不足，不能透支开展调查。';
  if (o.effects.savings && s.savings < -o.effects.savings) return '家计存款不足。';
  return null;
}
export function socialPerform(s: GameState,id: string,choice: string): string {
  const o = socialOptions(s,id).find(o => o.id === choice)!;
  applyEffects(s,o.effects);
  if ((o.effects.slip ?? 0) > 0) {
    s.grayCount++;
    grayEvidence(s,o.effects.slip!);
  }
  const key = 'social:relation:'+id;
  const gain = choice === 'favor' ? -2 : choice === 'bond' ? 3 : choice === 'breakup' ? -4 : choice === 'listen' ? 2 : 1;
  s.flags[key] = Math.max(-20,Math.min(20,(s.flags[key] ?? 0)+gain));
  s.flags['social:last:'+id] = s.month;
  s.flags['social:memory:'+id] = SOCIAL_CHOICES.indexOf(choice as SocialChoice)+1;
  const route = ['bribe','affair','favor'].includes(choice) ? 'gray' : choice === 'develop' ? 'develop' : 'public';
  s.flags['social:route:'+route] = (s.flags['social:route:'+route] ?? 0)+1;
  if(choice === 'affair') s.flags['social:affair:'+id] = 1;
  if(choice === 'breakup') s.flags['social:affair:'+id] = 0;
  return (PEOPLE.find(p=>p.id===id)?.name ?? FAMILIES.find(f=>f.id===id)?.name) + '：' + o.reply;
}
export function chiefPath(s: GameState) {
  const gray = s.flags['social:route:gray'] ?? 0, pub = s.flags['social:route:public'] ?? 0, dev = s.flags['social:route:develop'] ?? 0;
  return `为民办事 ${pub} · 产业谋划 ${dev} · 徇私选择 ${gray}${Object.keys(s.flags).some(k => k.startsWith('social:affair:') && s.flags[k]) ? ' · 秘密关系维持中' : ''}`;
}
