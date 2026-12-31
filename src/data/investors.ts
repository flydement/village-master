import type { InvestorDef } from '../engine/types';

// plot 为地图上的示意地块（格）。needLandMu 是合同面积，与地块格数不成比例。
// 灰色字段只描述“有这回事”和风声增量，不写手法。
export const INVESTORS: InvestorDef[] = [
  {
    id: 'pig_farm', investor: '王总', personId: 'wangzong', title: '王总的养猪场',
    text: '王总开着越野车进了村，手里拎着两条好烟。他想在北坡租三百亩地建一座大型养猪场，说一口气投两千万，能给村里一百个岗位，租金一亩六百。他没提的是，北坡的风一刮，山下的东头老街会闻到什么。',
    plot: { x: 38, y: 0, w: 9, h: 4 }, needLandMu: 300, years: 30, rentPerMu: 600, investmentWan: 2000, jobs: 100,
    envRisk: 3, failRisk: 0.25, monthRange: [10, 40], negotiable: ['rentPerMu', 'years', 'jobs', 'envClause', 'dividend'],
    gray: { kickback: 20000, slip: 18, label: '顾问费' },
    risks: ['臭气与污水，下游的东头老街最先遭殃', '猪瘟或行情崩盘，场子一停租金没着落', '三十年期限太长，村里没有退出办法'],
  },
  {
    id: 'solar', investor: '晨光新能源', title: '北坡光伏电站',
    text: '晨光新能源的人拿着图纸来找老周，说北坡那五百亩荒坡光照好，装上光伏板能租二十五年，每年还给村里分红。老周问“放牛采药的人怎么办”，对方说“可以另想办法”。',
    plot: { x: 2, y: 0, w: 10, h: 4 }, needLandMu: 500, years: 25, rentPerMu: 700, investmentWan: 3000, jobs: 8,
    envRisk: 1, failRisk: 0.08, monthRange: [8, 36], negotiable: ['rentPerMu', 'years', 'jobs', 'dividend'],
    risks: ['荒坡上放牛采药的村民失去去处', '合同期长达二十五年，板子老化后谁来拆', '观感：光伏板成片，对来村里的游客不太友好'],
  },
  {
    id: 'akai_cold', investor: '阿凯', personId: 'akai', title: '阿凯的电商冷库',
    text: '阿凯把一张手绘的图纸拍在村部桌上：旧窑厂拆掉一半，建一座冷库，加分拣线和直播间，能给二十个岗位。他说“我保证三年让村里的桃子卖出去”，眼睛里全是光，兜里却没几个钱。',
    plot: { x: 12, y: 2, w: 8, h: 5 }, needLandMu: 20, years: 10, rentPerMu: 6000, investmentWan: 80, jobs: 20,
    envRisk: 0, failRisk: 0.3, monthRange: [6, 30], negotiable: ['rentPerMu', 'years', 'jobs', 'dividend'],
    risks: ['阿凯没做过冷链，经验不足，亏了没人兜底', '电费高，第一年大概率不盈利', '他真会拼命，但村集体的房和地押在了一个年轻人身上'],
  },
  {
    id: 'homestay_co', investor: '山水间文旅', title: '老街文旅民宿',
    text: '文旅公司的小姑娘在老街转了三天，拍了几百张照片，说这些青砖老宅是宝贝。她想租下东头二十间老宅改民宿，租金给得不低，还要“保留原貌”。可那些老宅有的连产权都没理清。',
    plot: { x: 40, y: 20, w: 5, h: 4 }, needLandMu: 15, years: 20, rentPerMu: 15000, investmentWan: 600, jobs: 30,
    envRisk: 1, failRisk: 0.2, monthRange: [18, 48], negotiable: ['rentPerMu', 'years', 'jobs', 'dividend'],
    risks: ['老宅产权不清，有人要分家、有人要多要钱', '装修施工扰民，老人受不了噪音', '游客淡季空转，一旦停业老宅比以前更破'],
  },
  {
    id: 'agri_corp', investor: '禾丰农业', title: '农业公司整村流转',
    text: '禾丰农业的经理说得很动听：把村里两千亩地整村流转给公司，一亩八百，村民“可以去公司上班”。他没说的是，七十岁的老人去了公司能干什么。',
    plot: { x: 9, y: 28, w: 12, h: 4 }, needLandMu: 2000, years: 15, rentPerMu: 800, investmentWan: 1500, jobs: 40,
    envRisk: 1, failRisk: 0.3, monthRange: [12, 40], negotiable: ['rentPerMu', 'years', 'jobs', 'dividend'],
    risks: ['老人没了地也就没了活，收入反而少', '公司跑路或经营不善，租金拖欠', '地一旦撂荒，想再收回来很难'],
  },
  {
    id: 'chemical', investor: '恒盛化工', title: '省道边小化工厂',
    text: '恒盛化工的老板开着奥迪来的，说要在省道边租二十亩建设用地，一亩两万五，十年，租金一次付半年。他拍着胸口说排污“都合规”，又低声补了一句：“顾问费，另说。”',
    plot: { x: 2, y: 29, w: 4, h: 3 }, needLandMu: 20, years: 10, rentPerMu: 25000, investmentWan: 800, jobs: 40,
    envRisk: 3, failRisk: 0.2, monthRange: [14, 50], negotiable: ['rentPerMu', 'years', 'jobs', 'envClause'],
    gray: { kickback: 30000, slip: 22, label: '顾问费' },
    risks: ['排污一旦出事，下游农田与河水都会遭殃', '环保检查与舆情，一票否决式的风险', '租金再高也抵不过一次追责'],
  },
  {
    id: 'fruit_coop', investor: '黄波合作社', title: '水果合作社',
    text: '黄波和几户果农凑了份材料来找村长：想把北坡脚的荒坡改成果园，办一个合作社，直接对接县城超市。村里出地，他们出技术和苗，收成按股分。',
    plot: { x: 2, y: 4, w: 10, h: 3 }, needLandMu: 60, years: 10, rentPerMu: 500, investmentWan: 120, jobs: 25,
    envRisk: 0, failRisk: 0.15, monthRange: [6, 36], negotiable: ['rentPerMu', 'years', 'jobs', 'dividend'],
    risks: ['果树三年才挂果，前几年只有投入', '遭霜冻、虫灾时社员会互相埋怨', '合作社账目不透明，容易起疑'],
  },
  {
    id: 'water_park', investor: '老渔农家乐', title: '农家乐垂钓园',
    text: '县城来的老渔想承包鱼塘一半水面，建个垂钓园，周末带一帮钓友来。他说村里的鱼不用卖，只卖座位和农家饭。孙老四听说了，酒杯往桌上一顿：“我的塘，你们别乱动。”',
    plot: { x: 38, y: 26, w: 9, h: 5 }, needLandMu: 30, years: 8, rentPerMu: 1500, investmentWan: 150, jobs: 12,
    envRisk: 1, failRisk: 0.2, monthRange: [10, 42], negotiable: ['rentPerMu', 'years', 'jobs', 'envClause'],
    risks: ['周末人多车多，塘边的邻居受不了', '塘水水质下降，鱼死一次就是大事', '孙老四的饭碗与脾气'],
  },
];
