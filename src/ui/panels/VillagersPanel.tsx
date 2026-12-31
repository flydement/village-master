import { pendingFamilies } from '../pendingFamilies';
import { useMemo, useState } from 'react';
import type { RequestKind, Zone } from '../../engine/types';
import { householdPersons, familyTags, rosterStats, canMeet, presenceAt, ageAt, ageGroup, occupationAt, HOUSEHOLD_PEOPLE, PRESENCE_LABEL } from '../../data/householdMembers';
import { Portrait } from '../adapters';
import { FAMS, FAMILY_BY_ID } from '../data';
import { useGame } from '../ctx';
import { Bar, Empty } from '../widgets';
import { HOUSE_NAME, REQUEST_NAME, ZONE_NAME, moodFace, moodWord } from '../format';

type MoodF = 'all' | 'good' | 'mid' | 'bad';
type ReqF = 'all' | 'any' | 'old' | 'none' | RequestKind;
type Sort = 'default' | 'mood' | 'req';

export function VillagersPanel({ selFamily }: { selFamily: string | null }) {
  const { gs, openFamily } = useGame();
  const [expanded, setExpanded] = useState(false);
  const [view,setView]=useState<'families'|'people'>('families');
  const [directoryPage,setDirectoryPage]=useState(0);
  const [group,setGroup]=useState('全部');
  const [gender,setGender]=useState('all');
  const [where,setWhere]=useState('all');
  const [familyType,setFamilyType]=useState('全部');
  const [query, setQuery] = useState('');
  const [zone, setZone] = useState<Zone | 'all'>('all');
  const [mood, setMood] = useState<MoodF>('all');
  const [req, setReq] = useState<ReqF>('all');
  const [sort, setSort] = useState<Sort>('default');

  const rows = useMemo(() => {
    const r = FAMS.map((d) => ({ d, s: gs.families.find((f) => f.id === d.id) })).filter((x): x is { d: typeof x.d; s: NonNullable<typeof x.s> } => !!x.s);
    const f = r.filter(({ d, s }) => {
      if (query.trim() && !`${d.name} ${d.story} ${d.traits.join(' ')} ${householdPersons(d.id).map(p=>p.name).join(' ')}`.includes(query.trim())) return false;
      if (familyType!=='全部' && !familyTags(d.id,gs.month).includes(familyType)) return false;
      if (zone !== 'all' && d.zone !== zone) return false;
      const t = moodWord(s.mood).tone;
      if (mood !== 'all' && t !== mood) return false;
      if (req === 'any' && s.open.length === 0) return false;
      if (req === 'none' && s.open.length > 0) return false;
      if (req === 'old' && !s.open.some((o) => o.age >= 1)) return false;
      if (!['all', 'any', 'old', 'none'].includes(req) && !s.open.some((o) => o.kind === req)) return false;
      return true;
    });
    if (sort === 'mood') f.sort((a, b) => a.s.mood - b.s.mood);
    if (sort === 'req') f.sort((a, b) => b.s.open.length - a.s.open.length || b.s.grudge - a.s.grudge);
    return f;
  }, [gs.families, gs.month, zone, mood, req, sort, query, familyType]);

  const pending = pendingFamilies(gs);
  const [showAll, setShowAll] = useState(false);
  const stats=rosterStats(gs);
  const individuals=HOUSEHOLD_PEOPLE.filter(p=>gs.families.some(f=>f.id===p.familyId)&&(group==='全部'||ageGroup(p,gs.month)===group)&&(gender==='all'||p.gender===gender)&&(where==='all'||(where==='available'?canMeet(p,gs):where==='returned'?presenceAt(p,gs)==='returned':!canMeet(p,gs)))&&(familyType==='全部'||familyTags(p.familyId,gs.month).includes(familyType))&&(!query.trim()||`${p.name} ${p.relation} ${occupationAt(p,gs.month)} ${p.note}`.includes(query.trim()))&&(zone==='all'||FAMS.find(f=>f.id===p.familyId)?.zone===zone));
  const directoryPages=Math.max(1,Math.ceil(individuals.length/20));
  const directoryIndex=Math.min(directoryPage,directoryPages-1);
  const visibleIndividuals=individuals.slice(directoryIndex*20,(directoryIndex+1)*20);
  return (
    <div className="page">
      <header className="page-head">
        <h2>村民录</h2>
        <span className="muted">详细建档 {gs.families.length} 户 · {stats.total} 人 · 全村汇总常住 {gs.residents} 人</span>
      </header>
      {pending.length > 0 && <section className="waiting-list" aria-label="待办家庭">
        <h3>● {pending.length} 户等待处理</h3>
        <small>红点按户计，诉求满一个月未解决就会提醒。</small>
        {pending.slice(0, showAll ? pending.length : 3).map(({id, requests}) =>
          <button key={id} onClick={() => openFamily(id)}>
            <Portrait id={id} size={42} />
            <span><b>{FAMILY_BY_ID[id]?.name ?? id}家</b>
              <small>{requests.map(r => REQUEST_NAME[r.kind] + ' · ' + r.age + ' 个月').join('、')}</small>
            </span>
            <strong>查看 ›</strong>
          </button>)}
        {pending.length > 3 && <button className="waiting-more" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
          {showAll ? '收起' : '查看全部 ' + pending.length + ' 户'}
        </button>}
      </section>}
      <section className="life-card roster-summary"><b>本月人员名册</b><p>可见 {stats.present} 人 · 返乡 {stats.returned} 人 · 留守儿童 {stats.leftBehind} 人</p><p>儿童少年 {stats.children} · 青年 {stats.youth} · 中年 {stats.middle} · 老年 {stats.elder}</p><div className="seg"><button className={view==='families'?'on':''} onClick={()=>setView('families')}>家庭档案</button><button className={view==='people'?'on':''} onClick={()=>setView('people')}>个人名册</button></div></section>
      <div className={expanded ? "filters expanded" : "filters"}>
        <label className="sel village-search"><span>搜索村民</span><input value={query} onChange={e => {setQuery(e.target.value);setDirectoryPage(0);}} placeholder="姓名、特点、家庭故事" /></label>
        <button className="filter-toggle btn" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? '收起 ▴' : '筛选 ▾'}
        </button>
        <Filter label="片区" value={zone} onChange={(v) => setZone(v as Zone | 'all')} opts={[['all', '全部'], ...(Object.keys(ZONE_NAME) as Zone[]).map((z): [string, string] => [z, ZONE_NAME[z]])]} />
        <label className="sel"><span>家庭类型</span><select value={familyType} onChange={e=>setFamilyType(e.target.value)}>{['全部','夫妻家庭','寡妇户','鳏夫户','单亲家庭','留守儿童家庭','隔代照护','空巢老人家庭','外出务工 / 生活'].map(t=><option key={t}>{t}</option>)}</select></label>
        {view==='people'&&<><label className="sel"><span>性别</span><select value={gender} onChange={e=>setGender(e.target.value)}><option value="all">全部</option><option value="f">女</option><option value="m">男</option></select></label><label className="sel"><span>去向</span><select value={where} onChange={e=>setWhere(e.target.value)}><option value="all">全部</option><option value="available">本月可见</option><option value="returned">本月返乡</option><option value="away">在外 / 已搬离</option></select></label><label className="sel"><span>年龄段</span><select value={group} onChange={e=>setGroup(e.target.value)}>{['全部','儿童少年','青年','中年','老年'].map(t=><option key={t}>{t}</option>)}</select></label></>}
        {view==='families'&&<><Filter label="心情" value={mood} onChange={(v) => setMood(v as MoodF)} opts={[['all', '全部'], ['good', '心里热乎'], ['mid', '过得去'], ['bad', '有怨气']]} />
        <label className="sel"><span>诉求</span>
          <select value={req} onChange={(e) => setReq(e.target.value as ReqF)}>
            <option value="all">全部</option><option value="any">有诉求</option><option value="old">挂了一个月以上</option><option value="none">没有诉求</option>
            {(Object.keys(REQUEST_NAME) as RequestKind[]).map((k) => <option key={k} value={k}>{REQUEST_NAME[k]}</option>)}
          </select>
        </label>
        <label className="sel"><span>排序</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="default">默认</option><option value="mood">心情低的在前</option><option value="req">诉求多的在前</option>
          </select>
        </label></>}
      </div>
      {view==='people' ? <><span className="muted">显示 {individuals.length} 人，点击进入所属家庭。</span><div className="roster-grid roster-directory">{visibleIndividuals.map(p=><button className="roster-person" key={p.id} onClick={()=>openFamily(p.familyId,p.id)}><Portrait id={p.id} size={64}/><span><b>{p.name}</b><small>{ageAt(p,gs.month)} 岁 · {p.relation} · {occupationAt(p,gs.month)}</small><em>{PRESENCE_LABEL[presenceAt(p,gs)]}</em></span></button>)}</div>{individuals.length>20&&<nav className="roster-pager" aria-label="个人名册分页"><button className="btn small" disabled={directoryIndex===0} onClick={()=>setDirectoryPage(directoryIndex-1)}>上一页</button><span>{directoryIndex+1}/{directoryPages} · {individuals.length} 人</span><button className="btn small" disabled={directoryIndex+1===directoryPages} onClick={()=>setDirectoryPage(directoryIndex+1)}>下一页</button></nav>}</> : rows.length === 0 ? <Empty icon="☺">没有符合条件的人家。</Empty> : (
        <ul className="fam-list">
          {rows.map(({ d, s }) => {
            const mw = moodWord(s.mood);
            return (
              <li key={d.id}>
                <button className={`fam-row${selFamily === d.id ? ' on' : ''}`} onClick={() => openFamily(d.id)}>
                  <Portrait id={d.id} size={44} mood={moodFace(s.mood)} />
                  <span className="fr-main">
                    <b>{d.name}<small>{ZONE_NAME[d.zone]} · {HOUSE_NAME[s.house]} · {householdPersons(d.id).length} 位成员</small></b>
                    <small>{familyTags(d.id,gs.month).join(' · ')}</small><span className="fr-mood"><Bar value={s.mood} /><em className={`tone-${mw.tone}`}>{mw.text}</em></span>
                  </span>
                  <span className="fr-req">
                    {[...s.open].sort((a,b) => b.age - a.age).slice(0, 2).map((o, i) => <i key={i} className={`chip sm${o.age >= 1 ? ' urgent' : ''}`}>{REQUEST_NAME[o.kind]}</i>)}
                    {s.grudge > 0 && <i className="chip sm grudge">怨</i>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
function Filter({ label, value, onChange, opts }: { label: string; value: string; onChange: (v: string) => void; opts: Array<[string, string]> }) {
  return (
    <div className="filter"><span>{label}</span>
      <div className="seg small">{opts.map(([v, t]) => <button key={v} className={value === v ? 'on' : ''} aria-pressed={value === v} onClick={() => onChange(v)}>{t}</button>)}</div>
    </div>
  );
}
