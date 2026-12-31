import type { FamilyDef, HouseLevel, RequestKind, Zone } from '../engine/types';

// 柳溪村 35 户。home 为 3x3 民居左上角格，坐标须落在 map.ts 的 yard 地块上（tests/data-world.test.ts 校验）。
// 东头老街 east（x>=23, 7<=y<=23）／西头新村 west／南边农田 south（y>=24）／北坡 north（y<=6）。
// 关系 relations：对其他户 id 或关键人物 id，-2 世仇 … +2 至亲。

const look = (skin: number, hair: number, shirt: number, old: boolean, female: boolean) => ({ skin, hair, shirt, old, female });

interface Row {
  id: string;
  name: string;
  zone: Zone;
  members: number;
  labor: number;
  landMu: number;
  house: HouseLevel;
  income: number;
  mood: number;
  traits: string[];
  requests: RequestKind[];
  relations: Record<string, number>;
  story: string;
  epilogue: [string, string, string];
  home: [number, number];
  look: FamilyDef['look'];
}

const rows: Row[] = [
  {
    id: 'chen_laoer', name: '陈老二', zone: 'east', members: 5, labor: 2, landMu: 8.5, house: 1, income: 42000, mood: 52,
    traits: ['爱占小便宜', '怕事'], requests: ['canal', 'road', 'school'],
    relations: { chensangong: 2, lin_da: -2, chen_dagen: 1 },
    story: '陈老二四十八岁，老婆在镇上食品厂上班，两个孩子读书，家里还有七十多岁的老娘。他家的田埂和林大壮家挨着，三年前为一道水沟闹翻，至今碰面不说话。胆子小，凡事先看陈三公的脸色，占点小便宜的事却从不落下。',
    epilogue: ['五年后，陈老二家门口的水渠通了。他在祠堂前给林大壮递了根烟，两家的娃一起去村小上学。', '陈老二还是老样子，地界的事没再闹，也没人提。老娘走的那天，全村人都来了。', '水渠一直没通，陈老二把这笔账记在村长头上，逢人就说一句“当初答应过的”。'],
    home: [33, 12], look: look(2, 1, 2, false, false),
  },
  {
    id: 'chen_dagen', name: '陈大根', zone: 'east', members: 4, labor: 2, landMu: 12, house: 2, income: 58000, mood: 55,
    traits: ['要面子', '爱管闲事'], requests: ['homestead', 'road', 'dispute'],
    relations: { chensangong: 2, chen_laoer: 1, lin_da: -1, zhang_shu: 1 },
    story: '陈大根五十六岁，陈三公的堂侄，做过多年生产队会计，村里谁家的账他都能掰扯两句。儿子二十七岁订了亲，女方要求婚前盖好新房，他正四处打听宅基地。在祠堂议事时他总坐前排。',
    epilogue: ['五年后，陈大根的儿子在新批的宅基地上办了婚礼，他在席上敬了村长三杯。', '陈大根的新房拖到第四年才盖起来，婚事也推迟了，他嘴上说没事，见了村长总要提一句。', '宅基地的事一直没着落，亲家退了亲。陈大根在祠堂里公开说村长“不顾宗亲”。'],
    home: [37, 12], look: look(2, 2, 1, false, false),
  },
  {
    id: 'chen_shuifa', name: '陈水发', zone: 'east', members: 2, labor: 1, landMu: 5, house: 0, income: 18000, mood: 44,
    traits: ['倔', '节省'], requests: ['medical', 'care', 'light'],
    relations: { chensangong: 1, chen_xiuzhi: 1, deshun: 1 },
    story: '陈水发六十二岁，和老伴守着一栋土坯老屋，儿子在外省工地打工，一年回来一趟。去年老伴摔了一跤，花掉了家里小半年积蓄，他舍不得翻修房子，也舍不得装灯。夜里巷子黑，他摸着墙走了三十年。',
    epilogue: ['五年后，巷口的路灯亮了，陈水发的老屋刷了白灰。老伴在灯下择菜，说“这下不怕摔了”。', '陈水发的老屋还是老屋，但老伴的药有人报销了。他在门口晒太阳，说“够用了”。', '老伴那次摔跤后落下了病根，家里的积蓄见了底。他在村部门口蹲了一下午，什么也没说。'],
    home: [41, 8], look: look(2, 4, 0, true, false),
  },
  {
    id: 'chen_guiying', name: '陈桂英', zone: 'east', members: 3, labor: 2, landMu: 6, house: 1, income: 31000, mood: 58,
    traits: ['要强', '能干', '嘴硬'], requests: ['job', 'homestead', 'business'],
    relations: { qishen: 2, lanjie: 1, chen_ermao: -1 },
    story: '陈桂英五十四岁，十年前丈夫出了意外，她一个人拉扯大一儿一女，儿子现在县里开货车。她手脚麻利，腌的酸菜在镇上有回头客，一直想把这门手艺做成个小买卖。有人劝她改嫁，她说“我自己的日子自己过”。',
    epilogue: ['五年后，桂英酸菜有了自己的牌子，摆进了村里的快递点。她雇了两个邻居，月底算工钱时手不抖。', '桂英的酸菜摊子在老街口摆着，日子不好不坏。她给七婶送饭，一送就是几年。', '她想做买卖，场地和手续一直没批下来。酸菜坛子在院里晒了一年又一年，她不再提这事了。'],
    home: [41, 12], look: look(1, 1, 3, false, true),
  },
  {
    id: 'chen_ermao', name: '陈二毛', zone: 'east', members: 4, labor: 2, landMu: 6, house: 1, income: 52000, mood: 50,
    traits: ['好赌', '讲义气'], requests: ['dispute', 'road', 'business'],
    relations: { laohei: 2, zhang_hu: 1, chen_guiying: -1, lanjie: 1 },
    story: '陈二毛三十八岁，开一辆三轮车给人拉货，老婆在家带两个孩子。他讲义气，朋友借钱从不推，晚上爱在老街口的牌桌上坐着。老赖是他的牌友，老黑是他的“大哥”。',
    epilogue: ['五年后，陈二毛戒了牌桌，用攒的钱买了辆小货车，跑起了村里的快递。老婆说他像换了个人。', '陈二毛的三轮车还在跑，牌桌也还在，只是输赢小了。村里谁搬家还是找他。', '陈二毛欠了一屁股牌桌债，老婆带孩子回了娘家。三轮车抵给了债主。'],
    home: [45, 12], look: look(2, 0, 4, false, false),
  },
  {
    id: 'chen_xiuzhi', name: '陈秀芝', zone: 'east', members: 2, labor: 1, landMu: 3, house: 0, income: 16000, mood: 46,
    traits: ['慈', '爱念叨'], requests: ['school', 'dibao', 'care'],
    relations: { chen_shuifa: 1, qishen: 1, lilaoshi: 2 },
    story: '陈秀芝六十六岁，儿子儿媳在广东打工，留下九岁的孙子跟着她。孩子每天走二十分钟去村小，下雨天她撑伞接送。她身体不太好，却总说“我这点小毛病不碍事”。',
    epilogue: ['五年后，孙子考进了县中学，走的那天秀芝站在村口挥了很久的手。村小的课桌换了新的，是她捐的第一笔钱。', '孙子读完了村小，去了镇上寄宿。秀芝一个人在家，院里多了只猫。', '村小撤了一个年级，孙子被迫去镇上。秀芝每周坐三轮车去看孩子，路上颠得直咳嗽。'],
    home: [45, 8], look: look(1, 5, 2, true, true),
  },
  {
    id: 'chen_youcai', name: '陈有财', zone: 'west', members: 5, labor: 3, landMu: 15, house: 2, income: 86000, mood: 60,
    traits: ['精明', '爱显摆'], requests: ['homestead', 'business', 'light'],
    relations: { li_fugui: 1, chensangong: 1, akai: -1, zhang_hu: 0 },
    story: '陈有财四十四岁，搬到西头新村盖了二层楼，开小货车卖农资，还养了几十头猪。他的新房比老街的祠堂还气派，逢年过节爱请人上家里吃饭。他最近想在省道边再批一块地，开个农资门店。',
    epilogue: ['五年后，陈有财的农资店开在了村口，他当上了村民代表。过年时给全村老人送了对联。', '陈有财的生意有起有落，二层楼装了空调。他说“做人要往前看”。', '门店的地没批下来，他转头去了镇上开店，西头新村的房子常年锁着。'],
    home: [18, 16], look: look(2, 1, 5, false, false),
  },
  {
    id: 'chen_jinbao', name: '陈金宝', zone: 'west', members: 3, labor: 2, landMu: 3, house: 1, income: 48000, mood: 56,
    traits: ['爱面子', '手机不离手'], requests: ['homestead', 'road', 'job'],
    relations: { akai: 1, wang_xiaolong: 1, chen_dagen: -1 },
    story: '陈金宝二十九岁，在县城开了个修车铺，周末才回村。媳妇刚生了孩子，三口人挤在父母的老屋里，他想申请一块宅基地盖新房。他刷短视频比谁都勤，村里的大事小事，最先在他的朋友圈里出现。',
    epilogue: ['五年后，金宝在西头新村盖了两层小楼，孩子在院里骑小车。他在直播间里常常提到村里的路。', '金宝的新房盖了一半，贷款压得喘不过气。他说再熬两年就好了。', '宅基地没批下来，金宝带着媳妇孩子去了县城租房，只在清明回村。'],
    home: [2, 8], look: look(2, 0, 3, false, false),
  },
  {
    id: 'lin_da', name: '林大壮', zone: 'east', members: 5, labor: 3, landMu: 11, house: 2, income: 64000, mood: 48,
    traits: ['脾气冲', '护短', '重义'], requests: ['dispute', 'canal', 'road'],
    relations: { chen_laoer: -2, chen_dagen: -1, lin_ermei: 1, lin_shan: 2, laohei: -1 },
    story: '林大壮五十二岁，林姓的当家人，年轻时在县里当过装卸工，身板壮实嗓门大。他和陈老二的地界官司拖了三年，谁劝都不听。可谁家有难，他又是第一个扛着锄头赶过来的。',
    epilogue: ['五年后，林大壮和陈老二在祠堂前合了影，两家的水渠接在了一起。他嗓门还是大，笑起来更大。', '林大壮的脾气收了不少，水沟的事不再提，只是在选举时仍给自家人投票。', '地界的事越闹越大，林大壮挨了处分，儿子被拖累。他站在自家田埂上，一站就是半天。'],
    home: [29, 12], look: look(3, 0, 1, false, false),
  },
  {
    id: 'lin_ermei', name: '林二妹', zone: 'west', members: 2, labor: 1, landMu: 2, house: 1, income: 36000, mood: 54,
    traits: ['泼辣', '仗义', '精打细算'], requests: ['business', 'school', 'light'],
    relations: { lanjie: 1, lin_da: 1, laolai: -1 },
    story: '林二妹四十一岁，离异后带着十四岁的女儿过日子，在西头路口摆早点摊，包子馒头卖得又快又好。她嘴快心善，村里小孩上学没钱买早点，她经常塞一个包子。她的愿望是把摊子搬进一间有门有窗的铺子。',
    epilogue: ['五年后，二妹的小店开在了广场边，早点摊变成了“二妹包子铺”。女儿考上了县高中，她把奖状贴了满墙。', '二妹的摊子还在路口，生意稳稳当当。她说“不求大富，求个踏实”。', '二妹的摊位被城管赶了两回，铺子没批下来，她女儿初中毕业就出去打工了。'],
    home: [10, 21], look: look(1, 1, 0, false, true),
  },
  {
    id: 'lin_shan', name: '林山', zone: 'south', members: 3, labor: 2, landMu: 20, house: 1, income: 56000, mood: 58,
    traits: ['实干', '话少'], requests: ['canal', 'business', 'road'],
    relations: { lin_da: 2, huang_bo: 1, zhao_dongsheng: 1 },
    story: '林山三十五岁，退伍回村后承包了二十亩水田，种稻养鸭，是村里最肯下力气的年轻人。他话不多，却是第一个把每亩产量写在墙上的人。田边的水渠年年漏水，他一直在想办法。',
    epilogue: ['五年后，林山的稻鸭米上了县里的展销会，他把二十亩扩到了四十亩，还带了两个徒弟。', '林山的稻子年年丰收，价格不好不坏。他在田埂上盖了个小棚，说“守着心里踏实”。', '水渠年年漏，一次春旱让他的稻苗减产一半。他说“再试一年”，这一年却迟迟没来。'],
    home: [2, 25], look: look(3, 0, 2, false, false),
  },
  {
    id: 'lin_qiaoyun', name: '林巧云', zone: 'west', members: 3, labor: 1, landMu: 1, house: 1, income: 29000, mood: 53,
    traits: ['内向', '细心'], requests: ['school', 'job', 'business'],
    relations: { lin_ermei: 1, liu_yan: 1, lilaoshi: 1 },
    story: '林巧云二十七岁，丈夫在深圳打工，她回村照顾婆婆和四岁的儿子。她会剪纸、会缝纫，想在家门口找一份能带孩子的活。村里没有幼儿园，孩子一到上学年纪就只能去镇上。',
    epilogue: ['五年后，村里的幼儿园开了，巧云成了保育员，儿子在她的班上。她的剪纸被挂进了村史馆。', '巧云在家带孩子，接点缝纫活，丈夫每年回来两次。日子不宽裕，但安稳。', '孩子没上成村里的幼儿园，巧云带着他去了深圳。婆婆一个人留在村里。'],
    home: [6, 8], look: look(1, 1, 4, false, true),
  },
  {
    id: 'zhang_shu', name: '张叔', zone: 'east', members: 3, labor: 2, landMu: 9, house: 1, income: 36000, mood: 47,
    traits: ['老实', '认死理', '爱唠叨'], requests: ['homestead', 'canal', 'medical'],
    relations: { chen_dagen: 1, deshun: 1, zhang_hu: 1, laohei: -1 },
    story: '张叔六十岁，种了一辈子地，他家最好的三亩水田就在新路规划线上，他不是不让占，是怕补偿不够儿子娶媳妇。三十二岁的儿子还没成家，他看别人家一栋栋盖新房，心里发急。他说话慢，认定的事九头牛拉不回。',
    epilogue: ['五年后，张叔的儿子娶了媳妇，新房盖在新批的宅基地上。他在院里摆了六桌，让村长坐了上座。', '张叔那三亩水田最后补偿了，不多也不少。他仍在田埂上走一圈，说“心里有个数”。', '补偿款的事拖了两年，张叔写了三封信。儿子的婚事黄了，他不再下地。'],
    home: [37, 16], look: look(2, 4, 0, true, false),
  },
  {
    id: 'zhang_hu', name: '张虎', zone: 'west', members: 3, labor: 2, landMu: 0, house: 2, income: 90000, mood: 57,
    traits: ['讲义气', '脾气爆'], requests: ['business', 'dispute', 'road'],
    relations: { laohei: 2, chen_ermao: 1, lin_da: -1, zhang_shu: 1 },
    story: '张虎三十四岁，开着一台挖掘机在附近几个村接活，是老黑的“铁杆兄弟”，一年收入比种地的邻居高出一大截。他不种地，把承包地转给了族叔。他最烦的是路不好走，修路时他总能第一个到场。',
    epilogue: ['五年后，张虎的挖掘机成了村里的“公家车”，修渠清淤都先找他。他脾气小了些，说“老婆孩子在看着”。', '张虎的活不缺，路修得好不好他都能挣钱。他说“村里平平安安就行”。', '张虎因为工程款跟人起了冲突，被拘了几天。出来后挖掘机卖了，他去了外地。'],
    home: [6, 21], look: look(3, 0, 4, false, false),
  },
  {
    id: 'zhang_lanfang', name: '张兰芳', zone: 'south', members: 4, labor: 2, landMu: 5, house: 1, income: 40000, mood: 59,
    traits: ['热心', '大嗓门'], requests: ['light', 'care', 'job'],
    relations: { qishen: 2, lanjie: 2, chen_guiying: 1, wang_cuihua: 1 },
    story: '张兰芳四十五岁，做了多年村里的妇女主任，红白喜事少不了她张罗。丈夫在砖窑打零工，两个女儿都在镇上读书。她是村里的大喇叭，谁家有难处她先知道，也是她把难处带到村部来。',
    epilogue: ['五年后，兰芳的“妇女之家”在村部挂了牌，老人们每周来一次。她说“能听谁说话，就是福气”。', '兰芳还是村里的热心人，红白事照旧是她张罗。她的两个女儿都读了大专。', '村里的活动越来越少，兰芳的大嗓门没人叫了。她说自己“成了没人用的喇叭”。'],
    home: [10, 25], look: look(1, 1, 3, false, true),
  },
  {
    id: 'wang_tiezhu', name: '王铁柱', zone: 'east', members: 5, labor: 2, landMu: 10, house: 1, income: 38000, mood: 49,
    traits: ['老实巴交', '孝顺'], requests: ['care', 'medical', 'dibao'],
    relations: { qishen: 1, zhang_shu: 1, he_wenhua: 1 },
    story: '王铁柱五十岁，家里老母亲八十二岁卧床，媳妇照顾老人不能出门，两个儿子在外读书。种十亩地，一年到头也就刚够吃药和学费。他不爱求人，村里评低保那年，他在村部门口转了三圈，终究没开口。',
    epilogue: ['五年后，铁柱的老母亲在养老食堂吃上了热饭，他把一袋新米放在了村部门口。媳妇终于能出门走走了。', '老母亲走得很安详，铁柱在灵前磕了三个头。他说“尽力了，不遗憾”。', '老母亲去世时家里已经负债，铁柱欠了三万多的药费。他不说，村里人也都知道。'],
    home: [41, 16], look: look(2, 4, 1, false, false),
  },
  {
    id: 'wang_cuihua', name: '王翠花', zone: 'east', members: 4, labor: 1, landMu: 7, house: 1, income: 33000, mood: 51,
    traits: ['勤快', '爱攀比'], requests: ['school', 'job', 'light'],
    relations: { zhang_lanfang: 1, lin_ermei: -1, chen_youcai: -1, li_mei: 1 },
    story: '王翠花三十八岁，丈夫在广东电子厂，她留守带两个孩子和婆婆，还种七亩地。邻居家盖了二层楼，她心里不是滋味，口头上说“人比人气死人”，手上活却一点没少。她盼着村里有份公益岗，一个月六百也好。',
    epilogue: ['五年后，翠花当上了村里的保洁员，每个月六百块让她腰杆直了些。孩子的作业本是新的，她很满意。', '翠花的日子没有大变化，丈夫去年回了县里，一家人总算团圆。', '公益岗的名额被别人拿了，翠花在群里发了好几次牢骚。她开始怀疑村里的名单是不是公平的。'],
    home: [29, 21], look: look(1, 1, 5, false, true),
  },
  {
    id: 'wang_xiaolong', name: '王小龙', zone: 'south', members: 1, labor: 1, landMu: 0, house: 1, income: 30000, mood: 45,
    traits: ['懒散', '机灵', '爱玩'], requests: ['job', 'business', 'homestead'],
    relations: { akai: 1, chen_jinbao: 1, laolai: 1, laozhou: -1 },
    story: '王小龙二十四岁，单身，一个人住在父母留下的老屋里，父母去外地带孙子了。他送过外卖，打过零工，现在靠给网店打包挣点钱。他脑子活，就是坐不住，村里老人叫他“不务正业”，阿凯却说他是块料。',
    epilogue: ['五年后，小龙跟着阿凯做了直播，成了“柳溪好物”的镜头担当。他买了辆电动车，说“要攒钱娶媳妇了”。', '小龙还是打零工，换了几份工作。他说“不急”，母亲在电话里催他成家。', '小龙没抓住机会，被拖到三十岁还没个稳定工作。他在老屋里睡到中午，没人管他。'],
    home: [14, 25], look: look(2, 0, 3, false, false),
  },
  {
    id: 'li_fugui', name: '李富贵', zone: 'west', members: 5, labor: 3, landMu: 4, house: 3, income: 150000, mood: 62,
    traits: ['精明', '爱炫耀', '好面子'], requests: ['homestead', 'business', 'road'],
    relations: { chen_youcai: 1, laohei: 1, lanjie: -1, laozhou: 0, wangzong: 1 },
    story: '李富贵五十五岁，开着一家沙石料场，是村里公认的有钱人，盖了村里唯一的小洋楼。他请客从不手软，但谁也说不准他的钱从哪来、到哪去。村里想办的事要用到他的车和料时，他总是“顺手帮个忙”，也总记得提醒别人欠他个人情。',
    epilogue: ['五年后，李富贵的料场拿到了村道的活，他在村口立了块“捐资助学”的碑。名声和实惠，他都有了。', '李富贵的生意起起落落，小洋楼依旧气派。他在村里没有敌人，也没有真朋友。', '料场因为环保问题被查，小洋楼门口贴了封条。他躲到外地，村里的闲话传了半年。'],
    home: [18, 21], look: look(2, 2, 5, false, false),
  },
  {
    id: 'li_mei', name: '李梅', zone: 'east', members: 3, labor: 1, landMu: 2, house: 0, income: 28000, mood: 48,
    traits: ['要强', '敏感'], requests: ['dibao', 'school', 'job'],
    relations: { wang_cuihua: 1, qishen: 1, lilaoshi: 1 },
    story: '李梅三十一岁，丈夫三年前走了，她带着七岁的儿子和六十二岁的母亲住在老街旧屋里。白天在镇上超市理货，晚上回来给儿子辅导作业。她不愿意被人说“靠村里”，却常常在月底发愁。',
    epilogue: ['五年后，李梅在村里的快递点做了站长，儿子成绩排全班第三。她笑着说“日子在往上走”。', '李梅一直在镇上做工，儿子读到了初中。她不再提丈夫，也不再提苦。', '李梅的低保名额被别人顶了，她没闹，只是搬去了镇上。老屋的门锁生了锈。'],
    home: [33, 21], look: look(1, 1, 0, false, true),
  },
  {
    id: 'li_laogen', name: '李老根', zone: 'east', members: 1, labor: 0, landMu: 1.5, house: 0, income: 6500, mood: 40,
    traits: ['沉默', '固执'], requests: ['dibao', 'care', 'medical'],
    relations: { qishen: 1, chen_shuifa: 1, deshun: 1 },
    story: '李老根七十一岁，老伴前年过世，儿子在广东，只在过年寄钱回来。他住在老街最里头的土坯房里，一日两餐，一天说不上三句话。有时他站在村口老槐树下，能一直看着省道上的车。',
    epilogue: ['五年后，老根每天中午去养老食堂吃饭，给隔壁小孩剥糖。他说“有人说话，饭才香”。', '老根熬过了一个又一个冬天，儿子终于回了趟家，待了三天。', '老根一个人在屋里走了，过了两天才被邻居发现。村里的白事办得很简单。'],
    home: [25, 12], look: look(2, 5, 0, true, false),
  },
  {
    id: 'zhao_dongsheng', name: '赵东升', zone: 'east', members: 4, labor: 2, landMu: 12, house: 2, income: 61000, mood: 55,
    traits: ['有想法', '爱较真'], requests: ['business', 'canal', 'dispute'],
    relations: { lin_shan: 1, huang_bo: 1, chen_laoer: 0, laohei: -2 },
    story: '赵东升四十七岁，养了五十头猪，是村里少数敢跟王总叫板的人，他知道养猪的臭味有多难缠。他对村里的账目比谁都敏感，开会时总会问一句“钱从哪来”。他不信老黑的报价，也不太信村干部。',
    epilogue: ['五年后，赵东升当上了村民监督小组的组长，账目公开栏他每月都来看。他的猪场装了沼气池，邻居没再投诉。', '赵东升的猪场不大不小，价格好坏他都认。开会时他依旧爱问一句“钱从哪来”。', '赵东升因为举报老黑被穿小鞋，猪场的路被人挖断。他气得三天没出门。'],
    home: [25, 21], look: look(2, 0, 1, false, false),
  },
  {
    id: 'zhao_juan', name: '赵娟', zone: 'west', members: 3, labor: 2, landMu: 2, house: 2, income: 56000, mood: 63,
    traits: ['开朗', '爱学新东西'], requests: ['business', 'school', 'light'],
    relations: { akai: 2, lin_ermei: 1, lanjie: 1, wang_xiaolong: 0 },
    story: '赵娟三十三岁，在阿凯的网店做客服兼包装，丈夫在县城工厂。她会拍视频、会写文案，女儿六岁，每天放学在网店里写作业。她觉得自己还能干点更大的事。',
    epilogue: ['五年后，赵娟成了直播间的主力，粉丝上万。女儿在县城读重点小学，她笑着说“当初没白熬夜”。', '赵娟的网店生意稳定，她说“慢慢来，不急”。', '直播间没建起来，赵娟只能在手机上拍，收入有限。她开始考虑去县城找工作。'],
    home: [2, 16], look: look(1, 1, 4, false, true),
  },
  {
    id: 'liu_changshun', name: '刘长顺', zone: 'east', members: 4, labor: 2, landMu: 10, house: 1, income: 41000, mood: 56,
    traits: ['老好人', '和稀泥'], requests: ['road', 'canal', 'dispute'],
    relations: { laozhou: 2, chen_laoer: 1, lin_da: 1, chensangong: 1 },
    story: '刘长顺五十八岁，当了二十年的村民小组长，谁跟谁有疙瘩他都清楚，谁家有事他都愿意去说和。他最大的本事是“和稀泥”，最大的毛病也是。老周的话他全听，你的话他也点头，但点不点头他自己说了算。',
    epilogue: ['五年后，长顺成了村里的调解员，“刘叔说和”成了祠堂前的一景。他的和稀泥，居然真的化解了三桩老账。', '长顺还是那个老好人，小组长做到了退休。他说“人活着，不就是图个太平”。', '长顺和稀泥的毛病被人抓住，闹出一场误会。他在小组长的位置上坐不住了，主动请辞。'],
    home: [33, 16], look: look(2, 4, 2, true, false),
  },
  {
    id: 'liu_yan', name: '刘燕', zone: 'south', members: 4, labor: 2, landMu: 4, house: 2, income: 74000, mood: 64,
    traits: ['干练', '讲究'], requests: ['school', 'light', 'care'],
    relations: { lilaoshi: 1, lin_qiaoyun: 1, zhang_lanfang: 1 },
    story: '刘燕三十六岁，在镇卫生院当护士，丈夫跑运输，两个孩子在村小读书。她对村里卫生室的药品和设备很在意，也常常义务给老人量血压。她最担心的是，村小要是撤了，孩子的路就长了。',
    epilogue: ['五年后，卫生室有了新设备，刘燕每周两天来坐诊。她说“这是我该做的”。', '刘燕一家过得平稳，孩子读完了村小。卫生室一直没大变化，她还是义务量血压。', '村小撤并，孩子们被迫去镇上。刘燕每天早上五点起床送孩子，渐渐有了怨言。'],
    home: [18, 25], look: look(1, 1, 3, false, true),
  },
  {
    id: 'huang_bo', name: '黄波', zone: 'south', members: 4, labor: 2, landMu: 25, house: 2, income: 78000, mood: 56,
    traits: ['肯干', '犟', '不信人'], requests: ['canal', 'business', 'road'],
    relations: { lin_shan: 1, zhao_dongsheng: 1, wangzong: -1, laohei: -1 },
    story: '黄波四十一岁，承包了二十五亩果园，种的是桃和梨，品相好却总被收购商压价。他对“公司”两个字有心理阴影，三年前被一家公司骗过预付款。他想联合几户做合作社，又怕大家各打各的算盘。',
    epilogue: ['五年后，黄波的果品合作社有了二十户社员，水果直接进了县城的超市。他说“信人不如信合同”。', '黄波的果园稳定，收入不比以前多也不少。他的犟脾气还是老样子。', '果园遭了霜，没有合作社兜底，黄波赔了大半年的收入。他说“再不信谁了”。'],
    home: [6, 25], look: look(2, 0, 2, false, false),
  },
  {
    id: 'huang_sinian', name: '黄思年', zone: 'east', members: 2, labor: 0, landMu: 4, house: 1, income: 22000, mood: 55,
    traits: ['手艺人', '清高', '爱读书'], requests: ['care', 'medical', 'light'],
    relations: { chensangong: 2, deshun: 2, lilaoshi: 1, laolai: -1 },
    story: '黄思年六十六岁，村里最后一个木匠，会做斗拱、会刻花窗，祠堂的门窗大半出自他手。老伴常年吃药，儿子在外地做设计。他不爱求人，却愿意把手艺传给愿学的孩子，可惜没人来学。',
    epilogue: ['五年后，黄思年在村史馆开了木工课，三个孩子跟着他刨木头。他说“手艺有人接，我可以闭眼了”。', '黄思年依旧每天在院里刨木头，老伴的病稳住了。他说“活到老，干到老”。', '木工手艺没人传，黄思年的工具箱落满了灰。老伴走后，他几个月没出门。'],
    home: [25, 16], look: look(2, 5, 1, true, false),
  },
  {
    id: 'he_wenhua', name: '何文化', zone: 'east', members: 4, labor: 2, landMu: 3, house: 1, income: 35000, mood: 54,
    traits: ['能说会道', '爱面子'], requests: ['dispute', 'dibao', 'road'],
    relations: { chensangong: 2, laozhou: 1, deshun: 0, wang_tiezhu: 1 },
    story: '何文化四十四岁，名字是爷爷起的，其实只读到初中。他嗓门亮，记性好，红白喜事的司仪非他莫属，春联也是他写。大家叫他“村里的文化人”，他也乐意被这样叫，只是日子过得紧巴。',
    epilogue: ['五年后，何文化的“柳溪村晚”主持得有声有色，县电视台还拍了他。他说“终于有个舞台了”。', '何文化继续做他的司仪，红白喜事一场不落。生活不富裕，他很乐呵。', '村晚没办起来，他的“才能”没了用武之地。他渐渐沉默，爱上了喝酒。'],
    home: [29, 16], look: look(2, 1, 2, false, false),
  },
  {
    id: 'zhou_xiaoqin', name: '周小琴', zone: 'west', members: 3, labor: 1, landMu: 2, house: 1, income: 26000, mood: 50,
    traits: ['内向', '要强'], requests: ['school', 'job', 'care'],
    relations: { lin_qiaoyun: 1, zhang_lanfang: 1, lanjie: 1 },
    story: '周小琴二十九岁，三年前从外省嫁过来，丈夫在外打工，她留在家里照顾婆婆和五岁的儿子。村里的话她听不太懂，邻居常常议论她“不合群”。她想找份活干，让婆婆和邻居看看自己的本事。',
    epilogue: ['五年后，小琴在村里的幼儿园当了老师，邻居们都叫她“周老师”。她终于有了自己的名字。', '小琴学会了讲本地话，也交了几个朋友。婆婆的态度软了些。', '小琴一直没找到活，婆媳矛盾越来越深。年底她带着孩子回了娘家。'],
    home: [14, 21], look: look(1, 0, 4, false, true),
  },
  {
    id: 'sun_laosi', name: '孙老四', zone: 'south', members: 3, labor: 1, landMu: 8, house: 0, income: 34000, mood: 49,
    traits: ['倔', '爱喝酒'], requests: ['canal', 'dispute', 'dibao'],
    relations: { laohei: 1, chen_ermao: 1, zhao_dongsheng: -1, deshun: -1 },
    story: '孙老四五十三岁，替村里守了二十年的鱼塘，住在塘边的老屋里，一年收入全靠鱼塘发包的那点份子钱。他爱喝酒，逢人就说“这塘是我的命”。鱼塘清淤的事他念叨了五年，每次说完都是一杯酒。',
    epilogue: ['五年后，鱼塘提质完工，老四当上了钓鱼园的看塘人，每月有了固定工资。他戒了酒，对着塘面笑。', '老四的鱼塘仍旧守着，有一年好一年坏。他说“守着就有指望”。', '鱼塘一直没清淤，水质越来越差，鱼死了一大片。老四喝了一夜的酒，第二天不见了人影。'],
    home: [34, 25], look: look(2, 4, 0, true, false),
  },
  {
    id: 'qishen', name: '七婶', zone: 'east', members: 1, labor: 0, landMu: 3, house: 0, income: 9000, mood: 42,
    traits: ['爱干净', '倔强', '怕给人添麻烦'], requests: ['care', 'light', 'medical'],
    relations: { chen_guiying: 2, zhang_lanfang: 2, lanjie: 1, chensangong: 1, laolai: -1 },
    story: '七婶七十八岁，独居在老街头那间青砖瓦房里，儿子在外地，一年寄两回钱，一回信。她每天扫三遍院子，把灶台擦得发亮。她怕给人添麻烦，灯坏了宁可摸黑也不开口。',
    epilogue: ['五年后，七婶每天中午准时出现在养老食堂，坐在靠窗的位子。她的院子还是扫得干干净净，晚上门口的路灯亮着。', '七婶挺过了一场肺炎，儿子回来住了半个月。她说“有人记得我，就够了”。', '七婶在一个雨夜摔倒，第二天才被送医。她在医院躺了三个月，再也没回过老屋。'],
    home: [25, 8], look: look(1, 5, 2, true, true),
  },
  {
    id: 'laolai', name: '赖永福', zone: 'north', members: 2, labor: 1, landMu: 3, house: 0, income: 9500, mood: 48,
    traits: ['嘴甜', '手懒', '会闹'], requests: ['dibao', 'job', 'medical'],
    relations: { chen_ermao: 1, wang_xiaolong: 1, qishen: -1, lin_ermei: -1, laozhou: -1 },
    story: '大家叫他老赖，赖永福四十六岁，住北坡旧窑厂边的破屋里，和七十岁的老娘一起过。他嘴巴甜，见人就夸“村长您真是好人”，可地里的草比苗高。低保评议时他是第一个站出来说话的，也是第一个在没批下时闹到村部的。',
    epilogue: ['五年后，老赖当上了公益岗护林员，每天扛着铁锹上山。他嘴上还是甜，手上却真有了活。老娘说“终于像个人了”。', '老赖的低保一直领着，日子没好也没坏。他仍在村部门口说着好听话。', '老赖因为低保名额的事把村部闹得鸡飞狗跳，还上了网。他的名字成了村里的反面教材。'],
    home: [24, 3], look: look(2, 0, 0, false, false),
  },
  {
    id: 'akai', name: '许凯', zone: 'west', members: 3, labor: 3, landMu: 2, house: 2, income: 85000, mood: 66,
    traits: ['敢闯', '嘴快', '爱折腾'], requests: ['business', 'road', 'light'],
    relations: { zhao_juan: 2, wang_xiaolong: 1, chen_jinbao: 1, laozhou: -1, deshun: 0, lanjie: 1 },
    story: '大家都叫他阿凯，许凯二十八岁，从深圳回来做农产品电商，在老家院子里搭了个“直播间”。他跟爸妈住一起，两位老人觉得“折腾”，却也偷偷给他看货。他缺的是冷库、快递点和一条像样的路。',
    epilogue: ['五年后，阿凯的冷库成了村里的“钱袋子”，直播间的灯每晚亮到十一点。他买了辆皮卡，爸妈说“折腾得值”。', '阿凯的店不大不小，生意起起伏伏。他说“电商这条路，没有稳的”。', '冷库烂尾，阿凯背了一身债。他收拾行李回了深圳，院里的直播间落了灰。'],
    home: [2, 21], look: look(2, 0, 4, false, false),
  },
  {
    id: 'lanjie', name: '兰姐', zone: 'west', members: 4, labor: 2, landMu: 1, house: 2, income: 68000, mood: 62,
    traits: ['消息灵通', '嘴严', '热心'], requests: ['light', 'road', 'business'],
    relations: { qishen: 1, zhang_lanfang: 2, lin_ermei: 1, laozhou: 1, li_fugui: -1 },
    story: '兰姐四十六岁，开着柳溪村唯一的小卖部，是村里消息的集散地。她嘴上说“我什么都不知道”，但谁家有事、谁家吵架，她比谁都清楚。丈夫在镇上搞装修，儿子在读大学，女儿十五岁。',
    epilogue: ['五年后，兰姐的小卖部扩成了小超市，还兼了快递代收。她在柜台后头说“村里变了，我能不知道？”', '兰姐的小卖部依旧，她依旧是消息集散地。只是她学会了“只听不说”。', '兰姐的店被对面的新店挤垮，她关了门。一个村里没了“消息中心”，人们反而觉得空落落的。'],
    home: [6, 12], look: look(1, 1, 5, false, true),
  },
  {
    id: 'lilaoshi', name: '李明远', zone: 'west', members: 3, labor: 1, landMu: 0, house: 1, income: 54000, mood: 55,
    traits: ['温和', '认真', '有点固执'], requests: ['school', 'light', 'road'],
    relations: { chen_xiuzhi: 2, lin_qiaoyun: 1, liu_yan: 1, deshun: 1, zhaofu: -1, chensangong: 1 },
    story: '李明远是村小的老师，大家都喊他李老师，今年五十二岁，在村小教了二十八年。妻子在镇上，儿子读高中，他一个人守着学校。每年新生越来越少，他把毕业生的照片贴满了办公室，说“人在，学校就在”。',
    epilogue: ['五年后，村小翻新，新生多了十几个。李老师站在校门口，把每个孩子的名字叫了一遍。', '村小保住了，但学生还是不多。李老师退休前最后一节课，全村人都来了。', '村小被撤并，李老师调去了镇上。他最后一次关上教室的门，把毕业照取了下来。'],
    home: [14, 16], look: look(1, 2, 2, false, false),
  },
];

export const FAMILIES: FamilyDef[] = rows.map((r) => ({
  id: r.id,
  name: r.name,
  surname: r.id === 'qishen' ? '吴' : r.name.slice(0, 1),
  zone: r.zone,
  members: r.members,
  labor: r.labor,
  landMu: r.landMu,
  house: r.house,
  income: r.income,
  mood: r.mood,
  traits: r.traits,
  requests: r.requests,
  relations: r.relations,
  story: r.story,
  epilogue: r.epilogue,
  home: { x: r.home[0], y: r.home[1] },
  look: r.look,
}));
