import type { EventCard } from '../../engine/types';

// V2 事件乙线：人情 / 红白事 6 张。
export const EVENTS_SOCIAL: EventCard[] = [
  {
    id: 'evt_soc_wedding',
    category: 'social',
    monthRange: [2, 56],
    months: [1, 2, 10, 11],
    title: '陈家娶媳妇',
    text: '陈家二毛的婚期定在腊月初六，请柬送到了村部，大红纸上写着"恭请村长光临"。陈三公亲自来了一趟："二毛是我的侄孙，你来坐主桌，大家有面子。"院子里已经在搭棚，鞭炮纸落了一地。',
    actor: 'chensangong',
    art: 'wedding',
    options: [
      {
        label: '亲自赴宴，随礼两百，致几句祝词',
        effects: { savings: -200, favor: { clan: 3 }, trust: 2, exp: { mediate: 1 } },
        result: '席间你讲了三句话，满桌鼓掌。陈三公端着酒杯，难得地笑了。',
      },
      {
        label: '赴宴，顺便把村里的几件事在席上说开',
        effects: { savings: -200, favor: { clan: 2 }, trust: 1, exp: { mediate: 2 }, energy: -1 },
        result: '酒过三巡，两家的田埂争执在饭桌上就谈妥了。你回家时已是半夜。',
      },
      {
        label: '托人带礼，自己不到场',
        effects: { savings: -200, favor: { clan: -3 }, trust: -1 },
        result: '礼收到了，座位空着。有人小声说"到底不是自己人"。',
      },
    ],
  },
  {
    id: 'evt_soc_funeral',
    category: 'social',
    monthRange: [4, 58],
    title: '村里走了一位老人',
    text: '清晨，哀乐从东头传出来。是陈家的老太太，九十一岁，生前最爱坐在老街口晒太阳。陈三公站在灵堂前，叹了口气："村长，这场事，你得来。"孝子正和族里人商量怎么办，几个人为"摆多少桌"争得脸红。',
    actor: 'chensangong',
    art: 'funeral',
    options: [
      {
        label: '亲自去吊唁，并帮着张罗',
        effects: { savings: -200, favor: { clan: 4 }, trust: 3, energy: -1, exp: { mediate: 2 } },
        result: '帮着抬了一天的桌凳。出殡那天，全村的人都在街口站着，没人说话。',
      },
      {
        label: '吊唁致意，劝家里办得简朴',
        effects: { savings: -200, trust: 2, favor: { clan: 1 }, setFlags: ['evt_soc_funeral:simple'] },
        result: '你没劝多，只说了一句"老人爱清静"。孝子点点头，把桌数砍了一半。',
      },
      {
        label: '以村里名义送一个花圈，不去现场',
        effects: { cash: -300, favor: { clan: -2 }, trust: -1 },
        result: '花圈摆在了灵堂最外面。陈三公看了一眼，什么也没说。',
      },
    ],
  },
  {
    id: 'evt_soc_graduate',
    category: 'social',
    monthRange: [6, 58],
    months: [7, 8],
    title: '考上大学的升学宴',
    text: '黄家的孩子考上了省城的大学，是村里五年来的第一个本科生。黄家在院里摆了十桌，请柬写得工工整整。李老师红着眼睛说："这孩子，是我带的。"孩子的父亲却在发愁：学费还差一截。',
    actor: 'lilaoshi',
    art: 'wedding',
    options: [
      {
        label: '赴宴，再从村里的助学金里拨一点',
        effects: { cash: -3000, savings: -200, trust: 3, eval: 1, students: 1, setFlags: ['evt_soc_graduate:aid'] },
        result: '孩子的父亲握着你的手，半天没说出话。李老师把红包塞到了孩子的书包里。',
      },
      {
        label: '赴宴，号召村民凑个"学子基金"',
        effects: { savings: -200, trust: 2, favor: { clan: 2 }, exp: { admin: 1 } },
        result: '一个下午凑了四千多块，七婶也塞了二十块钱，说是"给娃买书"。',
      },
      {
        label: '送个红包就好，不用去了',
        effects: { savings: -200, trust: 0 },
        result: '红包送到了，人没到。孩子的父亲笑着说"村长忙"，笑里有一丝失落。',
      },
    ],
  },
  {
    id: 'evt_soc_giftbook',
    category: 'social',
    monthRange: [10, 58],
    when: (s) => s.savings < 40000,
    title: '随礼账',
    text: '月底，你坐在饭桌前翻开妻子递过来的小本子：这个月红白事随礼一千二，学费要交，老人的药也该买了。笔尖停在"随礼"那一栏，你想起上个月几户人家给的白眼。而工资只有四千二。',
    actor: 'chief',
    options: [
      {
        label: '该随的随，该省的省，自己扛',
        effects: { savings: -1200, trust: 1, favor: { clan: 2 } },
        result: '本子翻过去一页，今天的晚饭很沉默。孩子拿着作业本在一旁，没敢说话。',
      },
      {
        label: '只随亲近的几家，远房的托人带个口信',
        effects: { savings: -600, favor: { clan: -2 } },
        result: '有人说你"小气"，但没人到你面前说。你没解释。',
      },
      {
        label: '收下几户"心意"，别让人家觉得没面子',
        gray: true,
        effects: { private: 3000, slip: 5, evidence: { gossip: 4 }, setFlags: ['evt_soc_giftbook:accept'] },
        hint: '拿到：一点补贴家用的钱；留下：谁给过、给了多少都有人记得；风声 +，小钱容易被人翻成大话',
        delayed: { months: 8, text: '有人把"村长收礼"的事讲给了镇上的人听，说得有鼻子有眼。', effects: { eval: -2, slip: 4, evidence: { gossip: 4 } } },
        result: '本子上多了一行字，字迹很小，你自己心里知道它的重量。',
      },
    ],
  },
  {
    id: 'evt_soc_baby',
    category: 'social',
    monthRange: [3, 56],
    title: '老周的孙子满月酒',
    text: '老周在村部门口摆了两桌，没请外人，只请了班子和几位老党员。老周的儿媳抱着孩子，孩子在她怀里挥着小手。老周端着酒杯，难得地问了你一句："你说，这孩子长大了，柳溪村会是什么样？"',
    actor: 'laozhou',
    art: 'wedding',
    options: [
      {
        label: '敬一杯酒，说："会比现在好一点。"',
        effects: { savings: -200, favor: { town: 1 }, trust: 1, setFlags: ['evt_soc_baby:warm'] },
        result: '老周愣了一下，笑着把酒喝了。后来他在支部会上，说话松了半分。',
        hint: '老周对你的态度略缓',
      },
      {
        label: '聊聊村里的几件难事，请老周帮着出主意',
        effects: { savings: -200, exp: { admin: 2 }, eval: 1, setFlags: ['evt_soc_baby:advice'] },
        result: '老周讲了四十年前修渠的故事，句句带着钉子。你听完记了三页纸。',
      },
      {
        label: '送个红包，因为"村里还有会"，提前走',
        effects: { savings: -200, trust: 0, favor: { town: -1 } },
        result: '老周把红包推给你："你有事，先忙。"桌上的菜还冒着热气。',
      },
    ],
  },
  {
    id: 'evt_soc_newyear',
    category: 'social',
    monthRange: [1, 60],
    months: [1, 2],
    title: '祠堂里的团拜',
    text: '初二的祠堂里烛火通明，陈三公领着全族的人行礼，供桌上摆着去年的收成。他把你请到上座："村长，今年大家有话想说。"后排的人安静了，只有炭盆里的火噼啪响。',
    actor: 'chensangong',
    art: 'meeting',
    options: [
      {
        label: '汇报这一年的账，倾听族人的意见',
        effects: { favor: { clan: 3 }, trust: 3, exp: { admin: 2, mediate: 1 } },
        result: '你讲完，陈三公点了点头。晚上回家时，有人提着一篮腊肉追上来。',
      },
      {
        label: '说几句吉利话，敬酒就走',
        effects: { favor: { clan: 1 }, trust: 1 },
        result: '大家笑着举杯，没人为难你，也没人对你说心里话。',
      },
      {
        label: '借机宣布村规民约的几条新规矩',
        effects: { favor: { clan: -1 }, trust: 1, eval: 2, exp: { admin: 2 }, setFlags: ['evt_soc_newyear:rules'] },
        result: '陈三公捋着胡须说"可以"，只是对其中一条"限办酒席"皱了皱眉。',
      },
    ],
  },
];
