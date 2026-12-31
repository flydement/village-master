import { useEffect, useRef, useState } from 'react';
import { Portrait } from '../adapters';
import { BUILDING_BY_ID, FAMILY_BY_ID, PEOPLE_BY_ID } from '../data';
import { useGame } from '../ctx';
import { monthLabel, season } from '../engine';
import { moodFace, moodWord, yuan } from '../format';
import { PLACES, placePeople } from './places';
import { SceneArt } from './SceneArt';
import { DialoguePanel } from './DialoguePanel';

export function VillagePanel({ initialPlace }: { initialPlace?: string | null }) {
  const { gs, setPanel, openFamily } = useGame();
  const [selected, setSelected] = useState<string | null>(initialPlace ?? null);
  const [person, setPerson] = useState<string | null>(null);
  const conversation = useRef<HTMLDivElement>(null);
  const location = useRef<HTMLElement>(null);
  useEffect(() => { if (person) conversation.current?.scrollIntoView({ block: "nearest" }); }, [person]);
  useEffect(() => { if (selected) location.current?.scrollIntoView({ block: "start" }); }, [selected]);
  const place = PLACES.find(p => p.id === selected);
  const building = gs.buildings.find(b => b.uid === selected);
  const buildingDef = building && BUILDING_BY_ID[building.defId];
  const pending = gs.families.reduce((n, f) => n + f.open.length, 0);
  const choose = (id: string | null) => { setSelected(id); setPerson(null); };
  const available = place ? placePeople(place, gs) : [];
  const activePerson = person && available.includes(person) ? person : null;
  return <div className="village-life">
    <header className="village-hero">
      <SceneArt id={season(gs.month) === "winter" ? "snow-banner" : "village-banner"} className="village-hero-art" eager />
      <div className="village-hero-copy"><span className="life-kicker">柳溪村 · 村长日记</span><h1>{monthLabel(gs.month)} · 巡村</h1><p>走进村庄，听见每一户人家的故事。</p></div>
    </header>
    <section className="chief-life life-card" aria-label="我的村长档案">
      <Portrait id="chief" gender={gs.gender} size={96} />
      <div><span className="life-kicker">今日身份 · 柳溪村村主任</span><h2>{gs.chiefName}</h2><p>本月精力 {gs.energy}/{gs.maxEnergy} · 家计 {yuan(gs.savings)}</p></div>
      <div className="chief-badges"><span>常住 <b>{gs.residents}</b></span><span>挂着的事 <b>{pending}</b></span><span>村民户数 <b>{gs.families.filter(f => !f.moved).length}</b></span></div>
    </section>
    <div className="life-shortcuts"><button onClick={() => setPanel('map')}>建设地图 <small>规划与施工</small></button><button onClick={() => setPanel('ledger')}>村务账本 <small>收支明细</small></button><button onClick={() => setPanel('board')}>今日村务 <small>查看公告</small></button></div>
    {(place || buildingDef) ? <section ref={location} className="life-location life-card">
      <div className="life-section-head"><h2>{place?.title ?? buildingDef?.name}</h2><button className="life-back" onClick={() => choose(null)}>← 返回巡村</button></div>
      <div className="place-view"><SceneArt id={place?.image ?? buildingDef!.id} className="place-view-art" /><div className="place-caption">{place?.caption ?? buildingDef?.desc}</div></div>
      {building && <p className="life-building-state">{building.left > 0 ? `在建 · 还剩 ${building.left} 个月` : '已建成开放'} · 工程质量 {building.quality}<button className="life-back" onClick={() => setPanel('map')}>查看建设地图</button></p>}
      {place && <><div className="life-section-head"><h3>这里的村民</h3><small>{available.length} 位 · 闲聊不耗精力</small></div>
      {available.length ? <div className="life-people">{available.map(id => { const f = FAMILY_BY_ID[id]; const p = PEOPLE_BY_ID[id]; const st = gs.families.find(x => x.id === id); return <button className={`life-person${activePerson === id ? ' active' : ''}`} key={id} onClick={() => setPerson(id)} aria-pressed={activePerson === id}><Portrait id={id} size={76} mood={st ? moodFace(st.mood) : 'normal'}/><span><b>{f?.name ?? p?.name ?? id}</b><small>{p?.role ?? (f?.traits?.slice(0, 2).join(' · ') || '柳溪村居民')}</small>{st && <small>{moodWord(st.mood).text} · {st.open.length} 件诉求</small>}</span></button>; })}</div> : <p className="life-note">这里暂时没有可以对话的村民。可以继续巡村。</p>}
      {activePerson && <div ref={conversation} className="life-conversation"><DialoguePanel key={activePerson} id={activePerson} gs={gs} sceneId={place?.image} onClose={() => setPerson(null)} />{FAMILY_BY_ID[activePerson] && <button className="btn block" onClick={() => openFamily(activePerson)}>办理这户人家的事务 →</button>}</div>}</>}
    </section> : <>
      <div className="life-section-head"><h2>村庄箱庭</h2><small>选择片区进入场景</small></div>
      <div className="life-grid districts">{PLACES.filter(p => p.zone).map(p => <button className="life-place" key={p.id} onClick={() => choose(p.id)}><SceneArt id={p.image} className="place-art"/><span><b>{p.title}</b><small>{p.caption}</small><em>{placePeople(p, gs).length} 户可走访 →</em></span></button>)}</div>
      <div className="life-section-head"><h2>村里的地标</h2><small>走入建筑，与居民打交道</small></div>
      <div className="life-grid landmarks">{PLACES.filter(p => !p.zone).map(p => <button className="life-place" key={p.id} onClick={() => choose(p.id)}><SceneArt id={p.image} className="place-art"/><span><b>{p.title}</b><small>{p.caption}</small><em>进入 →</em></span></button>)}</div>
      {gs.buildings.length > 0 && <><div className="life-section-head"><h2>我推动的建设</h2><small>随游戏进度更新</small></div><div className="life-grid landmarks">{gs.buildings.map(b => ({ b, d: BUILDING_BY_ID[b.defId] })).filter(({d}) => d).map(({b,d}) => <button className="life-place" key={b.uid} onClick={() => choose(b.uid)}><SceneArt id={d.id} className="place-art"/><span><b>{d.name}</b><small>{b.left > 0 ? `在建 · ${b.left} 月` : '已建成'}</small><em>查看 →</em></span></button>)}</div></>}
    </>}
  </div>;
}
