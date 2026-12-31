// 地面瓦片：每种 Terrain 一个程序化 16x16 画法 + 河水/水田水光 4 帧。
import type { Season, Terrain } from '../../engine/types';
import { MAP_H, MAP_W, TILE } from '../../engine/types';
import { FX, hash2, Pen, type Pal } from './palette';
import { isRoad, isWater, terrainAt, type World } from './world';

export interface Env {
  world: World;
  P: Pal;
  season: Season;
  cm: number; // 1..12 自然月
  snowy: boolean;
  drought: boolean;
  flood: boolean;
  roadPaved: boolean; // built:village_road
  homePaths: boolean;
  canal: boolean;
  levee: boolean;
  dredged: boolean;
}

const T = TILE;
export const RAPE = '#F2D13C';
export const RAPE_DARK = '#D9AE22';

const at = (e: Env, x: number, y: number): Terrain | null => terrainAt(e.world, x, y);
const same = (e: Env, x: number, y: number, t: Terrain): boolean => at(e, x, y) === t;
function speckle(pen: Pen, x: number, y: number, k: number, n: number, colors: string[]): void {
  for (let i = 0; i < n; i++) {
    const px = Math.floor(hash2(x, y, k + i * 3) * T);
    const py = Math.floor(hash2(x, y, k + i * 3 + 1) * T);
    pen.p(colors[Math.floor(hash2(x, y, k + i * 3 + 2) * colors.length)], px, py);
  }
}

function grassBase(pen: Pen, e: Env, x: number, y: number, dark = false): void {
  const { P } = e;
  pen.r(dark ? P.grassDark : P.grass, 0, 0, T, T);
  speckle(pen, x, y, 11, 9, [P.grassDark, P.grassLight, P.grassDark]);
  for (let i = 0; i < 2; i++) {
    const px = 1 + Math.floor(hash2(x, y, 40 + i) * 13);
    const py = 2 + Math.floor(hash2(x, y, 50 + i) * 12);
    pen.r(P.grassDark, px, py, 1, 2);
    pen.p(P.grassLight, px + 1, py - 1);
  }
  const f = hash2(x, y, 77);
  if (f > 0.86 && e.season !== 'winter') pen.p(e.season === 'spring' ? P.cream : P.bloom, Math.floor(f * 997) % 14 + 1, Math.floor(f * 313) % 14 + 1);
}

// ---------- 水田 ----------
function paddy(pen: Pen, e: Env, x: number, y: number): void {
  const { P, cm } = e;
  const stage = cm === 3 ? 0 : cm === 4 ? 1 : cm <= 6 && cm >= 5 ? 2 : cm >= 7 && cm <= 8 ? 3 : cm >= 9 && cm <= 10 ? 4 : cm === 11 ? 5 : 6;
  const drought = e.drought && stage < 5;
  const flooded = !drought && (stage <= 2 || stage === 6);
  pen.r(drought ? P.soil : flooded ? (stage === 6 ? P.waterDeep : P.water) : P.soilDark, 0, 0, T, T);
  if (flooded && stage !== 6) speckle(pen, x, y, 5, 5, [P.waterDeep, P.waterDeep, P.waterLight]);
  if (stage === 6 && !e.snowy) speckle(pen, x, y, 5, 5, [P.waterDeep, P.deep, P.mid]);
  if (drought) {
    // 龟裂
    for (let i = 0; i < 4; i++) {
      const px = Math.floor(hash2(x, y, 90 + i) * 12);
      const py = Math.floor(hash2(x, y, 95 + i) * 12) + 1;
      pen.r(P.soilDark, px, py, 4, 1);
      pen.r(P.soilDark, px + 3, py, 1, 3);
    }
  }
  // 禾苗/稻穗：4x4 丛
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 4; i++) {
      const cx = 1 + i * 4 + (j % 2 ? 1 : 0);
      const cy = 2 + j * 4;
      const v = hash2(x * 4 + i, y * 4 + j, 3);
      if (drought) {
        if (stage >= 1 && stage <= 4) pen.r(P.sand, cx, cy + 1, 1, 3);
        continue;
      }
      switch (stage) {
        case 0:
          pen.p(P.leafLight, cx + 1, cy + 2);
          break;
        case 1:
          pen.r(P.leaf, cx, cy + 1, 2, 2);
          pen.p(P.leafLight, cx, cy + 1);
          break;
        case 2:
          pen.r(P.leafDark, cx + 1, cy, 1, 4);
          pen.r(P.leaf, cx, cy + 1, 1, 3);
          pen.r(P.leaf, cx + 2, cy + 1, 1, 3);
          pen.p(P.leafLight, cx, cy + 1);
          break;
        case 3:
          pen.r(P.leafDark, cx + 1, cy - 1, 1, 5);
          pen.r(P.leaf, cx, cy, 1, 4);
          pen.r(P.leaf, cx + 2, cy, 1, 4);
          pen.p(P.leafLight, cx, cy);
          pen.p(P.leafLight, cx + 2, cy - 1);
          if (v > 0.6) pen.p(P.light, cx + 1, cy - 1);
          break;
        case 4:
          pen.r(P.mid, cx + 1, cy - 1, 1, 5);
          pen.r(P.light, cx, cy - 1, 1, 4);
          pen.r(P.light, cx + 2, cy - 1, 1, 4);
          pen.p(P.cream, cx + 1, cy - 2);
          pen.p(P.mid, cx + 2, cy - 2);
          pen.p(P.mid, cx, cy - 1);
          break;
        case 5:
          pen.r(P.light, cx, cy + 2, 1, 2);
          pen.p(P.mid, cx + 2, cy + 3);
          break;
        default:
          break;
      }
    }
  }
  if (stage === 5 && hash2(x, y, 8) > 0.7) {
    // 稻草垛
    pen.r(P.mid, 4, 6, 8, 7);
    pen.r(P.light, 5, 6, 6, 2);
    pen.r(P.deep, 4, 12, 8, 1);
    pen.r(P.light, 6, 4, 4, 2);
  }
  // 田埂
  const sides: Array<[number, number, () => void]> = [
    [0, -1, () => pen.r(P.dirt, 0, 0, T, 2)],
    [0, 1, () => pen.r(P.dirt, 0, T - 2, T, 2)],
    [-1, 0, () => pen.r(P.dirt, 0, 0, 2, T)],
    [1, 0, () => pen.r(P.dirt, T - 2, 0, 2, T)],
  ];
  for (const [dx, dy, fn] of sides) {
    if (!same(e, x + dx, y + dy, 'paddy')) {
      fn();
      if (dx === 0) pen.r(P.dirtDark, 0, dy < 0 ? 2 : T - 3, T, 1);
      else pen.r(P.dirtDark, dx < 0 ? 2 : T - 3, 0, 1, T);
    }
  }
}

// ---------- 旱地 / 油菜花 ----------
function dry(pen: Pen, e: Env, x: number, y: number): void {
  const { P, cm } = e;
  const b = hash2(x >> 1, y >> 1, 21);
  pen.r(P.soil, 0, 0, T, T);
  for (let j = 0; j < 4; j++) {
    pen.r(P.soilDark, 0, j * 4 + 3, T, 1);
    pen.r(P.dirt, 0, j * 4, T, 1);
  }
  const crop = b < 0.45 ? 'rape' : b < 0.8 ? 'veg' : 'corn';
  const grow = cm >= 2 && cm <= 4 ? 'rape' : cm >= 5 && cm <= 9 ? 'green' : cm === 10 || cm === 11 ? 'harvest' : 'bare';
  for (let j = 0; j < 4; j++) {
    const ry = j * 4 + 1;
    if (crop === 'rape' && (grow === 'rape' || (cm === 5 && grow === 'green'))) {
      if (grow === 'rape' && cm >= 3) {
        pen.r(P.leafDark, 0, ry + 1, T, 2);
        for (let i = 0; i < T; i++) {
          const v = hash2(x * 16 + i, y * 4 + j, 4);
          if (v > 0.2) pen.r(v > 0.6 ? RAPE : RAPE_DARK, i, ry, 1, v > 0.7 ? 3 : 2);
        }
      } else {
        pen.r(P.leaf, 0, ry, T, 3);
        speckle(pen, x * 4 + j, y, 6, 3, [P.leafLight, P.leafDark]);
      }
    } else if (grow === 'green') {
      const tall = crop === 'corn';
      for (let i = 0; i < T; i += 2) {
        const v = hash2(x * 16 + i, y * 4 + j, 5);
        pen.r(v > 0.5 ? P.leaf : P.leafDark, i, tall ? ry - 2 : ry, 2, tall ? 5 : 3);
        if (v > 0.8) pen.p(crop === 'veg' ? P.bloom : P.light, i, ry - 1);
      }
    } else if (grow === 'harvest') {
      for (let i = 0; i < T; i += 3) {
        const v = hash2(x * 16 + i, y * 4 + j, 6);
        if (v > 0.55) pen.r(P.light, i, ry + 1, 2, 1);
        if (v > 0.9) pen.r(P.mid, i, ry, 3, 2);
      }
    } else if (grow === 'rape') {
      pen.r(P.leaf, 0, ry, T, 3);
    }
  }
}

function forestGround(pen: Pen, e: Env, x: number, y: number): void {
  grassBase(pen, e, x, y, true);
  speckle(pen, x, y, 30, 4, [e.P.leafDark, e.season === 'autumn' ? e.P.leaf : e.P.soilDark]);
}

function hill(pen: Pen, e: Env, x: number, y: number): void {
  const { P } = e;
  pen.r(P.grassLight, 0, 0, T, T);
  speckle(pen, x, y, 13, 10, [P.grass, P.grass, P.grassDark, P.grassLight]);
  const o = Math.floor(hash2(x, y, 3) * 6);
  for (let i = 0; i < T; i += 2) pen.p(P.grass, (i + o) % T, (i + T - o) % T);
  // 山脊线
  pen.r(P.grass, 0, 10, T, 1);
  pen.r(P.grassDark, 3, 11, 10, 1);
  if (hash2(x, y, 9) > 0.78) {
    pen.r(P.stone, 4, 6, 5, 3);
    pen.r(P.cream, 4, 6, 3, 1);
    pen.r(P.stoneDark, 4, 9, 5, 1);
  }
}

function bank(pen: Pen, e: Env, x: number, y: number): void {
  const { P } = e;
  pen.r(P.sand, 0, 0, T, T);
  speckle(pen, x, y, 17, 8, [P.dirt, P.cream, P.stone, P.sand]);
  if (e.season !== 'winter' && hash2(x, y, 5) > 0.65) {
    const rx = 2 + Math.floor(hash2(x, y, 6) * 10);
    for (let k = 0; k < 3; k++) {
      pen.r(P.leaf, rx + k * 2, 4 + (k % 2), 1, 7 - (k % 2));
      pen.p(P.soil, rx + k * 2, 3 + (k % 2));
    }
  }
}

function roadTile(pen: Pen, e: Env, x: number, y: number, t: Terrain): void {
  const { P } = e;
  const road = (dx: number, dy: number) => {
    const n = at(e, x + dx, y + dy);
    // 河上的桥面也算路
    return n !== null && (isRoad(n) || n === 'river');
  };
  if (t === 'highway') {
    pen.r(FX.roadAsphalt, 0, 0, T, T);
    speckle(pen, x, y, 3, 8, [FX.roadAsphaltLight, FX.roadAsphaltLight, FX.roadAsphalt]);
    const up = same(e, x, y - 1, 'highway');
    const down = same(e, x, y + 1, 'highway');
    const run = (dx: number, dy: number) => { let n = 0; while (n < 8 && same(e, x + dx * (n + 1), y + dy * (n + 1), 'highway')) n++; return n; };
    const horizontal = run(-1, 0) + run(1, 0) > run(0, -1) + run(0, 1);
    if (horizontal) {
      if (up && down) pen.r(FX.roadAsphaltLight, 0, 0, T, 1);
      if (down && !up) {
        pen.r(FX.white, 0, 0, T, 1);
        if (x % 2 === 0) pen.r(FX.lineYellow, 2, T - 2, 12, 1);
      }
      if (up && !down) {
        pen.r(FX.white, 0, T - 1, T, 1);
        if (x % 2 === 0) pen.r(FX.lineYellow, 2, 1, 12, 1);
      }
      if (!up && !down) {
        pen.r(FX.white, 0, 1, T, 1);
        pen.r(FX.white, 0, T - 2, T, 1);
        if (x % 2 === 0) pen.r(FX.lineYellow, 2, 7, 10, 2);
      }
    } else {
      const l = same(e, x - 1, y, 'highway');
      const r = same(e, x + 1, y, 'highway');
      if (l && r) pen.r(FX.roadAsphaltLight, 0, 0, 1, T);
      if (r && !l) {
        pen.r(FX.white, 1, 0, 1, T);
        if (y % 2 === 0) pen.r(FX.lineYellow, T - 2, 2, 1, 12);
      }
      if (l && !r) {
        pen.r(FX.white, T - 2, 0, 1, T);
        if (y % 2 === 0) pen.r(FX.lineYellow, 1, 2, 1, 12);
      }
      if (!l && !r) {
        pen.r(FX.white, 1, 0, 1, T);
        pen.r(FX.white, T - 2, 0, 1, T);
        if (y % 2 === 0) pen.r(FX.lineYellow, 7, 2, 2, 10);
      }
    }
    return;
  }
  const paved = t === 'paved' || (t === 'dirt' && e.roadPaved);
  const base = paved ? FX.concrete : P.dirt;
  pen.r(base, 0, 0, T, T);
  if (paved) {
    speckle(pen, x, y, 3, 7, [FX.concreteLight, FX.concreteDark, FX.concreteLight]);
    // 伸缩缝
    if (road(-1, 0) || road(1, 0)) pen.r(FX.concreteDark, 0, 8, T, 1);
    if (road(0, -1) || road(0, 1)) pen.r(FX.concreteDark, 8, 0, 1, T);
    pen.r(FX.concreteDark, ((x * 5 + y * 3) % 2) * 8, 0, 1, T);
  } else {
    speckle(pen, x, y, 3, 10, [P.dirtDark, P.sand, P.dirtDark, P.dirt]);
    // 车辙
    const horiz = road(-1, 0) || road(1, 0);
    const vert = road(0, -1) || road(0, 1);
    if (horiz && !vert) {
      pen.r(P.dirtDark, 0, 5, T, 1);
      pen.r(P.dirtDark, 0, 10, T, 1);
    } else if (vert && !horiz) {
      pen.r(P.dirtDark, 5, 0, 1, T);
      pen.r(P.dirtDark, 10, 0, 1, T);
    } else {
      pen.r(P.dirtDark, 4, 4, 8, 1);
      pen.r(P.dirtDark, 4, 10, 8, 1);
    }
  }
  // 路肩：邻格不是路时用草/边沿收口
  const edge = paved ? FX.concreteDark : P.dirtDark;
  const sh = (dx: number, dy: number, rx: number, ry: number, rw: number, rh: number, g0: number, g1: number) => {
    if (road(dx, dy)) return;
    const n = at(e, x + dx, y + dy);
    pen.r(edge, rx, ry, rw, rh);
    if (n !== null && n !== 'yard' && n !== 'plot') {
      pen.r(P.grass, g0, g1, dx === 0 ? T : 1, dy === 0 ? T : 1);
    }
  };
  sh(0, -1, 0, 0, T, 1, 0, 0);
  sh(0, 1, 0, T - 1, T, 1, 0, T - 1);
  sh(-1, 0, 0, 0, 1, T, 0, 0);
  sh(1, 0, T - 1, 0, 1, T, T - 1, 0);
}

function yard(pen: Pen, e: Env, x: number, y: number): void {
  const { P } = e;
  pen.r(P.sand, 0, 0, T, T);
  speckle(pen, x, y, 3, 14, [P.dirt, P.sand, P.cream, P.dirt]);
  if (e.season !== 'winter') {
    for (let i = 0; i < 3; i++) {
      if (hash2(x, y, 4 + i) > 0.45) {
        const px = Math.floor(hash2(x, y, 5 + i) * 13) + 1;
        const py = Math.floor(hash2(x, y, 9 + i) * 12) + 2;
        pen.r(P.grass, px, py, 1, 2);
        pen.r(P.grassLight, px + 1, py + 1, 1, 1);
        pen.p(P.grassDark, px - 1, py + 1);
      }
    }
  }
}

function plot(pen: Pen, e: Env, x: number, y: number): void {
  const { P } = e;
  pen.r(P.sand, 0, 0, T, T);
  speckle(pen, x, y, 3, 11, [P.dirt, P.stone, P.cream, P.sand]);
  const edgeDash = (dx: number, dy: number, rx: number, ry: number, rw: number, rh: number) => {
    if (!same(e, x + dx, y + dy, 'plot')) pen.r(P.dirtDark, rx, ry, rw, rh);
  };
  edgeDash(0, -1, 0, 0, T, 1);
  edgeDash(0, 1, 0, T - 1, T, 1);
  edgeDash(-1, 0, 0, 0, 1, T);
  edgeDash(1, 0, T - 1, 0, 1, T);
  // 角桩
  if (!same(e, x - 1, y - 1, 'plot') || (!same(e, x - 1, y, 'plot') && !same(e, x, y - 1, 'plot'))) {
    pen.r(FX.white, 0, 0, 2, 3);
    pen.p(FX.red, 0, 0);
  }
}

function grave(pen: Pen, e: Env, x: number, y: number): void {
  const { P } = e;
  grassBase(pen, e, x, y, true);
  if (hash2(x, y, 2) > 0.3) {
    const ox = Math.floor(hash2(x, y, 3) * 4);
    pen.r(P.soilDark, 3 + ox, 8, 8, 4);
    pen.r(P.soil, 4 + ox, 7, 6, 4);
    pen.r(P.dirt, 5 + ox, 7, 3, 1);
    pen.r(P.stone, 6 + ox, 3, 3, 5);
    pen.r(P.cream, 6 + ox, 3, 1, 4);
    pen.r(P.stoneDark, 8 + ox, 4, 1, 4);
  }
}

function kiln(pen: Pen, e: Env, x: number, y: number): void {
  const { P } = e;
  pen.r(P.soilDark, 0, 0, T, T);
  speckle(pen, x, y, 3, 14, [FX.brickDark, FX.brick, P.soil, FX.brickDark]);
  for (let i = 0; i < 3; i++) {
    const px = Math.floor(hash2(x, y, 7 + i) * 12);
    const py = Math.floor(hash2(x, y, 17 + i) * 12);
    pen.r(FX.brick, px, py, 3, 2);
    pen.r(FX.brickLight, px, py, 3, 1);
  }
  if (e.season !== 'winter') speckle(pen, x, y, 70, 3, [P.leaf, P.leafDark]);
}

const SNOW_COV: Partial<Record<Terrain, number>> = {
  paddy: 0.62, dry: 0.72, forest: 0.8, hill: 0.8, bank: 0.55, dirt: 0.3, paved: 0.25, yard: 0.5, plot: 0.5, grave: 0.8, kiln: 0.6, highway: 0.12,
};
function snow(pen: Pen, e: Env, x: number, y: number, t: Terrain): void {
  const cov = SNOW_COV[t];
  if (cov === undefined) return;
  for (let j = 0; j < 8; j++) {
    for (let i = 0; i < 8; i++) {
      const v = hash2(x * 8 + i, y * 8 + j, 99);
      if (v < cov) {
        pen.r(v < cov * 0.45 ? e.P.cream : e.P.light, i * 2, j * 2, 2, 2);
        if (v < cov * 0.2) pen.r(e.P.cream, i * 2, j * 2 - 1, 2, 1);
      }
    }
  }
}

export function paintTile(ctx: CanvasRenderingContext2D, e: Env, x: number, y: number, t: Terrain): void {
  const pen = new Pen(ctx, x * T, y * T);
  switch (t) {
    case 'paddy': paddy(pen, e, x, y); break;
    case 'dry': dry(pen, e, x, y); break;
    case 'forest': forestGround(pen, e, x, y); break;
    case 'hill': hill(pen, e, x, y); break;
    case 'pond':
    case 'river':
    case 'bank': bank(pen, e, x, y); break;
    case 'dirt':
    case 'paved':
    case 'highway': roadTile(pen, e, x, y, t); break;
    case 'yard': yard(pen, e, x, y); break;
    case 'plot': plot(pen, e, x, y); break;
    case 'grave': grave(pen, e, x, y); break;
    case 'kiln': kiln(pen, e, x, y); break;
  }
  if (e.snowy && !isWater(t)) snow(pen, e, x, y, t);
}

/** 整张地面（不含水面动画） */
export function paintGround(ctx: CanvasRenderingContext2D, e: Env): void {
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) paintTile(ctx, e, x, y, e.world.map[y * MAP_W + x].t);
  // 入户路：民居门前一格硬化小路
  if (e.homePaths) {
    for (const f of e.world.families) {
      const px = f.home.x + 1;
      const py = f.home.y + 3;
      const t = at(e, px, py);
      if (t && t !== 'river' && t !== 'pond' && !isRoad(t) && t !== 'paddy') {
        const pen = new Pen(ctx, px * T, py * T);
        pen.r(FX.concrete, 3, 0, 10, T);
        pen.r(FX.concreteDark, 3, 0, 1, T);
        pen.r(FX.concreteDark, 12, 0, 1, T);
        pen.r(FX.concreteLight, 5, 4, 3, 1);
        pen.r(FX.concreteLight, 8, 11, 3, 1);
      }
    }
  }
}

/** 水面（河、塘、涨水）：返回 4 帧透明画布 */
export function buildWaterFrames(e: Env): HTMLCanvasElement[] {
  const frames: HTMLCanvasElement[] = [];
  const tiles: Array<{ x: number; y: number; t: Terrain | 'flood' }> = [];
  const riverXs = new Set<number>();
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const t = e.world.map[y * MAP_W + x].t;
    if (t === 'river' || t === 'pond') tiles.push({ x, y, t });
    if (t === 'river') riverXs.add(y * 1000 + x);
  }
  if (e.flood) {
    const near = (x: number, y: number) => {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (riverXs.has((y + dy) * 1000 + (x + dx))) return Math.max(Math.abs(dx), Math.abs(dy));
      return 99;
    };
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
      const t = e.world.map[y * MAP_W + x].t;
      const d = near(x, y);
      if ((t === 'bank' && d <= 2) || ((t === 'paddy' || t === 'dry') && d <= 3)) tiles.push({ x, y, t: 'flood' });
    }
  }
  const floodSet = new Set<number>();
  for (const q of tiles) if (q.t === 'flood') floodSet.add(q.y * 1000 + q.x);
  const flood = (x: number, y: number) => floodSet.has(y * 1000 + x);
  const wet = (x: number, y: number): boolean => {
    const t = at(e, x, y);
    return t !== null && (isWater(t) || flood(x, y));
  };
  const water = e.flood ? '#8E9A7C' : e.P.water;
  const deep = e.flood ? '#7A8668' : e.P.waterDeep;
  const light = e.flood ? '#B8C0A0' : e.P.waterLight;
  for (let f = 0; f < 4; f++) {
    const c = document.createElement('canvas');
    c.width = MAP_W * T;
    c.height = MAP_H * T;
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    for (const q of tiles) {
      const pen = new Pen(ctx, q.x * T, q.y * T);
      const l = wet(q.x - 1, q.y) ? 0 : q.t === 'flood' ? 0 : 2;
      const r = wet(q.x + 1, q.y) ? 0 : q.t === 'flood' ? 0 : 2;
      const u = wet(q.x, q.y - 1) ? 0 : q.t === 'flood' ? 0 : 2;
      const d = wet(q.x, q.y + 1) ? 0 : q.t === 'flood' ? 0 : 2;
      pen.r(water, l, u, T - l - r, T - u - d);
      // 深水斑块
      const dp = hash2(q.x, q.y, 3);
      if (dp > 0.35) pen.r(deep, 2 + Math.floor(dp * 7), 5 + Math.floor(hash2(q.x, q.y, 4) * 6), 5, 3);
      // 流动的浪纹
      const rows = q.t === 'pond' ? 2 : 3;
      for (let k = 0; k < rows; k++) {
        const ry = 2 + Math.floor(hash2(q.x, q.y, 10 + k) * 12);
        const base = Math.floor(hash2(q.x, q.y, 20 + k) * T);
        const rx = (base + f * (q.t === 'pond' ? 1 : 4)) % T;
        const w = 3 + (k % 2);
        for (let i = 0; i < w; i++) {
          const xx = (rx + i) % T;
          if (xx >= l && xx < T - r && ry >= u && ry < T - d) pen.p(light, xx, ry);
        }
      }
      // 岸边浪花
      if (l && f % 2 === 0) pen.r(light, l, u, 1, T - u - d);
      if (r && f % 2 === 1) pen.r(light, T - r - 1, u, 1, T - u - d);
      if (u) pen.r(light, l, u, T - l - r, 1);
      if (d && f % 2 === 0) pen.r(deep, l, T - d - 1, T - l - r, 1);
      if (e.season === 'winter' && !e.flood && hash2(q.x, q.y, 6) > 0.5) {
        pen.r(e.P.cream, 3, 3, 5, 2);
        pen.r(e.P.light, 9, 9, 4, 2);
      }
    }
    // 水田水光（早春到初夏灌水期）
    if (!e.drought && e.cm >= 3 && e.cm <= 6) {
      for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
        if (e.world.map[y * MAP_W + x].t !== 'paddy') continue;
        const v = hash2(x, y, 31);
        const px = 3 + Math.floor(v * 9);
        const py = 3 + Math.floor(hash2(x, y, 32) * 9);
        if ((f + Math.floor(v * 4)) % 4 === 0) {
          ctx.fillStyle = e.P.cream;
          ctx.fillRect(x * T + px, y * T + py, 2, 1);
          ctx.fillRect(x * T + px, y * T + py + 1, 1, 1);
        }
      }
    }
    frames.push(c);
  }
  return frames;
}
