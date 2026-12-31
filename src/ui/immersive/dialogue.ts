import { personality } from '../../engine/social';
import type { GameState, RequestKind } from '../../engine/types';
import { FAMILIES } from '../../data/families';
import { PEOPLE } from '../../data/people';
import { memberSpeech } from '../../data/memberSpeech';
import { HOUSEHOLD_PERSON_BY_ID, ageAt, ageGroup, canMeet, occupationAt, presenceAt, PRESENCE_LABEL, leftBehind, type HouseholdPerson } from '../../data/householdMembers';
import { REQUEST_NAME, ZONE_NAME } from '../format';

type Line = [label: string, reply: string];
type Script = {
  opening: string;
  life: Line;
  concern: Line;
  future: Line;
};
const script = (opening: string, life: Line, concern: Line, future: Line): Script =>
  ({ opening, life, concern, future });

/** Authored conversations, keyed by the same stable IDs as the map, families and characters. */
export const dialogueScripts: Record<string, Script> = {
  chen_laoer: script('村长，您坐！茶是媳妇从镇上带回来的。先说好，那道水沟的事不是我先挑的。',
    ['家里两个孩子怎么样？', '都在读书，媳妇在食品厂轮班。我娘腿不大好，我得趁天亮弄完地里的活。孩子最怕雨天上学踩一脚泥。'],
    ['田埂的水往哪儿流？', '我跟林大壮的地挨着，水从上头下来，谁先拦住谁就占了便宜。若是两家一起量地界、留条公渠，倒能省不少口舌。'],
    ['以后想过什么日子？', '庄稼长好，孩子读完书。我也不图跟谁争个输赢，就是不愿在人前丢脸。']),
  chen_dagen: script('来，坐上首。我年轻时当会计，账本上的零头都记得，村里的事情也愿意听听。',
    ['还记得生产队的日子？', '那会儿收成好坏都贴在墙上。如今各家过日子，村里的账可不能糊里糊涂。'],
    ['儿子的婚事准备得如何？', '人家姑娘不嫌我儿条件一般，就想成婚后有个自己的住处。宅基地得按村里的章程办，别叫人说我仗着宗亲占地方。'],
    ['祠堂议事怎么才让人服气？', '让小辈也开口，老辈面子要留，该公开的东西更不能藏。']),
  chen_shuifa: script('老屋冷，别坐风口。电灯还没换，我倒不碍事，就是我那老伴走路不稳。',
    ['老伴最近身体如何？', '还是那双腿，儿子在外省忙工地，哪能说回来就回来？我每天给她烧热水。'],
    ['晚上出门方便吗？', '巷里黑，我都摸出墙上哪块砖凸出来了。她可不敢走。路灯一盏也好，别为了体面装到没人走的地方。'],
    ['您最盼家里添什么？', '有灯、有医生，出门买药不必求人载。我就守着这几间屋过完日子。']),
  chen_guiying: script('你来得正巧，我刚开了一坛酸菜。尝尝！盐放少一点，得靠手艺保鲜。',
    ['一个人忙得过来？', '俩孩子都长大了，儿子跑车，女儿有自己的事。我闲不住，有事做比什么都强。'],
    ['酸菜能卖得更远吗？', '镇上有老主顾，乡亲们也爱买。要是有干净的场地和办手续的明白人，我能把坛子变成正经生意。'],
    ['愿意带村里人一起干吗？', '当然！肯出力就给工钱。别拿什么人情压价，也别让我跟着挂个好看的名字。']),
  chen_ermao: script('村长，车就停门口！谁搬米搬柴您招呼一声。咱说话痛快。',
    ['跑三轮生意怎么样？', '赶集那天最忙，平时帮邻居拉化肥。有好路自然多跑两趟，烂路上轮胎都换不起。'],
    ['听说你爱打牌？', '和伙计们凑凑热闹，有时真不值当。媳妇埋怨我，我也知道家里的钱不该随随便便输掉。'],
    ['以后愿做什么营生？', '听说快递能在村里落脚，我熟各家各户的门。能靠车多挣钱，比在牌桌上熬夜强。']),
  chen_xiuzhi: script('嘘，孙子在写字呢。你尝口晒的红薯干，广东那边的爹妈还没打来电话。',
    ['孙子在村小念得好吗？', '字写得歪歪扭扭，老师却天天给他画红圈。我早上送，下午接，雨天怕孩子滑进水沟。'],
    ['您最需要谁来搭把手？', '我自己没什么，真要看病也能忍。只怕腿脚不听使唤那天，没人接孩子放学。'],
    ['希望孩子以后去哪儿？', '有本事就去外面看看，过年记得回来。村小老师都是把一个个娃当自家娃教的。']),
  chen_youcai: script('你看我院里的车，是刚装好一车农资。村子有条宽路，生意才走得出去。',
    ['城里进货贵不贵？', '价钱一天天变，我跑车、卖肥料，猪也得喂。过节请乡亲吃饭是一回事，做生意还得算得清。'],
    ['省道边的门店想好了吗？', '看中了方便卸货的一处地方，但这地不能光凭我看中。手续该怎么走，我就怎么准备。'],
    ['村里能多留住些人吗？', '有生意就有活儿，有活儿孩子才肯回家。别在空地上盖了门面，却没买主。']),
  chen_jinbao: script('我昨晚才从县里修车铺回来。宝宝睡着了，小点声。村里的视频我都看到了。',
    ['周末回家辛苦吗？', '县里的铺子不能天天关门，孩子又想见我。好在村里开车过去不远，就是有几段路颠得厉害。'],
    ['跟父母住得惯吗？', '他们照料孩子特别辛苦。老屋房间不够，我想攒钱盖个小家，审批的事不想托人插队。'],
    ['你想把修车铺搬回来？', '客流得够，能修摩托、农机也行。真有合适门面，我愿先算算账。']),
  lin_da: script('陈老二要是来了我不跟他同桌。你是村长，我听你讲道理，别拿嗓门压我。',
    ['以前搬货的日子？', '在县里搬过一袋袋水泥，一天下来肩膀都是红的。回家种田，倒落了个踏实。'],
    ['地界的事能坐下来谈吗？', '有尺子量，有白纸黑字，不偏谁，我就谈。我怕他把水沟都算进自家的地里。'],
    ['村里碰到难事呢？', '谁家田埂塌了我帮扛锄头。两家吵架归吵架，不能让整村跟着受罪。']),
  lin_ermei: script('包子还热呢，村长坐！一个摊子从天不亮忙到晌午，风大了就怕炉子灭。',
    ['女儿上学怎么样？', '她跟我学揉面，比我手快。孩子还是多读点书好，我舍不得让她在摊边一直忙活。'],
    ['想把早点摊搬进店里？', '有个门、有扇窗，下雨不必撑布棚。卖得出多少我心里有数，租钱别比锅里的肉还厚。'],
    ['村里小孩买不起早餐怎么办？', '多捏两个包子，给他装兜里，别在别人面前讲谁家没钱。']),
  lin_shan: script('稻子得盯水，鸭子得盯稻子。我这儿有几张每亩收成的记录，你愿意看看吗？',
    ['回乡种地比以前怎么样？', '退伍以后我才知道，田里也得有规矩、有计划。收多少、花多少，记下来才知道哪块要改。'],
    ['田边水渠怎么总漏？', '有几处老缝一放水就往土里钻，大家都多开闸，水还更不够。先把漏点量出来，不必一口气全翻修。'],
    ['以后愿试什么新种法？', '有农机能合着用、有测水的工具，我愿意先在自家的田试出数据。']),
  lin_qiaoyun: script('你瞧这个红窗花，是孩子帮我选的颜色。家里有老人有娃，出门找活有点难。',
    ['会剪纸和缝纫多久了？', '我从小跟长辈学，衣服破了自己缝。现在还能做布包，空闲时间一点一点攒。'],
    ['孩子有人照看吗？', '婆婆身体一般，丈夫在深圳打工。我想要份能赶上孩子接送的工作。'],
    ['希望村里能办什么？', '有托幼的地方，有可以短时间工作的岗位。我愿做手艺，也愿教别的妈妈一起做。']),
  zhang_shu: script('你们新路那条线，正好画到我最肥的三亩田上。话得慢慢说，田不能凭一句好事就没了。',
    ['种这么多年地有什么记挂？', '小时候挑水灌田，种了一辈子，哪处土养庄稼最好我闭着眼也认识。'],
    ['修路补偿能怎么谈？', '按测量结果和实际标准算，别临到签字又变数。儿子没成家，我更不能替他一口答应。'],
    ['新路若真修通了呢？', '该补的补、该说的说，我也想挑担谷子走平路。大事不能急着叫人点头。']),
  zhang_hu: script('我挖机刚停下来，机器声吵了点。村道那两道车辙我熟，雨季底下都是软土。',
    ['挖机平时去哪儿接活？', '邻村清渠、镇上平地。地里的活转给族叔了，靠挖机养家，油价高也得接。'],
    ['修路哪儿最容易出问题？', '光铺表面不排水，明年照样裂。活该谁做可以招标，验收别只看车能不能过。'],
    ['愿意参与村里建设吗？', '按合同来，价格和工期都写明白。干完让会看的人查，我不怕实地验收。']),
  zhang_lanfang: script('刚从两户人家回来，手里有几件小事。别嫌碎，村里的日子就是这些小事拼的。',
    ['妇女主任每天忙什么？', '谁家老人住院，谁家孩子没托管，红白事怎么不铺张。女儿放学给我打电话，我才知道天快黑了。'],
    ['哪种家庭更难开口？', '一个人带孩子又照看长辈的，嘴上说得过去，未必真有空来村部填表。'],
    ['怎么让大家参加村务？', '不用开会才听得见她们说话。去院子里问，安排方便接送孩子的时间。']),
  wang_tiezhu: script('家里药味重，别见怪。我母亲刚歇下，孩子们还没回来。',
    ['老人的药够用吗？', '每天分盒放好，妻子一刻不敢离开。两个儿子上学，我种十亩地，哪边都不能撂下。'],
    ['低保的事为什么不来问？', '我有手有脚，总觉得该自己扛。可真去填表，我也盼是按家里实情评，而不是比谁喊得响。'],
    ['希望哪件村务先办？', '看病方便一点，孩子不用转学跑远路。村里若有短时岗位，我也能替她照看一下老人。']),
  wang_cuihua: script('刚浇完七亩地，手上还有泥。你别笑，我有时看邻居盖楼也会羡慕。',
    ['丈夫在广东常回家吗？', '电子厂加班多，逢年过节才见面。我白天照看田，孩子放学还得给两个做饭。'],
    ['公益岗有什么合适的？', '我能扫街、巡路，也能帮着发东西。离家近、时间能安排好就成。'],
    ['最希望孩子们记住什么？', '咱家的房子也许不高，靠自己的手吃饭不丢人。以后他们要读书有出路。']),
  wang_xiaolong: script('村长你看，打包单我都按地址排好了！年轻人不是不愿干村里的事，是以前不知干什么。',
    ['外卖和零工跑腻了吗？', '跑得远，休息还不一定有。阿凯的网店一忙，我就在旁边帮打包，挺新鲜。'],
    ['村里电商还缺什么？', '取件时间得准，货坏了得能存。货到了人家家里才算生意做完。'],
    ['想在村里扎下根吗？', '给我一个能试错又有奔头的活，我也愿意住下。别光叫我听话就什么事都不让做。']),
  li_fugui: script('参观下我这小院？坐坐。我做沙石料，认识的司机多，办事也能搭把手。',
    ['料场的生意怎样？', '工地多了卖得好，修路尤其缺料。机器要维护、人工也涨，谁都不能光盯收入。'],
    ['村里用料如何定价？', '价单可以拿出来比较。村集体的事，用哪家的料得有公开的来龙去脉，不能因为熟人就免程序。'],
    ['想为村里留下些什么？', '真有一条平路、一座好桥，大家记得比几顿饭长久。']),
  li_mei: script('儿子刚写完作业，我收拾一下桌子。不是我不愿麻烦村里，是我想靠自己的工钱过日子。',
    ['超市上班累不累？', '白天理货，晚上回家给孩子讲算术。母亲也能搭把手，不过她年纪大了。'],
    ['月底家用怎么安排？', '学费、米面、母亲的药都得留出来。真有困难我愿按标准申请，别把我家说成可怜人。'],
    ['以后最想实现什么？', '让孩子一直有书念，我也能学点手艺，争取在村近些的地方工作。']),
  li_laogen: script('坐吧，旁边有凳子。外头车还挺多，不知哪辆会从广东那边回来。',
    ['最近吃饭还规律吗？', '一锅米饭热两顿。老伴没了以后，屋里倒是清静得有点过头。'],
    ['愿意去村里和其他老人吃饭吗？', '要是路好走，桌边能说句话，也省得我天天烧那么一点火。给大家添事也不好。'],
    ['还想去远处看看吗？', '人老了腿不听使唤，我就在槐树下看看车。儿子回家时能看见我，就够。']),
  zhao_dongsheng: script('又有人谈养猪场？我自己养了五十头，闻了一辈子味。项目哪块地、排水往哪走，可问清楚。',
    ['猪场哪门生意最难？', '饲料涨价、疫病防控、粪污处理一样都省不得。赚的时候别把损失藏起来。'],
    ['外来投资该问清哪些条件？', '租金、当地用工，还有污水出了问题谁负责。合同条款得能执行，别只听岗位几个数字。'],
    ['村干部怎样让你放心？', '账目和招标贴出来，出事有人负责。我不爱听口号，爱看最后那张实单。']),
  zhao_juan: script('这批桃子的照片我重拍了三遍，得让买家看清大小。你来我给你看店铺的页面。',
    ['做客服最有意思的是什么？', '有客人买了还回来留言，有人挑我们包装。我学写文案，女儿在旁边写作业，也学了两句。'],
    ['还想尝试什么买卖？', '村里的酸菜、果脯都能做成小视频，只要产品稳定、发货及时，不愁没好故事。'],
    ['工作怎样才不耽误照顾家里？', '下班时间准一些，女儿就能准点吃晚饭。有托管就更好。']),
  liu_changshun: script('你来啦。老周刚说过一件事，另一户却讲了不同的版本。这村子嘛，不能只听一头。',
    ['小组长怎样劝架？', '先叫两头都别在门口吵，把各自认的道理说完。乡里乡亲低头不见抬头见。'],
    ['你总说都行，真觉得都行吗？', '我怕事情闹大，有时就先答应下来。可要人家真心服，还得把怎么办讲清楚。'],
    ['村民代表会该怎么开？', '把不同片区的人叫来，账、工程和诉求都过一遍。别只让嗓门大的人发言。']),
  liu_yan: script('我刚从卫生院下班，包里还带着血压计。村里老人有时不肯去镇上，我遇到便顺手量一下。',
    ['卫生室现在缺什么？', '常用药和能安全使用的基础设备，村里也得有人知道什么时候必须转去镇上。'],
    ['两个孩子上学如何？', '我和丈夫工作都赶时间。村小如果撤了，早晚接送就得重新安排，老人受不了折腾。'],
    ['想帮村里做什么？', '能组织老人健康登记，村卫生室该有的条件慢慢补上。让大家看病不再拖。']),
  huang_bo: script('桃子闻着香吧？去年也是这么好的品相，收购商开价时可一点没闻到。',
    ['果园平时怎么管？', '疏花、修枝、摘果，全靠按时做。收成一好，全村果子一齐上市，价就下来了。'],
    ['为什么担心办合作社？', '以前交过一笔预付款，公司人都找不着了。如今要办，账目、分成、退社办法得先说明白。'],
    ['冷库和果园哪个更急？', '有地方把成熟的果子多放几天，就不用今天烂明天卖。先算实际产量，别只盖个漂亮房子。']),
  huang_sinian: script('慢点，门边的木屑滑。手里这一截木头，原来能刻成一扇花窗。',
    ['祠堂门窗是谁做的？', '以前几个老伙计一块做，如今就剩我还拿刀。那花样的顺序不能乱，先定框再定细处。'],
    ['手艺有人接下去吗？', '孩子们出去上学、上班了，我不怪他们。若有人肯每周来练，我愿从磨刀、选木头讲起。'],
    ['村史馆想放些什么？', '旧工具、旧照片和那些做活人的名字。别只展示漂亮的成品，也叫后人知道怎么做成的。']),
  he_wenhua: script('好哇，村长大驾到寒舍。别笑我说话像报幕，小时候我爷爷给我起的名字，正盼我多读点书。',
    ['春联都怎么写？', '先问家里今年发生了什么，做买卖的、种田的、读书的，写的字不全一样。'],
    ['村晚怎样才好看？', '孩子唱两句，老人讲个故事，回乡青年带点新玩意。别租一套大音响让大家只坐着看。'],
    ['自己有什么念想？', '我记得不少老歌老话，想把它们记下来。靠文化也能挣些正经辛苦钱。']),
  zhou_xiaoqin: script('我说话有时候带老家的口音，你多担待。孩子反倒学会了村里的话，回来教我。',
    ['在村里住惯了吗？', '以前听不懂大家在说什么，少开口就被当成不合群。现在见人先笑一笑，慢慢认得多了。'],
    ['想找哪种工作？', '做手工、帮着店里理货都可以，我需要按时回家照顾婆婆和娃。'],
    ['希望邻里怎么相处？', '听不懂就再说一次，别代我猜意思。我想凭自己的本事交几个真心朋友。']),
  sun_laosi: script('来塘边站站。水底那层淤泥，比我住这儿的年头还难数。',
    ['鱼塘守了多久？', '二十年。早上巡一圈，晚上一圈。水质不对，鱼浮上来比人叫我起床还准。'],
    ['清淤什么时候合适？', '先看水温和养殖安排，也要有地方放挖出来的泥，不能一开挖就把鱼和田毁了。'],
    ['塘好了你想怎么做？', '多养点好鱼，能让村里几个年轻人搭着干。我这老屋也不用三天两头修。']),
  qishen: script('哎哟，孩子，你怎么有空来？院子刚扫过。别看那灯坏了，我还能摸着墙走。',
    ['儿子有来信吗？', '前些日子寄钱回来，我收在小盒里。他工作远，我不愿三天两头催他。'],
    ['夜里怕不怕黑？', '我不怕，就是倒水时得慢点。要是巷口有灯，我晚饭后还能去串个门。'],
    ['今天想不想一起吃饭？', '我有一锅粥还能凑合。不过如果大家坐一张桌上，倒能听几句孩子们的新鲜事。']),
  laolai: script('哎呀村长，您真是好人！先喝杯茶。家里还有老娘，我这日子可不容易。',
    ['地里今年种了什么？', '那片草没拔干净，确实是我的活没做好。老娘一直念叨我，我也在找能挣工钱的办法。'],
    ['低保评议你怎么看？', '我希望自己也有机会，但得把我家实际情况写出来。谁家比我更难，也不能只凭关系来定。'],
    ['村里若有公益岗愿不愿做？', '愿意试试，真安排了我就得按时来，活做完再说钱。']),
  akai: script('村长！来看看我刚拍的直播片。手机一摆、桃子一放，咱柳溪村其实不差故事。',
    ['从深圳回来后习惯吗？', '爸妈总说我折腾，真有订单了他们又帮着挑货。我以前帮别人卖货，现在想把自家的货卖出去。'],
    ['店铺最卡在哪儿？', '没有冷库不敢多收，快递时间不稳，路颠坏了水果就得退钱。先跑通一条完整链路。'],
    ['年轻人会愿意回村吗？', '有能学到东西的活，有稳定的单子，我敢找他们来试。别一上来全靠补助。']),
  lanjie: script('小卖部刚到货，先给你倒杯茶。村里那些闲话我可不乱讲，不过谁真有难处，大家都看得见。',
    ['小卖部最热闹在什么时候？', '放学那会儿孩子买本子，傍晚人来买盐买酱油。大家讲起一天的事，我就添壶水。'],
    ['最近村里大家关心什么？', '有人想办新房，有人想有份活儿，也有人为了门口一条路发愁。得去各家听本人怎么说，别光信传话。'],
    ['还希望村里添个什么地方？', '能让亲戚朋友坐一坐、老人歇一歇的地方。别让所有事都挤在我这个小柜台前。']),
  lilaoshi: script('欢迎来学校。墙上这一排毕业照，都是我送出去的孩子。现在教室倒越来越空了。',
    ['上了这么多年课还记得学生吗？', '记得谁爱举手，谁写字太慢，谁四点以后要去帮家里做活。相片上的小孩，有的已经带孩子了。'],
    ['村小有撤点并校的风声？', '生源少确实有难处。可若要变，孩子怎么接送、老人能不能承担都得先算清楚。'],
    ['学校现在最希望得到什么？', '下雨不漏的教室、好用的课桌，能留住老师和孩子的乡村生活。人在，学校就在。']),
  laozhou: script('小同志，你是主任，我是支书。坐下来，先把事情的来龙去脉讲清楚。',
    ['在这个岗位二十年最怕什么？', '最怕年轻人心急，好事没办稳先惹坏事。公章拿在手上，落在纸上的每句话都要负责任。'],
    ['村务怎样分工才合适？', '该开会的开会，该公开的公开。我可以帮你召集党员，村民自己的意见也别忽略。'],
    ['五年后最想看到什么？', '任期结束有人愿意继续接手，你交得出清清楚楚的一本账，而不是一堆烂尾承诺。']),
  deshun: script('来得正好，算盘还没收起来。钱这个东西，差一分也得知道差在哪儿。',
    ['算盘还比电脑快吗？', '我这把算了四十年，手指自己会走。电脑也好，纸账也好，关键是票据不要乱丢。'],
    ['村里花钱该留意什么？', '收入是收入，欠款是欠款，不能把未来没到账的款当成手里现金。项目开工前算算后续维护费。'],
    ['如果账目出了问题怎么办？', '发现早了先按程序纠正，别为了面子遮遮掩掩。该向大家交代的照实交代。']),
  chensangong: script('坐下喝茶。宗祠这些木柱站了几代人，你这个村长能站稳，靠的是乡亲们认你的理。',
    ['宗族议事有什么讲究？', '老人说完小辈也该说，面子要留，公道更要留。人情不能代替规矩。'],
    ['遇到陈林两家争水怎么办？', '讲清来路、丈量实地，各请一个大家信得过的见证人。面上的话说开了，田里的人才肯放水。'],
    ['您最希望村里传下什么？', '不必人人都留在村里，记得祖先怎么过日子，也别忘别姓人家是乡亲。']),
  zhaofu: script('我从镇上下来一趟。县里的项目名额不多，柳溪村该有自己的计划，别把报表做得比村子漂亮。',
    ['镇里最近看重什么？', '产业有没有真实收益，群众有没有感受到改善，工程有没有按时验收。不光看开工仪式。'],
    ['争取补助该怎么准备？', '把需求、预算、配套资金和施工计划列好。手续不完整，口头答应不算批下来。'],
    ['怎样才能让我这样的年轻村长做得稳？', '先解决一两件看得见的小事，用结果争取大项目。事情出了问题及时报，不要留到最后。']),
  laohei: script('工地灰大，村长走这边。你要问工期，我得先看看料从哪儿进、雨会不会下来。',
    ['工程报价为什么差别大？', '人工、料、排水、机械都不一样。只看总价不看明细，很容易后来又加钱。'],
    ['质量怎样保证？', '按合同和技术要求来，关键步骤留记录。你们查工地我也得配合，该返工就返。'],
    ['村里项目想怎么接？', '照程序竞争，谁便宜还得谁做得好。合同写得明白，对施工的人也有保障。']),
  wangzong: script('我是来看看土地和运输条件的。养殖做得起来，确实需要规模，但先把合作条件谈清楚。',
    ['投资最看重什么？', '稳定的土地条件、供应和销路。厂房不是盖完就能赚钱，后面还有不少经营成本。'],
    ['村里能得到多少岗位和收益？', '具体数字以正式谈判和合同为准，岗位、本村优先、租金和运营责任都可以谈。'],
    ['污染风险准备怎么处理？', '环保要求得写进合同并依法执行，监测和处置都应有依据。不能把影响推给村民。']),
  xiaoman: script('先别紧张，我今天不是突然来拍检查的。我想听听柳溪村真正的样子。',
    ['最近喜欢拍什么？', '清晨开摊的人、放学路上的孩子、果园里搬箱子的乡亲。真实的场景比摆拍更能讲清楚故事。'],
    ['能报道村里的成绩吗？', '可以，但要看实际结果，也要听受影响的人怎么说。如果有问题，不能只拍漂亮一面。'],
    ['你觉得什么值得留下影像？', '一个小地方慢慢变好的过程，有人出力有人提意见。把名字和时间都记清，五年后还能找到。']),
};

const familyById = new Map(FAMILIES.map(f => [f.id, f]));
const personById = new Map(PEOPLE.map(p => [p.id, p]));

export const dialoguePersonIds: string[] = [...new Set([...FAMILIES.map(f => f.id), ...PEOPLE.filter(p => p.id !== 'chief').map(p => p.id)])];

export function dialogueName(id: string): string {
  return personById.get(id)?.name ?? familyById.get(id)?.name ?? HOUSEHOLD_PERSON_BY_ID[id]?.name ?? id;
}

export type DialogueTopicId = 'life' | 'concern' | 'future' | 'village';
export interface DialogueTopic { id: DialogueTopicId; label: string; text: string }
export interface DialogueScene {
  id: string;
  name: string;
  role: string;
  introduction: string;
  opening: string;
  topics: DialogueTopic[];
  mood: 'happy' | 'normal' | 'sad' | 'angry';
  context: string;
}
const seasonSpeech = [
  '正月还带着寒意，乡亲们想着新年的安排。',
  '春耕近了，村里开始准备种子和农具。',
  '春风吹来，地里的活渐渐多起来。',
  '田边水渐多，村里人留意着雨水。',
  '暖起来了，孩子们还有功课，田里也不能闲。',
  '入夏后，要防暑，也要留心水渠和河岸。',
  '天热，做活得歇一歇，村里的老人尤其需要照应。',
  '秋收之前，大家都盼天气稳一些。',
  '果实和庄稼陆续成熟，村里开始忙收运。',
  '一季收成快忙完了，慢慢要考虑来年的事。',
  '天凉下来，屋顶、道路、夜里的灯都要留心。',
  '腊月近了，一年的村务要收收尾。'
];
const weatherSpeech: Partial<Record<GameState['weather'], string>> = {
  rain: '今天有雨，泥路和排水值得留意。',
  drought: '旱情让人担心灌溉和日常用水。',
  flood: '遇上洪水，要先确保人的安全和道路畅通。',
  typhoon: '风雨来势不小，别急着到危险的地方。',
  snow: '下雪天路滑，老人出门要格外留意。'
};

function listRequests(open: Array<{ kind: RequestKind; age: number }>): string {
  return open.map(r => `${REQUEST_NAME[r.kind]}${r.age > 0 ? `（已挂${r.age}个月）` : '（新近提出）'}`).join('、');
}

function familyContext(gs: GameState, id: string): string | undefined {
  const family = gs.families.find(f => f.id === id);
  if (!family) return undefined;
  if (family.moved) return '家里现在有人外出，眼下不宜把这次谈话当成现场办理。';
  if (family.open.length) return `眼下我家最挂心的是：${listRequests(family.open)}。希望你了解实际情况再安排。`;
  return '现在我家没有挂着的正式诉求。过去的事可以聊，不能当作新的申请。';
}

function villageContext(gs: GameState, id: string): string {
  const done = gs.buildings.filter(b => b.left === 0).length;
  const ongoing = gs.buildings.filter(b => b.left > 0).length;
  const season = seasonSpeech[(gs.month - 1) % 12];
  const weather = weatherSpeech[gs.weather] ?? '';
  const specific: Record<string, string> = {
    laozhou: `眼下民心 ${gs.trust}，上级评分 ${gs.eval}。这两个数都要看，不能顾了一个忘了另一个。`,
    deshun: `现在账面现金 ${Math.round(gs.cash).toLocaleString('zh-CN')} 元、负债 ${Math.round(gs.debt).toLocaleString('zh-CN')} 元。涉及村集体开支，先把正式预算和合同找出来。`,
    chensangong: `目前有 ${gs.families.filter(f => f.open.some(r => r.kind === 'dispute')).length} 户挂着纠纷诉求，坐下来照实谈才有办法。`,
    zhaofu: `目前建成项目记录 ${done} 条、在建 ${ongoing} 条，上级评分 ${gs.eval}。先看各项工作是否按程序落实。`,
    laohei: `现有 ${ongoing} 条在建工程记录，已经完工的不能再当新项目算。验收得看质量和合同。`,
    wangzong: `现在有 ${gs.contracts.filter(c => c.status === 'running').length} 项在运营的投资合同。新合作还要另行谈判，不能凭聊天算签约。`,
    xiaoman: `村里常住人口 ${gs.residents} 人，${done} 条已完工项目记录。采访时我会再问问实际使用的人。`,
    lilaoshi: `目前学生 ${gs.students} 人，每个孩子的上学条件都值得重视。`,
    akai: `目前村里有 ${gs.buildings.filter(b => b.left === 0 && ['cold_storage', 'express_point', 'live_room'].includes(b.defId)).length} 项完工的冷链、快递或直播设施，还要看实际需求。`,
    lanjie: `村里眼下有 ${gs.families.filter(f => f.open.length > 0).length} 户挂着诉求，听说的不一定准，还是去各家听本人怎么说。`,
    qishen: `村里目前有 ${gs.families.filter(f => f.open.some(r => r.kind === 'care' || r.kind === 'medical')).length} 户记有养老或医疗诉求，盼有需要的人都能被照应。`,
  };
  return `${season}${weather}${specific[id] ?? `现在村里有 ${gs.residents} 位常住居民，各家日子过得不全一样。`}`;
}

/** No RNG, writes or gameplay effects. Dialogue consults actual save state and never resolves requests. */
export function getDialogue(gs: GameState, id: string): DialogueScene | null {
  const detail = dialogueScripts[id];
  const member = HOUSEHOLD_PERSON_BY_ID[id];
  if (!detail) return member ? memberDialogue(gs, member) : null;
  const fam = familyById.get(id);
  const person = personById.get(id);
  const st = gs.families.find(f => f.id === id);
  const mood = st ? (st.mood >= 65 ? 'happy' : st.mood >= 45 ? 'normal' : st.mood >= 30 ? 'sad' : 'angry') : 'normal';
  const moodLine = mood === 'happy' ? '你来了我心里高兴。' :
    mood === 'sad' ? '我心里还压着点事，想慢慢跟你说。' :
      mood === 'angry' ? '我先把心里的意见说清楚，能听完就好。' : '';
  const visitLine = st?.visited === gs.month ? '这个月你还来过一回。' : '';
  const movedLine = st?.moved ? '这户已外出，以下为人物档案中的谈话回想。' : '';
  const context = familyContext(gs, id);
  const topic = (id: DialogueTopicId, pair: Line, extra = ''): DialogueTopic => ({ id, label: pair[0], text: pair[1] + extra });
  return {
    id,
    name: dialogueName(id),
    role: person?.role ?? (fam ? `${ZONE_NAME[fam.zone]}村民 · 户主` : '柳溪村人物'),
    introduction: person?.blurb ?? fam?.story ?? '',
    opening: `${(gs.flags['social:route:gray'] ?? 0) > 0 ? (['deshun','xiaoman','lilaoshi'].includes(id) ? '最近那些私下往来的事，我希望你给大家一个交代。' : id === 'laohei' ? '听说你也懂人情了，咱们的交情可以再谈谈。' : '村里有人议论你私下办事，我还在看你怎么做。') : (gs.flags['social:relation:'+id] ?? 0) >= 4 ? personality(id)[2] + '你常来，我也愿意多说几句。' : ''}${moodLine}${visitLine}${detail.opening}`,
    context: movedLine || `第 ${gs.month} 个月 · 走访谈话（了解情况，不自动办事）`,
    mood,
    topics: [
      topic('life', detail.life),
      topic('concern', detail.concern, context ? '\n\n' + context : ''),
      topic('future', detail.future),
      { id: 'village', label: '聊聊村里的近况', text: villageContext(gs, id) },
    ],
  };
}

function memberDialogue(gs: GameState, p: HouseholdPerson): DialogueScene | null {
  if (!canMeet(p, gs)) return null;
  const age = ageAt(p, gs.month), occupation = occupationAt(p, gs.month), presence = presenceAt(p, gs);
  const family = familyById.get(p.familyId);
  const st = gs.families.find(f => f.id === p.familyId);
  const head = family?.name ?? p.familyId;
  const state = presence === 'returned' ? '（刚返乡）' : '';
  const context = `${age}岁 · ${p.relation} · ${PRESENCE_LABEL[presence]}`;
  const intro = `${head}家的${p.relation}。${occupation}，${p.note}。`;
  const mood = st && st.mood < 35 ? 'sad' : 'normal';
  if (age < 3) return {id:p.id,name:p.name,role:`${age}岁 · 婴幼儿`,introduction:intro,opening:`${p.name}正在家人身边休息，${p.note}。由照顾者介绍近况，不参与正式对话。`,topics:[],mood,context};
  const child = age < 18;
  const greeting = child ? `村长好，我是${p.name}！${state}` : `您好，村长。我是${p.name}，${head}家的${p.relation}。${state}`;
  const familyLine = leftBehind(p,gs.month) ? '平时想念在外工作的父母，过节的时候最盼家人团聚。' : `和家人在一起的时候，${p.note}。`;
  const individualLine = memberSpeech[p.id] ?? p.note;
  const personal = child ? `（${p.name}${p.note}。）` : `（说起自己的日常，${p.name}${p.note}。）`;
  return {id:p.id,name:p.name,role:`${age}岁 · ${occupation} · ${ageGroup(p,gs.month)}`,introduction:intro,opening:greeting+' '+individualLine,context,mood,topics:[
    {id:'life',label:child?'今天过得怎么样？':'最近工作和生活怎么样？',text:individualLine},
    {id:'concern',label:child?'家里最近有什么新鲜事？':'家里有什么需要关心的？',text:child?`${p.name}：${familyLine}`:`${p.name}关心家里的近况。${familyContext(gs,p.familyId) ?? ''}${personal}`},
    {id:'future',label:child?'以后最想做什么？':'接下来有什么打算？',text:child?`（${p.name}提起自己的小愿望。）${p.note}。`: `${p.name}说，接下来还想把这件事做好：${p.note}。`},
    {id:'village',label:child?'喜欢村里的什么？':'聊聊村里的变化',text:child?`${p.name}在村里长大，${p.note}。${seasonSpeech[(gs.month-1)%12]}`:`${p.name}谈到村里的进展：${villageContext(gs,p.familyId)}${personal}`},
  ]};
}
