// 像素画布：逻辑像素 -> SVG path（每种颜色一条 path，整数坐标，crispEdges）。A 线内部使用。
import type { CSSProperties } from 'react';

export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Px {
  d: (string | undefined)[];
  constructor(
    public w: number,
    public h: number,
  ) {
    this.d = new Array(w * h);
  }
  set(x: number, y: number, c?: string) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.d[y * this.w + x] = c;
  }
  get(x: number, y: number) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return undefined;
    return this.d[y * this.w + x];
  }
  rect(x: number, y: number, w: number, h: number, c?: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }
  /** 仅在已有像素的位置上色（用于投影、雪盖等） */
  tint(x: number, y: number, w: number, h: number, c: string) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) if (this.get(x + i, y + j)) this.set(x + i, y + j, c);
  }
  ell(cx: number, cy: number, rx: number, ry: number, c: string) {
    for (let y = -ry; y <= ry; y++)
      for (let x = -rx; x <= rx; x++)
        if ((x * x) / (rx * rx + 0.3) + (y * y) / (ry * ry + 0.3) <= 1) this.set(cx + x, cy + y, c);
  }
  line(x0: number, y0: number, x1: number, y1: number, c: string) {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) {
        e += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        e += dx;
        y0 += sy;
      }
    }
  }
  /** 棋盘抖动：用于色带过渡 */
  dither(x: number, y: number, w: number, h: number, c: string, phase = 0) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) if ((i + j + phase) % 2 === 0) this.set(x + i, y + j, c);
  }
  /** 等腰三角/梯形屋顶：top 为顶行，向下每行两侧各扩 1（slope 可调） */
  roof(cx: number, top: number, halfTop: number, rows: number, c: string, slope = 1) {
    for (let r = 0; r < rows; r++) {
      const hw = halfTop + Math.floor(r * slope);
      this.rect(cx - hw, top + r, hw * 2 + 1, 1, c);
    }
  }
  /** 把另一块画布盖上来（undefined 透明） */
  blit(src: Px, ox: number, oy: number) {
    for (let y = 0; y < src.h; y++)
      for (let x = 0; x < src.w; x++) {
        const c = src.d[y * src.w + x];
        if (c) this.set(ox + x, oy + y, c);
      }
  }
  paths(): Array<[string, string]> {
    const m = new Map<string, string>();
    for (let y = 0; y < this.h; y++) {
      let x = 0;
      while (x < this.w) {
        const c = this.d[y * this.w + x];
        if (!c) {
          x++;
          continue;
        }
        let e = x + 1;
        while (e < this.w && this.d[y * this.w + e] === c) e++;
        m.set(c, (m.get(c) ?? '') + `M${x} ${y}h${e - x}v1h${x - e}z`);
        x = e;
      }
    }
    return [...m.entries()];
  }
}

export function PxSvg(props: { px: Px; width?: number; scale?: number; style?: CSSProperties; title?: string }) {
  const { px } = props;
  const w = props.width ?? px.w * (props.scale ?? 1);
  const h = (w * px.h) / px.w;
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${px.w} ${px.h}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={props.title}
      style={{ imageRendering: 'pixelated', display: 'block', ...props.style }}
    >
      {props.title ? <title>{props.title}</title> : null}
      {px.paths().map(([c, d]) => (
        <path key={c} fill={c} d={d} />
      ))}
    </svg>
  );
}

/** 字符画 -> Px。'.' 透明；其余按 pal 取色 */
export function fromArt(rows: string[], pal: Record<string, string>): Px {
  const w = Math.max(...rows.map((r) => r.length));
  const p = new Px(w, rows.length);
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x++) {
      const c = pal[r[x]];
      if (r[x] !== '.' && c) p.set(x, y, c);
    }
  });
  return p;
}
