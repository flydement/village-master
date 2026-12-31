import { shortcuts } from '../../engine/shortcuts';
import { Invitations } from './Invitations';
import { history, invitations } from '../../engine/invitations';
import { useMemo, useState } from 'react';
import { eventById, CHAT_LINES, FAMS } from '../data';
import { useGame } from '../ctx';
import { Empty } from '../widgets';
import { season } from '../engine';
import { sfx, Portrait } from '../adapters';
import { monthLabel } from '../engine';

const FALLBACK: Record<string, string[]> = {
  good: ['村长办事爽快！', '今天路上亮堂多了。', '这个月账目贴出来了，看得明白。'],
  bad: ['这事拖了多久了？', '村里的事有人管吗。', '听说有人拿好处……'],
  flood: ['河水又涨了，东头注意！', '谁家有麻袋借一下。'],
  harvest: ['稻子熟了，这两天抢收。', '收购价今年怎么样？'],
  newyear: ['过年好！村长新年好！', '腊月村晚几号办？'],
  idle: ['今天天气不错。', '有人要去镇上吗，捎个东西。', '村口小卖部到新货了。', '谁家鸭子跑我菜地了？'],
};
type Tab = 'tools' | 'inbox' | 'chat' | 'call' | 'press';
function h(n: number) { n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return (n ^ (n >>> 16)) >>> 0; }

export function PhonePanel() {
  const { gs, run, shortcut } = useGame();
  const pending = invitations.filter(i => history(gs, i).pending).length;
  const [tab, setTab] = useState<Tab>('chat');

  const msgs = useMemo(() => {
    const key: keyof typeof FALLBACK =
      gs.weather === 'flood' || gs.weather === 'typhoon' ? 'flood' : season(gs.month) === 'autumn' ? 'harvest' : gs.month % 12 === 0 || gs.month % 12 === 1 ? 'newyear' : gs.trust >= 60 ? 'good' : gs.trust < 40 ? 'bad' : 'idle';
    const pool = (CHAT_LINES as Record<string, string[]>)[key]?.length ? (CHAT_LINES as Record<string, string[]>)[key] : FALLBACK[key];
    const idle = CHAT_LINES.idle.length ? CHAT_LINES.idle : FALLBACK.idle;
    const out: Array<{ who: string; id: string; text: string; me?: boolean; sys?: boolean }> = [];
    const ppl = FAMS.length ? FAMS : [];
    for (let i = 0; i < 6; i++) {
      const r = h(gs.month * 31 + i * 7 + gs.seed);
      const src = i % 3 === 2 ? idle : pool;
      const f = ppl[r % Math.max(1, ppl.length)];
      out.push({ who: f?.name ?? '村民', id: f?.id ?? 'x', text: src[(r >>> 4) % src.length] });
    }
    for (const l of gs.log.filter((x) => x.month === gs.month && !x.text.startsWith('【私信】')).slice(-2)) out.push({ who: gs.chiefName, id: 'chief', text: `【村务】${l.text}`, me: true });
    return out;
  }, [gs]);

  const media = gs.seen.map((id) => eventById(id)).filter((e) => e?.category === 'media');
  const pendingMedia = gs.queue.map((id) => eventById(id)).filter((e) => e?.category === 'media');
  const call = gs.eval < 40 ? '赵副镇长：“这个月的材料怎么还没报？你们村排名可不太好看。”'
    : gs.slip >= 50 ? '赵副镇长：“有些话我只说一次，你自己心里有数。”'
    : gs.eval >= 70 ? '赵副镇长：“干得不错，县里有个项目，你看要不要报一下？”' : '赵副镇长：“最近村里怎么样？有困难就说。”';

  return (
    <div className="page phone-page">
      <div className="phone">
        <div className="phone-top"><span>{monthLabel(gs.month)}</span><i className="notch" /><span>▮▮▮</span></div>
        <div className="phone-tabs" role="tablist">
          {([['chat', '村务群'], ['inbox', '私信'], ['call', '来电'], ['press', '采访'], ['tools', '功能']] as Array<[Tab, string]>).map(([t, n]) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{n}{t === 'inbox' && pending > 0 && <em>{pending}</em>}{t === 'press' && pendingMedia.length > 0 && <em>●</em>}</button>)}
        </div>
        <div className="phone-body" key={tab}>
          {tab === 'tools' && <section className="phone-tools">
            <h3>快捷功能</h3>
            <p>点击立即生效，不耗精力，可重复使用。月末结算时存档。</p>
            {shortcuts.map(({key, name, label}) => {
              const full = (key === 'energy' && gs.energy >= gs.maxEnergy) || (key === 'trust' && gs.trust >= 100);
              return <div key={key}>
                <span>{name}<b aria-live="polite">{gs[key].toLocaleString('zh-CN')}{key === 'energy' ? '/' + gs.maxEnergy : key === 'trust' ? '/100' : ' 元'}</b></span>
                <button disabled={full} aria-label={name + ' ' + label} onClick={() => shortcut(key)}>{full ? '已满' : label}</button>
              </div>;
            })}
          </section>}
          {tab === 'inbox' && <Invitations key={gs.month} />}
          {tab === 'chat' && (
            <ul className="chat">
              <li className="chat-date">— {monthLabel(gs.month)} —</li>
              {msgs.map((m, i) => (
                <li key={i} className={m.me ? 'me' : ''}>
                  {!m.me && <Portrait id={m.id} size={32} />}
                  <div><small>{m.who}</small><p>{m.text}</p></div>
                  {m.me && <Portrait id="chief" size={32} gender={gs.gender} />}
                </li>
              ))}
            </ul>
          )}
          {tab === 'call' && (
            <div className="call">
              <Portrait id="zhaofu" size={64} />
              <h3>赵副镇长</h3>
              <p className="call-text">{call}</p>
              <button className="btn primary" onClick={() => { sfx('phone'); run({ id: 'run_project' }); }}>回电话 · 去聊聊项目</button>
              <small className="muted">耗 1 精力，不保证有结果</small>
            </div>
          )}
          {tab === 'press' && (
            <div className="press">
              <div className="press-head"><Portrait id="xiaoman" size={48} /><div><b>小满</b><small>本地短视频记者</small></div></div>
              {pendingMedia.length === 0 && media.length === 0 ? <Empty icon="✉">还没有人约采访。村里有了名堂，记者自己会来。</Empty> : (
                <ul className="press-list">
                  {pendingMedia.map((e) => <li key={e!.id} className="soon">待回复 · {e!.title}</li>)}
                  {media.map((e) => <li key={e!.id}>已处理 · {e!.title}</li>)}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
