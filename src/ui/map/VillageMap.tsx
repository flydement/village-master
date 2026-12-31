import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { GameState, Terrain } from '../../engine/types';
import { MAP_H, MAP_W, TILE } from '../../engine/types';
import { LAND_LEGEND, LH, LW, MapRenderer, moodColor, type MapMode, type Overlay } from './renderer';
import { canPlace, hitTest, occupancy, placeSize, terrainAt, type Hit } from './world';

export type { MapMode };

export interface VillageMapProps {
  state: GameState;
  mode: MapMode;
  site?: {x:number; y:number} | null;
  placing?: string | null; // 正在放置的 BuildingDef.id（w>0）
  selected?: string | null; // 选中的 familyId 或 building uid
  onInvalidSite?: () => void;
  onTile?: (x: number, y: number) => void;
  onFamily?: (familyId: string) => void;
  onBuilding?: (uid: string) => void;
  onLandmark?: (id: string) => void;
  /** 可选：夜景（路灯亮、窗亮） */
  night?: boolean;
  /** 可选：初始缩放 1..4 */
  initialZoom?: 1 | 2 | 3 | 4;
  style?: CSSProperties;
  className?: string;
}

const TERRAIN_NAME: Record<Terrain, string> = {
  paddy: '水田', dry: '旱地', forest: '林地', hill: '荒坡', pond: '鱼塘', river: '柳溪河', bank: '河滩', dirt: '土路', paved: '硬化路',
  highway: '省道', yard: '宅基地', plot: '集体建设用地', grave: '坟山', kiln: '旧窑厂',
};
const HOUSE_NAME = ['土坯房', '砖瓦房', '二层小楼', '小洋楼'];
const MIN_Z = 0.2;
const MAX_Z = 4;

const FONT = '"FusionPixel", "PingFang SC", "Microsoft YaHei", monospace';
const plaque: CSSProperties = {
  background: '#5E3C22',
  border: '2px solid #2B211A',
  boxShadow: 'inset 0 0 0 1px #8A5A34, 2px 2px 0 rgba(0,0,0,0.35)',
  color: '#F8F2E0',
  fontFamily: FONT,
  fontSize: 12,
  lineHeight: '16px',
  imageRendering: 'pixelated',
};
const btn: CSSProperties = {
  ...plaque,
  width: 44,
  height: 44,
  padding: 0,
  cursor: 'pointer',
  fontSize: 16,
  lineHeight: '24px',
  textAlign: 'center',
  userSelect: 'none',
};

interface Tip {
  x: number;
  y: number;
  title: string;
  lines: string[];
  dot?: string;
}

export function VillageMap(props: VillageMapProps) {
  const { state, mode, placing = null, selected = null, night = false } = props;
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useMemo(() => new MapRenderer(), []);
  const [zoom, setZoomState] = useState<number>(props.initialZoom ?? 0);
  const zoomRef = useRef(zoom);
  const autoFit = useRef(props.initialZoom === undefined);
  const pan = useRef({ x: 0, y: 0 });
  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const dirty = useRef(true);
  const hover = useRef<{ tx: number; ty: number } | null>(null);
  const hoverHit = useRef<Hit | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  const [tip, setTip] = useState<Tip | null>(null);
  const [cursor, setCursor] = useState('grab');

  // ---- 几何 ----
  const ps = () => Math.max(0.1, zoomRef.current * size.current.dpr);
  const clampPan = useCallback(() => {
    const s = ps();
    const { w, h } = size.current;
    const mw = LW * s;
    const mh = LH * s;
    const m = 32;
    pan.current.x = mw + m * 2 <= w ? Math.floor((w - mw) / 2) : Math.min(m, Math.max(w - mw - m, pan.current.x));
    pan.current.y = mh + m * 2 <= h ? Math.floor((h - mh) / 2) : Math.min(m, Math.max(h - mh - m, pan.current.y));
    pan.current.x = Math.round(pan.current.x);
    pan.current.y = Math.round(pan.current.y);
  }, []);

  const setZoom = useCallback((z: number, cx?: number, cy?: number) => {
    const nz = Math.max(MIN_Z, Math.min(MAX_Z, z));
    autoFit.current = false;
    if (nz === zoomRef.current) return;
    const { w, h, dpr } = size.current;
    const oldS = ps();
    // 以光标（或画面中心）为锚点缩放
    const ax = cx !== undefined ? cx * dpr : w / 2;
    const ay = cy !== undefined ? cy * dpr : h / 2;
    const lx = (ax - pan.current.x) / oldS;
    const ly = (ay - pan.current.y) / oldS;
    zoomRef.current = nz;
    const newS = ps();
    pan.current.x = ax - lx * newS;
    pan.current.y = ay - ly * newS;
    clampPan();
    setZoomState(nz);
    dirty.current = true;
  }, [clampPan]);

  const fit = useCallback(() => {
    autoFit.current = true;
    const { w, h, dpr } = size.current;
    const z = Math.max(MIN_Z, Math.min(MAX_Z, (w - 24 * dpr) / (LW * dpr), (h - 24 * dpr) / (LH * dpr)));
    zoomRef.current = z;
    setZoomState(z);
    pan.current = { x: (w - LW * ps()) / 2, y: (h - LH * ps()) / 2 };
    clampPan();
    setTip(null);
    dirty.current = true;
  }, [clampPan]);

  // ---- 尺寸 ----
  useLayoutEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const apply = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(1, Math.floor(el.clientWidth * dpr));
      const h = Math.max(1, Math.floor(el.clientHeight * dpr));
      const first = size.current.w === 0;
      size.current = { w, h, dpr };
      cv.width = w;
      cv.height = h;
      cv.style.width = `${el.clientWidth}px`;
      cv.style.height = `${el.clientHeight}px`;
      if (first || zoomRef.current === 0 || autoFit.current) {
        const z = (first ? props.initialZoom : undefined) ?? Math.max(MIN_Z, Math.min(MAX_Z, (w - 24 * dpr) / (LW * dpr), (h - 24 * dpr) / (LH * dpr)));
        zoomRef.current = z;
        setZoomState(z);
        // 村子大致在地图中部偏下，初始居中
        pan.current = { x: Math.floor((w - LW * ps()) / 2), y: Math.floor((h - LH * ps()) / 2) };
      }
      clampPan();
      dirty.current = true;
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    const site = props.site;
    if (!site || !placing) return;
    hover.current = null;
    hoverHit.current = null;
    const def = renderer.world?.defs.get(placing);
    if (!def) return;
    const { w, h } = size.current;
    pan.current = { x: w / 2 - (site.x + def.w / 2) * TILE * ps(),
                    y: h / 2 - (site.y + def.h / 2) * TILE * ps() };
    clampPan();
    setTip(null);
    dirty.current = true;
  }, [props.site, placing, renderer, clampPan]);

  // ---- 状态同步 ----
  useLayoutEffect(() => {
    renderer.update(state, night);
    dirty.current = true;
  }, [renderer, state, night]);
  useEffect(() => {
    dirty.current = true;
  }, [mode, placing, selected, props.site]);

  // ---- 动画循环（8fps，requestAnimationFrame 节流） ----
  useEffect(() => {
    let raf = 0;
    let lastTick = -1;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const cv = canvas.current;
      if (!cv || size.current.w === 0 || !renderer.world) return;
      const tick = Math.floor(performance.now() / 125);
      if (tick === lastTick && !dirty.current) return;
      lastTick = tick;
      dirty.current = false;
      const p = propsRef.current;
      const ov: Overlay = { mode: p.mode, tick, hover: hover.current, hoverHit: hoverHit.current, selected: p.selected ?? null, placing: p.placing ?? null };
      renderer.draw(ov);
      const g = cv.getContext('2d')!;
      g.imageSmoothingEnabled = false;
      g.fillStyle = '#141B18';
      g.fillRect(0, 0, cv.width, cv.height);
      const s = ps();
      const { x, y } = pan.current;
      g.fillStyle = '#0B100E';
      g.fillRect(x - 3, y - 3, LW * s + 6, LH * s + 6);
      g.drawImage(renderer.frame, 0, 0, LW, LH, x, y, LW * s, LH * s);
      const def = p.placing && renderer.world.defs.get(p.placing);
      if (p.site && def) {
        const unit = TILE * s;
        const left = x + p.site.x * unit, top = y + p.site.y * unit;
        g.fillStyle = '#ffca3880';
        g.fillRect(left, top, def.w * unit, def.h * unit);
        for (const [color, width] of [['#372411', 5], ['#ffe262', 2]] as const) {
          g.strokeStyle = color;
          g.lineWidth = width * size.current.dpr;
          g.strokeRect(left, top, def.w * unit, def.h * unit);
        }
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [renderer]);

  // ---- 指针 ----
  const toTile = (clientX: number, clientY: number): { tx: number; ty: number; inMap: boolean } => {
    const r = canvas.current!.getBoundingClientRect();
    const { dpr } = size.current;
    const s = ps();
    const lx = ((clientX - r.left) * dpr - pan.current.x) / s;
    const ly = ((clientY - r.top) * dpr - pan.current.y) / s;
    const tx = Math.floor(lx / TILE);
    const ty = Math.floor(ly / TILE);
    return { tx, ty, inMap: tx >= 0 && ty >= 0 && tx < MAP_W && ty < MAP_H };
  };

  const placeAt = (tx: number, ty: number): { x: number; y: number; ok: boolean } | null => {
    const p = propsRef.current;
    if (p.mode !== 'build' || !p.placing) return null;
    const def = renderer.world.defs.get(p.placing);
    if (!def) return null;
    const { w, h } = placeSize(def);
    const x = Math.max(0, Math.min(MAP_W - w, tx - Math.floor((w - 1) / 2)));
    const y = Math.max(0, Math.min(MAP_H - h, ty - Math.floor((h - 1) / 2)));
    return { x, y, ok: canPlace(renderer.world, occupancy(renderer.world, renderer.state), def, x, y) };
  };

  const drag = useRef<{ sx: number; sy: number; px: number; py: number; moved: boolean; id: number } | null>(null);

  const updateHover = (clientX: number, clientY: number) => {
    const p = propsRef.current;
    const { tx, ty, inMap } = toTile(clientX, clientY);
    if (!inMap) {
      hover.current = null;
      hoverHit.current = null;
      setTip(null);
      setCursor(drag.current?.moved ? 'grabbing' : 'grab');
      dirty.current = true;
      return;
    }
    hover.current = { tx, ty };
    const hit = hitTest(renderer.world, renderer.state, tx, ty);
    hoverHit.current = hit;
    const r = wrap.current!.getBoundingClientRect();
    const px = clientX - r.left;
    const py = clientY - r.top;
    let next: Tip | null = null;
    const pl = placeAt(tx, ty);
    if (pl && p.placing) {
      const d = renderer.world.defs.get(p.placing);
      const sz = d ? placeSize(d) : { w: 1, h: 1 };
      next = { x: px, y: py, title: pl.ok ? '可以建在这里' : '这里不能建', lines: [`${d?.name ?? p.placing} ${sz.w}×${sz.h}`], dot: pl.ok ? '#6DBE6A' : '#E8564A' };
    } else if (hit) {
      if (hit.kind === 'family') {
        const st = renderer.world.fam.get(hit.id);
        const lines: string[] = [];
        if (st) {
          lines.push(`${HOUSE_NAME[st.house] ?? ''}${st.moved ? ' · 外出' : ''}`);
          if (p.mode === 'mood') lines.push(`心情 ${Math.round(st.mood)}${st.grudge > 0 ? ` · 怨 ${st.grudge}` : ''}`);
          if (st.open.length > 0) lines.push(`${st.open.length} 件诉求等着`);
        }
        next = { x: px, y: py, title: `${hit.name}家`, lines, dot: st && p.mode === 'mood' ? moodColor(st.mood) : undefined };
      } else {
        next = { x: px, y: py, title: hit.name, lines: [] };
      }
    } else if (p.mode === 'land' || p.mode === 'build') {
      const t = terrainAt(renderer.world, tx, ty);
      if (t) next = { x: px, y: py, title: TERRAIN_NAME[t], lines: [`(${tx}, ${ty})`] };
    }
    setTip(next);
    if (drag.current?.moved) setCursor('grabbing');
    else if (p.mode === 'build' && p.placing) setCursor(placeAt(tx, ty)?.ok ? 'copy' : 'not-allowed');
    else setCursor(hit ? 'pointer' : 'grab');
    dirty.current = true;
  };

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ distance: number; zoom: number; lx: number; ly: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.button !== 1) return;
    wrap.current?.focus({ preventScroll: true });
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size >= 2) {
      const [a,b] = [...pointers.current.values()];
      const r = canvas.current!.getBoundingClientRect();
      const cx = ((a.x+b.x)/2-r.left)*size.current.dpr;
      const cy = ((a.y+b.y)/2-r.top)*size.current.dpr;
      pinch.current = {distance: Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)), zoom:zoomRef.current, lx:(cx-pan.current.x)/ps(), ly:(cy-pan.current.y)/ps()};
      drag.current = null;
      setTip(null);
      return;
    }
    drag.current = { sx: e.clientX, sy: e.clientY, px: pan.current.x, py: pan.current.y, moved: false, id: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, {x:e.clientX,y:e.clientY});
    if (pinch.current && pointers.current.size >= 2) {
      const [a,b] = [...pointers.current.values()], start = pinch.current;
      setZoom(start.zoom * Math.hypot(a.x-b.x,a.y-b.y)/start.distance);
      const r = canvas.current!.getBoundingClientRect();
      pan.current = { x: ((a.x+b.x)/2-r.left)*size.current.dpr-start.lx*ps(), y: ((a.y+b.y)/2-r.top)*size.current.dpr-start.ly*ps() };
      clampPan();
      dirty.current = true;
      return;
    }
    const d = drag.current;
    if (d) {
      const dx = e.clientX - d.sx;
      const dy = e.clientY - d.sy;
      if (!d.moved && Math.hypot(dx, dy) > (e.pointerType === 'touch' ? 10 : 5)) d.moved = true;
      if (d.moved) {
        const dpr = size.current.dpr;
        pan.current.x = d.px + dx * dpr;
        pan.current.y = d.py + dy * dpr;
        clampPan();
        setTip(null);
        setCursor('grabbing');
        dirty.current = true;
        return;
      }
    }
    updateHover(e.clientX, e.clientY);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pinch.current) {
      if (!pointers.current.size) pinch.current = null;
      drag.current = null;
      return;
    }
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== e.pointerId || d.moved || e.button !== 0) {
      updateHover(e.clientX, e.clientY);
      return;
    }
    const p = propsRef.current;
    const { tx, ty, inMap } = toTile(e.clientX, e.clientY);
    if (!inMap) return;
    if (p.mode === 'build' && p.placing) {
      const pl = placeAt(tx, ty);
      if (pl?.ok) p.onTile?.(pl.x, pl.y);
      else { p.onInvalidSite?.(); updateHover(e.clientX, e.clientY); }
      return;
    }
    const hit = hitTest(renderer.world, renderer.state, tx, ty);
    if (hit && p.mode !== 'land') {
      if (hit.kind === 'family') return void p.onFamily?.(hit.id);
      if (p.mode === 'mood') return void p.onTile?.(tx, ty);
      if (hit.kind === 'building') return void p.onBuilding?.(hit.id);
      return void p.onLandmark?.(hit.id);
    }
    p.onTile?.(tx, ty);
  };
  const onPointerLeave = () => {
    if (drag.current) return;
    hover.current = null;
    hoverHit.current = null;
    setTip(null);
    dirty.current = true;
  };

  // 滚轮缩放：不能用 React 的被动监听
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!e.deltaY) return;
      const r = el.getBoundingClientRect();
      setZoom(zoomRef.current * Math.exp(-Math.max(-100, Math.min(100, e.deltaY * (e.deltaMode === 1 ? 16 : 1))) * 0.003), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [setZoom]);

  const onKey = (e: React.KeyboardEvent) => {
    const step = 48 * size.current.dpr;
    if (e.key === '+' || e.key === '=') setZoom(zoomRef.current * 1.25);
    else if (e.key === '-') setZoom(zoomRef.current / 1.25);
    else if (e.key === 'Home' || e.key === '0') fit();
    else if (e.key === 'ArrowLeft') pan.current.x += step;
    else if (e.key === 'ArrowRight') pan.current.x -= step;
    else if (e.key === 'ArrowUp') pan.current.y += step;
    else if (e.key === 'ArrowDown') pan.current.y -= step;
    else return;
    e.preventDefault();
    clampPan();
    dirty.current = true;
  };

  const tipStyle = (t: Tip): CSSProperties => {
    const w = wrap.current?.clientWidth ?? 0;
    const flip = t.x > w - 160;
    return { ...plaque, position: 'absolute', left: flip ? undefined : t.x + 14, right: flip ? w - t.x + 14 : undefined, top: Math.min((wrap.current?.clientHeight ?? 240) - 76, Math.max(4, t.y + 14)), padding: '3px 8px', pointerEvents: 'none', whiteSpace: 'nowrap', zIndex: 3 };
  };

  return (
    <div
      ref={wrap}
      className={props.className}
      tabIndex={0}
      aria-label="村庄地图，拖动平移，滚轮或双指缩放，按 Home 查看全村"
      onKeyDown={onKey}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 240, overflow: 'hidden', background: '#141B18', outline: 'none', touchAction: 'none', ...props.style }}
    >
      <canvas
        ref={canvas}
        style={{ display: 'block', imageRendering: 'pixelated', cursor }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={(e) => { pointers.current.delete(e.pointerId); if (!pointers.current.size) pinch.current = null; drag.current = null; setTip(null); }}
        onPointerLeave={onPointerLeave}
      />
      {tip && (
        <div style={tipStyle(tip)}>
          <div style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 6 }}>
            {tip.dot && <span style={{ width: 8, height: 8, background: tip.dot, border: '1px solid #2B211A', display: 'inline-block' }} />}
            {tip.title}
          </div>
          {tip.lines.filter(Boolean).map((l, i) => (
            <div key={i} style={{ color: '#F2D98B' }}>{l}</div>
          ))}
        </div>
      )}
      {mode === 'land' && (
        <div className="map-legend" style={{ ...plaque, position: 'absolute', left: 8, top: 8, padding: '6px 10px', zIndex: 2, pointerEvents: 'none' }}>
          <div style={{ marginBottom: 4, color: '#F2D98B' }}>用地图层</div>
          {LAND_LEGEND.map(([n, c]) => (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, background: c, border: '1px solid #2B211A', display: 'inline-block' }} />
              {n}
            </div>
          ))}
        </div>
      )}
      {mode === 'mood' && (
        <div className="map-legend" style={{ ...plaque, position: 'absolute', left: 8, top: 8, padding: '6px 10px', zIndex: 2, pointerEvents: 'none' }}>
          <div style={{ marginBottom: 4, color: '#F2D98B' }}>民意图层</div>
          {([['舒心', '#6DBE6A'], ['一般', '#E3D24A'], ['有怨气', '#F2A03C'], ['快炸了', '#E8564A']] as const).map(([n, c]) => (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, background: c, border: '1px solid #2B211A', display: 'inline-block' }} />
              {n}
            </div>
          ))}
        </div>
      )}
      <div className="map-zoom" style={{ position: 'absolute', right: 8, bottom: 8, display: 'flex', flexDirection: 'column', gap: 4, zIndex: 2 }}>
        <button type="button" style={btn} title="放大" aria-label="放大" disabled={zoom >= MAX_Z} onClick={() => setZoom(zoomRef.current * 1.25)}>＋</button>
        <div style={{ ...plaque, textAlign: 'center', padding: '2px 0', width: 44, fontSize: 11 }} aria-live="polite">{Math.round(zoom * 100)}%</div>
        <button type="button" style={btn} title="缩小" aria-label="缩小" disabled={zoom <= MIN_Z} onClick={() => setZoom(zoomRef.current / 1.25)}>－</button>
        <button
          type="button"
          style={{ ...btn, fontSize: 12 }}
          title="查看全村（Home）"
          aria-label="查看全村"
          onClick={fit}
        >
          全村
        </button>
      </div>
    </div>
  );
}
