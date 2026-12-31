// 数值常数表（全部可调；改这里即可，不要散落在逻辑里）
export const SAVE_VERSION = 1;

export const C = {
  // 起点
  START_CASH: 80000,
  START_SAVINGS: 30000,
  START_RESIDENTS: 700,
  START_STUDENTS: 86,
  START_FAVOR: 40,
  FAVOR_CLAN_LOCAL: 60,
  FAVOR_TOWN_RETURNEE: 55,
  TRUST_VETERAN: 5,
  MAX_ENERGY: 3,
  DIBAO_QUOTA: 12,
  JOB_QUOTA: 6,

  // 家计
  SALARY: 4200,
  LIVING: 2600,
  TUITION: 6000,
  TUITION_MONTHS: [3, 9],
  GIFT_P: 0.6,
  GIFT_MIN: 400,
  GIFT_MAX: 1600,
  MEDICAL_P: 0.03,
  MEDICAL_MIN: 6000,
  MEDICAL_MAX: 18000,

  // 集体账
  FISH_INCOME: 3500, // 元/月（鱼塘发包）
  FOREST_INCOME: 3167, // 元/月（林地租金）
  OPS_COST: 2500, // 元/月 村部运转
  JOB_PAY: 300, // 公益岗村里负担（每岗每月）
  SUBSIDY_BASE: 15000, // 年终补助 = BASE + eval*PER_EVAL
  SUBSIDY_PER_EVAL: 300,
  DEBT_WARN: 300000, // 警戒线：超过后利息翻倍、年终补助减半
  DEBT_END: 500000, // 负债村结局（规划写「500 万」，与警戒「50 万」自相矛盾，此处取 50 万，见交接）
  INTEREST: 0.004, // 月息
  AUTO_REPAY_KEEP: 60000, // 现金超过此数自动还债
  BORROW_PER_YEAR: 30000, // 建设可垫资额度 = 本数*第几年 - 现有负债
  RENT_SHARE: 0.2, // 合同租金里村集体的留成（其余归承包/流转的农户）
  RENT_CAP_YEAR: 120000, // 单份合同村集体每年留成上限
  RENT_DIVIDEND: 0.1, // 合同带分红条款时，租金之外再加的比例
  FAIL_SCALE: 0.3, // 合同烂尾月概率 = failRisk/12 * 本数（运行满一年后才开始）
  CONTRACT_BUILD_MONTHS: 4, // 合同签后多少月开始付租

  // 风声
  SLIP_TALK: 50,
  SLIP_RING: 75,
  RING_P: 0.3,
  RING_TRUST: -3,
  RING_EVAL: -4,
  SLIP_DECAY_EVERY: 2, // 每 N 个月自然降 1 点（被调查期间不降）
  GOSSIP_DECAY: 1,
  SUPERVISION_SLIP_MULT: 1.25,
  EVIDENCE_ARREST: 60,
  BIG_PRIVATE: 100000, // 私房钱过这个数每月风声 +1
  DIFF_SLIP: { easy: 0.7, normal: 1, hard: 1.3 } as Record<string, number>,

  // 村民
  REQ_P: 0.05, // 每户每月冒出下一条诉求的概率
  REQ_GRUDGE_AGE: 2,
  REQ_EXPIRE: 12,
  MOOD_DRIFT: 0.08,

  // 事件
  EVENT_COUNT_WEIGHTS: [0.6, 0.35, 0.05], // 抽 1/2/3 张

  // 终局阈值
  ENDING: {
    arrestedEvidence: 60,
    votedOutTrust: 30,
    lowTrustMonths: 3, // 连续这么多月民心<30 → 联名请辞
    hollowResidents: 600,
    unfinishedContracts: 2,
    reelectTrust: 70,
    reelectEval: 70,
    reelectSlip: 50,
    cleanTrust: 75,
    cleanSlip: 15,
    firstScore: 82,
    firstSlip: 25,
  },
};

export const CONTRACTORS = {
  open: { cost: 1.0, months: 0, quality: 78, slip: 0, kickback: 0 },
  self: { cost: 0.9, months: 1, quality: 68, slip: 0, kickback: 0 },
  cousin: { cost: 0.95, months: 0, quality: 62, slip: 4, kickback: 0 },
  laohei: { cost: 1.0, months: -1, quality: 52, slip: 12, kickback: 0.08 },
} as const;

/** 建成后自动了结的村民诉求类型 */
export const BUILD_RESOLVES: Record<string, string[]> = {
  canal: ['canal'],
  pond_dredge: ['canal'],
  village_road: ['road'],
  home_paths: ['road'],
  street_lights: ['light'],
  cold_storage: ['business'],
  express_point: ['business'],
  live_room: ['business'],
  clinic_reno: ['medical'],
  school_reno: ['school'],
  kindergarten: ['school'],
  elder_canteen: ['care'],
};

export const REQUEST_LABEL: Record<string, string> = {
  homestead: '想批一块宅基地',
  canal: '想请你看看门前的水渠',
  road: '想让门口的路修一修',
  light: '想问问门口能不能装盏路灯',
  dibao: '想申请低保',
  job: '想在村里找个公益岗',
  medical: '家里有人看病，想问问报销',
  dispute: '和邻居起了争执，请你去评理',
  care: '家里老人没人照看',
  school: '孩子上学的事想跟你商量',
  business: '想做点小生意，请村里帮一把',
};
