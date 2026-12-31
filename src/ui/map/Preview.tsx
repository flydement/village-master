// 地图独立预览：不依赖 App.tsx。入口见项目根 map-preview.html。
// URL 参数：month weather mode zoom night flags(逗号分隔) placing bare
import { useMemo, useState } from 'react';
import type { GameState, PlacedBuilding, Weather } from '../../engine/types';
import { demoState, DEMO_BUILDINGS as DEMO_ONLY } from './demo';
import { BUILDINGS } from '../../data/buildings';
import { VillageMap, type MapMode } from './VillageMap';

const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
const WEATHERS: Weather[] = ['sunny', 'rain', 'drought', 'flood', 'typhoon', 'snow'];
const MODES: MapMode[] = ['view', 'build', 'land', 'mood'];
const FLAG_OPTS = ['built:village_road', 'built:street_lights', 'built:canal', 'built:levee', 'built:home_paths'];

const bar: React.CSSProperties = { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', padding: '8px 12px', background: '#2A211A', color: '#F8F2E0', fontFamily: 'FusionPixel, monospace', fontSize: 12 };

const DEMO_BUILDINGS = BUILDINGS.length ? BUILDINGS : DEMO_ONLY;

export function Preview() {
  const [month, setMonth] = useState(Number(q.get('month') ?? 7));
  const [weather, setWeather] = useState<Weather>((q.get('weather') as Weather) ?? 'sunny');
  const [mode, setMode] = useState<MapMode>((q.get('mode') as MapMode) ?? 'view');
  const [night, setNight] = useState(q.get('night') === '1');
  const [flags, setFlags] = useState<string[]>((q.get('flags') ?? '').split(',').filter(Boolean));
  const [placing, setPlacing] = useState<string | null>(q.get('placing'));
  const [selected, setSelected] = useState<string | null>(q.get('selected'));
  const [extra, setExtra] = useState<PlacedBuilding[]>([]);
  const [log, setLog] = useState('点一下房子、建筑或空地');
  const bare = q.get('bare') === '1';
  const zoom = q.get('zoom') ? (Number(q.get('zoom')) as 1 | 2 | 3 | 4) : undefined;

  const state: GameState = useMemo(() => {
    const s = demoState({ month, weather, flags });
    return { ...s, buildings: [...s.buildings, ...extra] };
  }, [month, weather, flags, extra]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#141B18' }}>
      {!bare && (
        <div style={bar}>
          <label>月份 {month}（{['冬', '春', '夏', '秋'][Math.floor(((month % 12) + 0) / 3) % 4]}）
            <input type="range" min={1} max={60} value={month} onChange={(e) => setMonth(Number(e.target.value))} />
          </label>
          <select value={weather} onChange={(e) => setWeather(e.target.value as Weather)}>{WEATHERS.map((w) => <option key={w}>{w}</option>)}</select>
          {MODES.map((m) => (
            <button key={m} onClick={() => setMode(m)} style={{ fontWeight: m === mode ? 'bold' : 'normal' }}>{m}</button>
          ))}
          <label><input type="checkbox" checked={night} onChange={(e) => setNight(e.target.checked)} />夜</label>
          {FLAG_OPTS.map((f) => (
            <label key={f}><input type="checkbox" checked={flags.includes(f)} onChange={(e) => setFlags(e.target.checked ? [...flags, f] : flags.filter((x) => x !== f))} />{f.slice(6)}</label>
          ))}
          <select value={placing ?? ''} onChange={(e) => { setPlacing(e.target.value || null); if (e.target.value) setMode('build'); }}>
            <option value="">（不放置）</option>
            {DEMO_BUILDINGS.map((d) => <option key={d.id} value={d.id}>{d.name} {d.w}x{d.h}</option>)}
          </select>
          <span style={{ color: '#F2D98B' }}>{log}</span>
        </div>
      )}
      <div style={{ flex: 1, minHeight: 0 }}>
        <VillageMap
          state={state}
          mode={mode}
          placing={placing}
          selected={selected}
          night={night}
          initialZoom={zoom}
          onFamily={(id) => { setSelected(id); setLog(`户 ${id}`); }}
          onBuilding={(id) => { setSelected(id); setLog(`建筑 ${id}`); }}
          onLandmark={(id) => setLog(`地标 ${id}`)}
          onTile={(x, y) => {
            setLog(`格 ${x},${y}`);
            const def = placing ? DEMO_BUILDINGS.find((d) => d.id === placing) : null;
            if (def && def.w > 0) setExtra((e) => [...e, { uid: `x${e.length}`, defId: def.id, x, y, w: def.w, h: def.h, left: 2, quality: 70, builtMonth: month, contractor: 'open' }]);
          }}
        />
      </div>
    </div>
  );
}
