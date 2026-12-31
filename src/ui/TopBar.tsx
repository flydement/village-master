import { useState } from 'react';
import type { GameState } from '../engine/types';
import { monthLabel, rumor, slipLabel, slipTier, yearTheme } from './engine';
import { Icon } from './adapters';
import { Bar, Dots, Float } from './widgets';
import { yuan } from './format';

/** 四本账解锁：第 1 月只有 现金/民心；第 2 月起上级分；第 3 月起（或已有风声）风声 */
export function unlocked(gs: GameState) {
  return { cash: true, trust: true, eval: gs.month >= 2, slip: gs.month >= 3 || gs.slip > 0 };
}

export function TopBar({ gs, muted, onMute, onEnd, canEnd }: {
  gs: GameState; muted: boolean; onMute: () => void; onEnd: () => void; canEnd: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const u = unlocked(gs);
  const tier = slipTier(gs.slip);
  const rm = u.slip ? rumor(gs) : '';
  return (
    <header className={expanded ? 'topbar expanded' : 'topbar'} data-tour="ledgers">
      <button className="mobile-summary" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <span><Icon name="cash" size={16}/> {yuan(gs.cash)}</span>
        <span>民心 <b>{Math.round(gs.trust)}</b></span>
        <span>精力 <b>{gs.energy}/{gs.maxEnergy}</b></span>
        <span>{expanded ? '收起 ▴' : '详情 ▾'}</span>
      </button>
      <div className="tb-date">
        <strong>{monthLabel(gs.month)}</strong>
        <span className="theme-tag">{yearTheme(gs.month)}</span>
      </div>
      <div className="meters">
        <div className="meter m-cash">
          <label><Icon name="cash" size={16} />村集体账</label>
          <b className="val">{yuan(gs.cash)}<small>元</small><Float value={gs.cash} fmt={(n) => yuan(n, true)} /></b>
          <span className={`sub${gs.debt > 0 ? ' warn' : ''}`}>负债 {yuan(gs.debt)}<Float value={gs.debt} fmt={(n) => yuan(n, true)} /></span>
        </div>
        <div className="meter m-trust">
          <label><Icon name="trust" size={16} />民心</label>
          <b className="val">{Math.round(gs.trust)}<Float value={Math.round(gs.trust)} /></b>
          <Bar value={gs.trust} label="民心" />
        </div>
        {u.eval ? (
          <div className="meter m-eval pop">
            <label><Icon name="eval" size={16} />上级分</label>
            <b className="val">{Math.round(gs.eval)}<Float value={Math.round(gs.eval)} /></b>
            <Bar value={gs.eval} label="上级分" />
          </div>
        ) : <div className="meter locked"><label>上级分</label><span className="lock">第 2 个月解锁</span></div>}
        {u.slip ? (
          <div className={`meter m-slip tier-${tier} pop`} title={rm}>
            <label><Icon name="slip" size={16} />风声</label>
            <b className="val word">{slipLabel(gs.slip)}</b>
            <span className="pips" aria-hidden>{[0, 1, 2, 3].map((i) => <i key={i} className={i < tier + (gs.slip > 0 ? 1 : 0) && gs.slip > 0 ? 'on' : ''} />)}</span>
            <span className="sub rumor-line">{rm}</span>
          </div>
        ) : <div className="meter locked"><label>风声</label><span className="lock">第 3 个月解锁</span></div>}
      </div>
      <div className="tb-right">
        <div className="energy" data-tour="energy"><label>精力</label><Dots n={gs.energy} max={gs.maxEnergy} /></div>
        <div className="purse" title="你自己的小日子，和村集体账分开">家计 {yuan(gs.savings)}{gs.private > 0 && <> · 私房 {yuan(gs.private)}</>}</div>
        <div className="tb-btns">
          <button className="btn icon" onClick={onMute} aria-label={muted ? '打开声音' : '静音'} title={muted ? '打开声音' : '静音'}>{muted ? '♪̸' : '♪'}</button>
          <button className="btn primary end" disabled={!canEnd} onClick={() => { setExpanded(false); onEnd(); }} title={canEnd ? '结束本月 (空格)' : '还有事没处理完'} data-tour="end">
            结束本月<kbd>空格</kbd>
          </button>
        </div>
      </div>
    </header>
  );
}
