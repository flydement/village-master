// 四季色板：规划 4.2 的 5 个主色 + 19 个扩展色 = 每季 24 色。
import type { Season } from '../../engine/types';

export interface Pal {
  // 规划 4.2 主色
  ink: string;
  deep: string;
  mid: string;
  light: string;
  cream: string;
  // 扩展色
  grassDark: string;
  grass: string;
  grassLight: string;
  soil: string;
  soilDark: string;
  sand: string;
  waterDeep: string;
  water: string;
  waterLight: string;
  dirt: string;
  dirtDark: string;
  stone: string;
  stoneDark: string;
  trunk: string;
  leafDark: string;
  leaf: string;
  leafLight: string;
  bloom: string;
  shade: string;
}

export const PALETTES: Record<Season, Pal> = {
  spring: {
    ink: '#1F2A24', deep: '#3C6B4A', mid: '#7FB069', light: '#F2D98B', cream: '#F8F2E0',
    grassDark: '#2F5A3F', grass: '#5E9A58', grassLight: '#93C77C', soil: '#8A6A47', soilDark: '#5E4630',
    sand: '#D9CBA0', waterDeep: '#3E7F8F', water: '#6BB0BF', waterLight: '#B8E0E4', dirt: '#A98862',
    dirtDark: '#7C6246', stone: '#9AA39A', stoneDark: '#646E66', trunk: '#5A4030', leafDark: '#3C6B4A',
    leaf: '#7FB069', leafLight: '#B7DB8E', bloom: '#F2A7B8', shade: '#26402F',
  },
  summer: {
    ink: '#16302A', deep: '#2E6B52', mid: '#4EA66F', light: '#F4D06A', cream: '#FBF4D8',
    grassDark: '#245A43', grass: '#3E9160', grassLight: '#6DC080', soil: '#7E5E3E', soilDark: '#54402B',
    sand: '#D6C48F', waterDeep: '#2F7A8C', water: '#4FA6BA', waterLight: '#A2DCE2', dirt: '#A58058',
    dirtDark: '#765C3F', stone: '#9AA39A', stoneDark: '#5F6A64', trunk: '#50382A', leafDark: '#1F5A43',
    leaf: '#3E9A5E', leafLight: '#78C77E', bloom: '#F4D06A', shade: '#1E4034',
  },
  autumn: {
    ink: '#2A2118', deep: '#7A4A2A', mid: '#C98A3D', light: '#F0C15C', cream: '#F9EDD3',
    grassDark: '#6F6A33', grass: '#9B9440', grassLight: '#C2B25A', soil: '#7A5736', soilDark: '#4F3822',
    sand: '#D8C08A', waterDeep: '#4A7480', water: '#6E9AA3', waterLight: '#B5D0CF', dirt: '#A88258',
    dirtDark: '#765A3B', stone: '#9A9686', stoneDark: '#6A6558', trunk: '#4A3524', leafDark: '#9A4A22',
    leaf: '#D0802F', leafLight: '#F0B050', bloom: '#C8452E', shade: '#3A2C1E',
  },
  winter: {
    ink: '#1E242B', deep: '#3E4E58', mid: '#7B8C93', light: '#D8DEE0', cream: '#F4F6F3',
    grassDark: '#5A6A60', grass: '#7E8F84', grassLight: '#A9B8AF', soil: '#6B6258', soilDark: '#4A443E',
    sand: '#C9C6B8', waterDeep: '#3A5468', water: '#587A90', waterLight: '#A8C4D2', dirt: '#8E8272',
    dirtDark: '#675E52', stone: '#98A2A6', stoneDark: '#646E75', trunk: '#3E3630', leafDark: '#3E4E58',
    leaf: '#5E7068', leafLight: '#8CA096', bloom: '#D8DEE0', shade: '#2A323A',
  },
};

/** 自己的季节判定，不依赖引擎桩：3-5 春 6-8 夏 9-11 秋 12-2 冬 */
export function calMonth(month: number): number {
  return ((((month - 1) % 12) + 12) % 12) + 1;
}
export function seasonOf(month: number): Season {
  const m = calMonth(month);
  return m >= 3 && m <= 5 ? 'spring' : m <= 8 && m >= 6 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
}

/** 非季节色：建筑、人物等固定配色（保持整套像素风格统一的暖色） */
export const FX = {
  outline: '#2B211A',
  wood: '#8A5A34',
  woodDark: '#5E3C22',
  woodLight: '#B4824E',
  brick: '#B9573E',
  brickDark: '#8E3F2E',
  brickLight: '#D27A5A',
  mud: '#B08A5A',
  mudDark: '#85653D',
  thatch: '#B59658',
  thatchDark: '#8A6E3A',
  tileGrey: '#5F6B75',
  tileGreyDark: '#46515A',
  tileGreyLight: '#7E8B94',
  tileRed: '#B5523B',
  tileRedDark: '#8C3B2A',
  tileRedLight: '#D4745A',
  white: '#F2EFE6',
  wallCream: '#E8E0CC',
  wallCreamDark: '#C9BFA6',
  wallYellow: '#F0E2B0',
  glass: '#7FB5C8',
  glassDark: '#4F8499',
  glassLit: '#F6D66A',
  roadAsphalt: '#3B4148',
  roadAsphaltLight: '#4B525A',
  lineYellow: '#E8C547',
  cream: '#F6EFD8',
  stone: '#9AA39A',
  stoneDark: '#646E66',
  concrete: '#B8BAB4',
  concreteDark: '#8E918B',
  concreteLight: '#D3D4CD',
  red: '#C8452E',
  redDark: '#8E2F20',
  blue: '#3F6FA8',
  blueLight: '#7FA7D6',
  green: '#4E9A55',
  gold: '#E3B341',
  smoke: '#D8D8D2',
  smokeDark: '#8A8A86',
};

export const SKINS = ['#F2C9A0', '#E4B088', '#D49A70', '#B97C58', '#F6D8B8', '#9A6644'];
export const HAIRS = ['#1E1A18', '#3A2A20', '#5A3A24', '#8A8A88', '#C8C4BC', '#6A3E2A'];
export const SHIRTS = ['#C8452E', '#3F6FA8', '#4E9A55', '#E3B341', '#8A5A9A', '#D8DEE0'];

export function hash2(x: number, y: number, k = 0): number {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
}
export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 画笔：以 (ox,oy) 为原点的整数像素矩形，不抗锯齿 */
export class Pen {
  constructor(
    public ctx: CanvasRenderingContext2D,
    public ox = 0,
    public oy = 0,
  ) {}
  r(color: string, x: number, y: number, w: number, h: number): void {
    if (w <= 0 || h <= 0) return;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(this.ox + x), Math.round(this.oy + y), Math.round(w), Math.round(h));
  }
  p(color: string, x: number, y: number): void {
    this.r(color, x, y, 1, 1);
  }
  /** 带 1px 描边的矩形 */
  box(fill: string, edge: string, x: number, y: number, w: number, h: number): void {
    this.r(edge, x, y, w, h);
    this.r(fill, x + 1, y + 1, w - 2, h - 2);
  }
  at(dx: number, dy: number): Pen {
    return new Pen(this.ctx, this.ox + dx, this.oy + dy);
  }
}
