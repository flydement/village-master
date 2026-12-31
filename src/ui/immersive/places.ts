import { LANDMARKS } from '../../data/map';
import { FAMILIES } from '../../data/families';
import type { GameState, Zone } from '../../engine/types';

export type Place = { id: string; title: string; caption: string; image: string; people: string[]; zone?: Zone };
const districts: Place[] = [
  { id: 'east', title: '东头老街', caption: '青石巷深，宗祠钟声悠悠。', image: 'east', people: [], zone: 'east' },
  { id: 'west', title: '西头新村', caption: '新房连着省道，生意与新点子在这里生长。', image: 'west', people: [], zone: 'west' },
  { id: 'south', title: '南边农田', caption: '田埂、稻浪和水渠，村民的日子都在脚下。', image: 'south', people: [], zone: 'south' },
  { id: 'north', title: '北坡山岗', caption: '竹林护着山路，旧窑厂静静守在坡脚。', image: 'north', people: [], zone: 'north' },
];
const local: Record<string, { caption: string; people: string[] }> = {
  village_office: { caption: '桌上的账本、村务公章和未办完的事。', people: ['laozhou', 'deshun', 'zhaofu'] },
  ancestral_hall: { caption: '祖训与家族故事藏在木雕梁柱之间。', people: ['chensangong'] },
  old_tree: { caption: '树荫下有人闲聊，有人在歇脚。', people: ['qishen', 'laolai'] },
  school: { caption: '孩子的读书声从窗边飘出。', people: ['lilaoshi'] },
  clinic: { caption: '白墙、药柜，还有村里老人常来的诊室。', people: ['liu_yan'] },
  shop: { caption: '一杯热茶，一袋米，村里的新闻总在这汇聚。', people: ['lanjie', 'akai'] },
  stone_bridge: { caption: '柳溪河水穿过石拱，连接东西两岸。', people: ['xiaoman'] },
  old_kiln: { caption: '一座沉默的老窑，也可能是新产业的起点。', people: ['laohei', 'wangzong'] },
  threshing: { caption: '晒谷场是忙碌农时后最热闹的地方。', people: ['lin_shan', 'zhang_shu'] },
};
export const PLACES: Place[] = [
  ...districts,
  ...LANDMARKS.map(l => ({ id: l.id, title: l.name, caption: local[l.id]?.caption ?? '柳溪村的一处生活地标。', image: l.id, people: local[l.id]?.people ?? [] })),
];
export function placePeople(place: Place, gs: GameState): string[] {
  const residents = new Set(gs.families.filter(f => !f.moved).map(f => f.id));
  const families = new Set(FAMILIES.map(f => f.id));
  const ids = place.zone ? FAMILIES.filter(f => f.zone === place.zone && residents.has(f.id)).map(f => f.id) : place.people.filter(id => !families.has(id) || residents.has(id));
  return [...new Set(ids)];
}
