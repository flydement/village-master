import { useMemo, useState } from 'react';
import type { RequestKind, Zone } from '../../engine/types';
import { Portrait } from '../adapters';
import { FAMS } from '../data';
import { useGame } from '../ctx';
import { Bar, Empty } from '../widgets';
import { HOUSE_NAME, REQUEST_NAME, ZONE_NAME, moodFace, moodWord } from '../format';

type MoodF = 'all' | 'good' | 'mid' | 'bad';
type ReqF = 'all' | 'any' | 'old' | 'none' | RequestKind;
type Sort = 'default' | 'mood' | 'req';

export function VillagersPanel({ selFamily }: { selFamily: string | null }) {
  const { gs, openFamily } = useGame();
  const [query, setQuery] = useState('');
  const [zone, setZone] = useState<Zone | 'all'>('all');
  const [mood, setMood] = useState<MoodF>('all');
  const [req, setReq] = useState<ReqF>('all');
  const [sort, setSort] = useState<Sort>('default');

  const rows = useMemo(() => {
    const r = FAMS.map((d) => ({ d, s: gs.families.find((f) => f.id === d.id) })).filter((x): x is { d: typeof x.d; s: NonNullable<typeof x.s> } => !!x.s);
    const f = r.filter(({ d, s }) => {
      if (query.trim() && !`${d.name} ${d.story} ${d.traits.join(' ')}`.includes(query.trim())) return false;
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
  }, [gs.families, zone, mood, req, sort, query]);

  return (
    <div className="page">
      <header className="page-head">
        <h2>村民录</h2>
        <span className="muted">共 {gs.families.length} 户 · 当前显示 {rows.length} 户 · 常住 {gs.residents} 人</span>
      </header>
      <div className="filters">
        <label className="sel village-search"><span>搜索村民</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="姓名、特点、家庭故事" /></label>
        <Filter label="片区" value={zone} onChange={(v) => setZone(v as Zone | 'all')} opts={[['all', '全部'], ...(Object.keys(ZONE_NAME) as Zone[]).map((z): [string, string] => [z, ZONE_NAME[z]])]} />
        <Filter label="心情" value={mood} onChange={(v) => setMood(v as MoodF)} opts={[['all', '全部'], ['good', '心里热乎'], ['mid', '过得去'], ['bad', '有怨气']]} />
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
        </label>
      </div>
      {rows.length === 0 ? <Empty icon="☺">没有符合条件的人家。</Empty> : (
        <ul className="fam-list">
          {rows.map(({ d, s }) => {
            const mw = moodWord(s.mood);
            return (
              <li key={d.id}>
                <button className={`fam-row${selFamily === d.id ? ' on' : ''}`} onClick={() => openFamily(d.id)}>
                  <Portrait id={d.id} size={44} mood={moodFace(s.mood)} />
                  <span className="fr-main">
                    <b>{d.name}<small>{ZONE_NAME[d.zone]} · {HOUSE_NAME[s.house]} · {s.members} 口</small></b>
                    <span className="fr-mood"><Bar value={s.mood} /><em className={`tone-${mw.tone}`}>{mw.text}</em></span>
                  </span>
                  <span className="fr-req">
                    {s.open.slice(0, 2).map((o, i) => <i key={i} className={`chip sm${o.age >= 1 ? ' urgent' : ''}`}>{REQUEST_NAME[o.kind]}</i>)}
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
