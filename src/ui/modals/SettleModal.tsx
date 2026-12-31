import { useEffect } from 'react';
import type { MonthReport, YearReport } from '../../engine/types';
import { Modal } from './Modal';
import { Arrow, Bar } from '../widgets';
import { monthLabel } from '../engine';
import { yuan } from '../format';

export function SettleModal({ report, onClose }: { report: MonthReport; onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClose(); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  const income = report.lines.filter((l) => l.value > 0);
  const spend = report.lines.filter((l) => l.value < 0);
  const sum = (a: typeof income) => a.reduce((s, l) => s + l.value, 0);
  const d = report.delta;
  return (
    <Modal kind="paper" title={<>月末结算<small>{monthLabel(report.month)}</small></>} onClose={onClose} wide>
      <div className="settle-grid">
        <section className="settle-col">
          <h3>集体收支</h3>
          {report.lines.length === 0 ? <p className="muted">这个月账上没有进出。</p> : (
            <table className="ledger-table">
              <tbody>
                {income.map((l, i) => <tr key={`i${i}`}><td>{l.label}</td><td className="num up">{yuan(l.value, true)}{l.unit ?? ''}</td></tr>)}
                {spend.map((l, i) => <tr key={`s${i}`}><td>{l.label}</td><td className="num down">{yuan(l.value, true)}{l.unit ?? ''}</td></tr>)}
                <tr className="total"><td>本月净额</td><td className={`num ${sum(income) + sum(spend) >= 0 ? 'up' : 'down'}`}>{yuan(sum(income) + sum(spend), true)}</td></tr>
              </tbody>
            </table>
          )}
        </section>
        <section className="settle-col">
          <h3>四本账变化</h3>
          <ul className="delta-list">
            <li><span>现金</span><Arrow v={d.cash} fmt={(n) => yuan(n)} /></li>
            <li><span>民心</span><Arrow v={d.trust} /></li>
            <li><span>上级分</span><Arrow v={d.eval} /></li>
            <li><span>风声</span>{d.slip === 0 ? <span className="arrow flat">— 没动静</span> : <span className={`arrow ${d.slip > 0 ? 'down' : 'up'}`}>{d.slip > 0 ? '▲ 有人多嘴了' : '▼ 平息了些'}</span>}</li>
          </ul>
        </section>
      </div>
      {report.notes.length > 0 && (
        <section>
          <h3>本月发生</h3>
          <ul className="notes">{report.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
        </section>
      )}
      {report.rumor && <p className="rumor">村里最近的说法：<q>{report.rumor}</q></p>}
      <div className="modal-foot"><button className="btn primary" autoFocus onClick={onClose}>进入下个月 <kbd>空格</kbd></button></div>
    </Modal>
  );
}

const SCORE_NAME: Array<[keyof YearReport['scores'], string]> = [
  ['industry', '产业'], ['environment', '环境'], ['livable', '宜居'], ['culture', '文化'], ['governance', '治理'],
];
export function YearModal({ year, onClose }: { year: YearReport; onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClose(); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <Modal kind="red" title={<>第 {year.year} 年 · 年终评比<small>腊月</small></>} onClose={onClose} wide>
      <div className="year-top">
        <div className="rank"><b>{year.rank}</b><span>/ 12 乡镇排名</span></div>
        <div className="review"><span>村民代表评议</span><strong>{year.reviewTrust}</strong><Bar value={year.reviewTrust} /></div>
      </div>
      <ul className="scores">
        {SCORE_NAME.map(([k, n]) => (
          <li key={k}><span>{n}</span><Bar value={year.scores[k]} /><b>{year.scores[k]}</b></li>
        ))}
      </ul>
      <p className="verdict">{year.verdict}</p>
      {year.quotes.length > 0 && <ul className="quotes">{year.quotes.map((q, i) => <li key={i}>{q}</li>)}</ul>}
      <div className="modal-foot"><button className="btn primary" autoFocus onClick={onClose}>收好成绩单 <kbd>空格</kbd></button></div>
    </Modal>
  );
}
