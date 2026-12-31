import type { BuildingCategory, Effects, HouseLevel, RequestKind, Zone } from '../engine/types';

export const ZONE_NAME: Record<Zone, string> = { east: '东头', west: '西坡', south: '南洼', north: '北岗' };
export const HOUSE_NAME: Record<HouseLevel, string> = { 0: '土坯房', 1: '砖瓦房', 2: '二层小楼', 3: '小洋楼' };
export const REQUEST_NAME: Record<RequestKind, string> = {
  homestead: '宅基地', canal: '清渠', road: '门口路', light: '路灯', dibao: '低保', job: '公益岗',
  medical: '看病报销', dispute: '纠纷', care: '养老看护', school: '上学', business: '做生意',
};
export const CATEGORY_NAME: Record<BuildingCategory, string> = {
  infra: '路渠水电', public: '公共设施', industry: '产业', scenery: '景观', house: '民居',
};
export const CATEGORY_ORDER: BuildingCategory[] = ['infra', 'public', 'industry', 'scenery'];
export const CONTRACTORS: Array<{ id: 'open' | 'laohei' | 'cousin' | 'self'; name: string; desc: string; gray?: boolean }> = [
  { id: 'open', name: '公开招标', desc: '走程序，慢一点，稳妥' },
  { id: 'laohei', name: '老黑', desc: '工期快，但账上会留痕', gray: true },
  { id: 'cousin', name: '表弟', desc: '自家人好说话，闲话也多', gray: true },
  { id: 'self', name: '自建', desc: '村里出工，省钱，质量看运气' },
];
export const MONTH_CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '腊'];

export function yuan(n: number, signed = false): string {
  const sign = n < 0 ? '−' : signed && n > 0 ? '+' : '';
  const a = Math.abs(Math.round(n));
  if (a >= 100000) return `${sign}${(a / 10000).toFixed(a >= 1000000 ? 0 : 1).replace(/\.0$/, '')}万`;
  return `${sign}${a.toLocaleString('en-US')}`;
}
export function moodWord(m: number): { text: string; tone: 'good' | 'mid' | 'bad' } {
  if (m >= 65) return { text: '心里热乎', tone: 'good' };
  if (m >= 45) return { text: '过得去', tone: 'mid' };
  if (m >= 30) return { text: '有怨气', tone: 'bad' };
  return { text: '憋着火', tone: 'bad' };
}
export function moodFace(m: number): 'happy' | 'normal' | 'sad' | 'angry' {
  return m >= 65 ? 'happy' : m >= 45 ? 'normal' : m >= 30 ? 'sad' : 'angry';
}
export function effectLines(e: Effects): string[] {
  const out: string[] = [];
  if (e.cash) out.push(`现金 ${yuan(e.cash, true)}`);
  if (e.trust) out.push(`民心 ${e.trust > 0 ? '+' : '−'}${Math.abs(e.trust)}`);
  if (e.eval) out.push(`上级分 ${e.eval > 0 ? '+' : '−'}${Math.abs(e.eval)}`);
  return out;
}
export function pad2(n: number) { return String(n).padStart(2, '0'); }
export function yearOf(month: number) { return Math.min(5, Math.ceil(month / 12)); }
export const YEAR_CN = ['', '第一年', '第二年', '第三年', '第四年', '第五年'];
