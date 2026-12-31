// 渲染器：离屏缓存静态层（地面 / 立面），每帧只叠动画与覆盖层，整体画到 768x512 的逻辑画布上。
import type { GameState, HouseLevel, Terrain } from '../../engine/types';
import { MAP_H, MAP_W, TILE } from '../../engine/types';
import { calMonth, FX, hash2, hashStr, PALETTES, Pen, seasonOf } from './palette';
import { drawHouse, drawLamp, drawWalker, tree, type WalkerLook } from './sprites';
import { CHIMNEY } from './sprites';
import { FLAT_KINDS, paintAbandoned, paintScaffold, paintStructure, type Emitter } from './structures';
import { buildWaterFrames, paintGround, type Env } from './terrain';
import { canPlace, flagOn, occupancy, placeSize, resolveWorld, type Hit, type World } from './world';

export type MapMode = 'view' | 'build' | 'land' | 'mood';
export const LW = MAP_W * TILE;
export const LH = MAP_H * TILE;
const T = TILE;

export interface Overlay {
  mode: MapMode;
  tick: number;
  hover: { tx: number; ty: number } | null;
  hoverHit: Hit | null;
  selected: string | null;
  placing: string | null;
}

interface Drawable {
  layer: number;
  y: number;
  draw: () => void;
}

interface Walker {
  x: number;
  y: number;
  tx: number;
  ty: number;
  dx: number;
  dy: number;
  look: WalkerLook;
  speed: number;
  phase: number;
}

const LAND_COLORS: Record<Terrain, string> = {
  paddy: '#E3D24A', dry: '#C98A3D', forest: '#2E7D4F', hill: '#8A9A3E', pond: '#3E8FD0', river: '#3E8FD0', bank: '#D9CBA0',
  dirt: '#B8B8B0', paved: '#B8B8B0', highway: '#6C6C78', yard: '#E8743B', plot: '#A45AD0', grave: '#7A7A8A', kiln: '#B05A30',
};
export const LAND_LEGEND: Array<[string, string]> = [
  ['宅基地', LAND_COLORS.yard], ['耕地', LAND_COLORS.paddy], ['旱地', LAND_COLORS.dry], ['林地', LAND_COLORS.forest], ['荒坡', LAND_COLORS.hill],
  ['水面', LAND_COLORS.pond], ['河滩', LAND_COLORS.bank], ['道路', LAND_COLORS.dirt], ['集体建设用地', LAND_COLORS.plot], ['坟山', LAND_COLORS.grave], ['旧窑厂', LAND_COLORS.kiln],
];

export function moodColor(m: number): string {
  return m >= 70 ? '#6DBE6A' : m >= 50 ? '#E3D24A' : m >= 30 ? '#F2A03C' : '#E8564A';
}

function mk(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d')!;
  x.imageSmoothingEnabled = false;
  return [c, x];
}

export class MapRenderer {
  readonly frame: HTMLCanvasElement;
  private fx: CanvasRenderingContext2D;
  private base: HTMLCanvasElement | null = null;
  private top: HTMLCanvasElement | null = null;
  private water: HTMLCanvasElement[] = [];
  private emitters: Emitter[] = [];
  private lamps: Array<{ x: number; y: number }> = [];
  private clouds: HTMLCanvasElement[] = [];
  private walkers: Walker[] = [];
  private roadTiles: Array<[number, number]> = [];
  private roadSet = new Set<number>();
  private cars: Array<{ lane: number; dir: number; off: number; color: string; len: number }> = [];
  private highwayY: number[] = [];
  private ghosts = new Map<string, HTMLCanvasElement>();
  private key = '';
  world!: World;
  state!: GameState;
  private env!: Env;
  night = false;
  private lastTick = -1;

  constructor() {
    const [f, x] = mk(LW, LH);
    this.frame = f;
    this.fx = x;
    this.makeClouds();
  }

  private makeClouds(): void {
    const specs = [[54, 18], [40, 14], [62, 20], [46, 16], [34, 12]];
    for (const [rx, ry] of specs) {
      const [c, x] = mk(rx * 2 + 4, ry * 2 + 4);
      for (let y = -ry; y <= ry; y++) {
        const w = rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.01)) * (1 + 0.18 * Math.sin(y * 0.7));
        const core = Math.floor(w * 0.82);
        x.fillStyle = '#10202A';
        x.fillRect(rx + 2 - core, ry + 2 + y, core * 2, 1);
        for (let k = core; k < w; k++) if ((k + y) % 2 === 0) {
          x.fillRect(rx + 2 - k, ry + 2 + y, 1, 1);
          x.fillRect(rx + 2 + k - 1, ry + 2 + y, 1, 1);
        }
      }
      this.clouds.push(c);
    }
  }

  /** 状态变化时调用；只有影响静态层的东西变了才重建 */
  update(state: GameState, night: boolean): void {
    this.state = state;
    this.night = night;
    const world = resolveWorld(state);
    this.world = world;
    const cm = calMonth(state.month);
    const season = seasonOf(state.month);
    const f = (k: string) => (flagOn(state, `built:${k}`) ? 1 : 0);
    const snowy = season === 'winter' || state.weather === 'snow';
    const env: Env = {
      world, P: PALETTES[season], season, cm, snowy,
      drought: state.weather === 'drought', flood: state.weather === 'flood',
      roadPaved: !!f('village_road'), homePaths: !!f('home_paths'), canal: !!f('canal'), levee: !!f('levee'), dredged: !!f('pond_dredge'),
    };
    this.env = env;
    let mapSig = 0;
    for (let i = 0; i < world.map.length; i += 7) mapSig = (mapSig * 31 + world.map[i].t.charCodeAt(0) + i) | 0;
    const key = [
      season, cm, snowy, env.drought, env.flood, env.roadPaved, env.homePaths, env.canal, env.levee, env.dredged, !!f('street_lights'), night, mapSig,
      world.usingDemoMap, world.families.length, world.landmarks.length,
      (state.buildings ?? []).map((b) => `${b.uid}:${b.defId}:${b.left}:${b.x}:${b.y}`).join(','),
      world.families.map((d) => { const s = world.fam.get(d.id); return `${s?.house ?? d.house}${s?.moved ? 'm' : ''}`; }).join(''),
      (state.contracts ?? []).map((c) => `${c.investorId}:${c.status}`).join(','),
    ].join('|');
    if (key === this.key) return;
    this.key = key;
    this.build(f('street_lights') > 0);
  }

  private build(lights: boolean): void {
    const { world, env, state } = this;
    const { P, season, snowy } = env;
    // 地面
    const [base, bx] = mk(LW, LH);
    paintGround(bx, env);
    this.base = base;
    this.water = buildWaterFrames(env);
    // 道路集合（供村民行走；桥面也算）
    this.roadSet.clear();
    this.roadTiles = [];
    const addRoad = (x: number, y: number) => {
      const k = y * MAP_W + x;
      if (!this.roadSet.has(k)) {
        this.roadSet.add(k);
        this.roadTiles.push([x, y]);
      }
    };
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
      const t = world.map[y * MAP_W + x].t;
      if (t === 'dirt' || t === 'paved') addRoad(x, y);
    }
    for (const l of world.landmarks) {
      if (/桥|bridge/i.test(l.id + l.name) && !/省道|highway/i.test(l.id + l.name)) for (let y = l.y; y < l.y + l.h; y++) for (let x = l.x; x < l.x + l.w; x++) addRoad(x, y);
    }
    this.highwayY = [];
    for (let y = 0; y < MAP_H; y++) {
      let n = 0;
      for (let x = 0; x < MAP_W; x++) if (world.map[y * MAP_W + x].t === 'highway') n++;
      if (n > MAP_W * 0.5) this.highwayY.push(y);
    }

    // 立面层
    const [top, tx] = mk(LW, LH);
    const items: Drawable[] = [];
    const out: Emitter[] = [];
    const lit = this.night;
    const sbase = { P, season, snow: snowy, lit };
    const at = (x: number, y: number): Terrain | null => (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H ? null : world.map[y * MAP_W + x].t);

    // 树
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
      const t = at(x, y)!;
      const v = hash2(x, y, 1);
      const px = x * T;
      const py = y * T;
      if (t === 'forest' && v < 0.9) {
        const dx = Math.floor(hash2(x, y, 2) * 5) - 2;
        const dy = Math.floor(hash2(x, y, 3) * 4);
        items.push({ layer: 1, y: py + T, draw: () => tree(new Pen(tx, px, py), P, season, snowy, 8 + dx, T - 1 - dy + 1, hash2(x, y, 4)) });
        if (v < 0.35) {
          const dx2 = (dx + 8) % 12 + 2;
          items.push({ layer: 1, y: py + T - 4, draw: () => tree(new Pen(tx, px, py), P, season, snowy, dx2, T - 8, hash2(x, y, 5)) });
        }
      } else if (t === 'hill' && v > 0.84) {
        items.push({ layer: 1, y: py + T, draw: () => tree(new Pen(tx, px, py), P, season, snowy, 8, T - 3, 0.1) });
      } else if (t === 'grave' && v > 0.7) {
        items.push({ layer: 1, y: py + T, draw: () => tree(new Pen(tx, px, py), P, season, snowy, 12, T - 2, 0.95) });
      } else if ((t === 'bank' || t === 'dirt' || t === 'dry') && v > 0.965 && !this.roadSet.has(y * MAP_W + x) && season !== 'winter') {
        items.push({ layer: 1, y: py + T, draw: () => tree(new Pen(tx, px, py), P, season, snowy, 8, T - 2, 0.2) });
      }
    }

    // 民居
    for (const d of world.families) {
      const s = world.fam.get(d.id)!;
      const px = d.home.x * T;
      const py = d.home.y * T;
      const level = s.house as HouseLevel;
      items.push({
        layer: 1, y: py + 46,
        draw: () => drawHouse(tx, px, py, level, { seed: hashStr(d.id), snow: snowy, lit, moved: s.moved, P }),
      });
      if (!s.moved) {
        const [cx, cy] = CHIMNEY[level];
        out.push({ kind: 'smoke', x: px + cx, y: py + cy, seed: hashStr(d.id) });
      }
    }

    // 地标
    for (const l of world.landmarks) {
      const kind = { v: '' };
      const px = l.x * T;
      const py = l.y * T;
      const probe: Emitter[] = [];
      const [pc, pctx] = mk(l.w * T + 2, l.h * T + 2);
      const wetAt = (xx: number, yy: number) => { const q = at(xx, yy); return q === 'river' || q === 'pond'; };
      const horiz = wetAt(l.x + Math.floor(l.w / 2), l.y - 1) || wetAt(l.x + Math.floor(l.w / 2), l.y + l.h) ? true : wetAt(l.x - 1, l.y + Math.floor(l.h / 2)) || wetAt(l.x + l.w, l.y + Math.floor(l.h / 2)) ? false : undefined;
      kind.v = paintStructure(pctx, l.id, l.name, 0, 0, l.w * T, l.h * T, { ...sbase, horiz }, probe);
      items.push({
        layer: FLAT_KINDS.has(kind.v) ? 0 : 1, y: py + l.h * T,
        draw: () => {
          tx.drawImage(pc, px, py);
          for (const e of probe) out.push({ ...e, x: e.x + px, y: e.y + py });
        },
      });
    }

    // 玩家建筑
    for (const b of state.buildings ?? []) {
      if (b.w <= 0 || b.h <= 0) continue;
      const def = world.defs.get(b.defId);
      const name = def?.name ?? b.defId;
      const px = b.x * T;
      const py = b.y * T;
      const W = b.w * T;
      const H = b.h * T;
      const probe: Emitter[] = [];
      const [pc, pctx] = mk(W + 2, H + 2);
      const building = b.left > 0;
      const kind = paintStructure(pctx, b.defId, name, 0, 0, W, H, sbase, probe);
      if (building) {
        const months = Math.max(1, def?.months ?? b.left + 1);
        const frac = Math.min(0.9, Math.max(0.15, 1 - b.left / months));
        const [sc, sctx] = mk(W + 2, H + 2);
        // 只露出已建好的下半部分
        const cut = Math.round(H * (1 - frac));
        sctx.save();
        sctx.beginPath();
        sctx.rect(0, cut, W, H - cut);
        sctx.clip();
        sctx.drawImage(pc, 0, 0);
        sctx.restore();
        const sp: Emitter[] = [];
        paintScaffold(sctx, 0, 0, W, H, frac, sp, hashStr(b.uid));
        items.push({
          layer: 1, y: py + H,
          draw: () => {
            tx.drawImage(sc, px, py);
            for (const e of sp) out.push({ ...e, x: e.x + px, y: e.y + py });
          },
        });
      } else {
        items.push({
          layer: FLAT_KINDS.has(kind) ? 0 : 1, y: py + H,
          draw: () => {
            tx.drawImage(pc, px, py);
            for (const e of probe) out.push({ ...e, x: e.x + px, y: e.y + py });
            if (b.quality < 35) {
              // 偷工减料：墙上裂缝
              const p = new Pen(tx, px, py);
              p.r(FX.outline, Math.floor(W * 0.3), Math.floor(H * 0.55), 1, 5);
              p.r(FX.outline, Math.floor(W * 0.3) + 1, Math.floor(H * 0.55) + 4, 2, 1);
            }
          },
        });
      }
    }

    // 投资商厂房
    for (const c of state.contracts ?? []) {
      const inv = world.investors.get(c.investorId);
      if (!inv || c.status === 'ended') continue;
      const { x, y, w, h } = inv.plot;
      const px = x * T;
      const py = y * T;
      const W = w * T;
      const H = h * T;
      const probe: Emitter[] = [];
      const [pc, pctx] = mk(W + 2, H + 2);
      const kind = paintStructure(pctx, inv.id, inv.investor, 0, 0, W, H, sbase, probe);
      if (c.status === 'building') {
        const [sc, sctx] = mk(W + 2, H + 2);
        const frac = 0.55;
        const cut = Math.round(H * (1 - frac));
        sctx.save();
        sctx.beginPath();
        sctx.rect(0, cut, W, H - cut);
        sctx.clip();
        sctx.drawImage(pc, 0, 0);
        sctx.restore();
        const sp: Emitter[] = [];
        paintScaffold(sctx, 0, 0, W, H, frac, sp, hashStr(inv.id));
        items.push({ layer: 1, y: py + H, draw: () => { tx.drawImage(sc, px, py); for (const e of sp) out.push({ ...e, x: e.x + px, y: e.y + py }); } });
      } else if (c.status === 'running') {
        items.push({
          layer: FLAT_KINDS.has(kind) ? 0 : 1, y: py + H,
          draw: () => { tx.drawImage(pc, px, py); for (const e of probe) out.push({ ...e, x: e.x + px, y: e.y + py }); },
        });
      } else {
        items.push({
          layer: 1, y: py + H,
          draw: () => { tx.drawImage(pc, px, py); paintAbandoned(tx, px, py, W, H, P, c.status === 'stopped'); },
        });
      }
    }

    // 网络工程
    if (env.canal) {
      for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
        if (at(x, y) !== 'paddy') continue;
        const n = at(x, y - 1);
        if (n === 'paddy' || n === null || n === 'river' || n === 'pond') continue;
        items.push({
          layer: 0, y: y * T + 5,
          draw: () => {
            const p = new Pen(tx, x * T, y * T);
            p.r(FX.concreteDark, 0, 0, T, 1);
            p.r(FX.concrete, 0, 1, T, 1);
            p.r(P.water, 0, 2, T, 2);
            p.r(P.waterLight, 3 + (x % 3) * 3, 2, 3, 1);
            p.r(FX.concreteDark, 0, 4, T, 1);
          },
        });
      }
    }
    if (env.levee) {
      for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
        if (at(x, y) !== 'bank') continue;
        const wet = (xx: number, yy: number) => { const t = at(xx, yy); return t === 'river' || t === 'bank' || t === 'pond' || t === null; };
        let near = false;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(x + dx, y + dy) === 'river') near = true;
        if (!near) continue;
        items.push({
          layer: 0, y: y * T + 6,
          draw: () => {
            const p = new Pen(tx, x * T, y * T);
            const side = (dx: number, dy: number, rx: number, ry: number, rw: number, rh: number) => {
              if (wet(x + dx, y + dy)) return;
              p.r(FX.concreteDark, rx, ry, rw, rh);
              p.r(P.grass, dx === 0 ? 0 : rx + (dx > 0 ? 1 : 0), dy === 0 ? 0 : ry + (dy > 0 ? 1 : 0), dx === 0 ? T : 3, dy === 0 ? T : 3);
              p.r(FX.concrete, dx === 0 ? 0 : rx + (dx > 0 ? 3 : 0), dy === 0 ? 0 : ry + (dy > 0 ? 3 : 0), dx === 0 ? T : 1, dy === 0 ? T : 1);
            };
            side(0, -1, 0, 0, T, 5);
            side(0, 1, 0, T - 5, T, 5);
            side(-1, 0, 0, 0, 5, T);
            side(1, 0, T - 5, 0, 5, T);
          },
        });
      }
    }

    // 路灯
    this.lamps = [];
    if (lights) {
      const cand: Array<[number, number]> = [];
      for (const [x, y] of this.roadTiles) {
        const t = at(x, y);
        if (t && (x * 2 + y * 3) % 5 === 0 && at(x, y + 1) !== 'river') cand.push([x, y]);
      }
      const step = Math.max(1, Math.ceil(cand.length / 50));
      cand.forEach(([x, y], i) => {
        if (i % step !== 0) return;
        const lx = x * T + 12;
        const ly = y * T - 7;
        this.lamps.push({ x: lx + 1, y: ly + 3 });
        items.push({ layer: 1, y: y * T + 14, draw: () => drawLamp(tx, lx, ly, lit) });
      });
    }

    items.sort((a, b) => a.layer - b.layer || a.y - b.y);
    for (const it of items) it.draw();
    this.top = top;
    this.emitters = out;
    this.ghosts.clear();
    this.initWalkers();
  }

  private initWalkers(): void {
    this.walkers = [];
    this.cars = [];
    if (this.roadTiles.length >= 6) {
      const n = Math.min(16, 5 + Math.floor((this.state.residents || 700) / 100));
      const fam = this.world.families;
      for (let i = 0; i < n; i++) {
        const [tx, ty] = this.roadTiles[Math.floor(hash2(i, 7, 3) * this.roadTiles.length)];
        const d = fam.length ? fam[Math.floor(hash2(i, 9, 3) * fam.length)] : null;
        const look: WalkerLook = d
          ? { ...d.look }
          : { skin: i % 6, hair: (i * 3) % 6, shirt: (i * 5) % 6, old: i % 5 === 0, female: i % 2 === 0 };
        this.walkers.push({ x: tx, y: ty, tx, ty, dx: 0, dy: 0, look, speed: 0.1 + hash2(i, 1, 1) * 0.06, phase: i * 7 });
      }
    }
    if (this.highwayY.length) {
      const y0 = this.highwayY[0];
      const two = this.highwayY.length >= 2;
      const colors = ['#C8452E', '#3F6FA8', '#E8E4D8', '#4E9A55', '#E3B341'];
      for (let i = 0; i < 4; i++) {
        this.cars.push({ lane: two ? (i % 2 ? y0 + 1 : y0) : y0, dir: i % 2 ? -1 : 1, off: i * 211, color: colors[i % colors.length], len: i === 2 ? 20 : 13 });
      }
    }
  }

  private stepWalkers(): void {
    for (const w of this.walkers) {
      const dx = w.tx - w.x;
      const dy = w.ty - w.y;
      const dist = Math.abs(dx) + Math.abs(dy);
      if (dist <= w.speed + 1e-6) {
        w.x = w.tx;
        w.y = w.ty;
        const opts: Array<[number, number]> = [];
        for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          if (this.roadSet.has((w.y + ay) * MAP_W + (w.x + ax))) opts.push([ax, ay]);
        }
        if (!opts.length) continue;
        const nb = opts.filter(([ax, ay]) => !(ax === -w.dx && ay === -w.dy));
        const pool = nb.length ? nb : opts;
        const fwd = pool.find(([ax, ay]) => ax === w.dx && ay === w.dy);
        const pick = fwd && Math.random() < 0.7 ? fwd : pool[Math.floor(Math.random() * pool.length)];
        w.dx = pick[0];
        w.dy = pick[1];
        w.tx = w.x + pick[0];
        w.ty = w.y + pick[1];
        if (Math.random() < 0.04) {
          w.tx = w.x;
          w.ty = w.y;
        }
      } else if (dx !== 0) {
        w.x += Math.sign(dx) * w.speed;
      } else {
        w.y += Math.sign(dy) * w.speed;
      }
    }
  }

  ghost(defId: string): HTMLCanvasElement | null {
    const def = this.world.defs.get(defId);
    if (!def) return null;
    const got = this.ghosts.get(defId);
    if (got) return got;
    const { w, h } = placeSize(def);
    const [c, x] = mk(w * T + 2, h * T + 2);
    const sink: Emitter[] = [];
    if (def.w <= 0) {
      const p = new Pen(x, 0, 0);
      p.r(FX.gold, 4, 4, 8, 8);
      p.r(FX.outline, 5, 5, 6, 6);
    } else {
      paintStructure(x, def.id, def.name, 0, 0, w * T, h * T, { P: this.env.P, season: this.env.season, snow: false, lit: false }, sink);
    }
    this.ghosts.set(defId, c);
    return c;
  }

  // ---------------- 每帧 ----------------
  draw(o: Overlay): void {
    if (!this.base || !this.top) return;
    const { fx: g } = this;
    const tick = o.tick;
    const weather = this.state.weather;
    g.imageSmoothingEnabled = false;
    g.globalAlpha = 1;
    g.drawImage(this.base, 0, 0);
    g.drawImage(this.water[Math.floor(tick / 2) % 4], 0, 0);
    g.drawImage(this.top, 0, 0);
    if (tick !== this.lastTick) {
      this.lastTick = tick;
      this.stepWalkers();
    }
    this.drawEmitters(tick);
    this.drawCars(tick);
    this.drawWalkers(tick);
    this.drawClouds(tick);
    this.drawWeather(tick, weather);
    if (this.night) {
      g.fillStyle = 'rgba(8,14,42,0.5)';
      g.fillRect(0, 0, LW, LH);
      for (const l of this.lamps) {
        for (const [r, a] of [[14, 0.1], [10, 0.12], [6, 0.18], [3, 0.4]] as const) {
          g.fillStyle = `rgba(255,233,160,${a})`;
          g.fillRect(l.x - r, l.y - r, r * 2 + 1, r * 2 + 1);
        }
      }
    }
    this.drawMode(o);
  }

  private drawEmitters(tick: number): void {
    const g = this.fx;
    const windy = this.state.weather === 'typhoon' ? 3 : this.state.weather === 'rain' ? 0.5 : 1;
    const winter = seasonOf(this.state.month) === 'winter';
    for (const e of this.emitters) {
      switch (e.kind) {
        case 'smoke':
        case 'darksmoke':
        case 'steam': {
          const dark = e.kind === 'darksmoke';
          if (e.kind === 'smoke' && !winter && (e.seed + Math.floor(tick / 48)) % 3 === 0) break;
          const n = dark ? 5 : 4;
          for (let i = 0; i < n; i++) {
            const t = ((tick + i * 4 + (e.seed % 16)) % 16) / 16;
            const sz = (dark ? 4 : 2) + Math.floor(t * (dark ? 4 : 3));
            const x = e.x + Math.round(Math.sin(t * 3 + e.seed) * 2 + t * 5 * windy);
            const y = e.y - Math.round(t * (dark ? 24 : 18));
            g.globalAlpha = Math.max(0, 0.85 - t * 0.85);
            g.fillStyle = dark ? '#5A5A5E' : e.kind === 'steam' ? '#FFFFFF' : FX.smoke;
            g.fillRect(x - Math.floor(sz / 2), y, sz, sz);
            g.fillStyle = dark ? '#3E3E42' : FX.smokeDark;
            g.fillRect(x - Math.floor(sz / 2) + sz - 1, y + 1, 1, sz - 1);
          }
          g.globalAlpha = 1;
          break;
        }
        case 'flag': {
          const f = tick % 4;
          for (let i = 0; i < 7; i++) {
            const yy = e.y + Math.round(Math.sin((i + f) * 1.1) * 1);
            g.fillStyle = FX.red;
            g.fillRect(e.x + i, yy, 1, 5);
            g.fillStyle = FX.redDark;
            g.fillRect(e.x + i, yy + 4, 1, 1);
          }
          g.fillStyle = FX.gold;
          g.fillRect(e.x + 1, e.y + 1, 2, 2);
          break;
        }
        case 'worker': {
          const f = Math.floor(tick / 2 + e.seed) % 2;
          g.fillStyle = FX.lineYellow;
          g.fillRect(e.x, e.y - 8, 4, 2);
          g.fillStyle = SKIN0;
          g.fillRect(e.x, e.y - 6, 4, 2);
          g.fillStyle = '#E8743B';
          g.fillRect(e.x, e.y - 4, 4, 3);
          g.fillStyle = '#3F4A5A';
          g.fillRect(e.x, e.y - 1, 4, 2);
          g.fillStyle = FX.woodDark;
          g.fillRect(e.x + 4, e.y - 5 + (f ? 2 : -1), 1, 4);
          g.fillStyle = FX.concreteLight;
          g.fillRect(e.x + 3, e.y - 6 + (f ? 2 : -1), 3, 1);
          break;
        }
        case 'glow': {
          if (this.night) {
            g.fillStyle = tick % 6 < 3 ? '#FF6A6A' : '#C84040';
            g.fillRect(e.x, e.y, 2, 2);
          }
          break;
        }
      }
    }
  }

  private drawCars(tick: number): void {
    const g = this.fx;
    for (const c of this.cars) {
      const span = LW + 80;
      const x = c.dir > 0 ? ((tick * 3 + c.off) % span) - 40 : span - ((tick * 3 + c.off) % span) - 40;
      const y = c.lane * T + (c.dir > 0 ? 7 : 2);
      const p = new Pen(g, x, y);
      p.r('#000', 1, 7, c.len - 2, 1);
      if (c.len > 15) {
        p.r(FX.outline, 0, 0, c.len, 8);
        p.r('#E8E4D8', 1, 1, c.len - 6, 6);
        p.r(c.color, c.dir > 0 ? c.len - 5 : 1, 2, 4, 5);
      } else {
        p.r(FX.outline, 0, 1, c.len, 6);
        p.r(c.color, 1, 2, c.len - 2, 4);
        p.r(FX.glass, c.dir > 0 ? 7 : 3, 2, 3, 2);
      }
      p.r('#14181C', 2, 7, 3, 1);
      p.r('#14181C', c.len - 5, 7, 3, 1);
      if (this.night) {
        p.r(FX.glassLit, c.dir > 0 ? c.len : -1, 3, 1, 2);
      }
    }
  }

  private drawWalkers(tick: number): void {
    const g = this.fx;
    const rain = this.state.weather === 'rain' || this.state.weather === 'typhoon' || this.state.weather === 'flood';
    const sorted = [...this.walkers].sort((a, b) => a.y - b.y);
    for (const w of sorted) {
      const dx = w.tx - w.x;
      const dy = w.ty - w.y;
      const dir = Math.abs(dx) > 0.001 ? (dx > 0 ? 2 : 1) : dy < 0 ? 3 : 0;
      const moving = Math.abs(dx) + Math.abs(dy) > 0.001;
      const frame = moving ? (Math.floor(tick / 1) + Math.floor(w.phase)) % 4 : 0;
      drawWalker(g, w.x * T + 8, w.y * T + 13, w.look, frame, dir, rain ? 1 + (Math.floor(w.phase) % 2) : 0);
    }
  }

  private drawClouds(tick: number): void {
    const w = this.state.weather;
    if (w === 'snow' || this.night) return;
    const g = this.fx;
    g.globalAlpha = w === 'sunny' || w === 'drought' ? 0.2 : 0.3;
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      const span = LW + c.width + 40;
      const x = ((i * 241 + tick * (1 + (i % 3) * 0.4)) % span) - c.width - 20;
      const y = 30 + ((i * 97) % (LH - 60)) - c.height / 2;
      g.drawImage(c, Math.round(x), Math.round(y));
    }
    g.globalAlpha = 1;
  }

  private drawWeather(tick: number, w: GameState['weather']): void {
    const g = this.fx;
    if (w === 'drought') {
      g.fillStyle = 'rgba(240,190,90,0.10)';
      g.fillRect(0, 0, LW, LH);
    } else if (w === 'flood') {
      g.fillStyle = 'rgba(50,70,70,0.14)';
      g.fillRect(0, 0, LW, LH);
    } else if (w === 'typhoon') {
      g.fillStyle = 'rgba(30,40,60,0.28)';
      g.fillRect(0, 0, LW, LH);
    } else if (w === 'rain') {
      g.fillStyle = 'rgba(40,60,90,0.16)';
      g.fillRect(0, 0, LW, LH);
    }
    if (w === 'rain' || w === 'flood' || w === 'typhoon') {
      const n = w === 'typhoon' ? 340 : 220;
      const dx = w === 'typhoon' ? -9 : -3;
      const dy = w === 'typhoon' ? 22 : 17;
      g.fillStyle = 'rgba(190,220,240,0.75)';
      for (let i = 0; i < n; i++) {
        const x = (((hash2(i, 1, 9) * LW + tick * dx) % LW) + LW) % LW;
        const y = (((hash2(i, 2, 9) * LH + tick * dy) % LH) + LH) % LH;
        g.fillRect(Math.floor(x), Math.floor(y), 1, 3);
        g.fillRect(Math.floor(x) + (dx < -5 ? -2 : -1), Math.floor(y) + 3, 1, 2);
      }
      if (w === 'typhoon') {
        g.fillStyle = '#7FB069';
        for (let i = 0; i < 18; i++) {
          const x = (((hash2(i, 3, 9) * LW + tick * -14) % LW) + LW) % LW;
          const y = (hash2(i, 4, 9) * LH + Math.sin(tick * 0.5 + i) * 10 + LH) % LH;
          g.fillRect(Math.floor(x), Math.floor(y), 2, 1);
        }
      }
    } else if (w === 'snow') {
      for (let i = 0; i < 150; i++) {
        const sz = hash2(i, 5, 9) > 0.7 ? 2 : 1;
        const x = (hash2(i, 1, 7) * LW + Math.sin(tick * 0.3 + i) * 4 + LW) % LW;
        const y = (hash2(i, 2, 7) * LH + tick * (3 + (i % 3))) % LH;
        g.fillStyle = sz === 2 ? '#FFFFFF' : '#E6EEF2';
        g.fillRect(Math.floor(x), Math.floor(y), sz, sz);
      }
    }
  }

  private drawMode(o: Overlay): void {
    const g = this.fx;
    const { world, state } = this;
    const tick = o.tick;
    if (o.mode === 'land') {
      g.globalAlpha = 0.62;
      for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
        const t = world.map[y * MAP_W + x].t;
        g.fillStyle = LAND_COLORS[t];
        g.fillRect(x * T, y * T, T, T);
      }
      g.globalAlpha = 0.5;
      g.fillStyle = '#1B1B1B';
      for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
        const t = world.map[y * MAP_W + x].t;
        const r = x + 1 < MAP_W ? world.map[y * MAP_W + x + 1].t : t;
        const d = y + 1 < MAP_H ? world.map[(y + 1) * MAP_W + x].t : t;
        const grp = (q: Terrain) => (q === 'dirt' || q === 'paved' ? 'road' : q === 'river' || q === 'pond' ? 'water' : q);
        if (grp(r) !== grp(t)) g.fillRect(x * T + T - 1, y * T, 1, T);
        if (grp(d) !== grp(t)) g.fillRect(x * T, y * T + T - 1, T, 1);
      }
      g.globalAlpha = 1;
    }
    if (o.mode === 'mood') {
      g.fillStyle = 'rgba(14,20,26,0.35)';
      g.fillRect(0, 0, LW, LH);
    }
    if (o.mode === 'build') {
      g.fillStyle = 'rgba(20,28,24,0.18)';
      g.fillRect(0, 0, LW, LH);
      g.fillStyle = 'rgba(255,255,255,0.10)';
      for (let x = 0; x <= MAP_W; x++) g.fillRect(x * T, 0, 1, LH);
      for (let y = 0; y <= MAP_H; y++) g.fillRect(0, y * T, LW, 1);
      const def = o.placing ? world.defs.get(o.placing) : undefined;
      if (def) {
        const occ = occupancy(world, state);
        const { w, h } = placeSize(def);
        // 可放置位置的淡绿提示（以左上角为准，w=h=1 才逐格显示）
        if (w === 1 && h === 1) {
          g.fillStyle = 'rgba(110,220,110,0.22)';
          for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (canPlace(world, occ, def, x, y)) g.fillRect(x * T, y * T, T, T);
        }
        if (o.hover) {
          const x0 = Math.max(0, Math.min(MAP_W - w, o.hover.tx - Math.floor((w - 1) / 2)));
          const y0 = Math.max(0, Math.min(MAP_H - h, o.hover.ty - Math.floor((h - 1) / 2)));
          const ok = canPlace(world, occ, def, x0, y0);
          const ghost = this.ghost(def.id);
          if (ghost) {
            g.globalAlpha = 0.7;
            g.drawImage(ghost, x0 * T, y0 * T);
            g.globalAlpha = 1;
          }
          g.fillStyle = ok ? 'rgba(90,230,100,0.38)' : 'rgba(240,70,60,0.45)';
          g.fillRect(x0 * T, y0 * T, w * T, h * T);
          g.fillStyle = ok ? '#7DF08A' : '#FF6A5A';
          g.fillRect(x0 * T, y0 * T, w * T, 1);
          g.fillRect(x0 * T, y0 * T + h * T - 1, w * T, 1);
          g.fillRect(x0 * T, y0 * T, 1, h * T);
          g.fillRect(x0 * T + w * T - 1, y0 * T, 1, h * T);
        }
      }
    }
    // 户头标记
    for (const d of world.families) {
      const s = world.fam.get(d.id);
      if (!s) continue;
      const cx = d.home.x * T + 24;
      const cy = d.home.y * T - 3;
      if (o.mode === 'mood') {
        const col = moodColor(s.mood);
        g.fillStyle = FX.outline;
        g.fillRect(cx - 4, cy - 3, 9, 9);
        g.fillRect(cx - 3, cy - 4, 7, 11);
        g.fillStyle = col;
        g.fillRect(cx - 3, cy - 2, 7, 7);
        g.fillRect(cx - 2, cy - 3, 5, 9);
        g.fillStyle = 'rgba(255,255,255,0.55)';
        g.fillRect(cx - 2, cy - 2, 2, 1);
        // 心情脸
        g.fillStyle = FX.outline;
        g.fillRect(cx - 2, cy, 1, 1);
        g.fillRect(cx + 2, cy, 1, 1);
        if (s.mood >= 50) { g.fillRect(cx - 1, cy + 2, 3, 1); g.fillRect(cx - 2, cy + 1, 1, 1); g.fillRect(cx + 2, cy + 1, 1, 1); }
        else { g.fillRect(cx - 1, cy + 1, 3, 1); g.fillRect(cx - 2, cy + 2, 1, 1); g.fillRect(cx + 2, cy + 2, 1, 1); }
      }
      if (o.mode === 'mood' && s.grudge > 0) {
        const blink = s.grudge >= 3 && tick % 4 < 2;
        const gx = cx + 8;
        const gy = cy - 7 + (tick % 8 < 4 ? 0 : 1);
        g.fillStyle = FX.outline;
        g.fillRect(gx - 1, gy - 1, 11, 11);
        g.fillStyle = blink ? '#FF8A6A' : FX.red;
        g.fillRect(gx, gy, 9, 9);
        g.fillStyle = FX.cream;
        // “怨”印：十字怒筋
        g.fillRect(gx + 1, gy + 1, 2, 1); g.fillRect(gx + 1, gy + 1, 1, 2);
        g.fillRect(gx + 6, gy + 1, 2, 1); g.fillRect(gx + 7, gy + 1, 1, 2);
        g.fillRect(gx + 1, gy + 7, 2, 1); g.fillRect(gx + 1, gy + 6, 1, 2);
        g.fillRect(gx + 6, gy + 7, 2, 1); g.fillRect(gx + 7, gy + 6, 1, 2);
        g.fillRect(gx + 4, gy + 3, 1, 3);
        const lv = Math.min(3, s.grudge);
        for (let i = 0; i < lv; i++) g.fillRect(gx + 1 + i * 3, gy + 10, 2, 1);
      }
      if (o.mode === 'view' && s.open.length > 0 && !s.moved) {
        // 有诉求：门口一张红边告示
        const by = cy - 4 + (tick % 8 < 4 ? 0 : 1);
        g.fillStyle = FX.outline;
        g.fillRect(cx - 4, by - 1, 9, 10);
        g.fillStyle = FX.cream;
        g.fillRect(cx - 3, by, 7, 8);
        g.fillStyle = FX.red;
        g.fillRect(cx - 3, by, 7, 1);
        g.fillRect(cx, by + 2, 1, 3);
        g.fillRect(cx, by + 6, 1, 1);
      }
    }
    // hover / selected
    const hit = o.hoverHit;
    if (hit && o.mode !== 'build') {
      g.fillStyle = 'rgba(255,255,255,0.14)';
      g.fillRect(hit.x * T, hit.y * T, hit.w * T, hit.h * T);
      this.frameRect(hit.x * T, hit.y * T, hit.w * T, hit.h * T, '#FFFFFF', 1);
    } else if (o.hover && o.mode === 'view') {
      this.frameRect(o.hover.tx * T, o.hover.ty * T, T, T, 'rgba(255,255,255,0.5)', 1);
    } else if (o.hover && o.mode === 'land') {
      this.frameRect(o.hover.tx * T, o.hover.ty * T, T, T, '#FFFFFF', 1);
    }
    if (o.selected) {
      const fam = world.families.find((d) => d.id === o.selected);
      const b = (state.buildings ?? []).find((q) => q.uid === o.selected);
      const r = fam ? { x: fam.home.x, y: fam.home.y, w: 3, h: 3 } : b ? { x: b.x, y: b.y, w: Math.max(1, b.w), h: Math.max(1, b.h) } : null;
      const inv = o.selected.startsWith('contract:') ? world.investors.get(o.selected.slice(9)) : null;
      const rr = r ?? (inv ? inv.plot : null);
      if (rr) {
        const pul = tick % 8 < 4 ? 0 : 1;
        this.frameRect(rr.x * T - 1 - pul, rr.y * T - 1 - pul, rr.w * T + 2 + pul * 2, rr.h * T + 2 + pul * 2, '#F2D13C', 2);
        g.fillStyle = FX.outline;
        g.fillRect(rr.x * T - 3 - pul, rr.y * T - 3 - pul, 4, 1);
      }
    }
  }

  private frameRect(x: number, y: number, w: number, h: number, color: string, t: number): void {
    const g = this.fx;
    g.fillStyle = color;
    g.fillRect(x, y, w, t);
    g.fillRect(x, y + h - t, w, t);
    g.fillRect(x, y, t, h);
    g.fillRect(x + w - t, y, t, h);
  }
}

const SKIN0 = '#F2C9A0';
