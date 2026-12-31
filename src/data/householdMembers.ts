import { FAMILIES } from './families';
import type { GameState, Gender } from '../engine/types';

/** 具体家庭成员是固定人物，不使用每月随机重建；原经济模型的700人是全村汇总。 */
export type Rhythm = 'home' | 'commute' | 'weekly' | 'migrant' | 'annual' | 'boarding';
export type Marriage = 'married' | 'unmarried' | 'widowed' | 'divorced' | 'unspecified';
export interface HouseholdPerson {
  id: string; familyId: string; name: string; age: number; gender: Gender;
  relation: string; occupation: string; rhythm: Rhythm; note: string;
  marriage: Marriage; parents: string[]; partner?: string;
  /** 原35户数字中是否已包含此人；外出亲属可能不在原常住户册里。 */
  original: boolean;
}
type Row = [name: string, age: number, gender: Gender, relation: string, occupation: string, rhythm: Rhythm, note: string, original?: false];
const headAges: Record<string, number> = {
 chen_laoer:48,chen_dagen:56,chen_shuifa:62,chen_guiying:54,chen_ermao:38,chen_xiuzhi:66,chen_youcai:44,chen_jinbao:29,lin_da:52,lin_ermei:41,lin_shan:35,lin_qiaoyun:27,zhang_shu:60,zhang_hu:34,zhang_lanfang:45,wang_tiezhu:50,wang_cuihua:38,wang_xiaolong:24,li_fugui:55,li_mei:31,li_laogen:71,zhao_dongsheng:47,zhao_juan:33,liu_changshun:58,liu_yan:36,huang_bo:41,huang_sinian:66,he_wenhua:44,zhou_xiaoqin:29,sun_laosi:53,qishen:78,laolai:46,akai:28,lanjie:46,lilaoshi:52,
};
const headJobs: string[] = ['农民','农民 / 前会计','农民','酸菜手艺人','三轮车货运','祖母 / 家庭照料','农资经营','县城修车','农民','早点摊主','稻鸭种养','缝纫与照料','老农','挖掘机驾驶员','妇女主任','农民','农民 / 家庭照料','网店打包','沙石经营','超市理货','独居退休','养猪户','网店客服','村民小组长','镇卫生院护士','果园经营','木匠','乡村司仪','家庭照料','鱼塘看护','独居老人','待业','电商创业','小卖部经营','村小教师'];
// 依照既有小传补全户籍和外出亲属；未命名亲属是本游戏新增的虚构人物。
const rows: Record<string, Row[]> = {
 chen_laoer:[['周桂芳',45,'f','妻子','食品厂工人','commute','下班后常捎回厂里的点心'],['陈雨禾',16,'f','女儿','高中生','commute','喜欢记下雨天走泥路的感受'],['陈小满',10,'m','儿子','村小学生','home','放学爱踢毽子'],['吴秀莲',74,'f','母亲','退休农民','home','膝盖不便，仍爱晒豆角']],
 chen_dagen:[['刘淑珍',54,'f','妻子','家庭照料','home','正在准备儿子的婚礼'],['陈志远',27,'m','儿子','县城安装工','weekly','攒钱盖自己的婚房'],['陈婷婷',23,'f','女儿','服装店店员','commute','希望家庭议事也听年轻人的意见']],
 chen_shuifa:[['何玉梅',61,'f','妻子','老农 / 休养','home','晚上巷子黑，走路会扶墙'],['陈建平',35,'m','儿子','外省建筑工人','annual','总托工友捎药给母亲',false]],
 chen_guiying:[['陈志鹏',29,'m','儿子','货车司机','weekly','想帮母亲把酸菜运到县城'],['陈月宁',25,'f','女儿','镇上文员','commute','正给母亲设计酸菜包装']],
 chen_ermao:[['张慧兰',36,'f','妻子','家庭照料','home','仔细记着家庭开销'],['陈东东',12,'m','儿子','初中生','commute','喜欢修自行车'],['陈晓荷',8,'f','女儿','村小学生','home','最喜欢画家里的三轮车']],
 chen_xiuzhi:[['陈晨',9,'m','孙子','村小学生','home','每天把老师的红花拿给奶奶看'],['陈长青',39,'m','儿子','广东工厂工人','migrant','想攒钱让母亲少操劳',false],['罗翠云',37,'f','儿媳','广东电子厂工人','migrant','常给孩子录语音讲故事',false]],
 chen_youcai:[['许美玲',43,'f','妻子','农资店经营','home','帮忙核对进货单据'],['陈浩然',21,'m','儿子','职业院校学生','boarding','在学校学农机维修'],['陈晓薇',17,'f','女儿','高中生','commute','想写一篇关于家乡的作文'],['陈伯安',70,'m','父亲','退休农民','home','喜欢坐院门口看车来车往']],
 chen_jinbao:[['林晓霞',26,'f','妻子','育儿 / 家庭照料','home','每天带宝宝晒太阳'],['陈乐乐',0,'m','儿子','婴儿','home','喜欢听家人轻声哼唱'],['陈守田',59,'m','父亲','农民','home','常照料孙子并看守老屋',false],['徐春兰',57,'f','母亲','家庭照料','home','把院里小菜园收拾得很整齐',false]],
 lin_da:[['吴玉琴',49,'f','妻子','农民','home','希望邻里纠纷早日和解'],['林志勇',29,'m','儿子','县城物流工','weekly','周末会帮父亲修田埂'],['林清禾',23,'f','女儿','镇上会计','commute','希望账本更透明'],['林阿福',78,'m','父亲','退休农民','home','能讲许多老村子的水渠故事']],
 lin_ermei:[['林小晴',14,'f','女儿','初中生','commute','放学会帮母亲收早点摊']],
 lin_shan:[['方春燕',33,'f','妻子','稻田种养','home','熟悉稻鸭共生的养殖方法'],['林禾苗',7,'f','女儿','村小学生','home','常在田边观察小鸭子']],
 lin_qiaoyun:[['刘玉芬',59,'f','婆婆','家庭照料','home','盼孙子在村里就能上幼儿园'],['林小宇',4,'m','儿子','学龄前儿童','home','爱看妈妈剪纸'],['林建华',30,'m','丈夫','深圳工厂工人','migrant','返乡会带回新的缝纫工具',false]],
 zhang_shu:[['宋桂香',58,'f','妻子','农民','home','希望征地补偿能讲明白'],['张远航',32,'m','儿子','镇上维修工','commute','想先把住处和工作安顿好']],
 zhang_hu:[['徐巧珍',32,'f','妻子','杂货摊经营','home','关心丈夫开挖掘机的安全'],['张阳阳',6,'m','儿子','学龄前儿童','home','最喜欢看小型工程车']],
 zhang_lanfang:[['郑建国',47,'m','丈夫','砖窑工人','commute','希望村道雨天也能行车'],['郑书婷',17,'f','女儿','高中生','boarding','喜欢给村里写活动海报'],['郑小慧',13,'f','女儿','初中生','commute','想参加学校合唱队']],
 wang_tiezhu:[['赵玉兰',47,'f','妻子','家庭照护','home','照料卧床的婆婆'],['吴金枝',82,'f','母亲','长期休养','home','希望能在本村就医'],['王文杰',21,'m','儿子','大学生','boarding','想用奖学金减轻家里负担'],['王文浩',18,'m','儿子','职业院校学生','boarding','计划学修理技术']],
 wang_cuihua:[['陈金花',65,'f','婆婆','家庭照料','home','常帮忙照看两个孩子'],['王小树',11,'m','儿子','村小学生','home','喜欢给爸爸写信'],['王晓春',8,'f','女儿','村小学生','home','最盼寒暑假全家吃饭'],['王春生',40,'m','丈夫','广东电子厂工人','migrant','归家会带着一家人补拍合照',false]],
 wang_xiaolong:[['王福根',57,'m','父亲','外地照看孙辈','annual','过年会来看看老屋',false],['余桂英',55,'f','母亲','外地照看孙辈','annual','返乡给儿子做他爱吃的菜',false]],
 li_fugui:[['孙玉珍',53,'f','妻子','家庭经营','commute','关心料场来往账目'],['李文斌',30,'m','儿子','运输经营','weekly','希望货车走更方便的道路'],['李婉清',26,'f','儿媳','县城设计师','weekly','想给老屋添点花木'],['李小优',3,'f','孙女','学龄前儿童','home','喜欢在院子玩积木']],
 li_mei:[['李小程',7,'m','儿子','村小学生','home','放学爱给妈妈捎路边的小花'],['胡桂香',62,'f','母亲','家庭照料','home','替女儿看孩子并准备晚饭']],
 li_laogen:[['李建军',43,'m','儿子','广东建筑工人','annual','年底托人寄钱，也尽量抽空回来',false]],
 zhao_dongsheng:[['郭秀华',44,'f','妻子','养殖经营','home','对养猪场卫生要求很高'],['赵海宁',22,'m','儿子','农业技校学生','boarding','学习畜牧技术'],['赵雅兰',15,'f','女儿','初中生','commute','担心猪场的气味影响上学']],
 zhao_juan:[['刘勇',35,'m','丈夫','县城工厂工人','weekly','下班后会帮忙搬网店货物'],['刘可可',6,'f','女儿','村小学生','home','放学在妈妈的包装桌边写字']],
 liu_changshun:[['杨秋兰',56,'f','妻子','农民','home','经常提醒丈夫先听各家说法'],['刘志宏',31,'m','儿子','镇上工人','commute','愿参加村民代表会'],['刘敏',25,'f','女儿','县城店员','weekly','返家时常讲城里新鲜事']],
 liu_yan:[['黄志刚',39,'m','丈夫','运输司机','weekly','出车回来会陪孩子读书'],['黄佳佳',10,'f','女儿','村小学生','home','喜欢学校图书角'],['黄小安',8,'m','儿子','村小学生','home','希望操场别下雨就积水']],
 huang_bo:[['周美云',39,'f','妻子','果园经营','home','擅长给桃梨分等级'],['黄梓恒',17,'m','儿子','高中生','commute','想学电商帮家里卖水果'],['黄欣欣',12,'f','女儿','初中生','commute','喜欢果园的花季']],
 huang_sinian:[['刘月娥',64,'f','妻子','长期休养','home','想让丈夫少接难做的木工活'],['黄明轩',36,'m','儿子','外地设计师','migrant','想把父亲的木工图样整理下来',false]],
 he_wenhua:[['张梅芳',42,'f','妻子','家庭照料','home','帮丈夫整理乡村活动的名册'],['何思远',19,'m','儿子','职业院校学生','boarding','喜欢为村晚搭音响'],['何小琴',11,'f','女儿','村小学生','home','跟父亲学写春联']],
 zhou_xiaoqin:[['李秀花',62,'f','婆婆','家庭照料','home','希望儿媳能找到合适的工作'],['周小晨',5,'m','儿子','学龄前儿童','home','盼爸爸过节回来讲故事'],['周建强',32,'m','丈夫','外地工厂工人','migrant','希望返乡后能让妻子轻松些',false]],
 sun_laosi:[['蒋凤英',51,'f','妻子','鱼塘照料','home','希望清淤工程尽快安排'],['孙明浩',25,'m','儿子','县城餐馆厨师','weekly','想尝试用村里的鲜鱼做招牌菜']],
 qishen:[['许建民',49,'m','儿子','外地维修工','annual','一年寄两次钱，过年争取回家',false]],
 laolai:[['赖桂香',70,'f','母亲','退休农民','home','希望儿子能有份稳定营生']],
 akai:[['许长林',57,'m','父亲','农民 / 电商帮工','home','嘴上嫌儿子直播吵，实际帮着搬货'],['王翠兰',55,'f','母亲','农产品分拣','home','悄悄把卖相好的货留给网店']],
 lanjie:[['李国强',48,'m','丈夫','镇上装修工','commute','常帮小卖部修货架'],['李书宇',20,'m','儿子','大学生','boarding','假期会帮忙收银'],['李可心',15,'f','女儿','初中生','commute','爱给货架上的价签画小图案']],
 lilaoshi:[['郑玉芳',50,'f','妻子','镇上职员','commute','希望李老师不要把太多事扛在心里'],['李明昊',17,'m','儿子','高中生','boarding','想考大学也想常回来看看村小']],
};
const widows = new Set(['chen_guiying','li_mei','qishen']);
const widowers = new Set(['li_laogen']);
const unmarried = new Set(['wang_xiaolong']);
const roster: HouseholdPerson[] = [];
for (const [index,f] of FAMILIES.entries()) {
  const children=rows[f.id]??[];
  const head: HouseholdPerson = {id:f.id,familyId:f.id,name:f.name,age:headAges[f.id],gender:f.look.female?'f':'m',relation:'户主',occupation:headJobs[index],rhythm:f.id==='chen_jinbao'?'weekly': ['li_mei','liu_yan','zhang_hu'].includes(f.id)?'commute':'home',note:f.story,original:true,marriage:widows.has(f.id)||widowers.has(f.id)?'widowed':f.id==='lin_ermei'?'divorced':unmarried.has(f.id)?'unmarried':'unspecified',parents:[]};
  const members: HouseholdPerson[] = children.map(([name,age,gender,relation,occupation,rhythm,note,original],i)=>({id:`${f.id}-m${i+1}`,familyId:f.id,name,age,gender,relation,occupation,rhythm,note,original:original!==false,marriage:age<18?'unmarried':'unspecified',parents:[]}));
  const spouse=members.find(p=>['丈夫','妻子'].includes(p.relation));
  if(spouse){head.partner=spouse.id;head.marriage='married';spouse.partner=head.id;spouse.marriage='married';spouse.parents=members.filter(p=>['婆婆','公公','岳父','岳母'].includes(p.relation)).map(p=>p.id);}
  const parent=members.filter(p=>['父亲','母亲'].includes(p.relation));head.parents=parent.map(p=>p.id);
  const father=parent.find(p=>p.relation==='父亲'),mother=parent.find(p=>p.relation==='母亲');if(father&&mother){father.partner=mother.id;mother.partner=father.id;father.marriage='married';mother.marriage='married';}
  const son=members.find(p=>p.relation==='儿子'&&p.age>=18);const daughterInLaw=members.find(p=>p.relation==='儿媳');
  if(son&&daughterInLaw){son.partner=daughterInLaw.id;son.marriage='married';daughterInLaw.partner=son.id;daughterInLaw.marriage='married';}
  for(const p of members){if(['儿子','女儿'].includes(p.relation))p.parents=[head.id,...(spouse?[spouse.id]:[])];if(['孙子','孙女'].includes(p.relation))p.parents=[...(son?[son.id]:[]),...(daughterInLaw?[daughterInLaw.id]:[])];}
  roster.push(head,...members);
}
export const HOUSEHOLD_PEOPLE=Object.freeze(roster);
export const HOUSEHOLD_PERSON_BY_ID: Readonly<Record<string,HouseholdPerson>>=Object.freeze(Object.fromEntries(roster.map(p=>[p.id,p])));
export function householdPersons(id:string){return HOUSEHOLD_PEOPLE.filter(p=>p.familyId===id);}
export function ageAt(p:HouseholdPerson,month:number){return p.age+Math.floor(Math.max(0,month-1)/12);}
export type Presence='home'|'commuting'|'weekend'|'returned'|'awayWork'|'awaySchool'|'relocated';
export const PRESENCE_LABEL:Record<Presence,string>={home:'在村',commuting:'镇县通勤',weekend:'每月周末返家',returned:'本月返乡',awayWork:'外出务工 / 生活',awaySchool:'外地住校',relocated:'全户已搬离'};
const returnMonths:Record<Rhythm,number[]>={home:[],commute:[],weekly:[],migrant:[1,2,10],annual:[1],boarding:[1,2,7,8]};
export function presenceAt(p:HouseholdPerson,gs:Pick<GameState,'month'|'families'>):Presence{
 if(gs.families.find(f=>f.id===p.familyId)?.moved)return 'relocated';
 const m=(gs.month-1)%12+1;
 if(p.rhythm==='home')return 'home'; if(p.rhythm==='commute')return 'commuting'; if(p.rhythm==='weekly')return 'weekend';
 if(returnMonths[p.rhythm].includes(m))return 'returned';return p.rhythm==='boarding'?'awaySchool':'awayWork';
}
export function canMeet(p:HouseholdPerson,gs:Pick<GameState,'month'|'families'>){return ['home','commuting','weekend','returned'].includes(presenceAt(p,gs));}
export function nextReturn(p:HouseholdPerson,gs:Pick<GameState,'month'|'families'>):number|null{
 if(canMeet(p,gs)||presenceAt(p,gs)==='relocated')return null;
 for(let m=gs.month+1;m<=Math.min(60,gs.month+12);m++)if(canMeet(p,{...gs,month:m}))return m;return null;
}
export function ageGroup(p:HouseholdPerson,month:number){const age=ageAt(p,month);return age<18?'儿童少年':age<35?'青年':age<60?'中年':'老年';}
/** 留守按父母的长期务工/生活方式判断，春节返乡时仍保留家庭背景。 */
export function leftBehind(p:HouseholdPerson,month:number):'双亲外出'|'一方外出'|null{
 if(ageAt(p,month)>=18)return null;
 const parents=p.parents.map(id=>HOUSEHOLD_PERSON_BY_ID[id]).filter(Boolean);
 const away=parents.filter(x=>x.rhythm==='migrant'||x.rhythm==='annual');
 if(!away.length)return null;return parents.length>=2&&away.length===parents.length?'双亲外出':'一方外出';
}
export function familyTags(id:string,month:number){const people=householdPersons(id),head=people[0];if(!head)return [];const tags:string[]=[];if(people.some(p=>p.partner))tags.push('夫妻家庭');if(head.marriage==='widowed')tags.push(head.gender==='f'?'寡妇户':'鳏夫户');if(head.marriage==='divorced'||(head.marriage==='widowed'&&people.some(p=>['儿子','女儿'].includes(p.relation)&&ageAt(p,month)<18)))tags.push('单亲家庭');if(people.some(p=>leftBehind(p,month)))tags.push('留守儿童家庭');if(ageAt(head,month)>=60&&people.some(p=>['孙子','孙女'].includes(p.relation)&&ageAt(p,month)<18))tags.push('隔代照护');if(ageAt(head,month)>=60&&people.every(p=>ageAt(p,month)>=60||(!p.original&&['migrant','annual','boarding'].includes(p.rhythm))))tags.push('空巢老人家庭');if(people.some(p=>p.rhythm==='migrant'||p.rhythm==='annual'))tags.push('外出务工 / 生活');return tags;}
export function rosterStats(gs:Pick<GameState,'month'|'families'>){const tracked=HOUSEHOLD_PEOPLE.filter(p=>gs.families.some(f=>f.id===p.familyId));return {total:tracked.length,present:tracked.filter(p=>canMeet(p,gs)).length,returned:tracked.filter(p=>presenceAt(p,gs)==='returned').length,children:tracked.filter(p=>ageAt(p,gs.month)<18).length,youth:tracked.filter(p=>ageGroup(p,gs.month)==='青年').length,middle:tracked.filter(p=>ageGroup(p,gs.month)==='中年').length,elder:tracked.filter(p=>ageGroup(p,gs.month)==='老年').length,leftBehind:tracked.filter(p=>leftBehind(p,gs.month)).length};}

/** 年龄按游戏月推进；儿童自然进入下一教育阶段，出生档案仍保持同一身份。 */
export function occupationAt(p:HouseholdPerson,month:number):string {
 const age=ageAt(p,month);
 if(p.age>=18)return p.occupation;
 if(age<3)return '婴幼儿';if(age<6)return '学龄前儿童';if(age<12)return '村小学生';if(age<15)return '初中生';if(age<18)return '高中阶段学生';return '青年 / 继续学习';
}
