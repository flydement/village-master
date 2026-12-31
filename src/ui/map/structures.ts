// 地标 / 设施 / 投资商厂房的程序化像素造型。统一签名：画在 (ox,oy)，占 W x H 像素。
import type { Season } from '../../engine/types';
import { FX, hash2, hashStr, Pen, type Pal } from './palette';
import { roof, tree, type Tri } from './sprites';

export type EmitKind = 'smoke' | 'darksmoke' | 'steam' | 'flag' | 'worker' | 'glow';
export interface Emitter {
  kind: EmitKind;
  x: number;
  y: number;
  seed: number;
}

export interface SCtx {
  P: Pal;
  season: Season;
  snow: boolean;
  lit: boolean;
  horiz?: boolean;
  seed: number;
  name: string;
  id: string;
  emit: (kind: EmitKind, x: number, y: number) => void;
}
type Painter = (p: Pen, W: number, H: number, c: SCtx) => void;

const RED: Tri = [FX.tileRed, FX.tileRedDark, FX.tileRedLight];
const GREY: Tri = [FX.tileGrey, FX.tileGreyDark, FX.tileGreyLight];
const DARK: Tri = ['#3D4650', '#2B323A', '#56626E'];
const BLUE: Tri = ['#4F7FA8', '#385E80', '#78A2C8'];
const GOLD: Tri = ['#C9A04A', '#9A7830', '#E8C46E'];

const shadow = (p: Pen, x: number, y: number, w: number, h: number) => {
  p.ctx.globalAlpha = 0.22;
  p.r('#000', x, y, w, h);
  p.ctx.globalAlpha = 1;
};

function win(p: Pen, x: number, y: number, w: number, h: number, c: SCtx, frame: string = FX.white): void {
  p.r(frame, x - 1, y - 1, w + 2, h + 2);
  p.r(c.lit ? FX.glassLit : FX.glass, x, y, w, h);
  if (!c.lit) {
    p.r(FX.glassDark, x, y + h - 1, w, 1);
    p.p(FX.white, x + 1, y + 1);
  }
  if (w >= 5) p.r(frame, x + Math.floor(w / 2), y, 1, h);
}

interface HallOpts {
  wall: string;
  wallDark: string;
  roofC: Tri;
  roofH?: number;
  wins?: number;
  winRows?: number;
  door?: string;
  inset?: number;
}
/** 通用厅堂：返回墙体矩形 */
function hall(p: Pen, W: number, H: number, c: SCtx, o: HallOpts): { wx: number; wy: number; ww: number; wh: number } {
  const roofH = o.roofH ?? Math.max(5, Math.round(H * 0.42));
  const wy = roofH - 2;
  const wh = H - wy - 1;
  shadow(p, 2, H - 3, W - 2, 4);
  p.r(o.wall, 1, wy, W - 2, wh);
  p.r(o.wallDark, W - 2, wy, 1, wh);
  p.r(o.wallDark, 1, H - 3, W - 2, 2);
  roof(p, c.P, 0, W, 0, roofH + 1, o.roofC, o.inset ?? Math.min(Math.floor(W / 3), roofH + 3), c.snow);
  const rows = o.winRows ?? (wh >= 24 ? 2 : 1);
  const n = o.wins ?? Math.max(2, Math.floor(W / 14));
  const wh2 = Math.max(4, Math.min(6, Math.floor(wh / (rows + 1.5))));
  for (let r = 0; r < rows; r++) {
    const y = wy + 3 + r * (wh2 + 4);
    for (let i = 0; i < n; i++) {
      const x = Math.round(((i + 0.5) * W) / n) - 3;
      if (r === rows - 1 && Math.abs(x + 3 - W / 2) < 6) continue;
      win(p, x, y, 6, wh2, c);
    }
  }
  const dw = 8;
  const dh = Math.min(11, wh - 3);
  p.r(FX.outline, Math.floor(W / 2) - dw / 2 - 1, H - dh - 3, dw + 2, dh + 1);
  p.r(o.door ?? FX.woodDark, Math.floor(W / 2) - dw / 2, H - dh - 2, dw, dh);
  p.r(FX.woodLight, Math.floor(W / 2) - dw / 2, H - dh - 2, 3, dh);
  return { wx: 1, wy, ww: W - 2, wh };
}

function sign(p: Pen, x: number, y: number, w: number, color: string = FX.red): void {
  p.r(FX.outline, x - 1, y - 1, w + 2, 6);
  p.r(color, x, y, w, 4);
  for (let k = 2; k < w - 2; k += 3) p.r(FX.gold, x + k, y + 1, 2, 2);
}

function plaza(p: Pen, W: number, H: number, c: SCtx, base: string = FX.concrete, alt: string = FX.concreteLight): void {
  void c;
  for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) p.r((x / 4 + y / 4) % 2 ? base : alt, x, y, 4, 4);
  p.r(FX.concreteDark, 0, 0, W, 1);
  p.r(FX.concreteDark, 0, H - 1, W, 1);
  p.r(FX.concreteDark, 0, 0, 1, H);
  p.r(FX.concreteDark, W - 1, 0, 1, H);
}

function bush(p: Pen, c: SCtx, x: number, y: number): void {
  p.r(c.P.leafDark, x, y, 5, 4);
  p.r(c.P.leaf, x, y, 4, 3);
  p.p(c.P.leafLight, x + 1, y);
}

// ---------------- 地标 ----------------
const shrine: Painter = (p, W, H, c) => {
  shadow(p, 2, H - 3, W - 2, 4);
  const roofH = Math.round(H * 0.5);
  p.r('#7C7468', 1, roofH - 3, W - 2, H - roofH + 2);
  p.r('#9C9486', 1, roofH - 3, W - 2, 2);
  for (let k = 3; k < W - 2; k += 4) p.r('#6A6358', k, roofH, 1, H - roofH - 2);
  // 门
  const dw = Math.min(14, Math.floor(W / 3));
  p.r(FX.outline, Math.floor(W / 2) - dw / 2 - 1, H - 14, dw + 2, 12);
  p.r(FX.red, Math.floor(W / 2) - dw / 2, H - 13, dw, 11);
  p.r(FX.redDark, Math.floor(W / 2), H - 13, 1, 11);
  p.p(FX.gold, Math.floor(W / 2) - 2, H - 8);
  p.p(FX.gold, Math.floor(W / 2) + 2, H - 8);
  // 台阶
  p.r(FX.concreteDark, Math.floor(W / 2) - dw / 2 - 2, H - 2, dw + 4, 2);
  // 黑瓦顶，檐角上翘
  roof(p, c.P, 0, W, 2, roofH + 1, DARK, Math.min(Math.floor(W / 4), 8), c.snow);
  p.r(DARK[1], 0, roofH - 1, 3, 1);
  p.r(DARK[1], W - 3, roofH - 1, 3, 1);
  p.r(DARK[0], 0, roofH - 2, 2, 1);
  p.r(DARK[0], W - 2, roofH - 2, 2, 1);
  p.p(DARK[2], 0, roofH - 3);
  p.p(DARK[2], W - 1, roofH - 3);
  p.r(FX.gold, Math.floor(W / 2) - 3, 0, 6, 2);
  p.r(FX.outline, Math.floor(W / 2) - 1, -1, 2, 1);
  // 灯笼
  for (const lx of [6, W - 8]) {
    p.r(FX.redDark, lx, roofH + 1, 3, 4);
    p.r(FX.red, lx, roofH + 1, 2, 3);
    p.p(FX.gold, lx + 1, roofH + 4);
  }
};

const office: Painter = (p, W, H, c) => {
  hall(p, W, H, c, { wall: FX.wallCream, wallDark: FX.wallCreamDark, roofC: GREY, roofH: Math.round(H * 0.34), winRows: 2, wins: 2 });
  sign(p, Math.floor(W / 2) - 6, Math.round(H * 0.34) - 1, 12);
  // 旗杆
  p.r(FX.concreteDark, W - 4, 0, 1, H - 4);
  c.emit('flag', W - 3, 1);
  p.r(FX.concrete, W - 6, H - 4, 5, 2);
};

const school: Painter = (p, W, H, c) => {
  hall(p, W, H - 4, c, { wall: FX.wallYellow, wallDark: '#D8C98C', roofC: RED, wins: Math.max(3, Math.floor(W / 12)), winRows: 1 });
  // 操场围栏与篮球架
  p.r(FX.concreteDark, 0, H - 4, W, 1);
  for (let k = 0; k < W; k += 4) p.r(FX.concreteDark, k, H - 4, 1, 4);
  p.r(FX.red, 3, 2, 1, 5);
  c.emit('flag', 4, 1);
  p.r(FX.blue, 1, Math.round(H * 0.25), W - 2, 2);
};

const clinic: Painter = (p, W, H, c) => {
  hall(p, W, H, c, { wall: FX.white, wallDark: FX.wallCreamDark, roofC: BLUE, wins: 2, winRows: 1 });
  const cx = Math.floor(W / 2);
  p.r(FX.white, cx - 4, 2, 9, 9);
  p.r(FX.green, cx - 1, 3, 3, 7);
  p.r(FX.green, cx - 3, 5, 7, 3);
};

const shop: Painter = (p, W, H, c) => {
  hall(p, W, H, c, { wall: '#C79C6A', wallDark: '#9A7448', roofC: GREY, wins: 1, winRows: 1 });
  // 条纹遮阳篷
  const ay = Math.round(H * 0.42);
  for (let k = 0; k < W - 2; k += 3) {
    p.r(Math.floor(k / 3) % 2 ? FX.white : FX.red, 1 + k, ay, 3, 4);
    p.r(Math.floor(k / 3) % 2 ? FX.concreteLight : FX.redDark, 1 + k, ay + 4, 3, 1);
  }
  p.r(FX.gold, 3, ay - 3, W - 6, 3);
  p.r(FX.outline, 3, ay - 4, W - 6, 1);
  p.r(FX.wood, 2, H - 6, 5, 4);
  p.r(FX.red, 3, H - 8, 3, 2);
  p.r(FX.blue, W - 7, H - 7, 4, 5);
};

const bigtree: Painter = (p, W, H, c) => {
  const cx = Math.floor(W / 2);
  shadow(p, 2, H - 4, W - 4, 5);
  p.r(c.P.trunk, cx - 3, H - 14, 6, 13);
  p.r(FX.woodLight, cx - 3, H - 14, 2, 13);
  p.r(c.P.trunk, cx - 6, H - 8, 4, 2);
  p.r(c.P.trunk, cx + 3, H - 8, 4, 2);
  if (c.season === 'winter') {
    p.r(c.P.trunk, cx - 12, 6, 24, 2);
    for (let k = -10; k <= 10; k += 5) {
      p.r(c.P.trunk, cx + k, 3 + Math.abs(k) / 3, 2, 10);
      if (c.snow) p.r(c.P.cream, cx + k - 1, 3 + Math.abs(k) / 3, 4, 1);
    }
    return;
  }
  const rx = Math.floor(W / 2) - 1;
  const ry = Math.floor((H - 12) / 2);
  const cy = ry + 1;
  for (let y = -ry; y <= ry; y++) {
    const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.01)));
    p.r(c.P.leafDark, cx - w - 1, cy + y, w * 2 + 2, 1);
    p.r(y > ry / 3 ? c.P.leafDark : c.P.leaf, cx - w, cy + y, w * 2, 1);
  }
  for (let i = 0; i < 26; i++) {
    const x = cx - rx + 2 + Math.floor(hash2(c.seed, i, 1) * (rx * 2 - 4));
    const y = 2 + Math.floor(hash2(c.seed, i, 2) * (ry * 1.6));
    p.r(c.season === 'autumn' ? c.P.bloom : c.P.leafLight, x, y, 2, 1);
  }
  // 红布条许愿
  for (const k of [-9, -3, 5, 11]) {
    p.r(FX.red, cx + k, cy + ry - 2, 1, 5);
    p.p(FX.redDark, cx + k, cy + ry + 2);
  }
  p.r(FX.concreteDark, cx + 5, H - 5, 8, 3);
  p.r(FX.concrete, cx + 5, H - 6, 8, 1);
};

const bridge: Painter = (p, W, H, c) => {
  const horiz = c.horiz ?? W >= H;
  p.r(FX.concreteDark, 0, 0, W, H);
  p.r(FX.concrete, horiz ? 0 : 2, horiz ? 2 : 0, horiz ? W : W - 4, horiz ? H - 4 : H);
  if (horiz) {
    for (let k = 0; k < W; k += 5) p.r(FX.concreteDark, k, 2, 1, H - 4);
    for (let k = 0; k < W; k += 4) {
      p.r(FX.stoneDark, k, 0, 3, 3);
      p.r(FX.concreteLight, k, 0, 3, 1);
      p.r(FX.stoneDark, k, H - 3, 3, 3);
      p.r(FX.concreteLight, k, H - 3, 3, 1);
    }
  } else {
    for (let k = 0; k < H; k += 5) p.r(FX.concreteDark, 2, k, W - 4, 1);
    for (let k = 0; k < H; k += 4) {
      p.r(FX.stoneDark, 0, k, 3, 3);
      p.r(FX.concreteLight, 0, k, 3, 1);
      p.r(FX.stoneDark, W - 3, k, 3, 3);
      p.r(FX.concreteLight, W - 3, k, 3, 1);
    }
  }
};

const kiln = (reuse: boolean): Painter => (p, W, H, c) => {
  const cx = Math.floor(W * 0.4);
  shadow(p, 2, H - 4, W - 2, 5);
  const dw = Math.min(W - 6, 26);
  const dh = Math.min(H - 10, 18);
  for (let j = 0; j < dh; j++) {
    const w = Math.round(dw * Math.sqrt(Math.min(1, (j + 5) / dh)));
    p.r(j % 3 === 2 ? FX.brickDark : FX.brick, cx - Math.floor(w / 2), H - dh + j - 2, w, 1);
    p.p(FX.brickLight, cx - Math.floor(w / 2), H - dh + j - 2);
  }
  p.r(FX.outline, cx - 4, H - 10, 8, 8);
  p.r('#1A1410', cx - 3, H - 9, 6, 7);
  // 烟囱
  const chx = Math.min(W - 8, cx + Math.floor(dw / 2) - 2);
  p.r(FX.brickDark, chx, 2, 6, H - 6);
  p.r(FX.brick, chx, 2, 4, H - 6);
  for (let k = 5; k < H - 6; k += 4) p.r(FX.brickDark, chx, k, 6, 1);
  p.r(FX.outline, chx - 1, 1, 8, 1);
  if (!reuse) {
    for (let i = 0; i < 6; i++) p.r(FX.brick, 2 + Math.floor(hash2(c.seed, i, 1) * (W - 10)), H - 4 + (i % 2), 3, 2);
    p.r(c.P.leaf, 1, H - 7, 2, 3);
    p.r(c.P.leaf, cx + 7, H - 8, 2, 4);
  } else {
    // 改造后：新彩钢顶 + 外挂招牌
    roof(p, c.P, 0, W, 3, 12, GOLD, 4, c.snow);
    sign(p, 3, H - 6, 12, FX.blue);
    c.emit('smoke', chx + 3, 1);
  }
};

const threshing: Painter = (p, W, H, c) => {
  plaza(p, W, H, c, '#BDB6A0', '#C9C3AE');
  if (c.season === 'autumn') {
    for (let i = 0; i < 3; i++) {
      p.r('#E3B341', 3 + i * 14, 3 + (i % 2) * 8, 12, 6);
      p.r('#F0C15C', 3 + i * 14, 3 + (i % 2) * 8, 12, 2);
    }
  }
  p.r(FX.stoneDark, W - 9, H - 7, 6, 4);
  p.r(FX.stone, W - 9, H - 7, 6, 2);
};

const square: Painter = (p, W, H, c) => {
  plaza(p, W, H, c);
  const cx = Math.floor(W / 2);
  const cy = Math.floor(H / 2);
  p.r(FX.red, cx - 3, cy - 3, 6, 6);
  p.r(FX.gold, cx - 2, cy - 2, 4, 4);
  p.r(FX.red, cx - 1, cy - 1, 2, 2);
  bush(p, c, 1, 1);
  bush(p, c, W - 6, 1);
  bush(p, c, 1, H - 5);
  bush(p, c, W - 6, H - 5);
  p.r(FX.concreteDark, cx - 1, 1, 2, 3);
  p.r(FX.red, cx + 1, 1, 5, 3);
};

const stage: Painter = (p, W, H, c) => {
  shadow(p, 2, H - 3, W - 2, 4);
  p.r(FX.wood, 0, H - 10, W, 9);
  p.r(FX.woodDark, 0, H - 3, W, 2);
  p.r(FX.woodLight, 0, H - 10, W, 1);
  roof(p, c.P, 0, W, 0, Math.round(H * 0.42), RED, 6, c.snow);
  p.r(FX.red, 3, Math.round(H * 0.42), W - 6, H - 10 - Math.round(H * 0.42));
  for (let k = 5; k < W - 4; k += 4) p.r(FX.redDark, k, Math.round(H * 0.42), 1, H - 10 - Math.round(H * 0.42));
  p.r(FX.woodDark, 1, Math.round(H * 0.42), 2, H - 10 - Math.round(H * 0.42));
  p.r(FX.woodDark, W - 3, Math.round(H * 0.42), 2, H - 10 - Math.round(H * 0.42));
  p.r(FX.gold, Math.floor(W / 2) - 4, Math.round(H * 0.42) + 2, 8, 2);
};

const kindergarten: Painter = (p, W, H, c) => {
  hall(p, W, H, c, { wall: '#F3CFD0', wallDark: '#D4A8AA', roofC: BLUE, wins: 3, winRows: 1 });
  const stripe = ['#E8564A', '#F2B134', '#6DBE6A', '#4F8FD0'];
  stripe.forEach((s, i) => p.r(s, 2 + i * Math.floor((W - 4) / 4), Math.round(H * 0.36), Math.floor((W - 4) / 4), 2));
};

const toilet: Painter = (p, W, H, c) => {
  hall(p, W, H, c, { wall: FX.concreteLight, wallDark: FX.concreteDark, roofC: GREY, wins: 1, winRows: 1, roofH: Math.round(H * 0.4) });
  p.r(FX.blue, 2, Math.round(H * 0.5), 3, 3);
  p.r(FX.red, W - 5, Math.round(H * 0.5), 3, 3);
};

const garbage: Painter = (p, W, H, c) => {
  shadow(p, 1, H - 3, W - 1, 3);
  p.r(FX.wood, 1, 3, W - 2, H - 5);
  roof(p, c.P, 0, W, 0, 5, GREY, 2, c.snow);
  p.r(FX.green, 3, H - 8, 4, 6);
  p.r('#2E6B3A', 3, H - 8, 4, 1);
  p.r(FX.blue, 8, H - 8, 4, 6);
  p.r('#2A4A78', 8, H - 8, 4, 1);
};

const sewage: Painter = (p, W, H, c) => {
  p.r(FX.concreteDark, 0, 0, W, H);
  p.r(FX.concrete, 1, 1, W - 2, H - 2);
  p.r('#4F8C86', 3, 3, W - 6, H - 6);
  p.r('#7FB8AE', 3, 3, W - 6, 1);
  p.r(FX.stoneDark, 0, H - 3, 5, 3);
  bush(p, c, W - 5, 0);
};

const bus: Painter = (p, W, H, c) => {
  shadow(p, 2, H - 3, W - 2, 3);
  roof(p, c.P, 0, W, 0, 6, BLUE, 1, c.snow);
  p.r(FX.concreteDark, 1, 6, 2, H - 8);
  p.r(FX.concreteDark, W - 3, 6, 2, H - 8);
  p.r(FX.wood, 4, H - 6, W - 8, 2);
  p.r(FX.white, W - 8, 7, 5, 4);
  p.r(FX.blue, W - 7, 8, 3, 2);
};

const canteen: Painter = (p, W, H, c) => {
  hall(p, W, H, c, { wall: '#F0DDB0', wallDark: '#CDB88A', roofC: RED, wins: 2, winRows: 1 });
  for (const lx of [3, W - 6]) {
    p.r(FX.redDark, lx, Math.round(H * 0.4), 3, 4);
    p.r(FX.red, lx, Math.round(H * 0.4), 2, 3);
  }
  c.emit('steam', Math.round(W * 0.72), 1);
};

const board: Painter = (p, W, H, c) => {
  void c;
  p.r(FX.woodDark, 2, H - 8, 2, 7);
  p.r(FX.woodDark, W - 4, H - 8, 2, 7);
  p.r(FX.wood, 0, 1, W, H - 8);
  p.r(FX.woodLight, 0, 1, W, 1);
  p.r(FX.red, 2, 3, 4, 4);
  p.r(FX.white, 7, 3, 4, 3);
  p.r(FX.gold, 2, 8, 4, 2);
};

const greenhouse: Painter = (p, W, H, c) => {
  const n = Math.max(1, Math.floor(W / 8));
  const tw = Math.floor(W / n);
  for (let i = 0; i < n; i++) {
    const x = i * tw;
    p.r('#8FBFCB', x + 1, 5, tw - 2, H - 6);
    p.r('#C4E4EA', x + 2, 4, tw - 4, 1);
    p.r('#C4E4EA', x + 1, 5, 1, H - 6);
    p.r('#E8F4F2', x + 3, 6, 1, H - 8);
    p.r(FX.concreteDark, x, H - 1, tw, 1);
    for (let k = 7; k < H - 2; k += 3) p.r(c.P.leaf, x + 2, k, tw - 4, 1);
    for (let k = 7; k < H - 2; k += 3) p.p(c.P.leafLight, x + 3 + (k % 2) * 2, k);
    p.r('#7BA8B4', x + tw - 2, 5, 1, H - 6);
    if (c.snow) p.r(FX.white, x + 2, 4, tw - 4, 2);
  }
};

const orchard = (fruit: boolean): Painter => (p, W, H, c) => {
  for (let y = 0; y + 8 <= H + 1; y += 8) for (let x = 0; x + 8 <= W + 1; x += 8) {
    tree(p, c.P, c.season, c.snow, x + 4, y + 9, 0.1);
    if (c.season !== 'winter') {
      p.p(FX.red, x + 2, y + 3);
      p.p(FX.gold, x + 5, y + 4);
    }
  }
  if (fruit) {
    p.r(FX.wood, W - 8, H - 6, 6, 4);
    p.r(FX.woodLight, W - 8, H - 6, 6, 1);
    p.r(FX.red, W - 7, H - 8, 2, 2);
  }
};

const coldStorage: Painter = (p, W, H, c) => {
  shadow(p, 2, H - 3, W - 2, 4);
  p.r('#DCE6EA', 1, 6, W - 2, H - 8);
  for (let k = 3; k < W - 2; k += 3) p.r('#B8C8CE', k, 7, 1, H - 10);
  p.r('#8FA6B0', 1, H - 4, W - 2, 3);
  roof(p, c.P, 0, W, 0, 8, ['#7FA4C4', '#587E9E', '#A4C4DE'], 2, c.snow);
  p.r(FX.outline, Math.floor(W / 2) - 5, H - 11, 10, 8);
  p.r('#4F6672', Math.floor(W / 2) - 4, H - 10, 8, 7);
  p.r(FX.white, Math.floor(W / 2) - 1, 8, 2, 5);
  p.r(FX.white, Math.floor(W / 2) - 3, 10, 6, 1);
  p.r(FX.blue, 3, 9, 6, 3);
};

const express: Painter = (p, W, H, c) => {
  hall(p, W, H, c, { wall: '#F1D96A', wallDark: '#C9B24A', roofC: DARK, wins: 1, winRows: 1 });
  p.r('#B8895A', 1, H - 5, 4, 4);
  p.r('#C99A68', 3, H - 8, 4, 4);
  p.r(FX.concreteLight, 2, H - 5, 2, 1);
};

const liveRoom: Painter = (p, W, H, c) => {
  hall(p, W, H, c, { wall: '#E7C3D8', wallDark: '#C49AB4', roofC: ['#7A5A9A', '#5A4078', '#9A7ABA'], wins: 1, winRows: 1 });
  p.r(FX.outline, W - 8, 2, 6, 6);
  p.r(FX.cream, W - 7, 3, 4, 4);
  p.r(FX.red, 3, 3, 3, 3);
  c.emit('glow', 4, 4);
};

const machineShed: Painter = (p, W, H, c) => {
  shadow(p, 1, H - 3, W - 1, 3);
  p.r(FX.concreteDark, 0, 5, 2, H - 6);
  p.r(FX.concreteDark, W - 2, 5, 2, H - 6);
  roof(p, c.P, 0, W, 0, 7, GREY, 1, c.snow);
  p.r('#4E4A42', 2, 7, W - 4, H - 8);
  // 拖拉机
  const tx = Math.floor(W / 2) - 7;
  p.r(FX.green, tx, H - 10, 12, 5);
  p.r('#2E6B3A', tx + 6, H - 14, 5, 4);
  p.r(FX.glass, tx + 7, H - 13, 3, 2);
  p.r(FX.outline, tx + 1, H - 6, 5, 5);
  p.r(FX.outline, tx + 8, H - 5, 4, 4);
  p.r(FX.concreteDark, tx + 2, H - 5, 3, 3);
};

const fishPond: Painter = (p, W, H, c) => {
  void c;
  // 压在水面上的设施：木栈道、增氧机、网箱
  p.r(FX.wood, 0, Math.floor(H / 2), Math.floor(W * 0.6), 3);
  for (let k = 0; k < W * 0.6; k += 3) p.r(FX.woodDark, k, Math.floor(H / 2), 1, 3);
  p.r(FX.woodLight, 0, Math.floor(H / 2), Math.floor(W * 0.6), 1);
  p.r(FX.concreteLight, W - 11, 4, 8, 3);
  p.r(FX.red, W - 9, 3, 4, 2);
  p.r(FX.outline, W - 11, 7, 8, 1);
  for (let i = 0; i < 2; i++) {
    p.r(FX.wood, 4 + i * 14, H - 12, 10, 8);
    p.r('#9CC4CC', 5 + i * 14, H - 11, 8, 6);
  }
};

const processing: Painter = (p, W, H, c) => {
  shadow(p, 2, H - 3, W - 2, 4);
  p.r('#B8BCB8', 1, 8, W - 2, H - 10);
  p.r('#8E9490', 1, H - 4, W - 2, 3);
  // 锯齿屋顶
  const n = Math.max(2, Math.floor(W / 12));
  const tw = Math.floor(W / n);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 8; k++) p.r(k < 7 ? GREY[0] : GREY[1], i * tw + Math.floor(k / 2), k, tw - Math.floor(k / 2), 1);
    p.r(FX.glass, i * tw + 1, 4, 2, 3);
    if (c.snow) p.r(FX.white, i * tw + 3, 0, tw - 5, 1);
  }
  const chx = W - 9;
  p.r(FX.brickDark, chx, 0, 5, 12);
  p.r(FX.brick, chx, 0, 3, 12);
  c.emit('smoke', chx + 2, -1);
  p.r(FX.outline, 4, H - 12, 12, 9);
  p.r('#4F6672', 5, H - 11, 10, 8);
  p.r(FX.lineYellow, 5, H - 4, 10, 1);
  for (let k = 20; k < W - 14; k += 7) win(p, k, 11, 4, 4, c);
};

const homestay: Painter = (p, W, H, c) => {
  hall(p, W, H, c, { wall: '#E7D8B6', wallDark: '#C4B28C', roofC: ['#6F5A44', '#4E3F30', '#8E7860'], wins: Math.max(2, Math.floor(W / 12)), winRows: 2, inset: 5 });
  for (const lx of [3, W - 6]) {
    p.r(FX.redDark, lx, Math.round(H * 0.45), 3, 4);
    p.r(FX.red, lx, Math.round(H * 0.45), 2, 3);
  }
  p.r(FX.woodDark, 2, Math.round(H * 0.62), W - 4, 1);
};

const arch: Painter = (p, W, H, c) => {
  shadow(p, 1, H - 2, W - 1, 3);
  for (const x of [1, W - 4]) {
    p.r(FX.redDark, x, 6, 3, H - 7);
    p.r(FX.red, x, 6, 2, H - 7);
    p.r(FX.concreteDark, x - 1, H - 3, 5, 3);
  }
  p.r(FX.red, 0, 6, W, 3);
  p.r(FX.gold, 3, 9, W - 6, 2);
  p.r(FX.wood, 6, 11, W - 12, 4);
  p.r(FX.gold, 8, 12, W - 16, 2);
  roof(p, c.P, 0, W, 0, 7, GREY, 3, c.snow);
};

const viewpoint: Painter = (p, W, H, c) => {
  shadow(p, 1, H - 3, W - 1, 3);
  p.r(FX.concreteDark, 0, H - 5, W, 4);
  p.r(FX.concrete, 0, H - 5, W, 2);
  for (const x of [2, W - 4]) p.r(FX.red, x, 7, 2, H - 12);
  roof(p, c.P, 0, W, 0, 8, RED, 4, c.snow);
  p.r(FX.gold, Math.floor(W / 2) - 1, -2, 2, 2);
};

const mural: Painter = (p, W, H, c) => {
  void c;
  p.r(FX.wallCream, 0, 0, W, H);
  p.r(FX.concreteDark, 0, H - 2, W, 2);
  const cols = ['#E8564A', '#F2B134', '#6DBE6A', '#4F8FD0', '#8A5A9A'];
  for (let i = 0; i < 12; i++) {
    p.r(cols[Math.floor(hash2(c.seed, i, 4) * 5)], 1 + Math.floor(hash2(c.seed, i, 5) * (W - 6)), 1 + Math.floor(hash2(c.seed, i, 6) * Math.max(1, H - 5)), 4, 3);
  }
  p.r(FX.stoneDark, 0, 0, W, 1);
};

const museum: Painter = (p, W, H, c) => {
  hall(p, W, H, c, { wall: '#D8CDB4', wallDark: '#B3A88E', roofC: DARK, wins: 2, winRows: 1 });
  sign(p, Math.floor(W / 2) - 7, Math.round(H * 0.4), 14, FX.woodDark);
};

const generic: Painter = (p, W, H, c) => {
  hall(p, W, H, c, { wall: FX.wallCream, wallDark: FX.wallCreamDark, roofC: GREY });
  // 名字牌
  const label = c.name.slice(0, 5);
  const w = Math.min(W - 2, 12 * label.length + 6);
  const x = Math.floor((W - w) / 2);
  p.r(FX.outline, x - 1, 0, w + 2, 15);
  p.r(FX.wood, x, 1, w, 13);
  p.r(FX.woodLight, x, 1, w, 1);
  p.ctx.save();
  p.ctx.font = '12px FusionPixel, monospace';
  p.ctx.textBaseline = 'top';
  p.ctx.fillStyle = FX.cream;
  p.ctx.fillText(label, p.ox + x + 3, p.oy + 1, w - 4);
  p.ctx.restore();
};

// ---------------- 投资商厂房 ----------------
const pigFarm: Painter = (p, W, H, c) => {
  const rows = Math.max(1, Math.floor((H - 4) / 9));
  for (let r = 0; r < rows; r++) {
    const y = 2 + r * 9;
    p.r('#C9C2AC', 2, y + 3, W - 6, 5);
    roof(p, c.P, 1, W - 3, y, y + 5, RED, 2, c.snow);
    for (let k = 4; k < W - 8; k += 5) p.r(FX.concreteDark, k, y + 4, 1, 4);
    p.r(FX.concreteDark, 2, y + 8, W - 6, 1);
  }
  p.r(FX.concreteDark, 0, H - 1, W, 1);
  for (let k = 0; k < W; k += 3) p.r(FX.wood, k, H - 3, 1, 3);
  p.r(FX.wood, 0, H - 3, W, 1);
  p.r('#E8A8A8', W - 10, H - 6, 3, 2);
  p.r('#E8A8A8', W - 15, H - 5, 3, 2);
  p.r(FX.concreteLight, 2, H - 8, 4, 5);
  c.emit('smoke', W - 3, 0);
};

const solar: Painter = (p, W, H, c) => {
  p.r('#9AA692', 0, 0, W, H);
  const cols = Math.max(1, Math.floor(W / 8));
  const rows = Math.max(1, Math.floor(H / 6));
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
    const x = 1 + i * 8 + Math.floor((W - cols * 8) / 2);
    const y = 1 + r * 6;
    p.r(FX.concreteLight, x, y, 7, 5);
    p.r(c.snow ? '#B8D0E0' : '#2E4F8A', x + 1, y + 1, 5, 3);
    if (!c.snow) {
      p.r('#4F7AC0', x + 1, y + 1, 5, 1);
      p.r('#5F8AD0', x + 3, y + 1, 1, 3);
    }
    p.r(FX.concreteDark, x, y + 4, 7, 1);
  }
};

const agri: Painter = (p, W, H, c) => {
  const n = Math.max(1, Math.floor(H / 6));
  for (let r = 0; r < n; r++) {
    p.r('#CFE0E2', 1, 1 + r * 6, W - 2, 4);
    p.r('#9ABCC6', 1, 4 + r * 6, W - 2, 1);
    p.r(c.P.leaf, 3, 2 + r * 6, W - 6, 1);
  }
};

const chemical: Painter = (p, W, H, c) => {
  shadow(p, 1, H - 3, W - 1, 3);
  p.r('#8E918B', 1, 8, W - 2, H - 10);
  p.r('#6E726E', 1, H - 4, W - 2, 3);
  roof(p, c.P, 0, W, 4, 10, ['#6A6F72', '#4A4F52', '#8A9094'], 2, c.snow);
  for (let i = 0; i < 2; i++) {
    const x = 3 + i * 8;
    p.r(FX.brickDark, x, 0, 4, 10);
    p.r(FX.outline, x, 0, 4, 1);
    c.emit('darksmoke', x + 2, -1);
  }
  const tx = Math.max(W - 14, 20);
  for (let i = 0; i < 2; i++) {
    p.r(FX.concreteDark, tx + i * 7, H - 14, 6, 11);
    p.r(FX.concreteLight, tx + i * 7, H - 14, 2, 11);
    p.r(FX.lineYellow, tx + i * 7, H - 8, 6, 1);
  }
  p.r(FX.outline, 4, H - 10, 12, 7);
  p.r('#3A4046', 5, H - 9, 10, 6);
};

const waterPark: Painter = (p, W, H, c) => {
  // 垂钓园：遮阳伞 + 栈桥
  p.r(FX.wood, 2, Math.floor(H / 2), W - 8, 3);
  for (let k = 2; k < W - 6; k += 3) p.r(FX.woodDark, k, Math.floor(H / 2), 1, 3);
  const cols = [FX.red, FX.blue, FX.lineYellow];
  for (let i = 0; i < 3; i++) {
    const x = 3 + i * Math.max(8, Math.floor((W - 14) / 2));
    if (x + 8 > W) break;
    p.r(FX.woodDark, x + 3, 3, 1, 8);
    p.r(cols[i], x, 1, 8, 3);
    p.r(FX.white, x + 2, 1, 2, 2);
  }
  void c;
};

const homestayCo: Painter = (p, W, H, c) => {
  const n = W >= 12 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const bw = Math.floor(W / n) - 1;
    const bh = Math.min(H, 20);
    const q = p.at(i * (bw + 1), H - bh);
    homestay(q, bw, bh, c);
  }
  if (H > 24) bush(p, c, 2, 1);
};

const factoryDefault: Painter = (p, W, H, c) => {
  hall(p, W, H, c, { wall: '#C9CBC4', wallDark: '#A1A39C', roofC: GREY });
};

// ---------------- 分发 ----------------
const KINDS: Array<[RegExp, string]> = [
  [/highway_bridge|省道桥|bridge|桥/, 'bridge'],
  [/ancestral|shrine|祠|temple/, 'shrine'],
  [/history|村史/, 'museum'],
  [/office|committee|村委|村部|village_hall/, 'office'],
  [/kinder|幼儿/, 'kindergarten'],
  [/school|小学|村小/, 'school'],
  [/clinic|卫生/, 'clinic'],
  [/shop|store|小卖|supermarket/, 'shop'],
  [/old_tree|huai|槐|big_tree/, 'bigtree'],
  [/kiln_reuse|窑厂改建/, 'kilnReuse'],
  [/kiln|窑/, 'kiln'],
  [/thresh|晒谷/, 'threshing'],
  [/square|plaza|广场/, 'square'],
  [/stage|戏台|礼堂/, 'stage'],
  [/toilet|公厕|厕/, 'toilet'],
  [/garbage|垃圾/, 'garbage'],
  [/sewage|污水/, 'sewage'],
  [/bus_stop|公交/, 'bus'],
  [/canteen|食堂/, 'canteen'],
  [/notice|公开栏/, 'board'],
  [/greenhouse|大棚/, 'greenhouse'],
  [/orchard|果园/, 'orchard'],
  [/fruit_coop|水果/, 'fruitCoop'],
  [/cold|冷库/, 'cold'],
  [/express|快递/, 'express'],
  [/live_room|直播/, 'live'],
  [/machine|农机/, 'machine'],
  [/fish|鱼塘/, 'fish'],
  [/homestay_co|文旅/, 'homestayCo'],
  [/homestay|民宿/, 'homestay'],
  [/processing|加工/, 'processing'],
  [/arch|牌坊/, 'arch'],
  [/viewpoint|观景/, 'viewpoint'],
  [/mural|墙绘/, 'mural'],
  [/pig_farm|养猪/, 'pig'],
  [/solar|光伏/, 'solar'],
  [/agri_corp|农业公司/, 'agri'],
  [/chemical|化工/, 'chemical'],
  [/water_park|垂钓|农家乐/, 'waterPark'],
];

const PAINTERS: Record<string, Painter> = {
  shrine, office, school, clinic, shop, bigtree, bridge, kiln: kiln(false), kilnReuse: kiln(true), threshing, square, stage, kindergarten, toilet,
  garbage, sewage, bus, canteen, board, greenhouse, orchard: orchard(false), fruitCoop: orchard(true), cold: coldStorage, express, live: liveRoom,
  machine: machineShed, fish: fishPond, processing, homestay, homestayCo, arch, viewpoint, mural, museum, pig: pigFarm, solar, agri, chemical, waterPark,
  generic, factory: factoryDefault,
};

export function kindOf(id: string, name: string): string {
  const key = `${id} ${name}`.toLowerCase();
  for (const [re, k] of KINDS) if (re.test(key)) return k;
  return 'generic';
}

/** 地面型（不遮挡、不排序在人前）的造型 */
export const FLAT_KINDS = new Set(['square', 'threshing', 'sewage', 'agri', 'solar', 'bridge', 'fish', 'waterPark', 'mural']);

export function paintStructure(
  ctx: CanvasRenderingContext2D,
  id: string,
  name: string,
  px: number,
  py: number,
  W: number,
  H: number,
  base: Omit<SCtx, 'emit' | 'seed' | 'name' | 'id'>,
  out: Emitter[],
): string {
  const kind = kindOf(id, name);
  const seed = hashStr(id);
  const c: SCtx = { ...base, seed, name, id, emit: (k, x, y) => out.push({ kind: k, x: px + x, y: py + y, seed }) };
  (PAINTERS[kind] ?? generic)(new Pen(ctx, px, py), W, H, c);
  return kind;
}

/** 施工中：脚手架 + 绿网 + 砖堆 */
export function paintScaffold(ctx: CanvasRenderingContext2D, px: number, py: number, W: number, H: number, frac: number, out: Emitter[], seed: number): void {
  const p = new Pen(ctx, px, py);
  const top = Math.round(H * (1 - Math.max(0.35, frac)));
  p.r('#8A7A5C', 0, H - 3, W, 3);
  for (let x = 0; x <= W - 2; x += 8) {
    p.r(FX.woodDark, x, top, 2, H - top);
    p.r(FX.woodLight, x, top, 1, H - top);
  }
  for (let y = top + 4; y < H - 2; y += 8) {
    p.r(FX.wood, 0, y, W, 2);
    p.r(FX.woodLight, 0, y, W, 1);
  }
  // 斜撑
  for (let x = 0; x + 8 <= W - 1; x += 8) for (let k = 0; k < 8; k++) p.p(FX.woodDark, x + k, Math.min(H - 3, top + 4 + Math.floor(k * 0.9)));
  // 安全网
  p.ctx.globalAlpha = 0.55;
  p.r('#58A860', 2, top + 2, W - 3, Math.max(2, H - top - 6));
  p.ctx.globalAlpha = 1;
  for (let y = top + 3; y < H - 4; y += 2) for (let x = 3 + (y % 4); x < W - 2; x += 4) p.p('#2E6B3A', x, y);
  p.r(FX.brick, W - 7, H - 5, 5, 3);
  p.r(FX.brickLight, W - 7, H - 5, 5, 1);
  p.r(FX.concrete, 1, H - 5, 4, 3);
  p.r(FX.lineYellow, 0, top - 1, W, 1);
  out.push({ kind: 'worker', x: px + 3 + (seed % Math.max(1, W - 8)), y: py + H - 4, seed });
}

/** 烂尾/停工：灰蒙蒙 + 封条 */
export function paintAbandoned(ctx: CanvasRenderingContext2D, px: number, py: number, W: number, H: number, c: Pal, sealed: boolean): void {
  const p = new Pen(ctx, px, py);
  ctx.globalAlpha = 0.5;
  p.r('#8A8E88', 0, 0, W, H);
  ctx.globalAlpha = 1;
  for (let i = 0; i < 6; i++) {
    const x = 2 + Math.floor(hash2(W, i, 1) * (W - 6));
    const y = H - 5 - Math.floor(hash2(H, i, 2) * 4);
    p.r(c.leafDark, x, y, 1, 3);
    p.p(c.leaf, x + 1, y + 1);
  }
  // 封条（红白斜线）
  const tape = (x0: number, y0: number, dx: number, dy: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const col = Math.floor(i / 3) % 2 ? FX.white : FX.red;
      p.r(col, x0 + dx * i, y0 + dy * i, 2, 2);
    }
  };
  const n = Math.min(W, H);
  tape(0, 0, 1, 1, n);
  tape(W - 2, 0, -1, 1, n);
  p.r(FX.red, 0, Math.floor(H / 2) - 1, W, 2);
  for (let k = 0; k < W; k += 6) p.r(FX.white, k, Math.floor(H / 2) - 1, 3, 2);
  if (sealed) {
    p.r(FX.outline, Math.floor(W / 2) - 5, Math.floor(H / 2) - 6, 10, 12);
    p.r(FX.red, Math.floor(W / 2) - 4, Math.floor(H / 2) - 5, 8, 10);
    p.r(FX.cream, Math.floor(W / 2) - 2, Math.floor(H / 2) - 3, 4, 1);
    p.r(FX.cream, Math.floor(W / 2) - 2, Math.floor(H / 2), 4, 1);
    p.r(FX.cream, Math.floor(W / 2) - 1, Math.floor(H / 2) - 4, 2, 7);
  }
}
