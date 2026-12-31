import type { ActionInput, FamilyDef, FamilyState } from '../../engine/types';
import { checkAction } from '../engine';
import { Portrait } from '../adapters';
import { FAMILY_BY_ID, nameOf } from '../data';
import { useGame } from '../ctx';
import { SceneArt } from '../immersive/SceneArt';
import { FamilyRoster } from '../immersive/FamilyRoster';
import { householdPersons } from '../../data/householdMembers';
import { Bar } from '../widgets';
import { HOUSE_NAME, REQUEST_NAME, ZONE_NAME, moodFace, moodWord } from '../format';

const REL: Record<number, string> = { 2: '至亲', 1: '走得近', '-1': '有嫌隙', '-2': '结了怨' };

interface Act { label: string; sub?: string; input: ActionInput; tone?: 'plain' | 'gift' }

export function FamilyDrawer({ id, personId, onClose }: { id: string; personId?: string; onClose: () => void }) {
  const { gs, run } = useGame();
  const def: FamilyDef | undefined = FAMILY_BY_ID[id];
  const st: FamilyState | undefined = gs.families.find((f) => f.id === id);
  if (!def || !st) return null;
  const mw = moodWord(st.mood);
  const hasHome = st.open.some((o) => o.kind === 'homestead');
  const acts: Act[] = [
    { label: '调解', sub: '坐下来把话说开', input: { id: 'mediate', familyId: id } },
    { label: '走访 · 带袋米', sub: '人情，也是花销', input: { id: 'visit', familyId: id, gift: true }, tone: 'gift' },
    { label: '走访 · 空手', sub: '只聊聊天', input: { id: 'visit', familyId: id, gift: false } },
    { label: '批宅基地', sub: hasHome ? '他家递了申请' : '没有申请', input: { id: 'approve_home', familyId: id, approve: true } },
    { label: '驳回宅基地', input: { id: 'approve_home', familyId: id, approve: false } },
    { label: st.dibao ? '评低保 · 复核' : '评低保', sub: st.dibao ? '已吃低保' : `名额 ${gs.dibaoQuota}`, input: { id: 'dibao_review', dibaoIds: [id] } },
  ];
  const rels = Object.entries(def.relations).filter(([, v]) => v !== 0).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 6);

  return (
    <aside className="drawer" aria-label={`${def.name}家`}>
      <button className="drawer-close btn icon" onClick={onClose} aria-label="关闭 (Esc)">✕</button>
      <SceneArt id={def.zone} className="family-scene" />
      <header className="fam-head">
        <Portrait id={id} size={72} mood={moodFace(st.mood)} />
        <div>
          <h2>{def.name}<small>家</small></h2>
          <p className="muted">{ZONE_NAME[def.zone]} · {HOUSE_NAME[st.house]}{st.moved && ' · 已外出'}</p>
          <div className="tags">
            {def.traits.map((t) => <span key={t} className="tag">{t}</span>)}
            {st.dibao && <span className="tag good">低保户</span>}
            {st.job && <span className="tag good">公益岗</span>}
          </div>
        </div>
      </header>

      <dl className="stats">
        <div><dt>家庭成员</dt><dd>{householdPersons(id).length}</dd></div>
        <div><dt>劳力</dt><dd>{def.labor}</dd></div>
        <div><dt>耕地</dt><dd>{def.landMu}<small>亩</small></dd></div>
        <div><dt>年收入</dt><dd>{(def.income / 10000).toFixed(1)}<small>万</small></dd></div>
      </dl>

      <div className="mood-row">
        <span>心情 <b className={`tone-${mw.tone}`}>{mw.text}</b></span>
        <Bar value={st.mood} label="心情" />
      </div>

      <section className="fam-sec">
        <h3>挂着的事</h3>
        {st.open.length === 0 && st.grudge === 0 ? <p className="muted">眼下没什么事求到你这儿。</p> : (
          <ul className="chips">
            {st.open.map((o, i) => <li key={i} className={`chip${o.age >= 1 ? ' urgent' : ''}`}>{REQUEST_NAME[o.kind]}<small>{o.age === 0 ? '新递的' : `挂了 ${o.age} 个月`}</small></li>)}
            {st.grudge > 0 && <li className="chip grudge">怨 × {st.grudge}</li>}
          </ul>
        )}
      </section>

      {rels.length > 0 && (
        <section className="fam-sec">
          <h3>来往</h3>
          <ul className="rels">{rels.map(([k, v]) => <li key={k} className={v > 0 ? 'pos' : 'neg'}><span>{nameOf(k)}</span><em>{REL[v] ?? (v > 0 ? '走得近' : '有嫌隙')}</em></li>)}</ul>
        </section>
      )}

      <FamilyRoster key={id} familyId={id} gs={gs} initialPersonId={personId ?? id} />
      <section className="fam-sec"><h3>小传</h3><p className="story">{def.story}</p></section>

      <section className="fam-sec">
        <h3>能做的 <small>每件耗 1 精力</small></h3>
        <div className="acts">
          {acts.map((a) => {
            let chk = { ok: true, text: '' };
            try { chk = checkAction(gs, a.input); } catch { /* 引擎未就绪时不禁用 */ }
            return (
              <button key={a.label} className={`act${a.tone === 'gift' ? ' gift' : ''}`} disabled={!chk.ok} onClick={() => run(a.input)} title={chk.ok ? undefined : chk.text}>
                <b>{a.label}</b>
                <small>{chk.ok ? a.sub ?? '\u00A0' : chk.text}</small>
              </button>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
