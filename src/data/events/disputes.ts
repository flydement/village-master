import type { EventCard } from '../../engine/types';
import { built, flag, picked, yearOf } from './helpers';

// 邻里纠纷 12 张。
const m = (id: string, mood: number) => ({ id, mood });

export const EVENTS_DISPUTES: EventCard[] = [
  {
    id: 'evt_dis_boundary',
    category: 'dispute',
    monthRange: [2, 30],
    title: '田埂挪了三寸',
    text: '张虎说王铁柱夜里把两家之间的田埂往他那边挪了三寸，“一年多收他半袋谷，十年就是一头猪”。王铁柱一口咬定埂子从他爷爷那辈就是这个位置。两人在地头相对站着，铁锹都没放下。',
    actor: 'zhang_hu',
    options: [
      {
        label: '拿出土地确权图，当场量',
        effects: { trust: 2, exp: { mediate: 2 }, energy: -1, families: [m('zhang_hu', 3), m('wang_tiezhu', -3)] },
        hint: '耗费一点精力',
        result: '图一展开，埂子确实偏了两寸。王铁柱脸红了，铁锹往地上一插：“退。”',
      },
      {
        label: '各让一寸，请他们喝杯茶',
        effects: { trust: 1, families: [m('zhang_hu', -1), m('wang_tiezhu', -1)] },
        result: '两人嘴上答应，回头却在埂子上各插了块石头，谁也不挪。',
      },
      {
        label: '让陈三公来评',
        effects: { favor: { clan: 3 }, families: [m('zhang_hu', -4), m('wang_tiezhu', 4)] },
        result: '三公一句话落了地。张虎觉得三公向着同族，脸色一下子沉了。',
      },
    ],
  },
  {
    id: 'evt_dis_eaves',
    category: 'dispute',
    monthRange: [5, 40],
    months: [5, 6, 7],
    title: '屋檐水',
    text: '梅雨季里，林大家新盖的偏房屋檐正对着陈有才家的院墙，一场雨下来，水顺着墙根往里灌。陈有才端着一盆泥水站在林大门口，“你家的天，淋我家的地？”',
    actor: 'lin_da',
    options: [
      {
        label: '让林大加装檐沟，费用村里补一半',
        effects: { cash: -800, trust: 2, families: [m('lin_da', -2), m('chen_youcai', 4)] },
        result: '檐沟装上了，水往另一边流。林大嘴上埋怨，脸色倒缓和了。',
      },
      {
        label: '劝陈有才自己垫高墙根',
        effects: { trust: -1, families: [m('lin_da', 3), m('chen_youcai', -6)] },
        result: '陈有才拎着泥桶回家，这笔账他记了很久。',
      },
      {
        label: '各打五十大板，让两家都出钱',
        effects: { trust: 1, exp: { mediate: 1 }, families: [m('lin_da', -2), m('chen_youcai', -2)] },
        result: '谁也没得到偏袒，两人在村口各自走开。',
      },
    ],
  },
  {
    id: 'evt_dis_chicken',
    category: 'dispute',
    monthRange: [3, 36],
    months: [3, 4, 5, 9],
    title: '鸡吃了半畦菜',
    text: '何文华家的鸡昨天溜进李梅的菜地，刚冒头的菠菜被啄得东倒西歪。李梅提着半篮子残叶找上门，说：“你家鸡是金的还是银的？”何文华却说：“鸡也不认识篱笆。”',
    actor: 'li_mei',
    options: [
      {
        label: '让何文华赔点菜，把篱笆补好',
        effects: { trust: 1, exp: { mediate: 1 }, families: [m('li_mei', 3), m('he_wenhua', -2)] },
        result: '何文华掏出二十块钱，又拎来几根竹条。李梅收了钱，没说好话也没说坏话。',
      },
      {
        label: '当着两家面讲个笑话，把事岔过去',
        effects: { trust: 0, families: [m('li_mei', -3), m('he_wenhua', 2)] },
        result: '何文华笑了，李梅没笑。',
      },
      {
        label: '提议全村定个“散养要圈”的规矩',
        effects: { trust: 1, eval: 1, setFlags: ['evt_dis_chicken:rule'], energy: -1 },
        hint: '耗费一点精力，能为后面的村规民约铺路',
        result: '有人觉得小题大做，也有人说该立个规矩了。',
      },
    ],
  },
  {
    id: 'evt_dis_grain',
    category: 'dispute',
    monthRange: [9, 55],
    months: [9, 10],
    title: '晒谷占了半条路',
    text: '秋收刚完，陈金宝家把一千多斤谷子摊在村道上晒。过路的拖拉机一过，扬起一片灰，对面的人家怒气冲冲来理论。陈金宝把草帽一摘：“我家没场子，不晒这里晒哪里？”',
    actor: 'chen_jinbao',
    options: [
      {
        label: '借文化广场/村部院子给他晒',
        effects: { trust: 2, families: [m('chen_jinbao', 6)] },
        result: '院子一铺开，三家人都来借地。村部的院子，一下子成了晒谷场。',
      },
      {
        label: '让他收一半，晚上再摊',
        effects: { trust: 0, families: [m('chen_jinbao', -4)] },
        result: '陈金宝黑着脸拨拉着谷子，晒谷的耙子刮得地面响。',
      },
      {
        label: '劝对面忍一忍，农忙就这几天',
        effects: { trust: -1, families: [m('chen_jinbao', 3)] },
        result: '路过的人皱着眉绕了过去，谁也不好说什么。',
      },
    ],
  },
  {
    id: 'evt_dis_dog',
    category: 'dispute',
    monthRange: [6, 48],
    title: '狗咬了人',
    text: '黄波家的大黄狗咬了刘长顺的孙子，裤腿撕了一个大口，小腿渗出血来。刘长顺抱着孩子冲进村部，眼睛是红的。黄波追在后面，一连串的“对不住”，却还没忘了说一句：“它平时不咬人的。”',
    actor: 'liu_changshun',
    options: [
      {
        label: '陪着去打疫苗，医药费由黄波出',
        effects: { trust: 2, families: [m('liu_changshun', 5), m('huang_bo', -5)] },
        result: '孩子打了针，哭了一阵就睡着了。黄波把狗拴在院里，一天没吭声。',
      },
      {
        label: '让两家私下商量赔偿',
        effects: { trust: -1, families: [m('liu_changshun', -6), m('huang_bo', 2)] },
        result: '商量到第三天，吵到了村口。有人说你躲清闲。',
      },
      {
        label: '借此机会推行全村养犬拴绳',
        effects: { trust: 1, eval: 1, exp: { admin: 1 }, families: [m('huang_bo', -3)], setFlags: ['evt_dis_dog:rule'] },
        result: '通知一贴，议论声一片。有人说管得宽，有人说早该管。',
      },
    ],
  },
  {
    id: 'evt_dis_elder_support',
    category: 'dispute',
    monthRange: [8, 50],
    title: '兄弟俩不养老',
    text: '陈老二和陈二毛的老母亲住在漏风的偏房里，隔三差五去村部坐一会儿，什么也不说。有人提起，兄弟俩互相推：“他分了房，该他养。”“你拿了地，该你管。”老太太攥着衣角，不敢抬头。',
    actor: 'chen_laoer',
    options: [
      {
        label: '把两兄弟叫到祠堂，当着长辈面谈',
        effects: { trust: 3, favor: { clan: 3 }, energy: -1, exp: { mediate: 2 }, families: [m('chen_laoer', -4), m('chen_ermao', -4)] },
        hint: '耗费一点精力',
        result: '三公敲着烟袋训了一个钟头。兄弟俩各认下一半，老太太终于有了一间能挡风的屋。',
      },
      {
        label: '写进村规民约，赡养义务公开',
        effects: { trust: 2, eval: 1, setFlags: ['evt_dis_elder_support:rule'], families: [m('chen_laoer', -6), m('chen_ermao', -6)] },
        result: '这件事被抬到了桌面上，两兄弟脸上挂不住。',
      },
      {
        label: '村里先给老人补点米油，这事别闹大',
        effects: { cash: -1200, trust: 0, families: [m('chen_laoer', 1), m('chen_ermao', 1)] },
        result: '老太太拎着米袋回去，没人再提这事。她没说谢，只是点了点头。',
      },
    ],
  },
  {
    id: 'evt_dis_grave',
    category: 'dispute',
    monthRange: [3, 40],
    months: [3, 4],
    title: '清明前，坟山边界',
    text: '陈林两家在北坡的坟山挨着。林家今年修坟，多砌了一米石阶，陈家说压了祖坟的脉。两边都有老人在场，话说得很轻，烟头却一个接一个地掐灭。陈三公站在人群后面，没说话。',
    actor: 'chensangong',
    options: [
      {
        label: '请三公牵头，两家一块敬香',
        effects: { favor: { clan: 5 }, trust: 1, families: [m('lin_da', -2), m('chen_laoer', 2)] },
        result: '香烟缭绕，石阶拆了半米。林家说是给三公面子，不是给陈家。',
      },
      {
        label: '用图纸量，按村里登记的边界办',
        effects: { trust: 2, eval: 1, favor: { clan: -3 }, exp: { mediate: 2 }, families: [m('lin_da', 2), m('chen_laoer', -4)] },
        result: '图纸一铺开，石阶退了一寸，也退了陈三公的几分笑意。',
      },
      {
        label: '推迟到清明后再议',
        effects: { trust: -1, families: [m('lin_da', -3), m('chen_laoer', -3)] },
        result: '清明那天，两家各烧各的纸，中间隔着一道没人说破的线。',
      },
    ],
  },
  {
    id: 'evt_dis_water',
    category: 'dispute',
    monthRange: [6, 52],
    months: [7, 8],
    title: '半夜抢水',
    text: '一连二十天没下雨，渠里只剩下一条细水。陈水发半夜里扒开了王小龙家的口子，把水引到自己的田里。第二天，王小龙堵在村部门口：“昨晚偷水的是谁，我心里有数。”',
    actor: 'wang_xiaolong',
    options: [
      {
        label: '排个轮灌表，按顺序放水',
        effects: { trust: 3, eval: 1, exp: { admin: 1 }, energy: -1, families: [m('wang_xiaolong', 5), m('chen_shuifa', -4)] },
        hint: '耗费一点精力',
        result: '轮灌表贴在渠头。有人抱怨轮得太慢，没人再半夜扒口子了。',
      },
      {
        label: '指定水管员值夜班',
        effects: { cash: -1800, trust: 1, families: [m('wang_xiaolong', 3), m('chen_shuifa', -2)] },
        result: '夜里有了手电的光亮。扒水的少了，抱怨水少的多了。',
      },
      {
        label: '责怪陈水发，让他赔偿',
        effects: { trust: 0, favor: { clan: -2 }, families: [m('wang_xiaolong', 6), m('chen_shuifa', -10)] },
        result: '陈水发一脸不服，说别人也偷。他下次不再被抓住就是了。',
      },
    ],
  },
  {
    id: 'evt_dis_bride_gift',
    category: 'dispute',
    monthRange: [10, 56],
    title: '彩礼退不退',
    text: '赵娟的女儿婚事黄了，男方要退十万彩礼，赵家说已经花了六万给女儿置办嫁妆。两家在村部里把对账单拍得啪啪响，话越说越难听，连女儿的名声都扯了进去。',
    actor: 'zhao_juan',
    options: [
      {
        label: '先让双方冷静，各退一步',
        effects: { trust: 1, exp: { mediate: 2 }, energy: -1, families: [m('zhao_juan', -2)] },
        hint: '耗费一点精力',
        result: '十万最终退了七万。两边都说吃亏，倒也没再闹到镇上。',
      },
      {
        label: '劝赵家按原样退回',
        effects: { trust: -1, families: [m('zhao_juan', -10)] },
        result: '赵娟红着眼睛，说你不替女人说话。',
      },
      {
        label: '建议两家去司法所调解',
        effects: { trust: 0, eval: 1, families: [m('zhao_juan', -3)] },
        result: '司法所的调解员让他们坐下来慢慢说，吵声才渐渐小了。',
      },
    ],
  },
  {
    id: 'evt_dis_overbuild',
    category: 'dispute',
    monthRange: [8, 54],
    when: (s) => picked(s, 'evt_req_zhangshu_homestead') === 2 || flag(s, 'evt_req_zhangshu_homestead:overbuild') > 0,
    title: '张叔家多出来的那三十平',
    text: '张叔的新房盖起来了，贴着白瓷砖，漂亮是漂亮，多占的那三十平却被隔壁人家举报到了镇上。镇上打电话来问：“这是怎么批的？”张叔站在你面前，手里是当初你亲口说过的那句“先批了再说”。',
    actor: 'zhang_shu',
    options: [
      {
        label: '承认当时疏忽，协助补办手续并罚款',
        effects: { trust: 1, eval: -2, cash: 2000, families: [m('zhang_shu', -5)] },
        result: '罚款交了，张叔嘴上不满，晚上还是给你送了两条鱼。',
      },
      {
        label: '把责任推给“旧规矩没写清楚”',
        effects: { trust: -3, eval: -1, families: [m('zhang_shu', -8)] },
        result: '这话说出去，张叔和举报人都对你冷了。',
      },
      {
        label: '托人跟镇上打招呼，压一压',
        effects: { favor: { town: -2 }, slip: 8, evidence: { witness: 1 }, trust: -1 },
        gray: true,
        hint: '风声 +',
        result: '电话打了出去，事暂时压下，但经手的人又多了一个。',
      },
    ],
  },
  {
    id: 'evt_dis_pig_smell',
    category: 'dispute',
    monthRange: [12, 56],
    months: [6, 7, 8, 9],
    title: '猪圈的味道',
    text: '孙老四在院后养了四头猪，夏天的风一吹，臭味飘到了西头新村。张兰芳捂着鼻子来找你：“我家孩子写作业都闻得到。”孙老四辩解：“这几头猪是我孙子的学费。”',
    actor: 'sun_laosi',
    options: [
      {
        label: '帮他把猪圈迁到北坡',
        effects: { cash: -2500, trust: 2, families: [m('sun_laosi', 3), m('zhang_lanfang', 6)] },
        result: '猪圈搬走了，孙老四说离得远了，还得多走半里路。',
      },
      {
        label: '要他每天冲洗，加盖化粪池',
        effects: { trust: 1, families: [m('sun_laosi', -3), m('zhang_lanfang', 2)] },
        result: '味道淡了一点，但没完全消失。张兰芳不再来了，也没说满意。',
      },
      {
        label: '劝张兰芳体谅，农村总有些味',
        effects: { trust: -2, families: [m('sun_laosi', 4), m('zhang_lanfang', -8)] },
        result: '这话说出口，你觉得有点心虚。',
      },
    ],
  },
  {
    id: 'evt_dis_forest',
    category: 'dispute',
    monthRange: [14, 56],
    when: (s) => yearOf(s) >= 2 && !built(s, 'garbage_house'),
    title: '林地里的垃圾',
    text: '李富贵上山砍柴，发现自家那片林子里堆了半人高的垃圾，有尿素袋、旧家具，还有一只塑料桶。他一路找，最后把一张烂掉的快递单拍在你桌上，上面有一个村民的名字。',
    actor: 'li_fugui',
    options: [
      {
        label: '找到那户，让他自己清走',
        effects: { trust: 2, eval: 1, families: [m('li_fugui', 4)] },
        result: '那户老头红着脸，一连搬了三天。李富贵的脸色缓了。',
      },
      {
        label: '村里出钱统一清理，再立个垃圾点',
        effects: { cash: -3500, trust: 1, eval: 2, families: [m('li_fugui', 6)] },
        result: '垃圾运走了，山上干净了。有人说村里花钱太爽快。',
      },
      {
        label: '当没看见，别得罪人',
        effects: { trust: -2, eval: -1, families: [m('li_fugui', -8)] },
        result: '李富贵把快递单收起来，说了句：“那我自己去说。”',
      },
    ],
  },
];
