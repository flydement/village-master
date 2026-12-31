import { useMemo, useState } from 'react';
import type { ActionInput, InvestorDef } from '../../engine/types';
import { Modal } from './Modal';
import { Portrait } from '../adapters';
import { useGame } from '../ctx';
import { yuan } from '../format';

export function NegotiateModal({ inv, onClose }: { inv: InvestorDef; onClose: () => void }) {
  const { run } = useGame();
  const can = (k: InvestorDef['negotiable'][number]) => inv.negotiable.includes(k);
  const [rent, setRent] = useState(inv.rentPerMu);
  const [years, setYears] = useState(inv.years);
  const [jobs, setJobs] = useState(inv.jobs);
  const [localFirst, setLocalFirst] = useState(true);
  const [env, setEnv] = useState(false);
  const [div, setDiv] = useState(false);
  const [fee, setFee] = useState(false);

  const rentMin = Math.max(50, Math.round(inv.rentPerMu * 0.6 / 10) * 10);
  const rentMax = Math.round(inv.rentPerMu * 1.6 / 10) * 10;
  const yearly = useMemo(() => Math.round(rent * inv.needLandMu), [rent, inv]);

  const submit = () => {
    const terms: NonNullable<ActionInput['terms']> = { rentPerMu: rent, years, jobs, localFirst, envClause: env, dividend: div };
    if (fee) terms.takeFee = true;
    const r = run({ id: 'negotiate', investorId: inv.id, terms });
    if (r.ok) onClose();
  };

  return (
    <Modal kind="wood" title={<>谈判桌 · {inv.investor}</>} onClose={onClose} wide>
      <div className="neg-head">
        {inv.personId && <Portrait id={inv.personId} size={56} />}
        <div>
          <h3>{inv.title}</h3>
          <p className="muted">需要土地 {inv.needLandMu} 亩 · 投资 {inv.investmentWan} 万 · 每条都可以谈，也要拿东西换。</p>
        </div>
      </div>
      <div className="neg-rows">
        <Row label="租金" show={`${rent} 元/亩·年`} note={`每年约 ${yuan(yearly)} 元`} on={can('rentPerMu')}>
          <input type="range" min={rentMin} max={rentMax} step={10} value={rent} onChange={(e) => setRent(+e.target.value)} disabled={!can('rentPerMu')} />
        </Row>
        <Row label="年限" show={`${years} 年`} note={years > 20 ? '太久，后人要替你担着' : '短一点好调整'} on={can('years')}>
          <input type="range" min={5} max={Math.max(30, inv.years)} step={1} value={years} onChange={(e) => setYears(+e.target.value)} disabled={!can('years')} />
        </Row>
        <Row label="用工名额" show={`${jobs} 个`} note="名额越多越要盯着兑现" on={can('jobs')}>
          <input type="range" min={0} max={Math.round(inv.jobs * 1.6) + 2} step={1} value={jobs} onChange={(e) => setJobs(+e.target.value)} disabled={!can('jobs')} />
        </Row>
        <div className="neg-switches">
          <Switch label="本村村民优先" checked={localFirst} onChange={setLocalFirst} />
          <Switch label="写入环境条款" checked={env} onChange={setEnv} disabled={!can('envClause')} hint={can('envClause') ? '对方可能嫌麻烦' : '对方不接这一条'} />
          <Switch label="村集体分红" checked={div} onChange={setDiv} disabled={!can('dividend')} hint={can('dividend') ? '要拿别的换' : '对方不接这一条'} />
        </div>
        {inv.gray && (
          <div className={`gray-box${fee ? ' on' : ''}`}>
            <Switch label={inv.gray.label} checked={fee} onChange={setFee} gray />
            <span className="gray-hint">风声 +</span>
          </div>
        )}
        {inv.risks.length > 0 && (
          <ul className="risks"><li className="risk-title">风险提示</li>{inv.risks.map((r, i) => <li key={i}>{r}</li>)}</ul>
        )}
      </div>
      <div className="modal-foot">
        <button className="btn" onClick={onClose}>再想想 <kbd>Esc</kbd></button>
        <button className="btn primary" onClick={submit}>签字 · 耗 1 精力</button>
      </div>
    </Modal>
  );
}

function Row({ label, show, note, on, children }: { label: string; show: string; note: string; on: boolean; children: React.ReactNode }) {
  return (
    <div className={`neg-row${on ? '' : ' off'}`}>
      <div className="neg-label"><span>{label}</span><b>{show}</b></div>
      {children}
      <small>{on ? note : '对方不让谈这一条'}</small>
    </div>
  );
}
function Switch({ label, checked, onChange, disabled, hint, gray }: { label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; hint?: string; gray?: boolean }) {
  return (
    <label className={`switch${disabled ? ' disabled' : ''}${gray ? ' gray' : ''}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <i aria-hidden />
      <span>{label}{hint && <small>{hint}</small>}</span>
    </label>
  );
}
