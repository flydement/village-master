// 地图占位：M 线的 <VillageMap> 落地前使用（adapters.tsx 里自动切换，此文件届时可删）。
// 接口与 CONTRACT 第 4 节一致。
import { useEffect, useRef } from 'react';
import type { MapProps } from './adapters';
import { MAP_H, MAP_W, type Terrain } from '../engine/types';
import { BUILDING_BY_ID, FAMS, LANDMARKS } from './data';

const COLORS: Record<Terrain, string> = {
  paddy: '#7fb069', dry: '#c9b26a', forest: '#3c6b4a', hill: '#9a8c5a', pond: '#4a8aa8', river: '#3b78a8', bank: '#d8c898',
  dirt: '#b79a6a', paved: '#9a9a96', highway: '#6a6a68', yard: '#e0cf9e', plot: '#d8d0a8', grave: '#6a7a5a', kiln: '#8a5a3a',
};
const T = 16;

export function MapFallback({ state, mode, placing, selected, onTile, onFamily, onBuilding, onLandmark }: MapProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
      const t = state.map[y * MAP_W + x];
      g.fillStyle = COLORS[t?.t ?? 'dry'];
      g.fillRect(x * T, y * T, T, T);
      if ((x + y) % 2 === 0) { g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(x * T, y * T, T, T); }
      if (mode === 'land' && t) { g.fillStyle = { east: 'rgba(200,60,60,.18)', west: 'rgba(60,120,200,.18)', south: 'rgba(60,160,80,.18)', north: 'rgba(200,160,40,.18)' }[t.zone]; g.fillRect(x * T, y * T, T, T); }
    }
    for (const l of LANDMARKS) { g.fillStyle = '#7a4a2a'; g.fillRect(l.x * T, l.y * T, l.w * T, l.h * T); }
    for (const b of state.buildings) {
      g.fillStyle = b.left > 0 ? '#c98a3d' : '#a33a2d';
      g.fillRect(b.x * T, b.y * T, b.w * T, b.h * T);
      g.strokeStyle = b.uid === selected ? '#fff' : '#2a2118'; g.lineWidth = 2; g.strokeRect(b.x * T + 1, b.y * T + 1, b.w * T - 2, b.h * T - 2);
      g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText((BUILDING_BY_ID[b.defId]?.name ?? '').slice(0, 3), b.x * T + 3, b.y * T + 14);
    }
    for (const f of state.families) {
      const d = FAMS.find((x) => x.id === f.id);
      if (!d) continue;
      g.fillStyle = mode === 'mood' ? (f.mood >= 65 ? '#4ea66f' : f.mood >= 45 ? '#f0c15c' : '#c8372d') : '#f4ead0';
      g.fillRect(d.home.x * T, d.home.y * T, 3 * T, 3 * T);
      g.strokeStyle = f.id === selected ? '#c8372d' : '#2a2118'; g.lineWidth = 2; g.strokeRect(d.home.x * T + 1, d.home.y * T + 1, 3 * T - 2, 3 * T - 2);
      g.fillStyle = '#2a2118'; g.font = '12px sans-serif'; g.fillText(d.surname, d.home.x * T + 16, d.home.y * T + 30);
      if (f.open.length) { g.fillStyle = '#c8372d'; g.fillRect(d.home.x * T + 38, d.home.y * T + 2, 8, 8); }
    }
    g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '12px sans-serif';
    g.fillText('地图占位 · 等待 M 线 VillageMap', 8, 14);
    if (placing) g.fillText(`放置中：${BUILDING_BY_ID[placing]?.name ?? placing}`, 8, 30);
  }, [state, mode, placing, selected]);

  const click = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * MAP_W);
    const y = Math.floor(((e.clientY - r.top) / r.height) * MAP_H);
    const fam = FAMS.find((f) => x >= f.home.x && x < f.home.x + 3 && y >= f.home.y && y < f.home.y + 3);
    if (fam && onFamily) return onFamily(fam.id);
    const b = state.buildings.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
    if (b && onBuilding && !placing) return onBuilding(b.uid);
    const lm = LANDMARKS.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
    if (lm && onLandmark) return onLandmark(lm.id);
    onTile?.(x, y);
  };
  return <canvas ref={ref} width={MAP_W * T} height={MAP_H * T} className="map-fallback" onClick={click} />;
}
