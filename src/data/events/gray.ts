import type { EventCard } from '../../engine/types';
import { contract, flag, picked } from './helpers';

// V2 事件乙线：灰色后续 / 风声「响」/ 被调查支线 / 金盆洗手 / 清官回报。
// 引擎在 slip>=75 时按 30% 抽 `gray_` 开头的事件（响）；investigation 由引擎在「响」时 +1。
// 下列卡里写到的 flag 都是 `<eventId>:<词>`，供结局和后续卡片读取。
export const EVENTS_GRAY: EventCard[] = [
  // ---------------- 每月谈话提醒 ----------------
  {
    id: 'evt_gray_talk',
    category: 'gray',
    monthRange: [1, 60],
    once: false,
    when: (s) => s.slip >= 50,
    title: '德顺叔的"闲话"',
    text: '月底，德顺叔来村部对账，账本合上了，人却没走。他把茶杯在手里转了两圈："村长，这阵子镇上、群里，有些话。我不多说，你自己心里有数。"窗外兰姐的小卖部里，几个人正压低了声音说话。',
    actor: 'deshun',
    options: [
      {
        label: '认真听，让他把听到的都说出来',
        effects: { slip: -2, trust: 1, exp: { admin: 1 } },
        result: '德顺叔讲了十分钟。你一条一条记下，知道自己哪里最该补。',
      },
      {
        label: '这个月起把账目贴到公开栏',
        effects: { slip: -4, trust: 2, energy: -1, setFlags: ['open_books'] },
        result: '德顺叔点头，把账本又翻开了。公开栏上第一次有了月结。',
        hint: '只对糊涂账有用',
      },
      {
        label: '笑一笑，说"都是闲话"，把话岔开',
        effects: { trust: -1 },
        result: '德顺叔没再说，只是临走前看了一眼桌上的账本。',
      },
      {
        label: '托人去打听，是谁在传',
        gray: true,
        effects: { slip: 4, evidence: { gossip: 4 }, favor: { boss: -1 } },
        hint: '拿到：知道了是谁；留下：你在打听这件事本身；风声 +，下个月可能传得更广',
        delayed: { months: 3, text: '有人知道你在到处打听，闲话比之前多了一倍。', effects: { slip: 3, trust: -2 } },
        result: '打听来的消息你不太想听。有人已经注意到你在打听。',
      },
    ],
  },

  // ---------------- 风声「响」四种 ----------------
  {
    id: 'gray_report_anon',
    category: 'gray',
    monthRange: [1, 60],
    once: false,
    when: (s) => s.slip >= 75,
    title: '一封匿名信',
    text: '镇上的人拿着一封信来到村部，信封上没有寄件人，打印的字写着："柳溪村某些干部……"信不长，但每一条都指向具体的某月某事。赵副镇长的脸色一路没变过，只问了一句："这是真的吗？"',
    actor: 'zhaofu',
    options: [
      {
        label: '看完信，坦率说明经过，愿意配合核实',
        effects: { trust: -2, eval: -4, slip: -6, setFlags: ['gray_report_anon:honest'] },
        result: '你一条一条地答，赵副镇长一条一条地记。走时他说："态度我会写上。"',
      },
      {
        label: '说信是诬告，要求镇上查写信的人',
        effects: { trust: -4, eval: -6, slip: 3 },
        result: '赵副镇长没有回应，把信放回了公文包。走出村部时，他的背挺得很直。',
      },
      {
        label: '提出"先内部核实，别声张"',
        effects: { trust: -3, eval: -4, slip: -2, energy: -1 },
        result: '赵副镇长同意了，条件是三天内给他一份书面说明。',
      },
      {
        label: '找熟人托话，把事压下来',
        gray: true,
        effects: { eval: -3, slip: 8, cash: -3000, evidence: { witness: 6 } },
        hint: '拿到：这一次的风头可能过去；留下：多了一个知情人；风声 +，被找的人也会担心牵连',
        delayed: { months: 3, text: '你托的那位熟人被人问起来了，他先说了你的名字。', effects: { trust: -3, eval: -4, slip: 6, evidence: { witness: 6 } } },
        result: '熟人点头答应了。你知道这个人情不是白欠的。',
      },
    ],
  },
  {
    id: 'gray_audit',
    category: 'gray',
    monthRange: [1, 60],
    once: false,
    when: (s) => s.slip >= 75,
    title: '审计组来核账',
    text: '两个戴眼镜的审计人员带着笔记本电脑进了村部，要调三年的账：收入、支出、工程款。德顺叔默默把账本一本一本搬出来，摆满了半张桌子。审计员翻到某一页，抬头问："这笔钱，谁签的字？"',
    actor: 'deshun',
    options: [
      {
        label: '全部配合，需要什么材料都给',
        effects: { trust: -2, eval: -5, slip: -6, exp: { admin: 2 }, setFlags: ['gray_audit:cooperate'] },
        result: '审计查了五天，列出的问题不少，但态度栏上写着"配合"。',
      },
      {
        label: '提前把能自查的问题列出来，主动说明',
        effects: { trust: -1, eval: -3, slip: -8, energy: -1, setFlags: ['gray_audit:selfcheck'] },
        result: '审计员翻到你列的清单时顿了一下，轻轻说："这样很好。"',
      },
      {
        label: '推说账目在整理，请他们改天来',
        effects: { trust: -3, eval: -6, slip: 5 },
        result: '审计员收起电脑，说"那我们通知镇上"。门关上时，德顺叔轻轻叹了口气。',
      },
    ],
  },
  {
    id: 'gray_reporter',
    category: 'gray',
    monthRange: [1, 60],
    once: false,
    when: (s) => s.slip >= 75,
    title: '记者暗访',
    text: '一个背着双肩包的陌生人在村里转了三天，住在兰姐的店里，逢人就聊天，不拿本子。第四天，村群里出现了一条未署名的视频："我们在柳溪村看到的"。视频里是你熟悉的院子，熟悉的人，和一些不该被拍到的细节。',
    actor: 'xiaoman',
    art: 'reporter',
    options: [
      {
        label: '主动回应，发一份情况说明',
        effects: { trust: -3, eval: -4, slip: -4, exp: { admin: 1 }, setFlags: ['gray_reporter:respond'] },
        result: '说明写了一整页，有承认，有解释。网友的评论一半骂一半说"至少敢说"。',
      },
      {
        label: '请小满出面，核实视频里哪些是真的',
        effects: { trust: -2, eval: -3, slip: -2, favor: { boss: -1 } },
        result: '小满说："有一半是真的，一半是误会。"你让她把前半发出去。',
      },
      {
        label: '沉默，等风头过去',
        effects: { trust: -5, eval: -6, slip: 4 },
        result: '视频的播放量一天翻了三倍。村口的人看你的眼神，慢慢变了。',
      },
    ],
  },
  {
    id: 'gray_summon',
    category: 'gray',
    monthRange: [1, 60],
    once: false,
    when: (s) => s.slip >= 75,
    title: '"来镇上谈谈"',
    text: '赵副镇长的电话很客气："村长，明天下午有空吗？来镇上坐坐。"你听出他的语气里，没有往日的熟络。第二天，镇上小会议室的灯很亮，桌上放着一杯没动过的茶，还有一叠整理好的材料。',
    actor: 'zhaofu',
    options: [
      {
        label: '把知道的和做过的，原原本本说一遍',
        effects: { trust: -2, eval: -5, slip: -8, setFlags: ['gray_summon:truth'] },
        result: '你说了一个多小时。对面的人只是写，写完说："回去等通知。"',
      },
      {
        label: '只回答问到的，不多说',
        effects: { trust: -2, eval: -5, slip: -2 },
        result: '问了二十个问题，你答了十七个。出门时，天已经黑了。',
      },
      {
        label: '托词有事，改约时间',
        effects: { eval: -7, trust: -3, slip: 5 },
        result: '对方说"可以"，语气一点没变。第三天，通知书到了村部。',
      },
    ],
  },

  // ---------------- 被调查支线（3 步） ----------------
  {
    id: 'evt_gray_probe_1',
    category: 'gray',
    monthRange: [1, 60],
    when: (s) => s.investigation >= 1,
    title: '调查组进驻（一）：谈话',
    text: '调查组的两个人借用了村部的小会议室，门关着，窗帘拉着。德顺叔被叫去谈了一上午，出来时手里的杯子是空的。轮到你时，对面的人把一个文件夹推过来："先看一下，这里面有没有说错的。"',
    actor: 'deshun',
    options: [
      {
        label: '逐页对，承认确有其事的部分',
        effects: { trust: -2, eval: -4, slip: -5, setFlags: ['evt_gray_probe_1:admit'] },
        result: '你指出了两处错，认下了三处事实。对面的人把笔录推过来，请你签字。',
      },
      {
        label: '只认直接涉及自己的，其余说不清楚',
        effects: { trust: -2, eval: -5, slip: 0, setFlags: ['evt_gray_probe_1:partial'] },
        result: '笔录很薄。对面的人合上本子："后面还有。"',
      },
      {
        label: '否认全部，要求核实证据',
        effects: { trust: -3, eval: -5, slip: 4, setFlags: ['evt_gray_probe_1:deny'] },
        result: '谈话持续了四个小时，没有结论。你出来时，德顺叔还坐在门口等你。',
      },
    ],
  },
  {
    id: 'evt_gray_probe_2',
    category: 'gray',
    monthRange: [1, 60],
    when: (s) => s.investigation >= 2 && s.seen.includes('evt_gray_probe_1'),
    title: '调查组进驻（二）：问到工程和账',
    text: '第二轮，他们把工程的结算单、验收照片和银行流水摆了一桌。老黑也来了，坐在对面，视线不看你。调查员翻到一页，指着一个数字："这里，和你说的不太一样。"墙上的钟走得很慢。',
    actor: 'laohei',
    options: [
      {
        label: '当面核对，该退的钱写明退还',
        effects: { cash: -15000, trust: -2, eval: -3, slip: -10, setFlags: ['evt_gray_probe_2:refund'] },
        result: '你把能说清的说清，不能说清的认下。对面的人只说："继续配合。"',
        hint: '自己出钱，现金流会紧',
      },
      {
        label: '申请复核，让监督小组与德顺叔一起核对',
        effects: { trust: 1, eval: -3, slip: -4, setFlags: ['evt_gray_probe_2:review'] },
        result: '监督小组连看三天账，写了一份评议。调查员留了一份复印件。',
      },
      {
        label: '拖着不表态，等老黑的说法',
        effects: { trust: -3, eval: -5, slip: 4 },
        result: '老黑那边怎么说，你不知道。你只知道自己的手心全是汗。',
      },
    ],
  },
  {
    id: 'evt_gray_probe_3',
    category: 'gray',
    monthRange: [1, 60],
    when: (s) => s.investigation >= 3 && s.seen.includes('evt_gray_probe_2'),
    title: '调查组进驻（三）：结论前',
    text: '最后一次谈话是在晚上。调查员把杯子里的水换了一次，语气平缓："材料我们都看了。你还有什么要补充的？"走廊里没人，只有门外的蝉在叫。你想起了老周说过的话："当村干部，最后拼的是夜里睡不睡得着。"',
    actor: 'zhaofu',
    options: [
      {
        label: '主动坦白，补充没被问到的全部',
        effects: { trust: -3, eval: -6, slip: -20, setFlags: ['confessed', 'evt_gray_probe_3:confess'] },
        result: '你一口气说完。对面的人写了很久，放下笔："这个态度，我们会如实记录。"',
        hint: '走向「金盆洗手」',
      },
      {
        label: '退还全部所得，请求从轻处理',
        effects: { private: -20000, cash: -10000, trust: -2, eval: -5, slip: -15, setFlags: ['evt_gray_probe_3:refund'] },
        result: '清单一栏一栏地划掉。你的私房钱，一分不剩。',
        hint: '花钱，但能保命',
      },
      {
        label: '没有补充，等结论',
        effects: { trust: -3, eval: -6, slip: 3 },
        result: '对面的人点点头："好。"他把笔盖盖上，那声脆响，像是锁上了什么。',
      },
    ],
  },

  // ---------------- 金盆洗手 ----------------
  {
    id: 'evt_gray_confess',
    category: 'gray',
    monthRange: [6, 58],
    when: (s) => s.slip >= 40 && s.private > 0 && !flag(s, 'confessed'),
    title: '夜里睡不着',
    text: '你把抽屉里的钱数了三遍，又放了回去。家里孩子的作业本摊在桌上，你的名字写在家长签名栏。外面下着小雨，德顺叔那句"你自己心里有数"，一遍遍在耳边响。',
    actor: 'chief',
    options: [
      {
        label: '明天去镇上，把事情原原本本说清楚',
        effects: { trust: -3, eval: -8, slip: -25, exp: { admin: 1 }, setFlags: ['confessed', 'evt_gray_confess:report'] },
        result: '你在镇上一坐就是半天。出门时天晴了，你的腿有点软，心倒是松了。',
        hint: '走向「金盆洗手」：受处分，但留在村里',
      },
      {
        label: '把拿的钱悄悄补回村账，先自查',
        effects: { private: -10000, cash: 10000, trust: 1, eval: -2, slip: -12, setFlags: ['evt_gray_confess:repay'] },
        result: '德顺叔在账上多记了一笔"往来款"，什么也没问，只在你走时说了句："好。"',
        hint: '花自己的钱，风声降一截',
      },
      {
        label: '再等等，不一定会出事',
        effects: { slip: 3 },
        result: '你把抽屉锁上，钥匙放进了口袋。钥匙硌着腿，一夜没睡好。',
      },
    ],
  },
  {
    id: 'evt_gray_reform',
    category: 'gray',
    monthRange: [6, 60],
    when: (s) => flag(s, 'confessed') > 0 || flag(s, 'evt_gray_probe_3:confess') > 0,
    title: '处分通报之后',
    text: '处分决定贴在了村公开栏上，只有短短几行字。有人路过时看一眼，有人在背后摇头，也有人在你的门口放了一篮鸡蛋。老周拍了拍你的肩："人做错事不可怕，怕的是不认。接下来，一件一件地干。"',
    actor: 'laozhou',
    options: [
      {
        label: '每月公开账目，主动请村民监督',
        effects: { trust: 4, eval: 2, slip: -8, exp: { admin: 2 }, setFlags: ['open_books', 'supervision', 'evt_gray_reform:open'] },
        result: '陈三公带头进了监督小组。他说："再看你一年。"',
        hint: '从头收拾',
      },
      {
        label: '把剩下的钱都投进村里的小工程',
        effects: { private: -5000, cash: 5000, trust: 3, slip: -4, setFlags: ['evt_gray_reform:invest'] },
        result: '工程款到账后，德顺叔把收据一张张贴在公开栏里。村民慢慢地不再绕着你走了。',
      },
      {
        label: '低头做事，不多解释',
        effects: { trust: 1, slip: -2 },
        result: '你比以前更早到村部，更晚离开。没人说话，但有人开始点头了。',
      },
    ],
  },

  // ---------------- 清官的回报 ----------------
  {
    id: 'evt_gray_clean_review',
    category: 'gray',
    monthRange: [14, 60],
    months: [11, 12],
    when: (s) => s.slip <= 20 && s.eval >= 50 && s.trust >= 55,
    title: '清廉考核点名表扬',
    text: '年底的清廉考核会上，镇上的负责人拿起一页名单："今年，柳溪村账目公开、工程留痕、群众评价好。"他念到你名字时，会场静了一下。赵副镇长在台下鼓掌，掌声比往年响。会后有人悄悄说："这样的村，我们也需要几个。"',
    actor: 'zhaofu',
    art: 'meeting',
    options: [
      {
        label: '感谢，并把功劳归给班子和监督小组',
        effects: { eval: 5, trust: 3, favor: { town: 3 }, slip: -3, setFlags: ['evt_gray_clean_review:team'] },
        result: '你把奖状带回村里，挂在了公开栏旁边。老周看了半晌，点点头。',
        hint: '清官的回报',
      },
      {
        label: '借这份信任，向镇上争取一个项目',
        effects: { eval: 3, cash: 25000, favor: { town: 2 }, energy: -1, setFlags: ['evt_gray_clean_review:project'] },
        result: '赵副镇长思索了片刻，说"会上研究"。三周后，一笔项目款落在了村账上。',
      },
    ],
  },
  {
    id: 'evt_gray_clean_watch',
    category: 'gray',
    monthRange: [8, 60],
    when: (s) => flag(s, 'supervision') > 0 && s.slip <= 30,
    title: '监督小组看账',
    text: '陈三公和林家的林大伯坐在村部，把一年的账一页页翻过去，不问就不说话。你给他们倒了茶，退到门外。一个钟头后陈三公出来，用拐杖点了点地："账是清楚的。"他转身对院里的人说："我们看过了。"',
    actor: 'chensangong',
    art: 'meeting',
    options: [
      {
        label: '请两位在村民大会上报告核账结果',
        effects: { trust: 5, favor: { clan: 3 }, slip: -4, exp: { admin: 2 }, setFlags: ['evt_gray_clean_watch:report'] },
        result: '陈三公站在台上，话说得不多，句句扎实。散会时人们自觉地让开了路。',
        hint: '清官的回报',
      },
      {
        label: '把核账结果贴进公开栏，不开大会',
        effects: { trust: 3, eval: 2, slip: -2 },
        result: '白纸黑字，贴上去时还冒着浆糊的热气。德顺叔看了很久才离开。',
      },
    ],
  },

  // ---------------- 老黑反咬 / 王总先保自己 ----------------
  {
    id: 'evt_gray_laohei_turn',
    category: 'gray',
    monthRange: [8, 60],
    when: (s) => (picked(s, 'evt_road_bid') === 4 || flag(s, 'evt_road_bid:envelope') > 0) && s.slip >= 40,
    title: '老黑反咬一口',
    text: '老黑在镇上的饭局上喝多了，把一件旧事讲给了旁边人听："我给他的，可不止是路。"消息传回村里，兰姐把瓜子磕得噼啪响。老黑隔天来村部，一改往日的热络，双手抱在胸前："哥，我这边也有难处。"',
    actor: 'laohei',
    options: [
      {
        label: '当面说清，不再有任何往来',
        effects: { trust: -2, eval: -2, slip: -3, favor: { boss: -3 }, setFlags: ['evt_gray_laohei_turn:cut'] },
        result: '老黑脸色阴着走了。自此，村里小工程找不到愿意接的包工头，你自己一个人去了现场。',
      },
      {
        label: '请监督小组看一下当年的工程账',
        effects: { trust: 1, eval: -2, slip: -4, exp: { admin: 2 }, setFlags: ['evt_gray_laohei_turn:review'] },
        result: '看完账，监督小组出了一页评议，指出了两处问题，也写了你的补救。',
      },
      {
        label: '再给他一个小活，让他闭嘴',
        gray: true,
        effects: { cash: -10000, slip: 9, evidence: { witness: 6, physical: 4 }, trust: -2, setFlags: ['evt_gray_laohei_turn:hush'] },
        hint: '拿到：老黑暂时不再多嘴；留下：又一份对不上价格的合同；风声 +，他是活的证据',
        delayed: { months: 4, text: '老黑的工程款没给够，他又去了镇上。', effects: { eval: -4, slip: 8, evidence: { witness: 8 } } },
        result: '老黑拍了拍你的肩，笑着说"哥够意思"。你觉得那只手很沉。',
      },
    ],
  },
  {
    id: 'evt_gray_wang_self',
    category: 'gray',
    monthRange: [8, 60],
    when: (s) => (contract(s, 'pig_farm')?.gray || contract(s, 'chemical')?.gray || flag(s, 'evt_inv_pigfarm:fee') > 0 || flag(s, 'evt_inv_chemical:fee') > 0) && s.slip >= 35,
    title: '王总先保自己',
    text: '王总的电话打到了村部座机，语气比以往软："村长，这次出的事，我们公司的法务说，当初的“顾问”协议，是“个人行为”。"你拿着听筒，半天没说出话。窗外，施工队的挖机还在轰鸣，他的名字还挂在村口的牌子上。',
    actor: 'wangzong',
    options: [
      {
        label: '要求公司按合同承担责任，公事公办',
        effects: { trust: 1, eval: -2, slip: -2, favor: { boss: -4 }, setFlags: ['evt_gray_wang_self:formal'] },
        result: '王总沉默了很久，说"那再说"。你知道，从这一天起，公事就是公事了。',
      },
      {
        label: '主动向镇上说明，把顾问费的事讲清楚',
        effects: { private: -15000, trust: -2, eval: -5, slip: -12, setFlags: ['confessed', 'evt_gray_wang_self:explain'] },
        result: '你交出了钱，也说了话。走出镇政府时，你觉得肩上的东西轻了一点。',
        hint: '花钱，但风声会降',
      },
      {
        label: '托人和王总再通个气，统一说法',
        gray: true,
        effects: { slip: 10, evidence: { witness: 6, gossip: 4 }, trust: -2 },
        hint: '拿到：暂时的平静；留下：更多人知道这件事；风声明显上升，王总一旦先开口，你最被动',
        delayed: { months: 3, text: '王总的说法和你的说法对不上，调查员注意到了。', effects: { eval: -5, slip: 8, evidence: { witness: 8, physical: 4 } } },
        result: '电话里的人说了一通客气话，你听出了其中的距离。',
      },
    ],
  },

  // ---------------- 其他灰色后续 ----------------
  {
    id: 'evt_gray_deshun_warn',
    category: 'gray',
    monthRange: [10, 58],
    when: (s) => s.slip >= 60 && s.evidence.physical + s.evidence.witness + s.evidence.gossip >= 25,
    title: '德顺叔的最后一次提醒',
    text: '德顺叔把账本合上，没有像往常那样收起来。"村长，上个月那笔钱，我记在这页了。"他指着一行铅笔字，"我这个人，嘴上不说，但账上得交代。"他的手有点抖，"我不想当那个交代的人。"',
    actor: 'deshun',
    options: [
      {
        label: '请他留着，自己去补上那一笔',
        effects: { private: -8000, cash: 8000, trust: 1, slip: -10, setFlags: ['evt_gray_deshun_warn:repay'] },
        result: '你补上了钱，德顺叔把那页的铅笔字轻轻擦掉。他没抬头："下次别了。"',
        hint: '花钱，保住了老会计',
      },
      {
        label: '请他写一份说明，让监督小组一起看',
        effects: { trust: 2, eval: -2, slip: -4, setFlags: ['evt_gray_deshun_warn:disclose'] },
        result: '说明写了两页，字迹工整。陈三公读完，只说了三个字："知道了。"',
      },
      {
        label: '劝他"账上就这样吧"',
        gray: true,
        effects: { slip: 8, trust: -2, evidence: { witness: 8 }, favor: { clan: -2 } },
        hint: '拿到：德顺叔暂时不说；留下：他知道你要他不说；风声 +，老人心里越来越难受',
        delayed: { months: 3, text: '德顺叔向镇上递了辞呈，附了一页没有署名的对账单。', effects: { trust: -4, eval: -4, slip: 8, evidence: { physical: 6 } } },
        result: '德顺叔看了你很久，把账本抱在胸口，点点头。那个点头，不知道算同意，还是失望。',
      },
    ],
  },
];
