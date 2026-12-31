import type { MapTile } from '../engine/types';
import { MAP_W, MAP_H } from '../engine/types';
// 【桩】数据线实现柳溪村 48x32 底图
export function baseMap(): MapTile[] {
  return Array.from({ length: MAP_W * MAP_H }, () => ({ t: 'dry' as const, zone: 'south' as const }));
}
/** 地标：祠堂、村部、村小、卫生室、小卖部、石桥、旧窑厂 等（用于画固定建筑） */
export const LANDMARKS: Array<{ id: string; name: string; x: number; y: number; w: number; h: number }> = [];
