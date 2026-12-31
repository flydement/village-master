// 通用像素精灵：屋顶、树、民居 4 级、村民小人、路灯。
import type { HouseLevel, Season } from '../../engine/types';
import { FX, hash2, HAIRS, SKINS, SHIRTS, Pen, type Pal } from './palette';

export type Tri = [string, string, string]; // 主色 / 暗色 / 亮色

/** 人字坡屋顶：top..bot 行，顶部两侧各缩进 inset，底部为 0 */
export function roof(p: Pen, P: Pal, x0: number, x1: number, top: number, bot: number, c: Tri, inset: number, snow: boolean): void {
  const h = bot - top;
  for (let i = 0; i < h; i++) {
    const ins = h <= 1 ? 0 : Math.round(inset * (1 - i / (h - 1)));
    const xa = x0 + ins;
    const xb = x1 - ins;
    p.r(c[0], xa, top + i, xb - xa, 1);
    if (i % 3 === 2) p.r(c[1], xa, top + i, xb - xa, 1);
    p.p(c[2], xa, top + i);
    p.p(c[1], xb - 1, top + i);
    if (i % 3 === 0 && i > 0) for (let k = xa + 2 + (i % 2) * 2; k < xb - 1; k += 4) p.p(c[2], k, top + i);
  }
  p.r(c[2], x0 + inset, top, x1 - x0 - 2 * inset, 1);
  p.r(c[1], x0, bot - 1, x1 - x0, 1);
  if (snow) {
    const th = Math.max(2, Math.round(h * 0.55));
    for (let i = 0; i < th; i++) {
      const ins = h <= 1 ? 0 : Math.round(inset * (1 - i / (h - 1)));
      const xa = x0 + ins + 1;
      const xb = x1 - ins - 1;
      p.r(i % 2 ? P.light : P.cream, xa, top + i, xb - xa, 1);
    }
    for (let k = x0 + 2; k < x1 - 2; k += 3) p.p(P.cream, k, bot);
  }
}

/** 树：base 为树干底部中心 */
export function tree(p: Pen, P: Pal, season: Season, snowy: boolean, cx: number, by: number, v: number, big = false): void {
  const s = big ? 1.4 : 1;
  const bare = season === 'winter';
  if (v < 0.7 || big) {
    // 阔叶树
    const th = Math.round(5 * s);
    p.r(P.trunk, cx - 1, by - th, 2, th);
    p.p(FX.woodLight, cx - 1, by - th);
    p.r(P.shade, cx - 2, by, 5, 1);
    const top = by - th - Math.round(9 * s) + 1;
    const rows = [6, 9, 11, 12, 12, 11, 9, 6].map((w) => Math.round(w * s));
    const rh = Math.round(s);
    if (bare) {
      p.r(P.trunk, cx - 1, top + 4, 2, th + 4);
      p.r(P.trunk, cx - 4, top + 3, 2, 1);
      p.r(P.trunk, cx - 5, top + 1, 1, 3);
      p.r(P.trunk, cx + 2, top + 2, 3, 1);
      p.r(P.trunk, cx + 4, top, 1, 3);
      p.r(P.trunk, cx - 1, top + 1, 1, 3);
      if (snowy) {
        p.r(P.cream, cx - 5, top, 2, 1);
        p.r(P.cream, cx + 3, top - 1, 3, 1);
        p.r(P.cream, cx - 4, top + 2, 3, 1);
      }
      return;
    }
    const main = season === 'autumn' ? (v < 0.35 ? P.leaf : P.leafLight) : P.leaf;
    const dark = P.leafDark;
    rows.forEach((w, i) => {
      for (let k = 0; k < rh; k++) {
        const y = top + i * rh + k;
        const x0 = cx - Math.floor(w / 2);
        p.r(main, x0, y, w, 1);
        p.p(dark, x0, y);
        p.p(dark, x0 + w - 1, y);
        if (i >= rows.length - 3) p.r(dark, cx + 1, y, Math.max(0, x0 + w - cx - 1), 1);
      }
    });
    p.r(dark, cx - Math.floor(rows[0] / 2), top, rows[0], 1);
    p.r(dark, cx - Math.floor(rows[7] / 2), top + 7 * rh, rows[7], 1);
    p.r(P.leafLight, cx - 4, top + 2 * rh, 3, 1);
    p.r(P.leafLight, cx - 3, top + 3 * rh, 2, 1);
    if (season === 'autumn') {
      p.p(P.bloom, cx - 2, top + 4 * rh);
      p.p(P.bloom, cx + 2, top + 3 * rh);
    }
    if (season === 'spring' && v > 0.3) {
      p.p(P.bloom, cx - 3, top + 3 * rh);
      p.p(P.cream, cx + 1, top + 2 * rh);
      p.p(P.bloom, cx + 3, top + 5 * rh);
    }
    if (season === 'summer' && v < 0.15) p.p(P.bloom, cx, top + 4 * rh);
  } else {
    // 松/杉
    p.r(P.trunk, cx - 1, by - 3, 2, 3);
    p.r(P.shade, cx - 2, by, 5, 1);
    const tiers = [[2, by - 14], [6, by - 11], [10, by - 7]] as const;
    for (const [w, y] of tiers) {
      for (let i = 0; i < 5; i++) {
        const ww = Math.min(w + i * 1 + 1, w + 5);
        p.r(i === 4 ? P.leafDark : P.leafDark, cx - Math.floor(ww / 2) - 0, y + i, ww, 1);
        p.r(P.leaf, cx - Math.floor(ww / 2) + 1, y + i, Math.max(0, ww - 3), 1);
      }
      if (snowy) p.r(P.cream, cx - Math.floor(w / 2), y + 1, Math.max(1, w), 1);
    }
  }
}

// ---------------- 民居 ----------------
const ROOF_ACCENT: Tri[] = [
  [FX.tileRed, FX.tileRedDark, FX.tileRedLight],
  [FX.tileGrey, FX.tileGreyDark, FX.tileGreyLight],
  ['#3E7F6E', '#2C5E52', '#5BA391'],
  ['#8A6A46', '#654B30', '#AD8A60'],
];

export interface HouseOpts {
  seed: number;
  snow: boolean;
  lit: boolean;
  moved: boolean;
  P: Pal;
}
export const CHIMNEY: Record<HouseLevel, [number, number]> = { 0: [35, 8], 1: [36, 4], 2: [39, 5], 3: [37, 3] };

function win(p: Pen, x: number, y: number, w: number, h: number, o: HouseOpts, frame: string = FX.white): void {
  p.r(frame, x - 1, y - 1, w + 2, h + 2);
  if (o.moved) {
    p.r(FX.woodDark, x, y, w, h);
    p.r(FX.woodLight, x, y + Math.floor(h / 2), w, 1);
    return;
  }
  p.r(o.lit ? FX.glassLit : FX.glass, x, y, w, h);
  if (!o.lit) {
    p.r(FX.glassDark, x, y + h - 1, w, 1);
    p.p(FX.white, x + 1, y + 1);
  }
  p.r(frame, x + Math.floor(w / 2), y, 1, h);
}

export function drawHouse(ctx: CanvasRenderingContext2D, ox: number, oy: number, level: HouseLevel, o: HouseOpts): void {
  const p = new Pen(ctx, ox, oy);
  const acc = ROOF_ACCENT[Math.floor(hash2(o.seed, 5, 1) * 4)];
  // 地面阴影
  ctx.globalAlpha = 0.22;
  p.r('#000', 4, 38, 42, 6);
  ctx.globalAlpha = 1;
  if (level === 0) {
    // 土坯房：夯土墙 + 茅草/旧瓦
    p.r(FX.mud, 7, 25, 34, 15);
    for (let i = 0; i < 18; i++) p.p(hash2(o.seed, i, 2) > 0.5 ? FX.mudDark : '#C4A06E', 8 + Math.floor(hash2(o.seed, i, 3) * 32), 26 + Math.floor(hash2(o.seed, i, 4) * 12));
    p.r(FX.mudDark, 7, 38, 34, 2);
    for (let k = 7; k < 41; k += 4) p.r('#6E5A44', k, 38, 3, 2);
    p.r(FX.mudDark, 7, 25, 1, 15);
    p.r(FX.mudDark, 40, 25, 1, 15);
    // 烟囱
    p.r(FX.mudDark, 33, 8, 5, 9);
    p.r(FX.mud, 33, 8, 3, 9);
    p.r(FX.outline, 33, 7, 5, 1);
    roof(p, o.P, 3, 45, 13, 27, [FX.thatch, FX.thatchDark, '#CDB06E'], 10, o.snow);
    for (let k = 8; k < 42; k += 3) p.r(FX.thatchDark, k, 17 + (k % 2), 1, 5);
    // 门
    p.r(FX.outline, 19, 29, 10, 11);
    p.r(FX.woodDark, 20, 30, 8, 10);
    p.r(FX.wood, 20, 30, 3, 10);
    p.p(FX.gold, 26, 35);
    win(p, 9, 29, 6, 5, o, FX.woodLight);
    win(p, 33, 29, 6, 5, o, FX.woodLight);
    // 柴垛
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - (r > 1 ? 1 : 0); c++) {
      p.r(FX.woodDark, 33 + c * 3 + (r === 2 ? 2 : 0), 38 - r * 2, 3, 2);
      p.p(FX.woodLight, 34 + c * 3 + (r === 2 ? 2 : 0), 38 - r * 2);
    }
  } else if (level === 1) {
    // 砖瓦房
    p.r(FX.brick, 6, 25, 36, 15);
    for (let j = 0; j < 5; j++) {
      p.r(FX.brickDark, 6, 26 + j * 3, 36, 1);
      for (let k = 6 + (j % 2) * 3; k < 42; k += 6) p.r(FX.brickDark, k, 24 + j * 3, 1, 3);
    }
    p.r(FX.brickLight, 6, 25, 36, 1);
    p.r(FX.brickDark, 41, 25, 1, 15);
    p.r(FX.stoneDark, 6, 39, 36, 1);
    p.r(FX.brickDark, 34, 4, 5, 11);
    p.r(FX.brick, 34, 4, 3, 11);
    p.r(FX.outline, 33, 3, 7, 1);
    p.r(FX.concrete, 33, 4, 7, 1);
    roof(p, o.P, 2, 46, 11, 27, acc, 12, o.snow);
    p.r(FX.outline, 19, 28, 10, 12);
    p.r(FX.woodDark, 20, 29, 8, 11);
    p.r(FX.wood, 20, 29, 4, 11);
    p.r(FX.concrete, 18, 40, 12, 1);
    win(p, 9, 29, 7, 6, o);
    win(p, 32, 29, 7, 6, o);
    p.r(FX.red, 21, 25, 6, 2); // 门楣红纸
  } else if (level === 2) {
    // 二层小楼
    p.r(FX.wallCream, 5, 17, 38, 23);
    p.r(FX.wallCreamDark, 5, 27, 38, 2);
    p.r(FX.wallCreamDark, 42, 17, 1, 23);
    p.r(FX.stoneDark, 5, 39, 38, 1);
    roof(p, o.P, 2, 46, 10, 17, acc, 2, o.snow);
    // 水箱
    p.r(FX.concreteDark, 34, 5, 7, 5);
    p.r(FX.concreteLight, 34, 5, 7, 2);
    p.r(FX.blue, 34, 8, 7, 1);
    p.r(FX.outline, 34, 4, 7, 1);
    p.r(FX.brickDark, 39, 3, 3, 3);
    win(p, 9, 19, 7, 6, o);
    win(p, 32, 19, 7, 6, o);
    // 阳台
    p.r(FX.concrete, 17, 25, 14, 2);
    p.r(FX.woodDark, 17, 21, 14, 1);
    for (let k = 17; k < 31; k += 2) p.r(FX.woodDark, k, 21, 1, 4);
    p.r(FX.glass, 20, 19, 8, 6);
    p.r(FX.white, 23, 19, 1, 6);
    win(p, 8, 31, 7, 6, o);
    win(p, 33, 31, 7, 6, o);
    p.r(FX.outline, 19, 30, 10, 10);
    p.r(FX.woodDark, 20, 31, 8, 9);
    p.r(o.lit ? FX.glassLit : FX.glass, 21, 32, 6, 6);
    p.r(FX.wallCreamDark, 18, 40, 12, 1);
  } else {
    // 小洋楼
    p.r(FX.wallYellow, 6, 20, 36, 20);
    p.r('#D8C98C', 41, 20, 1, 20);
    p.r('#D8C98C', 6, 29, 36, 1);
    p.r(FX.stoneDark, 6, 39, 36, 1);
    roof(p, o.P, 3, 45, 5, 21, acc, 15, o.snow);
    // 老虎窗
    p.r(FX.white, 20, 10, 9, 8);
    roof(p, o.P, 19, 30, 7, 11, acc, 4, o.snow);
    p.r(o.lit ? FX.glassLit : FX.glass, 22, 12, 5, 5);
    // 窗
    win(p, 9, 22, 8, 6, o);
    win(p, 31, 22, 8, 6, o);
    win(p, 9, 32, 7, 6, o);
    win(p, 32, 32, 7, 6, o);
    // 门廊
    p.r(FX.white, 18, 28, 12, 2);
    p.r(FX.white, 18, 30, 2, 10);
    p.r(FX.white, 28, 30, 2, 10);
    p.r(FX.woodDark, 20, 31, 8, 9);
    p.r(o.lit ? FX.glassLit : FX.glass, 21, 32, 6, 6);
    p.r(FX.gold, 27, 36, 1, 1);
    // 围墙 + 绿篱
    p.r(FX.white, 2, 41, 17, 1);
    p.r(FX.white, 29, 41, 17, 1);
    for (let k = 2; k < 46; k += 3) if (k < 19 || k > 28) p.r(FX.white, k, 41, 1, 5);
    p.r(FX.concrete, 2, 45, 17, 1);
    p.r(FX.concrete, 29, 45, 17, 1);
    for (let k = 3; k < 46; k += 5) if (k < 18 || k > 28) {
      p.r(o.P.leafDark, k, 42, 4, 3);
      p.r(o.P.leaf, k, 42, 3, 2);
    }
    p.r(FX.concreteLight, 20, 41, 8, 6);
    p.r(FX.concrete, 20, 43, 8, 1);
    // 烟囱
    p.r(FX.brickDark, 36, 1, 4, 7);
    p.r(FX.brick, 36, 1, 2, 7);
  }
  if (o.moved) {
    // 外出：窗板、门封、杂草
    p.r(FX.woodDark, 19, 30, 10, 2);
    p.r(FX.woodLight, 19, 33, 10, 1);
    for (let k = 4; k < 46; k += 6) {
      const gh = 2 + Math.floor(hash2(o.seed, k, 8) * 3);
      p.r(o.P.leafDark, k, 44 - gh, 1, gh);
      p.p(o.P.leaf, k + 1, 44 - gh + 1);
    }
  }
}

// ---------------- 村民小人 ----------------
export interface WalkerLook {
  skin: number;
  hair: number;
  shirt: number;
  old: boolean;
  female: boolean;
}

/** 约 8x12，4 帧步行。dir: 0 下 1 左 2 右 3 上；(x,y) 为脚底中心 */
export function drawWalker(ctx: CanvasRenderingContext2D, x: number, y: number, look: WalkerLook, frame: number, dir: number, umbrella: number): void {
  const p = new Pen(ctx, Math.round(x) - 4, Math.round(y) - 12);
  const skin = SKINS[look.skin % 6];
  const hair = look.old ? HAIRS[3] : HAIRS[look.hair % 6];
  const shirt = SHIRTS[look.shirt % 6];
  const pants = look.female ? '#6B4A7A' : '#3F4A5A';
  const bob = frame % 2 === 1 ? 1 : 0;
  const step = frame === 1 ? -1 : frame === 3 ? 1 : 0;
  const stoop = look.old ? 1 : 0;
  ctx.globalAlpha = 0.25;
  p.r('#000', 1, 11, 6, 1);
  ctx.globalAlpha = 1;
  // 腿
  if (dir === 1 || dir === 2) {
    p.r(pants, 3 + step, 8 - bob + 1, 2, 3 + bob);
    p.r(FX.outline, 3 + step, 11, 2, 1);
    p.r(pants, 4 - step, 8 - bob + 1, 2, 3 + bob);
    p.r(FX.outline, 4 - step, 11, 2, 1);
  } else {
    p.r(pants, 2, 9 - bob, 2, 2 + bob + (step < 0 ? 0 : 0));
    p.r(pants, 4, 9 - bob, 2, 2 + bob);
    p.r(FX.outline, 2, 11, 2, 1);
    p.r(FX.outline, 4, 11, 2, 1);
    if (step !== 0) p.r(pants, step < 0 ? 2 : 4, 8, 2, 1);
  }
  // 身体
  p.r(shirt, 2, 5 - bob + stoop, 4, 4);
  p.r(look.female ? shirt : pants, 2, 8 - bob, 4, 1);
  p.r(skin, 1, 6 - bob + stoop, 1, 3 + (step ? 0 : 0));
  p.r(skin, 6, 6 - bob + stoop, 1, 3);
  // 头
  p.r(skin, 2, 1 - bob + stoop, 4, 4);
  if (dir !== 3) {
    p.p(FX.outline, 3, 3 - bob + stoop);
    p.p(FX.outline, 5, 3 - bob + stoop);
  }
  p.r(hair, 2, 0 - bob + stoop, 4, 2);
  if (dir === 3 || look.female) p.r(hair, 2, 1 - bob + stoop, 4, dir === 3 ? 3 : 1);
  if (look.female) {
    p.r(hair, 1, 1 - bob + stoop, 1, 4);
    p.r(hair, 6, 1 - bob + stoop, 1, 4);
  }
  if (look.old) {
    p.r(FX.woodDark, 7, 6, 1, 6);
  }
  if (umbrella) {
    p.r(umbrella === 1 ? FX.red : FX.blue, 0, -3, 8, 2);
    p.r(umbrella === 1 ? FX.redDark : '#2A4A78', 0, -1, 8, 1);
    p.r(FX.outline, 4, -1, 1, 3);
  }
}

export function drawLamp(ctx: CanvasRenderingContext2D, x: number, y: number, on: boolean): void {
  const p = new Pen(ctx, x, y);
  p.r(FX.outline, 1, 3, 1, 9);
  p.r('#4A5058', 0, 2, 3, 2);
  p.r(on ? FX.glassLit : '#C8C4A8', 0, 3, 3, 1);
  p.r('#4A5058', 0, 12, 3, 1);
}
