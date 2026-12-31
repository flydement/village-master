import { useState } from 'react';
import { villageScores } from '../engine';
import { useGame } from '../ctx';
import { Arrow, Bar, Empty } from '../widgets';
import { monthLabel } from '../engine';
import { yuan } from '../format';

export function LedgerPanel() {
  const { gs, run } = useGame();
  const reports = gs.reports;
  const [idx, setIdx] = useState(-1);
  const rep = reports.length ? reports[idx < 0 ? reports.length - 1 : Math.min(idx, reports.length - 1)] : null;
  let scores: ReturnType<typeof villageScores> | null = null;
  try { scores = villageScores(gs); } catch { scores = null; }
  const income = rep?.lines.filter((l) => l.value > 0) ?? [];
  const spend = rep?.lines.filter((l) => l.value < 0) ?? [];
  const net = rep ? rep.lines.reduce((s, l) => s + l.value, 0) : 0;
  const opened = gs.flags.open_books ?? 0;

  return (
    <div className="page ledger">
      <header className="page-head"><h2>账本</h2><span className="muted">村里的钱，和你自己的钱，分开记</span></header>
      <div className="ledger-grid">
        <section className="card">
          <h3>村集体账</h3>
          <div className="big-nums">
            <div><span>现金</span><b>{yuan(gs.cash)}</b></div>
            <div className={gs.debt > 0 ? 'warn' : ''}><span>负债</span><b>{yuan(gs.debt)}</b></div>
          </div>
          {rep ? (
            <>
              <div className="rep-pick">
                <label htmlFor="rep-sel">收支明细</label>
                <select id="rep-sel" value={idx < 0 ? reports.length - 1 : idx} onChange={(e) => setIdx(+e.target.value)}>
                  {reports.map((r, i) => <option key={r.month} value={i}>{monthLabel(r.month)}</option>)}
                </select>
              </div>
              <table className="ledger-table">
                <tbody>
                  {income.map((l, i) => <tr key={`i${i}`}><td>{l.label}</td><td className="num up">{yuan(l.value, true)}</td></tr>)}
                  {spend.map((l, i) => <tr key={`s${i}`}><td>{l.label}</td><td className="num down">{yuan(l.value, true)}</td></tr>)}
                  <tr className="total"><td>净额</td><td className={`num ${net >= 0 ? 'up' : 'down'}`}>{yuan(net, true)}</td></tr>
                </tbody>
              </table>
              <div className="delta-inline">现金 <Arrow v={rep.delta.cash} fmt={(n) => yuan(n)} /> 民心 <Arrow v={rep.delta.trust} /> 上级分 <Arrow v={rep.delta.eval} /></div>
            </>
          ) : <Empty icon="≡">还没有结算过。月底点「结束本月」，这里会出第一张账。</Empty>}
        </section>

        <div className="stack">
          <section className="card">
            <h3>家计 <small>你自己的小日子</small></h3>
            <div className="big-nums">
              <div><span>家庭存款</span><b>{yuan(gs.savings)}</b></div>
              <div><span>私房钱</span><b>{yuan(gs.private)}</b></div>
            </div>
            <p className="muted">儿子学费、老人看病、人情随礼，都从这里出。</p>
          </section>
          <section className="card">
            <h3>人脉</h3>
            <ul className="favor">
              {([['town', '镇上'], ['boss', '老板'], ['clan', '宗族']] as const).map(([k, n]) => <li key={k}><span>{n}</span><Bar value={gs.favor[k]} tone="gold" label={n} /><b>{Math.round(gs.favor[k])}</b></li>)}
            </ul>
          </section>
          {scores && (
            <section className="card">
              <h3>村子现状 <small>五项评分</small></h3>
              <ul className="favor">
                {([['industry', '产业'], ['environment', '环境'], ['livable', '宜居'], ['culture', '文化'], ['governance', '治理']] as const).map(([k, n]) => <li key={k}><span>{n}</span><Bar value={scores![k]} label={n} /><b>{Math.round(scores![k])}</b></li>)}
              </ul>
            </section>
          )}
          <section className="card open-books">
            <h3>村务公开</h3>
            <p className="muted">把账目贴到公开栏，村民看得见，闲话就少。{opened > 0 && <> 已公开 {opened} 次。</>}</p>
            <button className="btn primary" onClick={() => run({ id: 'meeting', topic: 'open_books' })}>公开本月账目 · 耗 1 精力</button>
          </section>
        </div>
      </div>
    </div>
  );
}
