// 20 张事件插画 + 村口远景，160x60 逻辑像素，程序化绘制。A 线内部使用。
import type { Season } from '../../engine/types';
import { Px, hashStr, rng } from './px';

export const W = 160;
export const H = 60;

export interface Pal {
  sky: [string, string, string];
  far: string;
  near: string;
  grass: string;
  grassD: string;
  dirt: string;
  dirtD: string;
  leaf: string;
  leafD: string;
  leaf2: string;
  trunk: string;
  wall: string;
  wallD: string;
  roof: string;
  roofD: string;
  dark: string;
  light: string;
  accent: string;
  water: string;
  waterD: string;
  snow: boolean;
}

// 色板主色取自规划 4.2，其余按季节派生
export const PALS: Record<Season, Pal> = {
  spring: { sky: ['#9fd0d4', '#c4e4d4', '#eaf0cc'], far: '#8fb59a', near: '#5f9b6a', grass: '#7FB069', grassD: '#3C6B4A', dirt: '#c2a574', dirtD: '#a08558', leaf: '#6fae5e', leafD: '#3C6B4A', leaf2: '#f3b6c4', trunk: '#5a4030', wall: '#ece0c4', wallD: '#c9b88f', roof: '#7a4a3a', roofD: '#5a3428', dark: '#1F2A24', light: '#F8F2E0', accent: '#F2D98B', water: '#7fc0cc', waterD: '#4f95a8', snow: false },
  summer: { sky: ['#6fb8e4', '#9bd2ec', '#d2eeee'], far: '#4e9a78', near: '#2E6B52', grass: '#4EA66F', grassD: '#2E6B52', dirt: '#c4a672', dirtD: '#a48754', leaf: '#3f9a5c', leafD: '#256040', leaf2: '#7fcf7f', trunk: '#5a4030', wall: '#f0e6c8', wallD: '#cbbb90', roof: '#7a4638', roofD: '#563024', dark: '#16302A', light: '#FBF4D8', accent: '#F4D06A', water: '#5fb0d0', waterD: '#3a86a8', snow: false },
  autumn: { sky: ['#e2a468', '#efc790', '#f8e4b8'], far: '#b07848', near: '#7A4A2A', grass: '#b8a050', grassD: '#8a7035', dirt: '#c49a62', dirtD: '#9a7440', leaf: '#d08a3a', leafD: '#9a5a24', leaf2: '#b8472a', trunk: '#4a3322', wall: '#eadcb8', wallD: '#c2ad7e', roof: '#7a4034', roofD: '#582c24', dark: '#2A2118', light: '#F9EDD3', accent: '#F0C15C', water: '#7aa8b0', waterD: '#547f8a', snow: false },
  winter: { sky: ['#a6b8c4', '#c8d4da', '#e6ecee'], far: '#9aabb4', near: '#7B8C93', grass: '#dfe5e6', grassD: '#b6c2c6', dirt: '#c4c6c0', dirtD: '#9ea4a2', leaf: '#4f6a5a', leafD: '#2e4538', leaf2: '#ffffff', trunk: '#4a3a30', wall: '#e8e0cc', wallD: '#bfb59a', roof: '#6e4a44', roofD: '#4c322e', dark: '#1E242B', light: '#F4F6F3', accent: '#E8D8A8', water: '#9fc0cc', waterD: '#6e98a8', snow: true },
};

export const RED = '#c8372d';
export const REDD: string = '#8c2a22';
export const GOLD = '#f2c230';
const SKINS = ['#f7dcc2', '#f0c6a0', '#e2aa7c', '#c98d60'];
const SHIRTS = ['#3d6b8c', '#a8473a', '#4f7d4d', '#8a6d3b', '#6a5a86', '#4a5a68', '#c9a14a', '#7a8f96', '#d9822b', '#9c5a7a'];
const HAIRS = ['#1d1a1a', '#2f2420', '#4b3526', '#8f9296', '#e6e6e2'];

// ---------- 原件 ----------
function sky(c: Px, p: Pal, hy: number, colors: [string, string, string] = p.sky) {
  const a = Math.floor(hy * 0.38);
  const b = Math.floor(hy * 0.72);
  c.rect(0, 0, W, a, colors[0]);
  c.rect(0, a, W, b - a, colors[1]);
  c.rect(0, b, W, hy - b, colors[2]);
  c.dither(0, a - 1, W, 2, colors[1], 0);
  c.dither(0, b - 1, W, 2, colors[2], 1);
}

function hills(c: Px, y: number, amp: number, col: string, seed: number, f = 0.05, snowCap?: string) {
  const r = rng(seed);
  const ph = r() * 6;
  const ph2 = r() * 6;
  for (let x = 0; x < W; x++) {
    const h = Math.round(amp * (0.55 + 0.35 * Math.sin(x * f + ph) + 0.2 * Math.sin(x * f * 2.3 + ph2)));
    c.rect(x, y - h, 1, h + 2, col);
    if (snowCap && h > amp * 0.7) c.set(x, y - h, snowCap);
  }
}

function clouds(c: Px, col: string, seed: number, n = 4, y0 = 3, y1 = 14) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = Math.floor(r() * 150);
    const y = y0 + Math.floor(r() * (y1 - y0));
    const w = 10 + Math.floor(r() * 12);
    c.rect(x + 2, y, w - 4, 1, col);
    c.rect(x, y + 1, w, 1, col);
    c.rect(x + 3, y - 1, Math.max(3, w - 9), 1, col);
  }
}

function sun(c: Px, x: number, y: number, col: string, rad = 4) {
  c.ell(x, y, rad, rad, col);
}

function ground(c: Px, p: Pal, hy: number, seed = 1) {
  c.rect(0, hy, W, H - hy, p.grass);
  const r = rng(seed);
  c.dither(0, hy, W, 2, p.grassD, 0);
  for (let i = 0; i < 160; i++) {
    const x = Math.floor(r() * W);
    const y = hy + 2 + Math.floor(r() * (H - hy - 2));
    c.set(x, y, p.grassD);
    if (r() < 0.4) c.set(x + 1, y - 1, p.grassD);
  }
}

function tree(c: Px, p: Pal, x: number, y: number, s = 6, bloom = false) {
  const tw = s > 5 ? 2 : 1;
  c.rect(x - Math.floor(tw / 2), y - Math.floor(s * 0.9), tw, Math.floor(s * 0.9), p.trunk);
  if (p.snow) {
    // 落叶树：枝丫 + 雪
    const top = y - Math.floor(s * 1.7);
    c.line(x, y - s * 0.9, x - s * 0.6, top + 1, p.trunk);
    c.line(x, y - s * 0.9, x + s * 0.6, top, p.trunk);
    c.line(x, y - s * 0.9, x, top - 1, p.trunk);
    c.rect(x - Math.floor(s * 0.6) - 1, top, 3, 1, '#ffffff');
    c.rect(x + Math.floor(s * 0.6) - 1, top - 1, 3, 1, '#ffffff');
    return;
  }
  const cy = y - Math.floor(s * 1.2);
  c.ell(x, cy + 1, s, Math.ceil(s * 0.85), p.leafD);
  c.ell(x - 1, cy, s - 1, Math.ceil(s * 0.8), p.leaf);
  c.ell(x - Math.floor(s * 0.35), cy - Math.floor(s * 0.35), Math.max(1, Math.floor(s * 0.4)), Math.max(1, Math.floor(s * 0.3)), p.leaf2 === '#ffffff' ? p.leaf : bloom ? p.leaf2 : shade(p.leaf, 22));
  if (bloom) for (let i = 0; i < s; i++) c.set(x - s + 1 + ((i * 7) % (s * 2 - 2)), cy - 2 + ((i * 5) % 5), p.leaf2);
}

function shade(hex: string, d: number): string {
  const n = parseInt(hex.slice(1, 7), 16);
  const f = (v: number) => Math.max(0, Math.min(255, v + d));
  return '#' + ((1 << 24) | (f((n >> 16) & 255) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1);
}

interface HouseO {
  roof?: string;
  wall?: string;
  door?: boolean;
  win?: number;
  flat?: boolean;
  snow?: boolean;
  chimney?: boolean;
  shadow?: boolean;
}
/** (x,y)= 左下角；w 宽，h 墙高 */
function house(c: Px, p: Pal, x: number, y: number, w: number, h: number, o: HouseO = {}) {
  const wall = o.wall ?? p.wall;
  const roof = o.roof ?? p.roof;
  if (o.shadow !== false) c.rect(x + 1, y, w + 2, 1, p.grassD);
  c.rect(x, y - h, w, h, wall);
  c.rect(x, y - 1, w, 1, shade(wall, -34)); // 墙基
  c.rect(x + w - 2, y - h, 2, h - 1, shade(wall, -22)); // 背光面
  const rh = o.flat ? 2 : Math.max(3, Math.ceil(w / 3));
  if (o.flat) {
    c.rect(x - 1, y - h - 2, w + 2, 2, roof);
    c.rect(x - 1, y - h - 2, w + 2, 1, shade(roof, 24));
  } else {
    const cx = x + Math.floor(w / 2);
    for (let r = 0; r < rh; r++) {
      const hw = Math.min(Math.floor(w / 2) + 1, Math.floor((r + 1) * ((w / 2 + 1) / rh)));
      c.rect(cx - hw, y - h - rh + r, hw * 2 + (w % 2 ? 1 : 0), 1, r % 2 ? shade(roof, -14) : roof);
    }
    c.rect(x - 1, y - h - 1, w + 2, 1, shade(roof, -26));
    c.rect(x - 1, y - h, w + 2, 1, shade(roof, -40));
  }
  if (o.snow) c.rect(x, y - h - (o.flat ? 2 : rh), w, 1, '#ffffff');
  if (o.chimney) {
    c.rect(x + w - 5, y - h - rh - 2, 2, 3, shade(p.wallD, -30));
  }
  const nWin = o.win ?? Math.max(1, Math.floor(w / 9));
  const gap = Math.floor(w / (nWin + (o.door === false ? 0 : 1)));
  for (let i = 0; i < nWin; i++) {
    const wx = x + 2 + Math.floor(i * gap * 1.05);
    if (wx + 3 > x + w - 2) break;
    c.rect(wx, y - h + 2, 3, 3, p.dark);
    c.rect(wx, y - h + 2, 3, 1, '#6e8fa4');
    c.rect(wx + 1, y - h + 2, 1, 3, '#f0e6c8');
  }
  if (o.door !== false) {
    const dx = x + Math.floor(w / 2) - 1;
    c.rect(dx, y - 5, 3, 5, '#6b4524');
    c.set(dx + 2, y - 3, GOLD);
  }
}

interface PersonO {
  shirt?: string;
  hair?: string;
  skin?: string;
  pants?: string;
  hat?: 'helmet' | 'cap' | 'straw' | 'shade';
  big?: boolean;
  back?: boolean;
  arm?: 'up' | 'out' | 'hold';
  item?: string; // 手持物颜色
  long?: boolean; // 长发
  white?: boolean; // 白色上衣/围裙
}
/** x 为中心，y 为脚底 */
function person(c: Px, x: number, y: number, o: PersonO = {}) {
  const skin = o.skin ?? SKINS[(x * 7 + y) % 3];
  const hair = o.hair ?? HAIRS[(x + y) % 3];
  const shirt = o.shirt ?? SHIRTS[(x * 3 + y) % SHIRTS.length];
  const pants = o.pants ?? '#34404a';
  if (o.big) {
    c.rect(x - 2, y - 3, 2, 3, pants);
    c.rect(x + 1, y - 3, 2, 3, pants);
    c.rect(x - 2, y, 2, 1, '#241a14');
    c.rect(x + 1, y, 2, 1, '#241a14');
    c.rect(x - 3, y - 8, 7, 5, shirt);
    c.rect(x - 3, y - 8, 7, 1, shade(shirt, 22));
    c.rect(x + 2, y - 7, 2, 4, shade(shirt, -22));
    c.rect(x - 4, y - 7, 1, 4, shade(shirt, -10));
    c.rect(x + 4, y - 7, 1, 4, shade(shirt, -10));
    c.set(x - 4, y - 3, skin);
    c.set(x + 4, y - 3, skin);
    c.rect(x - 2, y - 13, 5, 5, skin);
    if (o.back) c.rect(x - 2, y - 13, 5, 4, hair);
    else {
      c.rect(x - 2, y - 13, 5, 2, hair);
      c.set(x - 1, y - 10, '#2a1f19');
      c.set(x + 1, y - 10, '#2a1f19');
    }
    if (o.long) c.rect(x - 3, y - 12, 1, 5, hair), c.rect(x + 3, y - 12, 1, 5, hair);
    if (o.hat === 'helmet') c.rect(x - 3, y - 14, 7, 2, GOLD), c.rect(x - 2, y - 15, 5, 1, GOLD);
    if (o.hat === 'cap') c.rect(x - 3, y - 14, 7, 2, '#4a6a52');
    if (o.hat === 'straw') c.rect(x - 4, y - 14, 9, 1, '#d8b86a'), c.rect(x - 2, y - 15, 5, 1, '#d8b86a');
    if (o.arm === 'up') {
      c.rect(x + 4, y - 11, 1, 5, shirt);
      c.set(x + 4, y - 12, skin);
    } else if (o.arm === 'out') {
      c.rect(x + 4, y - 7, 3, 1, shirt);
      c.set(x + 7, y - 7, skin);
    }
    if (o.item) c.rect(x + 5, y - 5, 2, 3, o.item);
  } else {
    c.rect(x - 1, y - 2, 1, 2, pants);
    c.rect(x + 1, y - 2, 1, 2, pants);
    c.rect(x - 2, y - 5, 5, 3, shirt);
    c.set(x - 2, y - 5, shade(shirt, 24));
    c.rect(x + 2, y - 5, 1, 3, shade(shirt, -20));
    c.rect(x - 1, y - 8, 3, 3, skin);
    if (o.back) c.rect(x - 1, y - 8, 3, 2, hair);
    else c.rect(x - 1, y - 8, 3, 1, hair);
    if (o.long) c.rect(x - 2, y - 8, 1, 4, hair), c.rect(x + 2, y - 8, 1, 4, hair);
    if (o.hat === 'helmet') c.rect(x - 2, y - 9, 5, 2, GOLD);
    if (o.hat === 'cap') c.rect(x - 2, y - 9, 5, 2, '#4a6a52');
    if (o.hat === 'straw') c.rect(x - 3, y - 9, 7, 1, '#d8b86a'), c.rect(x - 1, y - 10, 3, 1, '#d8b86a');
    if (o.arm === 'up') c.rect(x + 3, y - 8, 1, 3, skin);
    if (o.item) c.rect(x + 3, y - 4, 1, 2, o.item);
  }
}

function crowd(c: Px, x0: number, x1: number, y: number, step: number, seed: number, o: PersonO = {}) {
  const r = rng(seed);
  for (let x = x0; x <= x1; x += step) {
    const j = Math.floor(r() * 3) - 1;
    person(c, x + j, y + Math.floor(r() * 2), {
      ...o,
      shirt: SHIRTS[Math.floor(r() * SHIRTS.length)],
      hair: HAIRS[Math.floor(r() * HAIRS.length)],
      long: r() < 0.25,
    });
  }
}

function fakeText(c: Px, x: number, y: number, w: number, col: string, seed: number) {
  const r = rng(seed);
  for (let i = 0; i < w; i += 3) {
    if (r() < 0.12) continue;
    c.rect(x + i, y, 2, 2, col);
    if (r() < 0.5) c.set(x + i + 1, y + 2, col);
  }
}

function banner(c: Px, x: number, y: number, w: number, h: number, col = RED, txt = GOLD, seed = 3) {
  c.rect(x, y, w, h, col);
  c.rect(x, y, w, 1, shade(col, 24));
  c.rect(x, y + h - 1, w, 1, shade(col, -30));
  fakeText(c, x + 2, y + Math.floor(h / 2) - 1, w - 4, txt, seed);
}

function lantern(c: Px, x: number, y: number) {
  c.rect(x, y, 1, 2, '#2a1f19');
  c.rect(x - 1, y + 2, 3, 3, RED);
  c.set(x, y + 3, GOLD);
  c.rect(x, y + 5, 1, 1, GOLD);
}

function smoke(c: Px, x: number, y: number, n = 5, col = '#e8ecec') {
  for (let i = 0; i < n; i++) c.rect(x + ((i * 2) % 3) - 1 + i, y - i * 2, 2 + (i >> 1), 1 + (i > 2 ? 1 : 0), col);
}

function rain(c: Px, seed: number, n = 70, col = '#dfe9ef') {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = Math.floor(r() * W);
    const y = Math.floor(r() * H);
    c.set(x, y, col);
    c.set(x - 1, y + 1, col);
  }
}

function snowfall(c: Px, seed: number, n = 90) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = Math.floor(r() * W);
    const y = Math.floor(r() * H);
    c.set(x, y, '#ffffff');
    if (r() < 0.2) c.rect(x, y, 2, 2, '#ffffff');
  }
}

function pole(c: Px, x: number, y: number, h: number, col = '#4a3a2c') {
  c.rect(x, y - h, 1, h, col);
}

function path(c: Px, p: Pal, hy: number) {
  // 透视土路：远窄近宽
  for (let y = hy; y < H; y++) {
    const t = (y - hy) / (H - hy);
    const hw = 3 + Math.floor(t * 34);
    c.rect(80 - hw, y, hw * 2, 1, p.dirt);
    c.set(80 - hw, y, p.dirtD);
    c.set(80 + hw - 1, y, p.dirtD);
  }
}

function fence(c: Px, x0: number, x1: number, y: number, col: string) {
  for (let x = x0; x <= x1; x += 4) c.rect(x, y - 3, 1, 4, col);
  c.rect(x0, y - 2, x1 - x0 + 1, 1, col);
}

function flagpole(c: Px, x: number, y: number, h: number) {
  c.rect(x, y - h, 1, h, '#cfd2d2');
  c.rect(x + 1, y - h, 6, 4, RED);
  c.set(x + 2, y - h + 1, GOLD);
}

function sandbags(c: Px, x0: number, x1: number, y: number) {
  for (let x = x0; x < x1; x += 4) {
    c.rect(x, y - 2, 4, 2, '#c8b078');
    c.rect(x, y - 2, 4, 1, '#dcc88e');
    c.set(x + 3, y - 1, '#a08858');
  }
}

// ---------- 场景 ----------
type Scene = (c: Px, p: Pal, r: () => number) => void;

const meeting: Scene = (c, p) => {
  const hy = 24;
  sky(c, p, hy);
  clouds(c, p.sky[2], 11);
  hills(c, hy + 2, 8, p.far, 4);
  hills(c, hy + 3, 5, p.near, 9, 0.09);
  ground(c, p, hy + 2, 5);
  // 晒谷场
  c.ell(80, 46, 74, 13, p.dirt);
  c.ell(80, 46, 74, 13, p.dirt);
  c.dither(30, 36, 100, 3, p.dirtD, 0);
  tree(c, p, 8, 38, 8);
  tree(c, p, 150, 36, 7);
  tree(c, p, 24, 34, 5);
  // 村委会
  house(c, p, 46, 36, 68, 14, { roof: '#6b4a3a', wall: '#e6d6b0', win: 6, door: true, flat: false });
  banner(c, 54, 26, 52, 5, RED, GOLD, 8);
  flagpole(c, 118, 36, 22);
  flagpole(c, 40, 36, 18);
  // 台与大喇叭
  c.rect(70, 34, 22, 3, RED);
  c.rect(70, 34, 22, 1, shade(RED, 30));
  c.rect(71, 37, 20, 1, REDD);
  person(c, 81, 34, { big: true, shirt: '#4a6d8c', arm: 'up' });
  person(c, 74, 34, { shirt: '#3a4a58' });
  person(c, 88, 34, { shirt: '#6b5a3c' });
  pole(c, 62, 36, 14);
  c.rect(60, 21, 5, 3, '#8a8f92');
  c.rect(58, 20, 2, 5, '#6b7276');
  c.rect(57, 19, 1, 7, '#a3a8aa');
  // 人群（背影，近大远小）
  crowd(c, 40, 124, 42, 6, 21, { back: true });
  crowd(c, 34, 130, 47, 6, 22, { back: true });
  crowd(c, 28, 134, 54, 7, 23, { back: true, big: true });
};

const ribbon: Scene = (c, p) => {
  const hy = 26;
  sky(c, p, hy);
  clouds(c, p.sky[2], 5);
  hills(c, hy + 2, 7, p.far, 8);
  ground(c, p, hy + 2, 3);
  // 新公路
  c.rect(0, 36, W, 16, '#7d8588');
  c.rect(0, 36, W, 1, '#aab1b3');
  c.rect(0, 51, W, 1, '#5a6164');
  for (let x = 2; x < W; x += 14) c.rect(x, 44, 7, 1, '#f1e6b8');
  tree(c, p, 10, 36, 7, true);
  tree(c, p, 150, 36, 7, true);
  // 红彩带：两个立柱
  pole(c, 64, 50, 22, '#cfd2d2');
  pole(c, 96, 50, 22, '#cfd2d2');
  c.rect(60, 28, 8, 2, RED);
  c.rect(92, 28, 8, 2, RED);
  // 彩带
  for (let x = 65; x < 96; x++) {
    const y = 30 + Math.round(Math.sin((x - 64) / 31 * Math.PI) * 2);
    c.rect(x, y, 1, 2, RED);
    c.set(x, y, shade(RED, 40));
  }
  // 花球
  c.ell(80, 31, 3, 2, REDD);
  c.ell(80, 31, 2, 1, RED);
  // 人物
  person(c, 74, 51, { big: true, shirt: '#4a6d8c', arm: 'out' });
  c.rect(81, 44, 3, 1, '#d8dcde'); // 剪刀
  person(c, 86, 51, { big: true, shirt: '#2f3e4e', hair: '#1d1a1a' });
  person(c, 58, 52, { big: true, shirt: '#c9a14a', hat: 'helmet' });
  person(c, 102, 52, { big: true, shirt: '#a8473a', long: true });
  crowd(c, 18, 52, 47, 7, 31, {});
  crowd(c, 108, 146, 47, 7, 32, {});
  // 气球与礼花
  const bal = [RED, GOLD, '#4a90c8', '#5bb36f'];
  for (let i = 0; i < 8; i++) {
    const x = 20 + i * 17;
    const y = 8 + ((i * 7) % 12);
    c.ell(x, y, 2, 3, bal[i % 4]);
    c.line(x, y + 3, x - 1, y + 11, '#e9e2cf');
  }
  const r = rng(14);
  for (let i = 0; i < 36; i++) c.set(Math.floor(r() * W), Math.floor(r() * 24), [RED, GOLD, '#fff'][i % 3]);
};

const signing: Scene = (c, p) => {
  // 室内：木墙，窗，桌
  c.rect(0, 0, W, H, '#8a6a46');
  for (let x = 0; x < W; x += 6) c.rect(x, 0, 1, 40, '#7a5c3c');
  c.rect(0, 0, W, 2, '#5c4328');
  c.rect(0, 38, W, 2, '#5c4328');
  c.rect(0, 40, W, 20, '#a58660');
  for (let y = 42; y < H; y += 5) c.rect(0, y, W, 1, '#8c6f4c');
  // 窗
  c.rect(100, 6, 36, 26, '#4a3a28');
  c.rect(102, 8, 32, 22, p.sky[1]);
  c.rect(102, 8, 32, 8, p.sky[0]);
  c.ell(112, 24, 8, 5, p.far);
  c.ell(126, 25, 9, 6, p.near);
  c.rect(117, 8, 2, 22, '#4a3a28');
  c.rect(102, 18, 32, 2, '#4a3a28');
  // 木牌、锦旗
  c.rect(14, 8, 30, 14, '#3e2d1c');
  c.rect(15, 9, 28, 12, '#c8372d');
  fakeText(c, 18, 13, 22, GOLD, 4);
  c.rect(52, 8, 8, 20, RED);
  fakeText(c, 54, 12, 4, GOLD, 5);
  c.rect(52, 28, 8, 2, GOLD);
  // 桌
  c.rect(22, 38, 116, 4, '#c9a06a');
  c.rect(22, 38, 116, 1, '#e2bf88');
  c.rect(26, 42, 4, 16, '#6b4a2a');
  c.rect(130, 42, 4, 16, '#6b4a2a');
  c.rect(22, 42, 116, 1, '#8a6a42');
  // 合同
  c.rect(62, 33, 36, 6, '#f6f0e0');
  c.rect(62, 38, 36, 1, '#d4c9aa');
  for (let i = 0; i < 4; i++) c.rect(65, 34 + (i % 2), 14, 1, '#b9ae92');
  // 公章与红印
  c.rect(86, 30, 4, 3, '#6b4524');
  c.rect(85, 33, 6, 2, RED);
  c.ell(88, 36, 3, 2, shade(RED, 20));
  // 双方
  person(c, 38, 36, { big: true, shirt: '#4a6d8c', arm: 'out' });
  person(c, 122, 36, { big: true, shirt: '#1f2933', hair: '#1d1a1a', arm: 'out' });
  c.rect(110, 26, 2, 4, '#111820'); // 墨镜示意
  c.rect(121, 24, 6, 1, '#111820');
  c.rect(102, 36, 2, 1, '#2a1f19'); // 笔
  // 茶杯
  c.rect(44, 35, 4, 3, '#f4f4f0');
  c.rect(45, 33, 1, 2, '#dfe5e6');
  c.rect(112, 35, 4, 3, '#f4f4f0');
  c.rect(113, 33, 1, 2, '#dfe5e6');
};

const flood: Scene = (c, p) => {
  const hy = 20;
  const grey: [string, string, string] = ['#6c7a86', '#8b98a2', '#aab5bc'];
  sky(c, p, hy, grey);
  clouds(c, '#5e6a74', 21, 6, 2, 12);
  hills(c, hy + 2, 7, '#6f8a84', 2);
  // 田与村
  c.rect(0, hy + 2, W, 14, '#6a8a62');
  house(c, p, 10, 34, 18, 8, { roof: '#5e4640', win: 2 });
  house(c, p, 34, 33, 14, 7, { roof: '#5e4640', win: 2 });
  // 洪水
  const wc = '#a8845a';
  c.rect(0, 34, W, 26, wc);
  for (let y = 36; y < H; y += 4) {
    for (let x = (y * 3) % 8; x < W; x += 8) c.rect(x, y, 4, 1, '#c1a077');
  }
  c.rect(0, 34, W, 1, '#8a6a46');
  // 堤与沙袋
  c.rect(0, 46, W, 3, '#8a7a5a');
  c.rect(0, 46, W, 1, '#b3a07a');
  sandbags(c, 40, 120, 46);
  sandbags(c, 44, 116, 49);
  // 人：黄雨衣
  const coat = '#f2c230';
  person(c, 52, 46, { big: true, shirt: coat, hat: 'helmet', item: '#c8b078' });
  person(c, 70, 46, { big: true, shirt: '#f08a2e', hat: 'helmet', arm: 'up' });
  person(c, 90, 46, { big: true, shirt: coat, hat: 'helmet', item: '#c8b078' });
  person(c, 108, 46, { big: true, shirt: '#4a6d8c', arm: 'out' });
  person(c, 30, 55, { shirt: coat });
  person(c, 130, 56, { shirt: coat });
  // 警戒水位尺
  c.rect(142, 36, 2, 20, '#e9e2cf');
  for (let y = 38; y < 56; y += 4) c.rect(142, y, 2, 1, RED);
  rain(c, 7, 110);
};

const livestream: Scene = (c, p) => {
  const hy = 22;
  sky(c, p, hy);
  hills(c, hy + 2, 6, p.far, 17);
  ground(c, p, hy + 2, 12);
  // 果园
  for (let i = 0; i < 6; i++) {
    tree(c, p, 8 + i * 28, 33, 6, false);
    c.set(6 + i * 28, 28, RED);
    c.set(10 + i * 28, 29, RED);
    c.set(8 + i * 28, 26, RED);
  }
  // 晒场 + 桌
  c.rect(0, 38, W, 22, p.dirt);
  c.dither(0, 38, W, 2, p.dirtD);
  // 条幅
  banner(c, 40, 30, 80, 6, RED, GOLD, 6);
  pole(c, 41, 40, 12);
  pole(c, 118, 40, 12);
  // 展示桌
  c.rect(52, 46, 56, 3, '#e9dfc8');
  c.rect(52, 46, 56, 1, '#fff6e0');
  c.rect(54, 49, 2, 8, '#8a6a42');
  c.rect(104, 49, 2, 8, '#8a6a42');
  // 水果箱
  for (let i = 0; i < 4; i++) {
    c.rect(56 + i * 12, 41, 10, 5, '#c58a4a');
    c.rect(56 + i * 12, 41, 10, 1, '#e0a768');
    for (let k = 0; k < 4; k++) c.ell(59 + i * 12 + k * 2, 40, 1, 1, i % 2 ? '#e8892b' : RED);
  }
  // 主播（小满同款马尾）
  person(c, 80, 56, { big: true, shirt: '#e0707a', long: true, hair: '#2f2420', arm: 'up' });
  c.rect(86, 43, 3, 3, '#f0c6a0');
  // 手机支架 + 补光灯
  pole(c, 22, 56, 26, '#3a3f44');
  c.rect(18, 26, 9, 9, '#f4f0e0');
  c.rect(19, 27, 7, 7, '#ffffff');
  c.rect(19, 27, 7, 1, '#fff6d0');
  c.rect(22, 38, 3, 6, '#262c33');
  c.rect(21, 36, 5, 8, '#262c33');
  c.rect(22, 37, 3, 5, '#8fc3e8');
  c.set(23, 38, RED);
  pole(c, 136, 56, 22, '#3a3f44');
  c.rect(130, 34, 12, 8, '#262c33');
  c.rect(131, 35, 10, 6, '#3a7ab0');
  c.rect(133, 36, 6, 1, '#f4f0e0');
  // 点赞心形
  const hearts: Array<[number, number]> = [[118, 20], [126, 14], [112, 12], [132, 24], [122, 28]];
  for (const [hx, hyy] of hearts) {
    c.rect(hx, hyy, 2, 2, RED);
    c.rect(hx + 3, hyy, 2, 2, RED);
    c.rect(hx, hyy + 1, 5, 2, RED);
    c.rect(hx + 1, hyy + 3, 3, 1, RED);
    c.set(hx + 2, hyy + 4, RED);
  }
  c.rect(30, 8, 12, 5, RED);
  fakeText(c, 32, 9, 8, '#fff', 3);
};

const seal: Scene = (c, p) => {
  const hy = 26;
  const dull: [string, string, string] = ['#8d97a0', '#b0b8bd', '#cdd2d2'];
  sky(c, p, hy, dull);
  hills(c, hy + 2, 5, '#8a9a94', 6);
  ground(c, p, hy + 2, 2);
  c.rect(0, 38, W, 22, '#a8a496');
  c.dither(0, 38, W, 2, '#8e8a7c');
  // 铁门与围墙
  c.rect(28, 20, 104, 24, '#c9c3b0');
  c.rect(28, 20, 104, 2, '#8a8576');
  c.rect(28, 42, 104, 2, '#8a8576');
  for (let x = 30; x < 130; x += 14) c.rect(x, 22, 1, 20, '#b4ae9a');
  // 门
  c.rect(60, 22, 40, 22, '#4a525a');
  c.rect(60, 22, 40, 2, '#363d44');
  c.rect(79, 22, 2, 22, '#2e343a');
  for (let x = 62; x < 98; x += 4) c.rect(x, 24, 1, 20, '#5d666e');
  c.rect(76, 33, 3, 3, GOLD);
  c.rect(82, 33, 3, 3, GOLD);
  c.rect(76, 36, 9, 1, '#2a1f19'); // 锁链
  // 封条：交叉
  c.line(58, 26, 102, 40, '#f4efe0');
  c.line(58, 27, 102, 41, '#f4efe0');
  c.line(58, 40, 102, 26, '#f4efe0');
  c.line(58, 41, 102, 27, '#f4efe0');
  for (let i = 0; i < 12; i++) {
    c.set(60 + i * 3.5, 27 + i * 1.2, RED);
    c.set(60 + i * 3.5, 40 - i * 1.2, RED);
  }
  c.rect(76, 31, 8, 6, RED);
  c.rect(77, 32, 6, 4, '#f4efe0');
  fakeText(c, 78, 33, 4, RED, 2);
  // 牌子（歪）
  c.rect(32, 24, 22, 7, '#f4efe0');
  c.rect(32, 24, 22, 1, '#c9c3b0');
  fakeText(c, 34, 27, 16, '#4a525a', 9);
  // 人：两名工作人员 + 一位旁观者
  person(c, 48, 54, { big: true, shirt: '#26313b', hair: '#1d1a1a' });
  person(c, 112, 54, { big: true, shirt: '#3a4a58' });
  c.rect(110, 50, 4, 3, '#f4efe0');
  person(c, 130, 55, { shirt: '#7a8f96', back: true });
  person(c, 142, 56, { shirt: '#8a6d3b', back: true });
  // 乌鸦
  c.rect(20, 12, 3, 1, '#222');
  c.set(19, 11, '#222');
  c.set(23, 11, '#222');
};

const gala: Scene = (c) => {
  // 冬夜的村晚
  c.rect(0, 0, W, 34, '#1a2236');
  c.rect(0, 14, W, 20, '#212c46');
  c.dither(0, 13, W, 2, '#212c46');
  const r = rng(5);
  for (let i = 0; i < 40; i++) c.set(Math.floor(r() * W), Math.floor(r() * 18), r() < 0.3 ? '#f4efd8' : '#8a96b4');
  c.ell(138, 9, 4, 4, '#f4efd8');
  c.ell(139, 8, 3, 3, '#fffbe6');
  c.rect(0, 34, W, 26, '#2c3a3a');
  c.dither(0, 34, W, 2, '#243030');
  // 戏台
  c.rect(30, 16, 100, 26, '#6b2a22');
  c.rect(30, 14, 100, 3, '#c8372d');
  c.rect(30, 14, 100, 1, GOLD);
  for (let x = 30; x < 130; x += 4) c.rect(x, 17, 2, 2, GOLD);
  c.rect(36, 19, 88, 18, '#3a1a18');
  // 幕布
  c.rect(36, 19, 10, 18, RED);
  c.rect(114, 19, 10, 18, RED);
  for (let y = 19; y < 37; y += 2) {
    c.rect(38, y, 1, 2, shade(RED, -30));
    c.rect(42, y, 1, 2, shade(RED, -30));
    c.rect(116, y, 1, 2, shade(RED, -30));
    c.rect(120, y, 1, 2, shade(RED, -30));
  }
  banner(c, 54, 20, 52, 5, '#f2c230', RED, 4);
  // 台面 + 灯光
  c.rect(30, 37, 100, 6, '#8a5a32');
  c.rect(30, 37, 100, 1, '#c28a52');
  c.rect(36, 43, 88, 1, '#3a2a1c');
  for (let i = 0; i < 6; i++) {
    c.ell(50 + i * 12, 18, 1, 1, '#fff6c0');
  }
  // 台上：舞蹈的人群，红绿裙
  const cols = [RED, '#f2c230', '#5bb36f', '#e0707a', '#4a90c8'];
  for (let i = 0; i < 7; i++) person(c, 56 + i * 8, 37, { shirt: cols[i % 5], long: true, arm: i % 2 ? 'up' : undefined, pants: cols[(i + 2) % 5] });
  // 灯笼串
  for (let x = 4; x < W; x += 12) lantern(c, x, 2);
  c.rect(0, 2, W, 1, '#2a1f19');
  // 观众背影与灯棒
  crowd(c, 12, 148, 50, 7, 5, { back: true, big: true });
  crowd(c, 8, 150, 57, 8, 6, { back: true, big: true });
  const g = rng(8);
  for (let i = 0; i < 12; i++) c.rect(10 + Math.floor(g() * 140), 40 + Math.floor(g() * 8), 1, 2, ['#e8403a', '#7fe08a', '#7fc8ff'][i % 3]);
};

const dividend: Scene = (c, p) => {
  const hy = 24;
  sky(c, p, hy);
  clouds(c, p.sky[2], 7);
  hills(c, hy + 2, 6, p.far, 3);
  ground(c, p, hy + 2, 6);
  // 祠堂门前广场
  c.rect(0, 40, W, 20, p.dirt);
  c.dither(0, 40, W, 2, p.dirtD);
  house(c, p, 56, 40, 48, 16, { roof: '#5a3a30', wall: '#e8d9b4', win: 3, flat: false });
  banner(c, 60, 28, 40, 4, RED, GOLD, 4);
  lantern(c, 56, 28);
  lantern(c, 103, 28);
  tree(c, p, 12, 40, 8);
  tree(c, p, 148, 40, 8);
  // 桌子 + 钱
  c.rect(60, 44, 40, 4, RED);
  c.rect(60, 44, 40, 1, shade(RED, 30));
  c.rect(60, 48, 40, 1, REDD);
  for (let i = 0; i < 6; i++) {
    c.rect(64 + i * 6, 41, 5, 3, '#e8d28a');
    c.rect(64 + i * 6, 41, 5, 1, '#fff2b0');
    c.rect(64 + i * 6 + 2, 42, 1, 2, RED);
  }
  // 红包
  for (let i = 0; i < 5; i++) {
    c.rect(66 + i * 7, 46, 4, 2, REDD);
    c.rect(67 + i * 7, 46, 2, 1, GOLD);
  }
  // 发钱的人
  person(c, 80, 43, { big: true, shirt: '#4a6d8c', arm: 'out', item: RED });
  person(c, 70, 43, { shirt: '#6b5a3c' });
  // 队伍：向桌排队
  crowd(c, 24, 54, 54, 8, 40, { big: true });
  crowd(c, 106, 140, 54, 8, 41, { big: true });
  crowd(c, 30, 52, 48, 8, 42, {});
  crowd(c, 108, 136, 48, 8, 43, {});
  // 彩纸
  const r = rng(9);
  for (let i = 0; i < 40; i++) c.set(Math.floor(r() * W), Math.floor(r() * 36), [RED, GOLD, '#fff', '#5bb36f'][i % 4]);
  // 金币
  for (let i = 0; i < 4; i++) {
    c.ell(120 + i * 8, 16 + (i % 2) * 6, 2, 2, GOLD);
    c.set(119 + i * 8, 15 + (i % 2) * 6, '#fff6c0');
  }
};

const epilogue: Scene = (c, p) => {
  const hy = 26;
  const dusk: [string, string, string] = ['#e8946a', '#f2b87a', '#f8dca0'];
  sky(c, p, hy, p.snow ? p.sky : dusk);
  c.ell(112, 24, 9, 9, '#fff0b8');
  c.ell(112, 24, 6, 6, '#ffe48a');
  clouds(c, '#f6c58f', 3, 4, 4, 14);
  hills(c, hy + 2, 9, '#a77a6a', 12);
  hills(c, hy + 3, 6, '#6e8a5a', 6, 0.08);
  ground(c, p, hy + 2, 8);
  // 远景新房
  house(c, p, 10, 36, 18, 9, { roof: '#9a4a3a', wall: '#f2e8d0', win: 2, chimney: true });
  house(c, p, 32, 35, 14, 8, { roof: '#4a5a6a', wall: '#f2e8d0', win: 2, flat: true });
  house(c, p, 118, 36, 20, 10, { roof: '#9a4a3a', wall: '#f2e8d0', win: 2 });
  house(c, p, 142, 35, 16, 9, { roof: '#4a5a6a', wall: '#f2e8d0', win: 2, flat: true });
  smoke(c, 25, 24, 5, '#f4e6d6');
  tree(c, p, 52, 37, 6);
  tree(c, p, 110, 37, 6);
  // 牌坊
  c.rect(66, 22, 3, 22, '#7a3a2a');
  c.rect(92, 22, 3, 22, '#7a3a2a');
  c.rect(62, 20, 36, 3, '#5a2a22');
  c.rect(60, 19, 40, 1, '#8a3a2a');
  c.rect(70, 15, 20, 5, '#5a2a22');
  c.rect(68, 14, 24, 1, '#8a3a2a');
  c.rect(72, 16, 16, 3, GOLD);
  fakeText(c, 73, 17, 14, REDD, 6);
  c.rect(66, 44, 3, 2, '#4a2a22');
  c.rect(92, 44, 3, 2, '#4a2a22');
  // 硬化路
  for (let y = 44; y < H; y++) {
    const t = (y - 44) / 16;
    const hw = 10 + Math.floor(t * 32);
    c.rect(80 - hw, y, hw * 2, 1, '#8c9296');
    if (y % 6 === 0) c.rect(80 - 1, y, 2, 2, '#f1e6b8');
    c.set(80 - hw, y, '#6b7276');
    c.set(80 + hw - 1, y, '#6b7276');
  }
  // 路灯
  for (const [lx, ly] of [[44, 50], [116, 50], [30, 58], [130, 58]] as Array<[number, number]>) {
    c.rect(lx, ly - 12, 1, 12, '#3a3f44');
    c.rect(lx - 2, ly - 13, 5, 1, '#3a3f44');
    c.rect(lx - 2, ly - 12, 2, 1, '#fff2a8');
  }
  // 归来的村长（背影）与老人
  person(c, 78, 55, { big: true, shirt: '#4a6d8c', back: true, item: '#6b4524' });
  person(c, 90, 52, { shirt: '#7b5d86', hair: '#e6e6e2', back: true });
  person(c, 100, 53, { shirt: '#c9a14a' });
  // 飞鸟
  c.rect(30, 12, 2, 1, '#6a4a3a');
  c.rect(32, 11, 2, 1, '#6a4a3a');
  c.rect(40, 16, 2, 1, '#6a4a3a');
  c.rect(42, 15, 2, 1, '#6a4a3a');
};

const harvest: Scene = (c, p) => {
  const hy = 24;
  sky(c, p, hy);
  clouds(c, p.sky[2], 15);
  c.ell(30, 12, 6, 6, '#fff0b8');
  hills(c, hy + 2, 8, p.far, 21);
  hills(c, hy + 3, 5, p.near, 5, 0.1);
  // 稻田
  c.rect(0, hy + 2, W, H, '#e2b84a');
  for (let y = hy + 4; y < H; y += 3) {
    for (let x = (y * 5) % 6; x < W; x += 6) {
      c.rect(x, y, 1, 3, y % 2 ? '#c8962c' : '#f2d060');
      c.set(x, y - 1, '#f6e088');
    }
  }
  // 田埂
  c.rect(0, 34, W, 2, '#8a6a3a');
  c.rect(0, 48, W, 2, '#8a6a3a');
  // 已割区域
  c.rect(90, 36, 70, 12, '#c9a85a');
  for (let x = 92; x < 160; x += 3) c.rect(x, 38 + (x % 4) * 2, 1, 1, '#8a6a3a');
  // 草垛
  for (const [hx, hyy] of [[120, 36], [140, 35], [100, 36]] as Array<[number, number]>) {
    c.ell(hx, hyy - 3, 6, 4, '#d8b04a');
    c.rect(hx - 6, hyy - 3, 12, 3, '#d8b04a');
    c.rect(hx - 1, hyy - 8, 2, 2, '#b8902c');
    c.dither(hx - 5, hyy - 5, 10, 3, '#b8902c');
  }
  // 树
  tree(c, p, 10, 34, 7);
  house(c, p, 20, 30, 18, 8, { roof: '#7a4034', win: 2 });
  // 割稻的人
  person(c, 58, 47, { big: true, shirt: '#4a6d8c', hat: 'straw' });
  person(c, 74, 52, { big: true, shirt: '#a8473a', hat: 'straw', item: '#d8b86a' });
  person(c, 40, 54, { big: true, shirt: '#4f7d4d', hat: 'straw', arm: 'up' });
  person(c, 130, 50, { big: true, shirt: '#9c5a7a', hat: 'straw', long: true, item: '#c58a4a' });
  person(c, 100, 56, { shirt: '#c9a14a', hat: 'straw' });
  // 箩筐 + 收割机
  c.rect(104, 44, 8, 5, '#9a6a34');
  c.rect(104, 44, 8, 1, '#e2b84a');
  c.rect(62, 38, 20, 6, '#c8372d');
  c.rect(62, 38, 20, 1, '#e05a4a');
  c.rect(64, 34, 8, 4, '#8fb6c8');
  c.rect(60, 44, 24, 2, '#2a2a2a');
  c.rect(58, 42, 4, 4, '#e2b84a');
  c.ell(66, 45, 2, 2, '#1a1a1a');
  c.ell(78, 45, 2, 2, '#1a1a1a');
  // 飞鸟
  for (let i = 0; i < 5; i++) c.rect(100 + i * 9, 8 + (i % 3) * 3, 2, 1, '#6a4a3a');
};

const drought: Scene = (c, p) => {
  const hy = 26;
  const hot: [string, string, string] = ['#f0cf88', '#f5e0a8', '#faf0cc'];
  sky(c, p, hy, hot);
  c.ell(124, 12, 9, 9, '#fff6c8');
  c.ell(124, 12, 6, 6, '#ffe070');
  hills(c, hy + 2, 7, '#c8a870', 8);
  // 龟裂地
  c.rect(0, hy + 2, W, H, '#c9a46c');
  const r = rng(13);
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(r() * W);
    const y = hy + 4 + Math.floor(r() * 30);
    const len = 3 + Math.floor(r() * 7);
    let cx = x;
    let cy = y;
    for (let k = 0; k < len; k++) {
      c.set(cx, cy, '#8a6a3c');
      cx += Math.floor(r() * 3) - 1;
      cy += r() < 0.5 ? 1 : 0;
    }
  }
  // 干涸池塘
  c.ell(60, 46, 28, 8, '#a88a56');
  c.ell(60, 47, 22, 5, '#8a6a3c');
  for (let i = 0; i < 20; i++) c.set(46 + ((i * 11) % 28), 44 + ((i * 7) % 7), '#6b4f2a');
  c.rect(30, 50, 3, 1, '#d8d0b8'); // 鱼骨
  // 枯树
  c.rect(130, 30, 2, 12, '#4a3a2c');
  c.line(131, 34, 126, 28, '#4a3a2c');
  c.line(131, 33, 136, 27, '#4a3a2c');
  c.line(131, 31, 129, 26, '#4a3a2c');
  // 枯萎庄稼
  for (let x = 90; x < 150; x += 4) {
    c.rect(x, 48 + (x % 3), 1, 4, '#a8923c');
    c.set(x + 1, 48 + (x % 3), '#a8923c');
  }
  // 村长与老农
  person(c, 100, 45, { big: true, shirt: '#4a6d8c', hat: 'straw' });
  person(c, 112, 46, { big: true, shirt: '#8d8a6a', hat: 'straw', item: '#8a8f92' });
  person(c, 20, 54, { shirt: '#c9a14a', hat: 'straw' });
  // 热浪线
  for (let x = 4; x < W; x += 9) c.rect(x, 24 + ((x >> 3) & 1), 5, 1, '#fff6c8');
  // 水桶
  c.rect(78, 52, 5, 4, '#7a8f96');
  c.rect(78, 52, 5, 1, '#aebcc4');
};

const snow: Scene = (c, p) => {
  const hy = 24;
  sky(c, p, hy);
  hills(c, hy + 2, 8, p.far, 31, 0.05, '#ffffff');
  hills(c, hy + 3, 5, '#cfd8dc', 5, 0.09);
  c.rect(0, hy + 2, W, H, '#eef3f4');
  const r = rng(4);
  for (let i = 0; i < 90; i++) c.set(Math.floor(r() * W), hy + 4 + Math.floor(r() * 32), '#c6d2d6');
  // 房子
  house(c, p, 12, 38, 30, 12, { roof: '#6e4a44', snow: true, chimney: true, win: 3 });
  c.rect(14, 22, 26, 2, '#ffffff');
  house(c, p, 104, 36, 26, 11, { roof: '#6e4a44', snow: true, win: 3 });
  c.rect(106, 21, 22, 2, '#ffffff');
  house(c, p, 70, 34, 16, 8, { roof: '#5a4a50', snow: true, win: 1 });
  smoke(c, 35, 22, 6, '#f6f8f8');
  // 窗里的暖光
  for (const [x, y] of [[15, 28], [105, 27]] as Array<[number, number]>) c.rect(x, y, 3, 3, '#ffd870');
  tree(c, p, 56, 40, 7);
  tree(c, p, 142, 38, 8);
  tree(c, p, 148, 34, 6);
  // 雪路
  for (let y = 44; y < H; y++) {
    const t = (y - 44) / 16;
    const hw = 8 + Math.floor(t * 36);
    c.rect(80 - hw, y, hw * 2, 1, '#dde6e8');
    c.set(80 + ((y * 3) % 14) - 7, y, '#c4d0d4');
  }
  // 雪人
  c.ell(30, 54, 5, 4, '#ffffff');
  c.ell(30, 48, 3, 3, '#ffffff');
  c.set(29, 47, '#222');
  c.set(31, 47, '#222');
  c.set(30, 48, '#e8892b');
  c.rect(28, 44, 5, 1, '#222');
  c.rect(29, 42, 3, 2, '#222');
  c.rect(28, 50, 5, 1, RED);
  // 扫雪人
  person(c, 90, 55, { big: true, shirt: '#c85a4f', hat: 'cap', hair: '#2f2420' });
  c.line(96, 56, 100, 46, '#6b4524');
  c.rect(98, 46, 5, 1, '#6b4524');
  person(c, 110, 54, { shirt: '#4a6d8c', long: true });
  person(c, 120, 56, { shirt: '#c9a14a' });
  snowfall(c, 4, 100);
};

const reporter: Scene = (c, p) => {
  const hy = 26;
  sky(c, p, hy);
  clouds(c, p.sky[2], 17);
  hills(c, hy + 2, 7, p.far, 2);
  ground(c, p, hy + 2, 7);
  path(c, p, hy + 2);
  tree(c, p, 12, 36, 8);
  tree(c, p, 148, 36, 8);
  house(c, p, 24, 36, 22, 10, { win: 2, chimney: true });
  house(c, p, 112, 36, 24, 11, { roof: '#5e6a74', win: 3 });
  // 采访车
  c.rect(122, 52, 28, 7, '#f4f0e0');
  c.rect(122, 52, 28, 1, '#fff');
  c.rect(124, 46, 14, 6, '#f4f0e0');
  c.rect(126, 47, 4, 4, '#8fb6c8');
  c.rect(132, 47, 4, 4, '#8fb6c8');
  c.rect(122, 56, 28, 1, '#c8372d');
  c.ell(130, 59, 3, 2, '#222');
  c.ell(144, 59, 3, 2, '#222');
  c.rect(140, 40, 1, 6, '#9aa5aa');
  c.rect(137, 38, 7, 2, '#9aa5aa');
  // 小满：扛相机
  person(c, 50, 55, { big: true, shirt: '#e0707a', long: true, hair: '#2f2420' });
  c.rect(52, 44, 8, 5, '#262c33');
  c.rect(58, 45, 3, 3, '#4a5560');
  c.rect(59, 46, 1, 1, '#8fc3e8');
  c.set(53, 45, RED);
  // 话筒
  c.rect(60, 48, 2, 3, '#262c33');
  c.rect(60, 47, 2, 1, '#f2c230');
  // 村长
  person(c, 76, 54, { big: true, shirt: '#4a6d8c', arm: 'out' });
  // 摄影师 + 围观
  person(c, 38, 56, { big: true, shirt: '#4a5a68', item: '#262c33' });
  crowd(c, 92, 112, 50, 7, 3, {});
  crowd(c, 14, 28, 52, 7, 4, { big: true });
  // 闪光
  for (const [x, y] of [[62, 43], [64, 41], [60, 41]] as Array<[number, number]>) c.set(x, y, '#fffbe0');
  c.rect(61, 39, 1, 3, '#fffbe0');
  c.rect(60, 40, 3, 1, '#fffbe0');
  // 悬浮的 REC 红点
  c.ell(10, 7, 2, 2, RED);
  c.rect(15, 5, 12, 4, '#262c33');
  fakeText(c, 17, 6, 8, '#fff', 4);
};

const funeral: Scene = (c, p) => {
  const hy = 24;
  const gray: [string, string, string] = ['#8d98a0', '#adb7bc', '#ccd2d2'];
  sky(c, p, hy, gray);
  hills(c, hy + 2, 7, '#7e928a', 14);
  ground(c, p, hy + 2, 10);
  c.rect(0, 40, W, 20, '#9a9484');
  house(c, p, 6, 40, 36, 14, { roof: '#4a4e54', wall: '#e0d8c4', win: 3 });
  house(c, p, 118, 38, 34, 13, { roof: '#4a4e54', wall: '#e0d8c4', win: 3 });
  tree(c, p, 56, 38, 8);
  // 白色灵棚
  c.rect(52, 28, 56, 3, '#f4f4f0');
  c.rect(52, 28, 56, 1, '#fff');
  for (let x = 52; x < 108; x += 4) c.rect(x, 31, 2, 2, '#e4e4de');
  c.rect(54, 31, 1, 20, '#cfd2d2');
  c.rect(105, 31, 1, 20, '#cfd2d2');
  c.rect(56, 33, 48, 18, '#e8e6dc');
  // 遗像与花圈
  c.rect(72, 35, 16, 11, '#2a2a2a');
  c.rect(73, 36, 14, 9, '#d8d4c4');
  c.rect(78, 38, 4, 4, '#e0c4a0');
  c.rect(76, 42, 8, 3, '#4a4e54');
  c.rect(71, 46, 18, 1, '#2a2a2a');
  for (const x of [62, 96]) {
    c.ell(x, 42, 5, 5, '#f4f4f0');
    c.ell(x, 42, 3, 3, '#e8a838');
    c.rect(x - 1, 47, 2, 4, '#6b4524');
  }
  // 白灯笼
  for (const x of [50, 110, 30, 130]) {
    c.rect(x, 28, 1, 3, '#2a1f19');
    c.rect(x - 1, 31, 3, 4, '#f4f4f0');
    c.rect(x, 33, 1, 1, '#2a2a2a');
  }
  // 吊唁的人：黑白衣
  const bl = '#2e3238';
  crowd(c, 24, 130, 54, 9, 50, { back: true, big: true, shirt: bl });
  person(c, 64, 52, { big: true, shirt: '#f4f4f0', hair: '#e6e6e2' });
  person(c, 78, 52, { big: true, shirt: '#f4f4f0' });
  person(c, 92, 52, { big: true, shirt: '#f4f4f0', long: true });
  // 纸钱
  const r = rng(2);
  for (let i = 0; i < 14; i++) c.rect(Math.floor(r() * W), 8 + Math.floor(r() * 36), 2, 1, '#f4f0e0');
};

const wedding: Scene = (c, p) => {
  const hy = 24;
  sky(c, p, hy);
  clouds(c, p.sky[2], 9);
  hills(c, hy + 2, 7, p.far, 6);
  ground(c, p, hy + 2, 4);
  c.rect(0, 38, W, 22, p.dirt);
  c.dither(0, 38, W, 2, p.dirtD);
  house(c, p, 52, 38, 56, 15, { roof: '#7a3a2e', win: 4 });
  // 红灯笼与喜字
  for (const x of [48, 56, 104, 112]) lantern(c, x, 20);
  c.rect(74, 24, 12, 12, RED);
  c.rect(75, 25, 10, 10, shade(RED, 14));
  c.rect(77, 27, 6, 1, GOLD);
  c.rect(77, 29, 6, 1, GOLD);
  c.rect(77, 31, 6, 1, GOLD);
  c.rect(79, 26, 2, 8, GOLD);
  c.rect(77, 33, 6, 1, GOLD);
  // 彩带
  for (let x = 0; x < W; x += 2) c.set(x, 4 + Math.round(Math.sin(x / 12) * 2), RED);
  for (let x = 0; x < W; x += 20) {
    c.rect(x, 7, 1, 3, GOLD);
    c.rect(x - 1, 10, 3, 3, RED);
  }
  // 红毯
  c.rect(72, 42, 16, 18, RED);
  c.rect(72, 42, 1, 18, REDD);
  c.rect(87, 42, 1, 18, REDD);
  // 新人
  person(c, 76, 56, { big: true, shirt: '#2a2f38', hair: '#1d1a1a' });
  person(c, 84, 56, { big: true, shirt: '#ffffff', long: true, pants: '#ffffff', hair: '#1d1a1a' });
  c.rect(81, 42, 7, 1, '#fff');
  c.rect(81, 43, 1, 4, '#fff');
  c.ell(80, 50, 1, 1, '#e0707a');
  // 流水席圆桌
  const tab = (tx: number, ty: number) => {
    c.ell(tx, ty, 8, 3, '#f4f0e0');
    c.ell(tx, ty, 8, 3, '#e8e0cc');
    c.ell(tx, ty - 1, 7, 2, '#f8f2e0');
    c.set(tx - 3, ty - 1, RED);
    c.set(tx + 1, ty - 1, '#5bb36f');
    c.set(tx + 3, ty, GOLD);
    c.set(tx - 1, ty, '#e8892b');
  };
  tab(24, 46);
  tab(136, 46);
  tab(30, 56);
  tab(130, 56);
  for (const [x, y] of [[16, 43], [32, 43], [128, 43], [144, 43], [22, 53], [38, 53], [122, 53], [138, 53]] as Array<[number, number]>) person(c, x, y, { shirt: SHIRTS[(x + y) % 10] });
  // 鞭炮红屑
  const r = rng(6);
  for (let i = 0; i < 50; i++) c.set(Math.floor(r() * W), 14 + Math.floor(r() * 44), r() < 0.7 ? RED : GOLD);
};

const construction: Scene = (c, p) => {
  const hy = 26;
  sky(c, p, hy);
  clouds(c, p.sky[2], 4);
  hills(c, hy + 2, 7, p.far, 19);
  ground(c, p, hy + 2, 9);
  c.rect(0, 40, W, 20, p.dirt);
  c.dither(0, 40, W, 3, p.dirtD);
  // 在建楼：框架 + 脚手架
  c.rect(50, 18, 50, 24, '#c9c3b0');
  for (let y = 22; y < 42; y += 6) c.rect(50, y, 50, 1, '#8a8576');
  c.rect(50, 18, 50, 1, '#e0dcc8');
  c.rect(60, 24, 6, 5, '#4a525a');
  c.rect(78, 24, 6, 5, '#4a525a');
  for (let x = 46; x <= 104; x += 8) c.rect(x, 14, 1, 28, '#c8892a');
  for (let y = 14; y <= 42; y += 7) c.rect(46, y, 59, 1, '#c8892a');
  for (let x = 46; x < 104; x += 8) c.line(x, 14 + 7, x + 8, 14, '#a8701c');
  c.rect(46, 13, 59, 1, '#f2c230');
  // 塔吊
  c.rect(122, 6, 3, 38, '#f2c230');
  for (let y = 8; y < 44; y += 4) c.line(122, y, 124, y + 4, '#c8962c');
  c.rect(96, 6, 56, 2, '#f2c230');
  c.rect(96, 8, 56, 1, '#c8962c');
  c.rect(146, 3, 8, 4, '#8a8f92');
  c.rect(100, 8, 1, 10, '#2a2a2a');
  c.rect(98, 18, 5, 3, '#c8892a');
  // 挖掘机
  c.rect(8, 50, 24, 4, '#2a2a2a');
  c.rect(10, 44, 14, 6, '#f2c230');
  c.rect(10, 44, 14, 1, '#ffe070');
  c.rect(16, 40, 5, 4, '#8fb6c8');
  c.line(22, 44, 32, 36, '#c8962c');
  c.line(22, 45, 33, 37, '#c8962c');
  c.line(32, 36, 34, 42, '#c8962c');
  c.rect(33, 41, 4, 3, '#8a8f92');
  // 材料堆
  c.ell(112, 50, 10, 4, '#c8b078');
  c.ell(112, 48, 6, 3, '#d8c488');
  for (let i = 0; i < 4; i++) c.rect(136 + (i % 2) * 6, 46 + i * 2, 6, 2, '#c8402a');
  // 人
  person(c, 46, 54, { big: true, shirt: '#c85a4f', hat: 'helmet', arm: 'up' });
  person(c, 70, 56, { big: true, shirt: '#4a6d8c', hat: 'helmet', item: '#f4f0e0' });
  person(c, 86, 52, { big: true, shirt: '#2a2f38', hat: 'helmet', arm: 'out' });
  person(c, 100, 56, { shirt: '#f08a2e', hat: 'helmet' });
  person(c, 60, 34, { shirt: '#f08a2e', hat: 'helmet' });
  // 围挡警示
  for (let x = 4; x < 40; x += 6) c.rect(x, 57, 3, 2, x % 12 ? '#f2c230' : '#222');
};

const pigfarm: Scene = (c, p) => {
  const hy = 24;
  const hazy: [string, string, string] = ['#a6b098', '#c4c8a8', '#dcdcb8'];
  sky(c, p, hy, hazy);
  hills(c, hy + 2, 7, '#8a9a78', 5);
  ground(c, p, hy + 2, 2);
  c.rect(0, 40, W, 20, '#8a7050');
  c.dither(0, 40, W, 3, '#6e583c');
  // 猪舍长棚
  for (let i = 0; i < 2; i++) {
    const y = 34 + i * 8;
    c.rect(24, y - 8, 100, 8, '#c9c3b0');
    c.rect(22, y - 11, 104, 3, '#7a8a96');
    c.rect(22, y - 11, 104, 1, '#a3b0ba');
    for (let x = 28; x < 120; x += 12) c.rect(x, y - 6, 6, 4, '#2a2f34');
  }
  // 烟囱、粪池
  c.rect(130, 14, 4, 22, '#8a8576');
  c.rect(129, 13, 6, 2, '#6a665a');
  smoke(c, 132, 12, 7, '#b8bcb0');
  c.ell(140, 50, 16, 5, '#6a6a38');
  c.ell(140, 50, 12, 3, '#7e8040');
  // 臭味曲线
  for (let k = 0; k < 3; k++) for (let x = 0; x < 12; x++) c.set(112 + x + k * 4, 22 - k * 3 + Math.round(Math.sin(x / 1.5) * 1.5), '#8aa845');
  // 栏、猪
  fence(c, 6, 60, 56, '#6b4524');
  const pig = (x: number, y: number) => {
    c.rect(x, y - 3, 7, 3, '#f0a0a0');
    c.rect(x, y - 3, 7, 1, '#f8b8b8');
    c.rect(x + 6, y - 4, 3, 3, '#f0a0a0');
    c.set(x + 8, y - 3, '#d07070');
    c.set(x + 7, y - 4, '#2a1f19');
    c.rect(x + 1, y, 1, 1, '#d07070');
    c.rect(x + 5, y, 1, 1, '#d07070');
    c.set(x - 1, y - 2, '#f0a0a0');
  };
  pig(14, 53);
  pig(30, 55);
  pig(46, 52);
  pig(84, 56);
  pig(102, 57);
  // 王总
  person(c, 76, 56, { big: true, shirt: '#1f2933', hair: '#1d1a1a', arm: 'out' });
  c.rect(74, 43, 5, 1, '#111820');
  // 村长
  person(c, 62, 56, { big: true, shirt: '#4a6d8c' });
  // 大门牌
  c.rect(8, 22, 14, 8, '#f4f0e0');
  c.rect(8, 22, 14, 1, '#cfd2d2');
  fakeText(c, 10, 25, 10, '#3a7a4a', 5);
};

const solar: Scene = (c, p) => {
  const hy = 22;
  sky(c, p, hy);
  c.ell(30, 10, 6, 6, '#fffbe0');
  c.ell(30, 10, 4, 4, '#fff6b0');
  clouds(c, p.sky[2], 12, 3);
  hills(c, hy + 2, 8, p.far, 27);
  ground(c, p, hy + 2, 15);
  // 坡地光伏阵列（透视排）
  for (let row = 0; row < 5; row++) {
    const y = 28 + row * 6;
    const hh = 3 + Math.floor(row * 0.9);
    const w = 10 + row * 2;
    for (let x = 0; x < W; x += w + 2) {
      c.rect(x, y, w, hh, '#2a4c7c');
      c.rect(x, y, w, 1, '#6aa0d8');
      for (let k = 2; k < w; k += 3) c.rect(x + k, y + 1, 1, hh - 1, '#3a68a0');
      if (hh > 3) c.rect(x, y + Math.floor(hh / 2), w, 1, '#3a68a0');
      c.rect(x + 1, y + hh, 1, 2, '#8a8f92');
      c.rect(x + w - 2, y + hh, 1, 2, '#8a8f92');
      c.set(x + 2, y, '#d8ecff');
    }
  }
  // 电线杆
  for (const x of [20, 100]) {
    c.rect(x, 16, 1, 40, '#4a3a2c');
    c.rect(x - 3, 18, 7, 1, '#4a3a2c');
  }
  for (let x = 20; x < 100; x++) c.set(x, 18 + Math.round(Math.sin(((x - 20) / 80) * Math.PI) * 3), '#2a2a2a');
  // 工人
  person(c, 58, 57, { big: true, shirt: '#f08a2e', hat: 'helmet' });
  person(c, 70, 53, { shirt: '#4a6d8c', hat: 'helmet' });
  person(c, 130, 57, { big: true, shirt: '#4a6d8c', arm: 'out' });
  // 反光
  for (const [x, y] of [[40, 30], [96, 36], [60, 42]] as Array<[number, number]>) {
    c.rect(x, y, 1, 3, '#fff');
    c.rect(x - 1, y + 1, 3, 1, '#fff');
  }
};

const school: Scene = (c, p) => {
  const hy = 24;
  sky(c, p, hy);
  clouds(c, p.sky[2], 21);
  hills(c, hy + 2, 8, p.far, 3);
  ground(c, p, hy + 2, 4);
  c.rect(0, 42, W, 18, p.dirt);
  c.dither(0, 42, W, 2, p.dirtD);
  tree(c, p, 10, 40, 8);
  tree(c, p, 150, 40, 8);
  // 校舍
  house(c, p, 36, 42, 80, 16, { roof: '#7a3a2e', wall: '#e8dcc0', win: 6, door: true });
  c.rect(40, 24, 30, 5, '#f4f0e0');
  c.rect(41, 25, 28, 3, '#3a6a4a');
  fakeText(c, 43, 26, 22, '#f4f0e0', 8);
  // 黑板窗
  c.rect(84, 30, 14, 8, '#26362e');
  c.rect(84, 30, 14, 1, '#8a6a42');
  c.rect(86, 33, 8, 1, '#f4f0e0');
  c.rect(86, 35, 5, 1, '#f4f0e0');
  // 国旗
  flagpole(c, 124, 52, 30);
  // 铃
  c.rect(112, 26, 4, 4, GOLD);
  c.rect(113, 30, 2, 1, '#8a6a22');
  // 操场与孩子（人数不多）
  c.rect(30, 52, 100, 1, '#e8e0cc');
  const kids: Array<[number, number, string]> = [[50, 53, '#d9822b'], [58, 55, '#4a90c8'], [70, 52, '#e0707a'], [96, 56, '#5bb36f'], [104, 53, '#f2c230'], [112, 57, '#9c5a7a']];
  for (const [x, y, s] of kids) person(c, x, y, { shirt: s, long: x % 3 === 0 });
  // 老师
  person(c, 82, 52, { big: true, shirt: '#e6ebee', hair: '#2f2420', arm: 'up' });
  c.rect(78, 47, 4, 1, '#555d66');
  // 跳绳
  c.line(40, 52, 46, 46, '#e8403a');
  c.line(46, 46, 52, 52, '#e8403a');
  person(c, 46, 56, { shirt: '#4f7d4d' });
  // 空荡的秋千
  c.rect(142, 38, 1, 12, '#6b4524');
  c.rect(152, 38, 1, 12, '#6b4524');
  c.rect(142, 38, 11, 1, '#6b4524');
  c.rect(146, 39, 1, 8, '#8a8f92');
  c.rect(148, 39, 1, 8, '#8a8f92');
  c.rect(145, 47, 5, 1, '#c8892a');
};

const oldstreet: Scene = (c, p) => {
  const hy = 20;
  sky(c, p, hy);
  clouds(c, p.sky[2], 2, 3, 2, 8);
  hills(c, hy + 2, 7, p.far, 16);
  c.rect(0, hy + 2, W, H, p.grass);
  // 街道：向消失点收窄
  for (let y = 24; y < H; y++) {
    const t = (y - 24) / 36;
    const hw = 8 + Math.floor(t * 40);
    c.rect(80 - hw, y, hw * 2, 1, '#9a8f7c');
    if ((y * 5) % 7 < 2) c.rect(80 - hw + 1 + ((y * 7) % (hw * 2 - 4)), y, 3, 1, '#7a7060');
    c.set(80 - hw, y, '#6e6454');
    c.set(80 + hw - 1, y, '#6e6454');
  }
  // 两侧老屋（近大远小，砖墙）
  const brick = '#a9715a';
  const side = (left: boolean) => {
    const dir = left ? -1 : 1;
    const xs = [[2, 24, 40], [30, 12, 34], [48, 10, 30]];
    for (const [off, w, bot] of xs) {
      const x = left ? off : W - off - w;
      house(c, p, x, bot + 8, w, 20, { wall: brick, roof: '#4d535a', win: 2, snow: p.snow, shadow: false });
      c.rect(x, bot - 10, w, 1, '#8a5a46');
      lantern(c, left ? x + w - 3 : x + 2, bot - 8);
    }
    void dir;
  };
  side(true);
  side(false);
  // 远处的村口大树与石桥
  tree(c, p, 80, 26, 6);
  c.rect(74, 24, 12, 2, '#8a8f92');
  // 店铺幌子
  c.rect(14, 28, 6, 3, '#f4f0e0');
  c.rect(142, 28, 6, 3, RED);
  // 竹筐摊 + 七婶
  c.rect(22, 50, 8, 4, '#c58a4a');
  c.ell(24, 49, 1, 1, '#e8892b');
  c.ell(27, 49, 1, 1, '#e8892b');
  person(c, 36, 56, { big: true, shirt: '#7b5d86', hair: '#e6e6e2' });
  c.rect(40, 52, 1, 5, '#6b4524');
  // 母鸡
  c.rect(60, 56, 4, 2, '#c8402a');
  c.rect(63, 54, 2, 3, '#c8402a');
  c.set(65, 55, GOLD);
  // 猫
  c.rect(112, 40, 5, 3, '#e8892b');
  c.rect(115, 38, 3, 3, '#e8892b');
  c.set(115, 37, '#e8892b');
  c.set(117, 37, '#e8892b');
  c.rect(111, 39, 1, 3, '#e8892b');
  // 行人
  person(c, 90, 44, { shirt: '#4a6d8c', back: true });
  person(c, 100, 52, { big: true, shirt: '#8a6d3b', back: true });
  // 晾衣绳
  c.line(4, 14, 36, 18, '#4a3a2c');
  for (let i = 0; i < 4; i++) c.rect(8 + i * 7, 15 + (i > 1 ? 1 : 0), 4, 4, ['#f4f0e0', '#4a90c8', '#e0707a', '#f2c230'][i]);
};

const village: Scene = (c, p) => {
  const hy = 26;
  sky(c, p, hy);
  clouds(c, p.sky[2], 8);
  sun(c, 130, 12, p.accent, 4);
  hills(c, hy + 2, 9, p.far, 1);
  hills(c, hy + 3, 6, p.near, 2, 0.08);
  ground(c, p, hy + 2, 3);
  // 河
  for (let y = 38; y < 44; y++) {
    const off = Math.round(Math.sin(y / 2) * 3);
    c.rect(0, y, W, 1, y % 2 ? p.water : p.waterD);
    void off;
  }
  c.rect(60, 36, 40, 3, '#9aa09c');
  c.rect(60, 36, 40, 1, '#b8bdb8');
  c.rect(62, 39, 3, 5, '#7a7f7a');
  c.rect(95, 39, 3, 5, '#7a7f7a');
  // 房子
  house(c, p, 8, 36, 20, 9, { win: 2, chimney: true, snow: p.snow });
  house(c, p, 34, 35, 16, 8, { win: 2, snow: p.snow });
  house(c, p, 112, 36, 22, 10, { win: 2, snow: p.snow });
  house(c, p, 138, 35, 18, 9, { win: 2, snow: p.snow });
  tree(c, p, 56, 36, 7);
  tree(c, p, 106, 36, 7);
  smoke(c, 22, 24, 5);
  path(c, p, 44);
  person(c, 78, 55, { big: true, shirt: '#4a6d8c', back: true });
  if (p.snow) snowfall(c, 2, 60);
};

type Id =
  | 'meeting' | 'ribbon' | 'signing' | 'flood' | 'livestream' | 'seal' | 'gala' | 'dividend' | 'epilogue' | 'harvest'
  | 'drought' | 'snow' | 'reporter' | 'funeral' | 'wedding' | 'construction' | 'pigfarm' | 'solar' | 'school' | 'oldstreet';

const SCENES: Record<Id, Scene> = {
  meeting, ribbon, signing, flood, livestream, seal, gala, dividend, epilogue, harvest,
  drought, snow, reporter, funeral, wedding, construction, pigfarm, solar, school, oldstreet,
};

/** 这些插画自带固定的天气/时令，不随传入季节改变 */
const FIXED: Partial<Record<Id, Season>> = { harvest: 'autumn', drought: 'spring', snow: 'winter', flood: 'summer', gala: 'winter' };
/** 未指定季节时的默认 */
const DEFAULT_SEASON: Partial<Record<Id, Season>> = { wedding: 'spring', epilogue: 'summer', ribbon: 'spring', school: 'spring', livestream: 'summer', construction: 'summer', solar: 'summer' };

export const ILLUSTRATION_IDS = Object.keys(SCENES) as Id[];

const cache = new Map<string, Px>();

export function buildIllustration(id: string, season?: Season): Px {
  const known = id in SCENES;
  const sid = id as Id;
  const s: Season = (known && FIXED[sid]) || season || (known && DEFAULT_SEASON[sid]) || 'spring';
  const key = `${known ? id : 'village'}|${s}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const c = new Px(W, H);
  const scene = known ? SCENES[sid] : village;
  scene(c, PALS[s], rng(hashStr(key)));
  cache.set(key, c);
  return c;
}
