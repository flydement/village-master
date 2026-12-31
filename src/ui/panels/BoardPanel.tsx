import { useState } from 'react';
import type { ActionInput } from '../../engine/types';
import { actionDefs, checkAction, monthLabel, rumor } from '../engine';
import { eventById } from '../data';
import { useGame } from '../ctx';
import { Empty } from '../widgets';
import { YEAR_CN, yearOf } from '../format';

interface Job { key: string; label: string; desc: string; input: ActionInput; confirm?: boolean; show?: boolean }

export function BoardPanel() {
  const { gs, run } = useGame();
  const [year, setYear] = useState<number>(0);
  const [armed, setArmed] = useState<string | null>(null);
  let defs: ReturnType<typeof actionDefs> = [];
  try { defs = actionDefs(); } catch { defs = []; }
  const d = (id: string, fb: string) => defs.find((x) => x.id === id)?.desc ?? fb;

  const jobs = ([
    { key: 'open', label: '公开账目', desc: '贴到公开栏，糊涂账变明白账', input: { id: 'meeting', topic: 'open_books' } },
    { key: 'rules', label: '村规民约', desc: '拉大家一起定规矩，慢，但稳', input: { id: 'meeting', topic: 'village_rules' } },
    { key: 'sup', label: '监督小组', desc: '请陈三公和林家人一起看账', input: { id: 'meeting', topic: 'supervision' } },
    { key: 'rep', label: '村民代表会', desc: '把大事拿到会上议一议', input: { id: 'meeting', topic: 'rep_meeting' } },
    { key: 'proj', label: '跑项目', desc: d('run_project', '去县乡争取补助，饭局人情少不了'), input: { id: 'run_project' } },
    { key: 'f1', label: '办庙会', desc: '热闹，人情足，花钱', input: { id: 'festival', festival: 'temple_fair' } },
    { key: 'f2', label: '办村晚', desc: '腊月前后最合适', input: { id: 'festival', festival: 'village_gala' } },
    { key: 'f3', label: '敬老宴', desc: '请村里老人吃一顿', input: { id: 'festival', festival: 'elder_feast' } },
    { key: 'f4', label: '村 BA', desc: '年轻人最爱', input: { id: 'festival', festival: 'basketball' } },
    { key: 'repay', label: '退赔', desc: '把不该拿的退回去', input: { id: 'repay' }, confirm: true, show: gs.slip > 0 || gs.private > 0 },
    { key: 'confess', label: '坦白', desc: '主动说清楚，换一条路', input: { id: 'confess' }, confirm: true, show: gs.slip >= 25 },
  ] as Job[]).filter((j) => j.show !== false);

  const pending = gs.queue.map((id) => eventById(id)).filter((e): e is NonNullable<typeof e> => !!e);
  const urgent = gs.families.filter((f) => f.open.some((o) => o.age >= 1));
  const fresh = gs.families.reduce((n, f) => n + f.open.length, 0);
  const lastRep = gs.reports[gs.reports.length - 1];
  const log = [...gs.log].filter((l) => year === 0 || yearOf(l.month) === year).reverse();
  let rm = '';
  try { rm = rumor(gs); } catch { rm = ''; }

  const go = (j: Job) => {
    if (j.confirm && armed !== j.key) { setArmed(j.key); return; }
    setArmed(null);
    run(j.input);
  };

  return (
    <div className="page board-page">
      <div className="chalkboard">
        <header className="cb-head"><h2>村口公告栏</h2><span>{monthLabel(gs.month)}</span></header>
        <div className="cb-cols">
          <section>
            <h3>本月待办</h3>
            <ul className="chalk-list">
              {pending.length === 0 && urgent.length === 0 && <li className="done">事都办完了，可以结束本月。</li>}
              {pending.map((e) => <li key={e.id}>□ {e.title}</li>)}
              {urgent.length > 0 && <li>□ {urgent.length} 户的事挂了不止一个月</li>}
              <li className="dim">村里共有 {fresh} 件诉求挂着 · 精力 {gs.energy}/{gs.maxEnergy}</li>
            </ul>
          </section>
          <section>
            <h3>通知</h3>
            <ul className="chalk-list">
              {lastRep?.notes.slice(0, 4).map((n, i) => <li key={i}>· {n}</li>)}
              {rm && <li className="dim">听见的说法：{rm}</li>}
              {!lastRep && !rm && <li className="dim">暂时没有通知。</li>}
              {gs.offers.length > 0 && <li>· 有 {gs.offers.length} 位投资商想谈，见项目库</li>}
            </ul>
          </section>
        </div>
      </div>

      <section className="card">
        <h3>办事 <small>每件耗 1 精力</small></h3>
        <div className="jobs">
          {jobs.map((j) => {
            let chk = { ok: true, text: '' };
            try { chk = checkAction(gs, j.input); } catch { /* 桩 */ }
            return (
              <button key={j.key} className={`job${armed === j.key ? ' armed' : ''}`} disabled={!chk.ok} onClick={() => go(j)} onBlur={() => setArmed(null)} title={chk.ok ? undefined : chk.text}>
                <b>{armed === j.key ? '再点一次确认' : j.label}</b>
                <small>{chk.ok ? j.desc : chk.text}</small>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card">
        <header className="log-head">
          <h3>大事记</h3>
          <div className="seg small">
            <button className={year === 0 ? 'on' : ''} onClick={() => setYear(0)}>全部</button>
            {[1, 2, 3, 4, 5].map((y) => <button key={y} className={year === y ? 'on' : ''} onClick={() => setYear(y)}>{YEAR_CN[y].replace('第', '').replace('年', '')}年</button>)}
          </div>
        </header>
        {log.length === 0 ? <Empty icon="✎">这一年还没有记录。</Empty> : (
          <ol className="log">
            {log.map((l, i) => <li key={i} className={`k-${l.kind}`}><time>{YEAR_CN[yearOf(l.month)].replace('第', '')}{((l.month - 1) % 12) + 1}月</time><span>{l.text}</span></li>)}
          </ol>
        )}
      </section>
    </div>
  );
}
