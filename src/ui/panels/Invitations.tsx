import { useState } from 'react';
import { history, invitations, outcomes, replies, type Reply } from '../../engine/invitations';
import { useGame } from '../ctx';
import './invitations.css';

export function Invitations() {
  const { gs, run } = useGame();
  const [confirm, setConfirm] = useState<{ id: string; reply: Reply }>();
  const threads = invitations.filter(inv => gs.month >= inv.month).map(inv => ({ inv, ...history(gs, inv) }));
  const next = invitations.find(inv => inv.month > gs.month);
  return <div className="inbox">
    <p>每次回复消耗 1 精力 · 本月剩余 {gs.energy} 点</p>
    {threads.sort((a,b) => Number(b.due)-Number(a.due) || Number(b.pending)-Number(a.pending)).map(({inv, reply, due, pending, month}) =>
      <article key={inv.id} className={due ? 'urgent' : ''}>
        <small>{inv.sender} · {due ? '本月到期' : pending ? '待回复' : '第 ' + month + ' 月已回复'}</small>
        <h3>{inv.title}</h3>
        <p>{due ? inv.demand : inv.offer}</p>
        {due && <strong>月底前不回复，对方将公开往来消息，损害民心并增加调查风险。</strong>}
        {reply && !due && <p role="status">{outcomes[reply]}{reply === 'comply' && inv.fallout}</p>}
        {pending && gs.month === 60 && !due && <small>任期最后一月，无法再答应跨月交易。</small>}
        {replies(gs, inv).map(o => {
          const short = gs.cash < -(o.effects.cash ?? 0);
          const active = confirm?.id === inv.id && confirm.reply === o.id;
          const risky = o.id === 'accept' || o.id === 'comply';
          return <div key={o.id}>
            <button className={risky ? 'risk' : ''} disabled={short || !gs.energy} onClick={() => setConfirm({id:inv.id,reply:o.id})}>
              {o.label}{short && '（资金不足）'}
            </button>
            {active && <div className="reply-confirm">
              <p>{risky ? '会留下调查证据。' : ''}{o.id === 'accept' && '下月对方会要求村里支付 ' + inv.loss.toLocaleString('zh-CN') + ' 元。'}消耗 1 精力，回复后自动存档。</p>
              <button onClick={() => setConfirm(undefined)}>取消</button>
              <button disabled={!gs.energy || short} onClick={() => {
                setConfirm(undefined);
                run({ id:'invitation', invitationId:inv.id, reply:o.id });
              }}>确认回复</button>
            </div>}
          </div>;
        })}
      </article>)}
    {next && <small>第 {next.month} 个月将有新的邀约。</small>}
  </div>;
}
