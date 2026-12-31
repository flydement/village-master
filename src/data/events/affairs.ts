import type { EventCard } from '../../engine/types';
import { flag } from './helpers';

// 村务 / 会议 4 张。
export const EVENTS_AFFAIRS: EventCard[] = [
  {
    id: 'evt_aff_rep_meeting',
    category: 'affairs',
    monthRange: [3, 20],
    title: '头一回村民代表会',
    text: '祠堂前搬来三十几把条凳，村民代表陆续坐下。老周清了清嗓子，说：“新村长来了，今天先听听大家怎么说。”前排有人抱着手臂，后排有人偷偷看手机。德顺叔摊开账本，等着你的第一句话。',
    actor: 'laozhou',
    art: 'meeting',
    options: [
      {
        label: '先亮家底：账上多少钱，欠多少',
        effects: { trust: 3, eval: 1, setFlags: ['evt_aff_rep_meeting:open'], exp: { admin: 1 } },
        hint: '底子薄的事也会被大家知道',
        result: '数字一念，会场安静了一会儿。有人说：“头回见村长肯把账说出来。”',
      },
      {
        label: '先讲计划：路、灯、水渠，一件件排',
        effects: { trust: 2, eval: 2, setFlags: ['evt_aff_rep_meeting:plan'] },
        hint: '说出口的，都要兑现',
        result: '掌声稀稀拉拉，但有几个人记了笔记。老周在旁边没有表态。',
      },
      {
        label: '请老周先发言，自己多听',
        effects: { trust: 1, favor: { clan: 2 }, setFlags: ['evt_aff_rep_meeting:listen'] },
        result: '老周讲了半个钟头的老话。散会后，他低声说：“你肯听，就是个好开始。”',
      },
    ],
  },
  {
    id: 'evt_aff_gala_prep',
    category: 'affairs',
    monthRange: [10, 58],
    months: [11, 12],
    title: '村晚筹备',
    text: '年关将近，兰姐在小卖部里先起了头：“今年村晚办不办？”七婶、陈三公和李老师的孩子们都在等。办，要花钱，要出人，还要找场子；不办，年味会淡。几个小孩已经在祠堂前练起了快板。',
    actor: 'lanjie',
    art: 'gala',
    options: [
      {
        label: '办大一点，请镇上和县里的人来',
        effects: { cash: -12000, trust: 3, eval: 3, allMood: 2, favor: { town: 2 }, setFlags: ['evt_aff_gala_prep:big'] },
        hint: '要钱，也要出彩',
        result: '台子搭得像模像样，主持人是镇上请来的。连七婶也上去唱了一段老歌。',
      },
      {
        label: '村民自编自演，花小钱',
        effects: { cash: -3000, trust: 4, allMood: 2, exp: { admin: 1 }, setFlags: ['evt_aff_gala_prep:small'] },
        result: '节目歪歪扭扭，笑声不断。台下的人比台上的人还起劲。',
      },
      {
        label: '今年就算了，钱省着用',
        effects: { cash: 0, trust: -2, allMood: -1 },
        hint: '年味会淡一些',
        result: '除夕前一天，祠堂门前冷冷清清。兰姐叹了口气，把准备好的红纸收了起来。',
      },
    ],
  },
  {
    id: 'evt_aff_election_notice',
    category: 'affairs',
    monthRange: [48, 54],
    title: '换届的风声',
    text: '镇上下了通知：明年春天换届。村里的议论一夜之间多了起来。陈三公请你到祠堂喝茶，说想“聊聊以后”。老周也找你，话里话外在试探你的意思。兰姐的小卖部里，每个人都在猜谁会上、谁会下。',
    actor: 'chensangong',
    options: [
      {
        label: '公开表态：愿意接受村民评议',
        effects: { trust: 3, eval: 1, favor: { clan: -1 }, setFlags: ['evt_aff_election_notice:open'] },
        result: '这话传开，有人佩服，也有人觉得你这是在逼自己。',
      },
      {
        label: '和陈三公、老周各聊一次，听听口风',
        effects: { favor: { clan: 3 }, trust: 0, energy: -1, setFlags: ['evt_aff_election_notice:talk'] },
        hint: '耗费一点精力',
        result: '两位长辈各说各的理。你回家的路上，觉得每一句都像是一次投票。',
      },
      {
        label: '低调做事，不谈换届',
        effects: { trust: 1, eval: 1, setFlags: ['evt_aff_election_notice:quiet'] },
        result: '外面议论声不断，你只管着手头的活。有人说你稳重，有人说你心虚。',
      },
      {
        label: '请人帮忙在老人中间说几句好话',
        effects: { favor: { clan: 3 }, trust: -2, slip: 6, evidence: { gossip: 1 } },
        gray: true,
        hint: '风声 +',
        result: '好话传出去，有人信，更多人只是笑。兰姐把这件事记在了心里。',
      },
    ],
  },
  {
    id: 'evt_aff_village_rules',
    category: 'affairs',
    monthRange: [12, 44],
    when: (s) => flag(s, 'village_rules') === 0,
    title: '村规民约要不要表决',
    text: '德顺叔把村规民约的草案打印了十几份，放在村部的桌上。里面有散养家禽、红白事的规矩、垃圾分类、赡养老人。有人嫌它条条框框，有人说早该有了。老周手里拿着一张，在一行行地看。',
    actor: 'deshun',
    options: [
      {
        label: '逐条拿到代表会上表决',
        effects: { trust: 3, eval: 2, energy: -1, setFlags: ['village_rules', 'evt_aff_village_rules:vote'], exp: { admin: 2 } },
        hint: '耗费一点精力，会吵',
        result: '会开到夜里十点，吵吵闹闹，最后通过了。老周在最后一页上签下了名字。',
      },
      {
        label: '先挂在公开栏，征求意见一个月',
        effects: { trust: 2, eval: 1, setFlags: ['evt_aff_village_rules:draft'], exp: { admin: 1 } },
        hint: '拖一拖，但稳妥',
        delayed: { months: 2, text: '村规民约征求意见期满，有人提了二十多条修改，你整理成了定稿。', effects: { trust: 1, eval: 1, setFlags: ['village_rules'] } },
        result: '公开栏前围了不少人。兰姐拿笔在“红白事”那条旁边画了个圈。',
      },
      {
        label: '搁着，眼下不是时候',
        effects: { trust: -1, eval: -1 },
        result: '草案躺在抽屉里。德顺叔把它抽出来看了看，又放了回去。',
      },
    ],
  },
];

