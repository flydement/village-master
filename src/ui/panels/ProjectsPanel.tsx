import { useState } from 'react';
import type { Contract } from '../../engine/types';
import { Portrait } from '../adapters';
import { BUILDING_BY_ID, INVESTOR_BY_ID } from '../data';
import { useGame } from '../ctx';
import { Bar, Empty } from '../widgets';
import { CONTRACTORS, yuan } from '../format';

type Tab = 'offers' | 'building' | 'contracts';
const STATUS: Record<Contract['status'], string> = { building: '建设中', running: '运行中', failed: '已失败', stopped: '已停产', ended: '已到期' };

export function ProjectsPanel() {
  const { gs, run, negotiate } = useGame();
  const [tab, setTab] = useState<Tab>('offers');
  const building = gs.buildings.filter((b) => b.left > 0);
  const done = gs.buildings.filter((b) => b.left === 0);
  const tabs: Array<[Tab, string, number]> = [['offers', '招商', gs.offers.length], ['building', '在建与已建', gs.buildings.length], ['contracts', '运行中合同', gs.contracts.length]];

  return (
    <div className="page">
      <header className="page-head"><h2>项目库</h2></header>
      <div className="tabs" role="tablist">
        {tabs.map(([t, n, c]) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{n}{c > 0 && <em>{c}</em>}</button>)}
      </div>

      {tab === 'offers' && (gs.offers.length === 0 ? <Empty icon="▲">这阵子没有投资商上门。名声和路子好了，自然有人来。</Empty> : (
        <ul className="offer-list">
          {gs.offers.map((id) => {
            const inv = INVESTOR_BY_ID[id];
            if (!inv) return null;
            return (
              <li key={id} className="offer">
                <header>
                  {inv.personId ? <Portrait id={inv.personId} size={48} /> : <span className="logo-box">{inv.investor.slice(0, 1)}</span>}
                  <div><h3>{inv.title}</h3><p className="muted">{inv.investor}</p></div>
                </header>
                <p className="offer-text">{inv.text}</p>
                <dl className="terms">
                  <div><dt>土地</dt><dd>{inv.needLandMu} 亩</dd></div>
                  <div><dt>年限</dt><dd>{inv.years} 年</dd></div>
                  <div><dt>租金</dt><dd>{inv.rentPerMu} 元/亩</dd></div>
                  <div><dt>投资</dt><dd>{inv.investmentWan} 万</dd></div>
                  <div><dt>岗位</dt><dd>{inv.jobs}</dd></div>
                </dl>
                <ul className="risks">{inv.risks.map((r, i) => <li key={i}>{r}</li>)}</ul>
                <button className="btn primary" onClick={() => negotiate(id)}>上谈判桌</button>
              </li>
            );
          })}
        </ul>
      ))}

      {tab === 'building' && (gs.buildings.length === 0 ? <Empty icon="▲">还没有动工的项目。去地图的「建设」里选一个。</Empty> : (
        <>
          {building.length > 0 && <h3 className="sub-h">在建 · {building.length}</h3>}
          <ul className="proj-list">
            {building.map((b) => {
              const d = BUILDING_BY_ID[b.defId];
              const total = d?.months ?? b.left + 1;
              return (
                <li key={b.uid} className="proj">
                  <div className="proj-top"><b>{d?.name ?? b.defId}</b><span className="muted">还剩 {b.left} 个月 · {CONTRACTORS.find((c) => c.id === b.contractor)?.name}</span></div>
                  <Bar value={total - b.left} max={total} tone="gold" label="进度" />
                  <div className="proj-row"><span>质量 {b.quality}</span><Bar value={b.quality} label="质量" />
                    <button className="btn small" onClick={() => run({ id: 'inspect', buildingUid: b.uid })}>检查 · 1 精力</button></div>
                </li>
              );
            })}
          </ul>
          {done.length > 0 && <h3 className="sub-h">已建成 · {done.length}</h3>}
          <ul className="proj-list compact">
            {done.map((b) => <li key={b.uid} className="proj"><b>{BUILDING_BY_ID[b.defId]?.name ?? b.defId}</b><span className="muted">第 {b.builtMonth} 月 · 质量 {b.quality}</span></li>)}
          </ul>
        </>
      ))}

      {tab === 'contracts' && (gs.contracts.length === 0 ? <Empty icon="✎">手里没有合同。谈成一个再来看。</Empty> : (
        <ul className="proj-list">
          {gs.contracts.map((c) => {
            const inv = INVESTOR_BY_ID[c.investorId];
            return (
              <li key={c.investorId + c.startMonth} className={`proj contract ${c.status}`}>
                <div className="proj-top"><b>{inv?.title ?? c.investorId}</b><span className={`status ${c.status}`}>{STATUS[c.status]}</span></div>
                <p className="muted">租金 {c.rentPerMu} 元/亩 · {c.years} 年 · 用工 {c.jobs}{c.localFirst ? ' · 本村优先' : ''}{c.envClause ? ' · 有环境条款' : ''}{c.dividend ? ' · 分红' : ''}</p>
                {c.pollution > 0 && <div className="proj-row"><span>累计污染</span><Bar value={Math.min(100, c.pollution * 10)} tone="bad" /></div>}
                <p className="muted">第 {c.startMonth} 个月签 · {yuan(Math.round((inv?.needLandMu ?? 0) * c.rentPerMu))} 元/年</p>
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
