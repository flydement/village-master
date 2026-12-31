import type { EventCard } from '../../engine/types';
import { built, contract, flag, running } from './helpers';

// V2 事件乙线：舆情 / 媒体 8 张。
export const EVENTS_MEDIA: EventCard[] = [
  {
    id: 'evt_media_gala',
    category: 'media',
    monthRange: [10, 58],
    months: [1, 2, 10, 11],
    when: (s) => s.trust >= 45,
    title: '小满来拍村晚',
    text: '小满扛着稳定器，在文化广场边来回找机位。台上，李老师的学生们正排《采茶歌》，七婶坐在第一排，笑得露出缺了的牙。小满转头问你："村长，能说两句吗？镜头里要有个主心骨。"',
    actor: 'xiaoman',
    art: 'gala',
    options: [
      {
        label: '把话筒递给村民：让他们自己说',
        effects: { trust: 3, eval: 2, exp: { admin: 1 }, setFlags: ['evt_media_gala:villagers'] },
        result: '片子出来时，七婶的那句"以前过年没这么热闹"成了标题，转发过万。',
      },
      {
        label: '自己说，把成绩讲足',
        effects: { eval: 3, trust: -1, favor: { town: 1 } },
        result: '片子里全是数字和口号，镇上很满意，村里有人看了半截就划走了。',
      },
      {
        label: '婉拒：晚会是大家的，不上镜',
        effects: { trust: 1, eval: -1 },
        result: '小满耸耸肩，拍了大家的笑脸。你在片尾的人群里，只有一个背影。',
      },
    ],
  },
  {
    id: 'evt_media_garbage',
    category: 'media',
    monthRange: [8, 46],
    when: (s) => built(s, 'garbage_house') === 0,
    title: '短视频里的"垃圾山"',
    text: '一条十八秒的短视频，镜头从河滩一路摇到垃圾堆，配音是"这就是美丽乡村？"点赞三万。村群里一片安静，赵副镇长的电话打来："你们村，怎么回事？"兰姐在小卖部门口小声说，视频是外村人拍的。',
    actor: 'lanjie',
    art: 'reporter',
    options: [
      {
        label: '当天组织清理，拍前后对比发回评论区',
        effects: { cash: -6000, trust: 2, eval: 1, exp: { admin: 2 }, setFlags: ['evt_media_garbage:clean'] },
        result: '前后对比图被转发了两千次，评论区的风向也变了，有人说"这村长靠谱"。',
      },
      {
        label: '发声明，说视频角度片面',
        effects: { eval: -1, trust: -2, setFlags: ['evt_media_garbage:deny'] },
        result: '声明被网友扒出了更多角度。你删了评论区，但截图早已流出。',
      },
      {
        label: '向镇上要垃圾屋建设资金',
        effects: { cash: 8000, eval: 1, energy: -1, favor: { town: -1 }, setFlags: ['evt_media_garbage:fund'] },
        result: '赵副镇长答应批一笔小钱。视频热度慢慢降下去了，垃圾堆还在。',
      },
    ],
  },
  {
    id: 'evt_media_rumor',
    category: 'media',
    monthRange: [14, 58],
    when: (s) => s.slip >= 20 || s.cash < 40000 || s.trust < 40,
    title: '群里传"补偿款被吞了"',
    text: '兰姐拿手机给你看：村群里有人说，征地补偿的账"对不上"。底下回复一串"我也听说了"。说话的人没头像，但每一条都配了一张模糊的账页截图。德顺叔把账本抱在怀里，眼睛看着你。',
    actor: 'lanjie',
    art: 'meeting',
    options: [
      {
        label: '当场开会，公开账本，逐笔念给大家',
        effects: { trust: 4, exp: { admin: 2 }, slip: -4, setFlags: ['open_books_media'] },
        result: '三个钟头，一笔一笔念。念到最后，有人说"是我想岔了"。',
        hint: '账干净才敢这么做',
      },
      {
        label: '请监督小组复核，出具书面说明',
        effects: { trust: 2, eval: 1, exp: { admin: 2 }, energy: -1 },
        result: '陈三公和林家人带着算盘坐了一下午。书面说明贴在公开栏，谣言慢慢沉下去。',
      },
      {
        label: '追查是谁发的，找出来批评',
        effects: { trust: -3, favor: { clan: -2 } },
        result: '追到最后查到一个外出务工的人，大家觉得你小题大做。',
      },
      {
        label: '拜托几个熟人在群里"带带节奏"',
        gray: true,
        effects: { trust: -1, slip: 5, evidence: { gossip: 5 }, setFlags: ['evt_media_rumor:steer'] },
        hint: '拿到：群里暂时安静；留下：知情人不止一个；风声 +，这类事很难捂住',
        delayed: { months: 4, text: '有人把"带节奏"的聊天记录截了图，发在另一个群里。', effects: { trust: -4, slip: 5, evidence: { gossip: 5, witness: 3 } } },
        result: '群里安静了一阵。但你知道，这事没完。',
      },
    ],
  },
  {
    id: 'evt_media_livestream',
    category: 'media',
    monthRange: [8, 56],
    when: (s) => built(s, 'live_room') > 0,
    title: '直播间爆单了',
    text: '阿凯的直播间突然涌进两万人，原因是小满转发了一条"村长亲自试吃"的视频。订单一夜蹦到八百单，快递点门口堆成了山，七婶也被拉来帮忙贴标签。',
    actor: 'akai',
    art: 'livestream',
    options: [
      {
        label: '村里干部全体上阵帮着打包',
        effects: { cash: 12000, trust: 3, eval: 2, energy: -1, exp: { operate: 2 }, setFlags: ['evt_media_livestream:all'] },
        result: '三天打包八百单，没出一个差错。阿凯累得蹲在地上直笑。',
      },
      {
        label: '限量发售，别搞砸口碑',
        effects: { cash: 6000, trust: 1, exp: { operate: 1 } },
        result: '限量的单子很快抢光。有人在评论里说"明明还想买"，阿凯说，慢点好。',
      },
      {
        label: '趁热度，让阿凯加价促销',
        effects: { cash: 15000, trust: -2, eval: 1 },
        result: '钱赚了，但回头客说"比去年贵了"。热度一过，销量掉了一截。',
      },
    ],
  },
  {
    id: 'evt_media_pollution',
    category: 'media',
    monthRange: [14, 58],
    when: (s) => running(s, 'pig_farm') || running(s, 'chemical'),
    title: '记者问起那个厂',
    text: '小满的车停在村口，这次她没扛机器，只带了一个笔记本。"我接到了几个村民的反映，关于水里的味道。"她翻开本子，"你们村长，打算怎么回应？"兰姐站在小卖部门口，悄悄把手机举了起来。',
    actor: 'xiaoman',
    art: 'reporter',
    options: [
      {
        label: '带记者去现场，如实说明与整改情况',
        effects: { trust: 2, eval: -2, exp: { admin: 2 }, slip: -3, setFlags: ['evt_media_pollution:open'] },
        result: '报道客观，既写了问题也写了整改。上面扣了你的分，村民却觉得你是"敢说实话的人"。',
      },
      {
        label: '婉拒采访，只发书面回复',
        effects: { trust: -1, eval: 0 },
        result: '书面回复很官方，登在了报道的最后一行。小满合上笔记本，没再多问。',
      },
      {
        label: '请记者"高抬贵手"，会后塞个红包',
        gray: true,
        effects: { private: -2000, trust: -2, slip: 10, evidence: { witness: 5, physical: 3 }, setFlags: ['evt_media_pollution:bribe'] },
        hint: '拿到：这一篇报道暂时不出；留下：记者是见证人，钱的来路也要有解释；风声 +，更大的曝光可能随后就来',
        delayed: { months: 5, text: '小满没写，但另一家媒体写了，还提到了"有人试图疏通"。', effects: { trust: -5, eval: -4, slip: 8, evidence: { witness: 6 } } },
        result: '红包被推了回来，小满什么也没说，只是看了你一眼。',
      },
    ],
  },
  {
    id: 'evt_media_hotspot',
    category: 'media',
    monthRange: [14, 58],
    when: (s) => built(s, 'mural') + built(s, 'viewpoint') + built(s, 'arch') > 0,
    title: '游客扎堆来打卡',
    text: '周末，墙绘前排起了长队，姑娘们举着手机拍照，有人把脚搭在村民的晒谷架上。兰姐的小卖部卖空了冰棍。陈三公却皱着眉："祖宗的地方，成了谁的背景板？"',
    actor: 'lanjie',
    art: 'oldstreet',
    options: [
      {
        label: '设个游客须知，划出拍照区和禁入区',
        effects: { cash: 4000, trust: 2, eval: 1, favor: { clan: 2 }, exp: { admin: 1 } },
        result: '木牌立好后，晒谷架干净了许多。陈三公点了点头，没再嘟囔。',
      },
      {
        label: '趁热度开个小摊位集，让村民摆摊',
        effects: { cash: 8000, trust: 2, exp: { operate: 2 } },
        result: '周末的村口摆了二十个摊子，七婶卖出去了她腌了一冬的酸菜。',
      },
      {
        label: '不管，热度总会过去',
        effects: { trust: -2, allMood: -1 },
        result: '游客多了，垃圾也多了。有户人家把自家门口的栏杆换成了带刺的。',
      },
    ],
  },
  {
    id: 'evt_media_laolai_post',
    category: 'media',
    monthRange: [6, 58],
    when: (s) => s.families.some((f) => f.id === 'laolai' && f.grudge >= 1),
    title: '老赖在网上"喊冤"',
    text: '老赖拿手机对着自己的破屋顶拍了三分钟，说"村里不管穷人"。视频底下有一千个转发。他在评论里夸过你，现在又骂你，两条都留着。小满发来私信："你们村，要不要出面说两句？"',
    actor: 'laolai',
    art: 'reporter',
    options: [
      {
        label: '亲自上门，把屋顶修了，也说清规矩',
        effects: { cash: -3000, trust: 3, exp: { mediate: 2 }, families: [{ id: 'laolai', mood: 12 }] },
        result: '老赖嘴上说"早该这样"，屋顶修好那天，他把视频删了。',
      },
      {
        label: '在评论区公开低保评议的程序和名单',
        effects: { trust: 2, eval: 1, exp: { admin: 2 } },
        result: '公开说明让大部分评论转了向。老赖气哼哼地说，你是拿我当靶子。',
      },
      {
        label: '让七婶这样的老人出面说公道话',
        effects: { trust: 1, favor: { clan: 1 } },
        result: '七婶拿着手机对着镜头说了半天，讲得颠三倒四，倒也让人听了心软。',
      },
    ],
  },
  {
    id: 'evt_media_clean_praise',
    category: 'media',
    monthRange: [20, 60],
    when: (s) => s.slip <= 20 && s.trust >= 60 && flag(s, 'open_books') >= 1 && !contract(s, 'chemical'),
    title: '县融媒体来做专题',
    text: '小满带着县融媒体的编辑来了，这回是正经的专题片："看看一个账目公开的村子是什么样。"镜头扫过公开栏、村民代表会，还有德顺叔泡了茶的老账本。编辑问你一句："一直这么做，难吗？"',
    actor: 'xiaoman',
    art: 'meeting',
    options: [
      {
        label: '如实说：难，但是值得，大家看得见',
        effects: { trust: 4, eval: 4, slip: -3, exp: { admin: 2 }, setFlags: ['evt_media_clean_praise:honest'] },
        result: '专题播出那晚，兰姐把小卖部的电视声音开到了最大。镇上给你记了一功。',
        hint: '清官的回报',
      },
      {
        label: '把功劳让给班子和监督小组',
        effects: { trust: 3, eval: 3, favor: { clan: 3 }, setFlags: ['evt_media_clean_praise:team'] },
        result: '老周在镜头里难得地笑了笑。陈三公逢人便说：这专题里有我一份。',
      },
    ],
  },
];
