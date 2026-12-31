import { MAP_W, MAP_H } from '../../engine/types';
import { useMemo, useState, useRef } from 'react';
import type { BuildingCategory, BuildingDef, GameState, PlacedBuilding } from '../../engine/types';
import { checkAction } from '../engine';
import { buildCost, buildMonths } from '../../engine/build';
import { CONTRACTORS as rates } from '../../engine/consts';
import { VillageMapView, hasRealMap, type MapMode } from '../adapters';
import { BLDGS, BUILDING_BY_ID } from '../data';
import { useGame } from '../ctx';
import { CATEGORY_NAME, CATEGORY_ORDER, CONTRACTORS, yuan } from '../format';
import { SceneArt } from '../immersive/SceneArt';
import { Bar, Empty } from '../widgets';

const LAYERS: Array<{ id: MapMode; label: string }> = [
  { id: 'view', label: '现状' }, { id: 'build', label: '建设' }, { id: 'land', label: '用地' }, { id: 'mood', label: '心情' },
];

function defFacts(d: BuildingDef): string[] {
  const out: string[] = [];
  if (d.income) out.push(`每月进账 ${yuan(d.income)}`);
  if (d.upkeep) out.push(`每月维护 ${yuan(d.upkeep)}`);
  if (d.jobs) out.push(`岗位 ${d.jobs}`);
  if (d.env > 0) out.push('环境 ▲'); else if (d.env < 0) out.push('环境 ▼');
  const o = d.once;
  if (o.trust) out.push(`民心 ${o.trust > 0 ? '+' : '−'}${Math.abs(o.trust)}`);
  if (o.eval) out.push(`上级分 ${o.eval > 0 ? '+' : '−'}${Math.abs(o.eval)}`);
  return out;
}
function builtCount(gs: GameState, id: string) { return gs.buildings.filter((b) => b.defId === id).length; }

export function MapPanel({ selFamily }: { selFamily: string | null }) {
  const { gs, run, openFamily, openPlace } = useGame();
  const [mode, setMode] = useState<MapMode>('view');
  const [cat, setCat] = useState<BuildingCategory>('infra');
  const [defId, setDefId] = useState<string | null>(null);
  const [contractor, setContractor] = useState<'open' | 'laohei' | 'cousin' | 'self'>('open');
  const [tile, setTile] = useState<{ x: number; y: number } | null>(null);
  const [selB, setSelB] = useState<string | null>(null);

  const def = defId ? BUILDING_BY_ID[defId] : null;
  const placing = def && def.w > 0 ? def.id : null;
  const check = useMemo(() => {
    if (!def || (def.w > 0 && !tile)) return null;
    return checkAction(gs, { id:'build', defId:def.id, x:tile?.x ?? 0, y:tile?.y ?? 0, contractor });
  }, [gs, def, tile, contractor]);
  const list = BLDGS.filter((b) => b.category === cat);
  const selBuilding: PlacedBuilding | undefined = gs.buildings.find((b) => b.uid === selB);

  const main = useRef<HTMLDivElement>(null);
  const [siteMessage, setSiteMessage] = useState('');
  const findSite = () => {
    if (!placing) return;
    const start = tile ? tile.y * MAP_W + tile.x + 1 : 0;
    for (let i = 0; i < MAP_W * MAP_H; i++) {
      const pos = (start + i) % (MAP_W * MAP_H);
      const x = pos % MAP_W, y = Math.floor(pos / MAP_W);
      if (checkAction(gs, {id:'build', defId:placing, x, y, contractor}).ok) {
        setTile({ x, y });
        setSiteMessage('');
        return;
      }
    }
    setSiteMessage('暂无可用位置，请检查预算和用地。');
  };
  const pickDef = (d: BuildingDef) => { setSiteMessage('');
    requestAnimationFrame(() => main.current?.scrollIntoView({block:'start'}));
    setDefId(d.id); setTile(null); setMode('build'); setSelB(null); };
  const sign = () => {
    if (!def) return;
    const r = run({ id: 'build', defId: def.id, x: tile?.x ?? 0, y: tile?.y ?? 0, contractor });
    if (r.ok) { if (!def.linear || !def.w) setDefId(null); setTile(null); }
  };
  const canSign = !!def && (def.w === 0 || !!tile) && (check ? check.ok : true);

  return (
    <div className="map-panel">
      <div className="map-main" ref={main}>
        <div className="map-tools">
          <div className="seg small" role="group" aria-label="图层">
            {LAYERS.map((l) => <button key={l.id} className={mode === l.id ? 'on' : ''} aria-pressed={mode === l.id} onClick={() => { setMode(l.id); setSelB(null); if (l.id !== 'build') { setDefId(null); setTile(null); } }}>{l.label}</button>)}
          </div>
          <span className="map-hint">{mode === 'build' ? (placing ? '点地图或自动找地' : def ? '选择承包方' : '从建设列表选一项建设') : mode === 'land' ? '按片区看土地' : mode === 'mood' ? '绿＝心里热乎，红＝有怨气' : '点房子看这户人家'}</span>
        </div>
        <p className="map-gestures">拖动移动 · 滚轮 / 双指缩放 · 点「全村」复位 · 点击房屋查看</p>
        <div className={`map-frame${hasRealMap ? '' : ' fallback'}`}>
          <VillageMapView
            state={gs} mode={mode} placing={placing} site={tile} selected={selB ?? selFamily}
            onInvalidSite={() => { setTile(null); setSiteMessage('这里不能建，请重新选址。'); }}
            onTile={(x, y) => { if (placing) { setTile({ x, y }); setSiteMessage(''); } }}
            onFamily={(id) => { if (!placing) openFamily(id); }}
            onBuilding={(uid) => { if (!placing) { setDefId(null); setSelB(uid); setMode((m) => (m === 'build' ? 'view' : m)); } }}
            onLandmark={(id) => { if (!placing) openPlace(id); }}
          />
        </div>
      </div>

      <aside className="build-side">
        <div className="build-tabs" role="tablist">
          {CATEGORY_ORDER.map((c) => <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => { setCat(c); setDefId(null); setTile(null); setSelB(null); setMode('build'); }}>{CATEGORY_NAME[c]}</button>)}
        </div>
        <ul className="build-list">
          {list.length === 0 && <li><Empty icon="▲">这一类暂时没有可建的。</Empty></li>}
          {list.map((b) => {
            const n = builtCount(gs, b.id);
            const locked = gs.month < b.unlockMonth;
            const limit = b.linear && !b.w ? 1 : b.max;
            const full = n >= limit;
            const poor = gs.cash < buildCost(b);
            return (
              <li key={b.id}>
                <button className={`bcard${defId === b.id ? ' on' : ''}`} disabled={locked || full} onClick={() => pickDef(b)}>
                  <SceneArt id={b.id} className="building-thumb" /><span className="bc-top"><b>{b.name}</b><span className={`cost${poor ? ' poor' : ''}`}>{yuan(buildCost(b))}{b.linear && b.w > 0 ? '/格' : ''}</span></span>
                  <span className="bc-sub">{locked ? `第 ${b.unlockMonth} 个月解锁` : full ? `已建满（${n}/${limit}）` : `工期 ${buildMonths(b)} 个月${b.w === 0 ? ' · 签字即可' : ` · ${b.w}×${b.h} 格`}${n ? ` · 已建 ${n}` : ''}`}</span>
                  <span className="bc-desc">{b.desc}</span>
                  {defFacts(b).length > 0 && <span className="facts">{defFacts(b).map((f) => <i key={f}>{f}</i>)}</span>}
                </button>
              </li>
            );
          })}
        </ul>

        {def && (
          <div className="sign-box">
            <h3>{def.name} · {Math.round(buildCost(def) * rates[contractor].cost).toLocaleString('zh-CN')} 元<button className="btn small" onClick={() => { setDefId(null); setTile(null); }}>重选工程</button></h3>
            {placing && <button className="btn" disabled={!gs.energy} onClick={findSite}>{tile ? '换一块可用地' : '自动找一块可用地'}</button>}
            {siteMessage && <p role="status">{siteMessage}</p>}
            <p className="muted">{def.w === 0 ? '网络工程，不占地块，直接签字。' : tile ? `位置 (${tile.x}, ${tile.y})${def.linear ? ' · 按格铺设，可连续点选' : ''}` : '先在地图上点一个位置。'}</p>
            {check && !check.ok && <p className="warn-line">{check.text}</p>}
            <div className="contractors" role="radiogroup" aria-label="承包方">
              {CONTRACTORS.map((c) => (
                <button key={c.id} role="radio" aria-checked={contractor === c.id} className={`ctr${contractor === c.id ? ' on' : ''}${c.gray ? ' gray' : ''}`} onClick={() => { setContractor(c.id); setSiteMessage(''); }}>
                  <b>{c.name}</b><small>{c.desc}</small>{c.gray && <em>风声 +</em>}
                </button>
              ))}
            </div>
            <button className="btn primary block" disabled={!canSign || gs.energy < 1} onClick={sign}>{gs.energy ? '签字开工 · 耗 1 精力' : '本月精力已用完'}</button>
          </div>
        )}

        {!def && selBuilding && <BuildingInfo b={selBuilding} onClose={() => setSelB(null)} />}
      </aside>
    </div>
  );
}

function BuildingInfo({ b, onClose }: { b: PlacedBuilding; onClose: () => void }) {
  const { run, openPlace } = useGame();
  const d = BUILDING_BY_ID[b.defId];
  const total = d?.months ?? 1;
  const ctr = CONTRACTORS.find((c) => c.id === b.contractor)?.name ?? '';
  return (
    <div className="sign-box">
      <SceneArt id={b.defId} className="building-thumb" /><h3>{d?.name ?? b.defId}<button className="btn icon small" onClick={onClose} aria-label="收起">✕</button></h3>
      <p className="muted">{b.left > 0 ? `在建 · 还剩 ${b.left} 个月` : `已建成（第 ${b.builtMonth} 个月）`} · 承包：{ctr}</p>
      {b.left > 0 && <Bar value={total - b.left} max={total} tone="gold" label="工期" />}
      <div className="mood-row"><span>质量 {b.quality}</span><Bar value={b.quality} label="质量" /></div>
      <button className="btn block" onClick={() => openPlace(b.uid)}>走进建筑场景</button>
      {b.left > 0 && <button className="btn block" onClick={() => run({ id: 'inspect', buildingUid: b.uid })}>去工地检查 · 耗 1 精力</button>}
    </div>
  );
}
