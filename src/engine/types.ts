// 《村长》共享类型契约。改动须在 CONTRACT.md 记一笔。
// 金额单位一律：元（整数）。时间单位：月（1..60）。

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Origin = 'returnee' | 'veteran' | 'local';
export type Difficulty = 'easy' | 'normal' | 'hard';
export type Gender = 'm' | 'f';
export type Zone = 'east' | 'west' | 'south' | 'north';
export type Weather = 'sunny' | 'rain' | 'drought' | 'flood' | 'typhoon' | 'snow';
export type Skill = 'mediate' | 'invest' | 'operate' | 'admin';
export type FavorKind = 'town' | 'boss' | 'clan';
/** 0 没人提 / 1 有一点闲话 / 2 有人盯着 / 3 快兜不住了 */
export type SlipTier = 0 | 1 | 2 | 3;
/** 0 土坯房 1 砖瓦房 2 二层小楼 3 小洋楼 */
export type HouseLevel = 0 | 1 | 2 | 3;

export type RequestKind =
  | 'homestead' // 宅基地
  | 'canal' // 清渠
  | 'road' // 门口路
  | 'light' // 路灯
  | 'dibao' // 低保
  | 'job' // 公益岗
  | 'medical' // 报销/看病
  | 'dispute' // 纠纷
  | 'care' // 养老看护
  | 'school' // 上学
  | 'business'; // 做生意（冷库/快递）

// ---------------- 地图 ----------------
export const MAP_W = 48;
export const MAP_H = 32;
export const TILE = 16;

export type Terrain =
  | 'paddy' // 水田
  | 'dry' // 旱地
  | 'forest' // 林地
  | 'hill' // 荒坡
  | 'pond' // 鱼塘
  | 'river' // 柳溪河
  | 'bank' // 河滩
  | 'dirt' // 土路
  | 'paved' // 硬化路
  | 'highway' // 省道
  | 'yard' // 宅基地/院坝（可建民居）
  | 'plot' // 集体建设用地（可建公共/产业）
  | 'grave' // 坟山
  | 'kiln'; // 旧窑厂

export interface MapTile {
  t: Terrain;
  zone: Zone;
}

// ---------------- 静态数据 ----------------
export interface FamilyDef {
  id: string;
  name: string; // 户主
  surname: string;
  zone: Zone;
  members: number;
  labor: number;
  landMu: number;
  house: HouseLevel;
  income: number; // 年收入 元
  mood: number; // 0..100 初始
  traits: string[];
  requests: RequestKind[]; // 五年里会陆续冒出来的诉求（按顺序）
  relations: Record<string, number>; // 对其他户/人物 -2..2
  story: string; // 一段小传（2-3 句）
  epilogue: [string, string, string]; // 五年后镜头：好/中/差
  home: { x: number; y: number }; // 民居左上角格（3x3）
  look: { skin: number; hair: number; shirt: number; old: boolean; female: boolean }; // 像素小人外观（调色序号 0..5）
}

export interface PersonDef {
  id: string; // laozhou / deshun / chensangong / akai / qishen / laolai / lilaoshi / zhaofu / laohei / wangzong / xiaoman / lanjie
  name: string;
  role: string;
  age: number;
  blurb: string;
  look: { skin: number; hair: number; shirt: number; old: boolean; female: boolean; glasses?: boolean; hat?: boolean };
}

export type BuildingCategory = 'house' | 'public' | 'industry' | 'scenery' | 'infra';

export interface BuildingDef {
  id: string; // e.g. 'village_road', 'street_lights', 'culture_square'
  name: string;
  category: BuildingCategory;
  w: number; // 占格
  h: number;
  cost: number; // 元，村集体出
  months: number; // 工期
  upkeep: number; // 每月维护 元
  income: number; // 每月集体收入 元（产业）
  jobs: number;
  env: number; // 每月环境影响 -3..3
  once: Effects; // 建成一次性效果
  monthly: Effects; // 建成后每月效果（不含 income/upkeep）
  allowOn: Terrain[]; // 可以建在哪些地块（全部格都须满足）
  max: number; // 最多几个
  unlockMonth: number;
  desc: string;
  /** 线性设施（路/渠/路灯）按格铺设：cost/months 为每格 */
  linear?: boolean;
}

export interface InvestorDef {
  id: string; // pig_farm / solar / akai_cold / homestay / agri_corp / chemical / ...
  investor: string;
  personId?: string;
  title: string;
  text: string;
  plot: { x: number; y: number; w: number; h: number }; // 地图上的地块
  needLandMu: number;
  years: number;
  rentPerMu: number; // 元/亩/年
  investmentWan: number;
  jobs: number;
  envRisk: number; // 0..3 每月污染风险基数
  failRisk: number; // 0..1 每年烂尾/停产概率基数
  monthRange: [number, number];
  negotiable: Array<'rentPerMu' | 'years' | 'jobs' | 'envClause' | 'dividend'>;
  gray?: { kickback: number; slip: number; label: string };
  risks: string[]; // 风险说明文字
}

// ---------------- 效果 ----------------
export interface Effects {
  cash?: number; // 村集体现金 ±元
  debt?: number; // 负债 ±元
  trust?: number; // 民心
  eval?: number; // 上级分
  slip?: number; // 风声（引擎按难度倍率）
  private?: number; // 私房钱 元
  savings?: number; // 家计存款 元
  favor?: Partial<Record<FavorKind, number>>;
  exp?: Partial<Record<Skill, number>>;
  quality?: number; // 作用于当前事件关联的工程质量
  families?: Array<{ id: string; mood: number }>;
  allMood?: number; // 全村户 mood
  residents?: number; // 常驻人口
  students?: number;
  energy?: number; // 本月精力
  setFlags?: string[];
  clearFlags?: string[];
  evidence?: Partial<Record<'physical' | 'witness' | 'gossip', number>>;
}

// ---------------- 事件 ----------------
export type EventCategory =
  | 'request' // 村民诉求 20
  | 'dispute' // 邻里纠纷 12
  | 'official' // 上级/考核 12
  | 'invest' // 投资/招商 10
  | 'disaster' // 自然/灾害 8
  | 'media' // 舆情/媒体 8
  | 'social' // 人情/红白事 6
  | 'affairs' // 村务/会议 4
  | 'gray'; // 灰色后续/风声响（不计入 80）

export interface EventOption {
  label: string;
  effects: Effects;
  gray?: boolean; // gray 必须带 effects.slip > 0 或 delayed
  hint?: string; // 选项下方小字，如「风声 +」「三个月后见分晓」
  require?: (s: GameState) => boolean; // 不满足则置灰
  requireText?: string;
  delayed?: { months: number; text: string; effects: Effects; eventId?: string };
  result: string; // 选完后的一句话
}

export interface EventCard {
  id: string;
  category: EventCategory;
  monthRange: [number, number];
  months?: number[]; // 只在每年的这些月份(1..12)出现
  when?: (s: GameState) => boolean;
  weight?: number; // 默认 1
  once?: boolean; // 默认 true
  title: string;
  text: string;
  actor?: string; // PersonDef.id 或 FamilyDef.id，用于头像
  art?: string; // 插画 id（见 ui/art），可选
  building?: string; // 关联工程 defId：effects.quality 作用于该工程最近一座
  options: EventOption[]; // 2..4
}

// ---------------- 运行时状态 ----------------
export interface FamilyState {
  id: string;
  mood: number;
  house: HouseLevel;
  members: number;
  /** 当前挂着的诉求：kind + 挂了几个月 */
  open: Array<{ kind: RequestKind; age: number }>;
  grudge: number; // 怨（未处理诉求累积）
  dibao: boolean;
  job: boolean;
  visited: number; // 上次走访月份
  moved: boolean; // 外出/搬走
}

export interface PlacedBuilding {
  uid: string;
  defId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  left: number; // 剩余工期（0 = 建成）
  quality: number; // 0..100
  builtMonth: number;
  contractor: 'open' | 'laohei' | 'cousin' | 'self';
}

export interface Contract {
  investorId: string;
  rentPerMu: number;
  years: number;
  jobs: number;
  localFirst: boolean; // 本村优先
  envClause: boolean;
  dividend: boolean;
  startMonth: number;
  status: 'building' | 'running' | 'failed' | 'stopped' | 'ended';
  gray: boolean; // 收了顾问费
  pollution: number; // 累计污染
}

export interface LogEntry {
  month: number;
  text: string;
  kind: 'event' | 'action' | 'settle' | 'gray' | 'year' | 'build' | 'invest' | 'family';
}

export interface MonthReport {
  month: number;
  lines: Array<{ label: string; value: number; unit?: string }>; // 收支明细
  delta: { cash: number; trust: number; eval: number; slip: number };
  notes: string[]; // 本月发生的事
  rumor: string; // 「村里最近的说法」
}

export interface YearReport {
  year: number; // 1..5
  rank: number; // 乡镇排名 1..12
  scores: { industry: number; environment: number; livable: number; culture: number; governance: number };
  reviewTrust: number; // 村民代表评议
  verdict: string;
  quotes: string[]; // 村民评语
}

export type EndingId =
  | 'county_first'
  | 'reelected'
  | 'clean_retire'
  | 'reformed'
  | 'arrested'
  | 'voted_out'
  | 'debt_village'
  | 'hollow_village'
  | 'unfinished_village'
  | 'peaceful';

export interface EndingDef {
  id: EndingId;
  title: string;
  text: string; // 3-5 句
  art?: string;
}

export interface ActionDef {
  id: ActionId;
  label: string;
  desc: string;
  cost: number; // 精力
}

export type ActionId =
  | 'invitation'
  | 'social'
  | 'mediate' // 调解（targetFamily）
  | 'visit' // 走访（targetFamily, gift?）
  | 'approve_home' // 批宅基地（targetFamily, approve: boolean）
  | 'build' // 建设（defId, x, y）——不耗精力，签字即可，但需开会：耗 1
  | 'inspect' // 工程检查（buildingUid）
  | 'meeting' // 开会：村民代表会/公开账目/村规民约
  | 'negotiate' // 招商谈判（investorId, terms）
  | 'dibao_review' // 低保评议（list of familyIds）
  | 'run_project' // 跑项目（去县乡争取补助）
  | 'festival' // 办热闹（庙会/村晚/敬老宴）
  | 'repay' // 退赔降风声
  | 'confess'; // 坦白

export interface ActionInput {
  invitationId?: string;
  reply?: import('./invitations').Reply;
  id: ActionId;
  personId?: string;
  socialChoice?: string;
  familyId?: string;
  gift?: boolean;
  approve?: boolean;
  defId?: string;
  x?: number;
  y?: number;
  buildingUid?: string;
  contractor?: PlacedBuilding['contractor'];
  topic?: 'open_books' | 'village_rules' | 'supervision' | 'rep_meeting';
  investorId?: string;
  terms?: Partial<Pick<Contract, 'rentPerMu' | 'years' | 'jobs' | 'localFirst' | 'envClause' | 'dividend'>> & { takeFee?: boolean };
  dibaoIds?: string[];
  festival?: 'temple_fair' | 'village_gala' | 'elder_feast' | 'basketball';
}

export interface ActionResult {
  ok: boolean;
  text: string; // 给玩家看的一句话
}

export interface GameState {
  version: number;
  seed: number;
  rng: number; // mulberry32 状态
  month: number; // 1..60（当前月）
  difficulty: Difficulty;
  origin: Origin;
  chiefName: string;
  gender: Gender;

  cash: number;
  debt: number;
  trust: number;
  eval: number;
  slip: number;
  private: number;
  savings: number;
  energy: number;
  maxEnergy: number;
  favor: Record<FavorKind, number>; // 0..100
  exp: Record<Skill, number>;
  evidence: { physical: number; witness: number; gossip: number };

  residents: number; // 常驻 起点 700
  students: number; // 起点 86
  weather: Weather;

  map: MapTile[]; // MAP_W*MAP_H，行优先
  families: FamilyState[];
  /** 独立人物走访记录：同一月重复闲聊不会重复增加熟悉月份。 */
  personContacts?: Record<string, { months: number; lastMonth: number }>;
  buildings: PlacedBuilding[];
  contracts: Contract[];
  offers: string[]; // 本期可谈的投资商 id
  dibaoQuota: number; // 12
  jobQuota: number; // 6

  queue: string[]; // 本月待处理事件 id（UI 依次弹出；处理完才可结束月份）
  seen: string[]; // 已出现过的事件 id
  delayed: Array<{ month: number; text: string; effects: Effects; eventId?: string }>;
  flags: Record<string, number>;

  log: LogEntry[];
  reports: MonthReport[]; // 最近 12 个
  years: YearReport[];
  grayCount: number;
  silentMonths: number; // 连续无事件月数（测试用）
  ending: EndingId | null;
  investigation: number; // 被调查支线进度 0..3
}
