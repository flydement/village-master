import type { BuildingCategory, BuildingDef, Effects, Terrain } from '../engine/types';

// 33 种设施。w=0,h=0 的不占格（网络工程，以及对现有地标/水面的改造：school_reno clinic_reno fish_upgrade mural pond_dredge levee well），建成后引擎设 flag 或改地图。
// linear=true 的按格铺：cost 为每格；village_road 约定只铺主路 y=15（44 格 ≈ 18.9 万，见 map.ts MAIN_ROAD）。
// monthly 里的数值可能是小数（如 trust 0.2），引擎请按浮点累计，不要取整。
// 数值依据规划 5.5：村道 18-20 万、路灯 50 盏 6 万、广场 25 万、污水池 40 万、桥 60 万、村小翻修 30 万。

const NONE: Effects = {};

function def(
  id: string,
  name: string,
  category: BuildingCategory,
  size: [number, number],
  cost: number,
  months: number,
  upkeep: number,
  income: number,
  jobs: number,
  env: number,
  once: Effects,
  monthly: Effects,
  allowOn: Terrain[],
  max: number,
  unlockMonth: number,
  desc: string,
  linear?: boolean,
): BuildingDef {
  const d: BuildingDef = { id, name, category, w: size[0], h: size[1], cost, months, upkeep, income, jobs, env, once, monthly, allowOn, max, unlockMonth, desc };
  if (linear) d.linear = true;
  return d;
}

export const BUILDINGS: BuildingDef[] = [
  // ---- 网络工程 ----
  def('village_road', '村道硬化', 'infra', [0, 0], 4300, 1, 0, 0, 0, 0, { trust: 0.4, eval: 0.3 }, NONE, ['dirt'], 44, 1, '把泥泞的主路铺成水泥路，下雨天孩子上学不再一脚泥。', true),
  def('home_paths', '入户路', 'infra', [0, 0], 800, 1, 0, 0, 0, 0, { trust: 0.2 }, NONE, ['dirt', 'dry'], 120, 3, '巷子和门口的小路，一格一格铺到每户人家门前。', true),
  def('street_lights', '路灯', 'infra', [0, 0], 1200, 1, 20, 0, 0, 0, { trust: 0.1, eval: 0.1 }, NONE, ['dirt', 'paved'], 50, 2, '五十盏太阳能路灯，一盏一格，夜里老人出门不再摸黑。', true),
  def('canal', '水渠', 'infra', [0, 0], 1500, 1, 10, 0, 0, 0, { trust: 0.2 }, NONE, ['dry', 'paddy'], 40, 1, '清通、硬化田间水渠，浇地不再靠抢水。', true),
  def('pond_dredge', '鱼塘清淤', 'infra', [0, 0], 50000, 3, 0, 500, 0, 1, { trust: 1, eval: 2 }, NONE, ['pond'], 1, 3, '把塘底淤泥挖走，水清了鱼好养，发包价也能涨。'),
  def('levee', '防洪堤', 'infra', [0, 0], 320000, 6, 400, 0, 0, 1, { eval: 4, trust: 3, setFlags: ['levee_done'] }, NONE, ['bank'], 1, 6, '沿柳溪河加高堤岸，汛期的损失会减半。'),
  def('well', '机井', 'infra', [0, 0], 35000, 2, 100, 0, 0, 0, { trust: 2 }, NONE, ['dry', 'paddy'], 3, 3, '打一口深井，旱年也有水浇地。'),

  // ---- 公共 ----
  def('school_reno', '村小翻修', 'public', [0, 0], 300000, 5, 800, 0, 1, 0, { trust: 4, eval: 4, students: 4 }, { eval: 0.1 }, [], 1, 6, '换屋顶、换课桌、修操场，让村小撑得住。'),
  def('kindergarten', '幼儿园', 'public', [4, 4], 260000, 5, 1500, 0, 3, 0, { trust: 4, eval: 3, residents: 6 }, NONE, ['plot'], 1, 12, '三到六岁的孩子不用再去镇上，年轻人更愿意留下。'),
  def('clinic_reno', '卫生室改造', 'public', [0, 0], 180000, 4, 600, 0, 1, 0, { trust: 4, eval: 3 }, { trust: 0.1 }, [], 1, 6, '添设备、扩诊室、能挂水，老人看病少跑一趟。'),
  def('culture_square', '文化广场', 'public', [6, 5], 250000, 4, 500, 0, 0, 1, { trust: 5, eval: 3 }, { trust: 0.15 }, ['plot'], 1, 3, '晚饭后跳广场舞、办村晚，全村人有了个聚的地方。'),
  def('stage', '戏台礼堂', 'public', [5, 4], 280000, 5, 600, 300, 0, 0, { trust: 4, eval: 2 }, { trust: 0.15 }, ['plot'], 1, 12, '唱戏、开会、办喜事都能用，租出去还有点进账。'),
  def('toilet', '公厕', 'public', [2, 2], 50000, 2, 200, 0, 1, 1, { trust: 2, eval: 2 }, NONE, ['plot', 'dirt'], 3, 1, '干净的公厕，是检查组最爱看的角落之一。'),
  def('garbage_house', '垃圾屋', 'public', [2, 2], 30000, 2, 300, 0, 1, 2, { eval: 2, trust: 1 }, NONE, ['plot', 'dirt'], 3, 3, '垃圾有了去处，河里的塑料袋少了。'),
  def('sewage_pool', '污水处理池', 'public', [4, 3], 400000, 6, 800, 0, 1, 3, { eval: 5, trust: 2 }, NONE, ['plot'], 1, 12, '生活污水不再直排柳溪河，环保检查时有底气。'),
  def('bus_stop', '公交站亭', 'public', [2, 2], 40000, 2, 50, 0, 0, 0, { trust: 2, eval: 1, residents: 3 }, NONE, ['plot'], 1, 6, '省道口有了遮风挡雨的站亭，进城不再站着等。'),
  def('bridge', '新桥', 'public', [2, 2], 600000, 8, 300, 0, 0, 0, { trust: 6, eval: 4, residents: 8 }, NONE, ['river'], 1, 18, '在河道上新架一座桥，东头西头走动方便，汛期也不怕老桥被淹。'),
  def('elder_canteen', '养老食堂', 'public', [4, 3], 160000, 4, 3500, 0, 2, 0, { trust: 5, eval: 2 }, { trust: 0.3 }, ['plot'], 1, 9, '老人中午花几块钱就能吃上热饭，七婶们不用再自己凑合。'),
  def('notice_board', '村务公开栏', 'public', [1, 1], 8000, 1, 0, 0, 0, 0, { trust: 2, eval: 2 }, NONE, ['plot', 'dirt'], 1, 1, '每月把账目和决议贴出来，谁都能看。'),

  // ---- 产业 ----
  def('greenhouse', '蔬菜大棚', 'industry', [4, 3], 150000, 3, 500, 3000, 3, 0, { eval: 2 }, NONE, ['plot', 'dry'], 3, 3, '反季节蔬菜，县城菜市场天天要货。'),
  def('orchard', '果园', 'industry', [5, 4], 180000, 4, 400, 2500, 4, 1, { eval: 1 }, NONE, ['hill', 'dry'], 2, 6, '桃梨三年挂果，前期只花钱，后面才有进账。'),
  def('cold_storage', '冷库', 'industry', [4, 3], 380000, 5, 2500, 7500, 4, 0, { eval: 3 }, NONE, ['plot'], 1, 12, '果蔬进冷库，错峰卖个好价钱。电费是笔不小的开销。'),
  def('express_point', '快递点', 'industry', [3, 2], 60000, 2, 300, 1500, 2, 0, { trust: 2 }, NONE, ['plot'], 1, 6, '村里人网购、农产品发货不用再跑镇上。'),
  def('live_room', '直播间', 'industry', [3, 3], 90000, 2, 500, 2500, 2, 0, { eval: 2 }, NONE, ['plot'], 1, 9, '给村里的土货配个直播间，阿凯们有了主战场。'),
  def('machine_shed', '农机库', 'industry', [4, 3], 200000, 4, 600, 2200, 2, 0, { trust: 1 }, NONE, ['plot', 'dry'], 1, 6, '收割机、插秧机有处放，也能租给邻村。'),
  def('kiln_reuse', '旧窑厂改建', 'industry', [6, 4], 450000, 8, 1500, 7000, 6, -1, { eval: 4, trust: 2 }, NONE, ['kiln'], 1, 12, '把荒了二十年的旧窑厂改成仓储和小作坊，村集体多一块稳定收入。'),
  def('fish_upgrade', '鱼塘提质', 'industry', [0, 0], 220000, 4, 500, 3500, 2, 0, { eval: 2, trust: 1 }, NONE, ['pond'], 1, 6, '换养殖品种、加增氧机和围栏，产出翻一番，也更讲究水质。'),
  def('processing', '加工厂', 'industry', [6, 4], 900000, 8, 4000, 14000, 15, -2, { eval: 4, trust: 3 }, NONE, ['plot'], 1, 24, '红薯粉、腌菜和果脯加工，岗位多，但有污水压力。'),
  def('homestay', '民宿', 'industry', [5, 4], 700000, 7, 3500, 11000, 6, 0, { eval: 3, trust: 2 }, NONE, ['plot'], 1, 24, '老街口的院子改成民宿，淡季空转是最大的风险。'),

  // ---- 景观 ----
  def('arch', '牌坊', 'scenery', [3, 2], 120000, 3, 100, 0, 0, 0, { eval: 3, trust: 1 }, NONE, ['plot'], 1, 12, '村口立一座牌坊，气派，但有人说是“瞎折腾”。'),
  def('viewpoint', '观景台', 'scenery', [3, 3], 90000, 3, 100, 300, 0, 0, { eval: 2 }, NONE, ['hill'], 1, 18, '北坡上看全村和柳溪河，游客会来拍照。'),
  def('mural', '墙绘', 'scenery', [0, 0], 40000, 2, 0, 0, 0, 0, { eval: 2, trust: 1 }, NONE, [], 2, 6, '老街的土墙画上稻田、农事和老人们的故事。'),
  def('history_hall', '村史馆', 'scenery', [4, 4], 300000, 5, 800, 200, 1, 0, { eval: 4, trust: 2 }, NONE, ['plot'], 1, 24, '把族谱、老物件、老照片收进一间屋子，黄师傅的木工课也能在里面开。'),
];
