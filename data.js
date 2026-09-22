export const PLANETS = [
{id:'helios',name:'赫利俄斯',en:'HELIOS · IV',kind:'desert',tag:'荒漠 / 灼热生态',coords:'RA 18h 42m / DEC −28°',temp:'+64°C',signal:'剧烈',color:'#eaaa77',subtitle:'沙海之下，有东西在呼吸。',description:'一颗被双恒星炙烤的边境行星。沙丘吞没了旧日哨站，地震仪却记录着规律的心跳。',mission:'沙海的心跳',boss:'裂地者 · 沙海母体',species:'硅甲掘行体',lore:'它们以地热为食，依靠低频振动交流。巨大的颚也用于把冷却的地壳翻回温热的深层。',story:'2186 年，你离开地球，只想看看宇宙。第 47 天，「候鸟号」收到一段像心跳的求救信号。苏弥坚持这不是机器发出的，周岚则发现信号坐标位于一处废弃前哨。你决定亲自下去看看。',points:[[-28,22],[36,-43]],pointNames:['异常振动源','失联地震站'],choiceTitle:'它在保护什么？',choiceText:'裂隙下方是一片孵化床。地震站的钻机仍在工作，机械振动被幼体误认为求救。苏弥建议发送安抚频率；周岚提醒你，钻芯里也有珍贵的燃料结晶。',choices:[{title:'发送安抚频率，关闭钻机',detail:'保留生态样本 · 巨兽装甲降低 25%',peace:true},{title:'提取燃料结晶，带回地球研究',detail:'装甲完全修复 · 巨兽进入狂暴',peace:false}],debrief:'你终于听懂了那段心跳：它不是向外求救，而是在呼唤沙海里的孩子。'},
{id:'noctis',name:'诺克提斯',en:'NOCTIS · II',kind:'city',tag:'废墟 / 机械生命',coords:'RA 06h 17m / DEC +12°',temp:'+18°C',signal:'不稳定',color:'#b7c8b4',subtitle:'没有人的城市，依然在等待归人。',description:'一座不属于任何已知文明的空城。电网早已崩溃，但深夜的街道，仍有巡逻者经过。',mission:'空城的守夜人',boss:'守夜者 · 城市核心',species:'自组织构装生命',lore:'无数维修机械共享一个记忆中枢。它把坍塌的城市装进自己的躯体，执行数百年前最后一道“守住家园”的命令。',story:'同一段信号出现在诺克提斯。这里的建筑像极了地球，但年代测定显示，它们早在人类远航之前便已存在。每隔十二秒，全城的灯会同时闪一次。苏弥说，那是另一种心跳。',points:[[26,17],[-34,-48]],pointNames:['故障的城市终端','中央记忆阵列'],choiceTitle:'最后一道命令',choiceText:'你读到了守卫的最后记录：“留一盏灯，等他们回来。”它把你当成拆毁城市的入侵者。你可以恢复居民识别码，也可以切断主电网，取走一块完整记忆核心。',choices:[{title:'恢复居民识别，保留记忆',detail:'巨兽防御降低 25% · 保全城市档案',peace:true},{title:'切断电网，取走核心',detail:'装甲完全修复 · 守卫失控',peace:false}],debrief:'那座城市没有忘记自己的居民。你离开时，一盏灯在楼顶亮起，像是在道别。'},
{id:'boreas',name:'霜纪',en:'BOREAS · IX',kind:'ice',tag:'冰原 / 未知共生',coords:'RA 22h 03m / DEC −61°',temp:'−83°C',signal:'微弱',color:'#b5d3dc',subtitle:'冰封的不是废墟，而是一封未寄出的信。',description:'一颗处于漫长极夜的冰封星球。雷达站仍在向群星发送信号，冰层深处有蓝色光芒缓缓移动。',mission:'冰层下的来信',boss:'霜脊 · 冰原回响',species:'晶化共生巨兽',lore:'冰晶不是它的铠甲，而是寄居其上的信息存储生命。三颗星球上的守护者，曾是一张跨越星际的生态网络。',story:'所有坐标最终汇聚在霜纪。三颗星球，三种不同的生命，却有着相同的心跳。暴雪即将关闭最后的着陆窗口。周岚检查完坦克，把地球合影贴在仪表盘旁：“看完这一站，我们就回家。”',points:[[-24,18],[30,-48]],pointNames:['被冰封的生物样本','极地深空发信塔'],choiceTitle:'要让它继续唱下去吗？',choiceText:'冰晶保存着一个消失文明的全部声音。发信塔正在消耗巨兽最后的能量。苏弥找到了能维持低功率通讯的共生频率；直接取走晶体则能得到完整的数据副本。',choices:[{title:'接入共生频率，让信号延续',detail:'巨兽装甲降低 25% · 留下跨星际信标',peace:true},{title:'带走冰晶，保存文明记录',detail:'装甲完全修复 · 共生网络崩溃',peace:false}],debrief:'三段心跳叠在一起，成为一句话：“如果你听到了，请记得我们来过。”你在星图上留下一个新的标记：家园。'}
];
export const TANKS = [
{id:'scout',code:'X-44',name:'霜隼',role:'机动侦察型',color:0xc5d1ce,hp:150,speed:26,damage:48,reload:.68,ability:'相位推进',abilityDesc:'向前突进，短暂无敌；电磁脉冲瘫痪附近敌人。冷却 12 秒。',cooldown:12,weapon:'140 mm 高频脉冲炮',stats:[96,52,67],description:'白色复合装甲与双涡轮推进器。以速度拉开距离，在巨兽的攻击间隙寻找弱点。'},
{id:'bastion',code:'A-91',name:'沙鳐',role:'悬浮防御型',color:0xbba06a,hp:260,speed:17,damage:76,reload:1.05,ability:'穹顶护盾',abilityDesc:'展开持续 7 秒的屏障，抵挡 90% 伤害并回复 25 装甲。冷却 22 秒。',cooldown:22,weapon:'155 mm 重型线圈炮',stats:[56,98,79],description:'四组反重力浮舱与沙金装甲。稳定的悬浮平台和主动防御系统，适合正面交锋。'},
{id:'walker',code:'N-73',name:'归魂者',role:'步行攻坚型',color:0x757b64,hp:210,speed:15,damage:110,reload:1.3,ability:'攻城姿态',abilityDesc:'展开支撑腿，8 秒内主炮双倍伤害、装填加快，移动减缓。冷却 24 秒。',cooldown:24,weapon:'320 mm 磁轨攻城炮',stats:[44,81,100],description:'履带负责远行，机械足负责跨越。强大的攻城炮能击碎巨兽外壳，展开支撑腿后化身移动堡垒。'},
{id:'ranger',code:'V-27',name:'游骑兵',role:'均衡远征型',color:0x7b8362,hp:200,speed:21,damage:62,reload:.8,ability:'纳米蜂群',abilityDesc:'修复 65 装甲、恢复能源，并向附近敌人发射追踪脉冲。冷却 25 秒。',cooldown:25,weapon:'125 mm 多用途电热炮',stats:[73,75,72],description:'可靠的远征伙伴。兼顾机动、火力与续航，让你在一次糟糕的遭遇后重新上路。'}];
export const VOICES={
'desert-intro':['苏弥','林远，地表信号很清晰。前方那片沙丘，正在有规律地起伏。我们去看看。'],
'city-intro':['周岚','城市电网早就停止了。可是你看，那些窗户里还有光。别离队，我们保持通讯。'],
'ice-intro':['苏弥','冰层里有生命反应。它们很微弱，但还在坚持。沿着信号，去找到它们。'],
'desert-scan':['苏弥','这不是矿脉，是孵化床。那些振动，是幼体在向母体求救。'],
'city-scan':['苏弥','它一直在重复最后一道命令，守住家园。也许它并不知道，这里已经没有人了。'],
'ice-scan':['苏弥','这些冰晶里储存着声音。三颗星球，竟然拥有同一段心跳。'],
'desert-boss':['周岚','地面在塌陷！大型生命体出现！保持机动，避开地上的红色预警圈！'],
'city-boss':['周岚','整座废墟都在移动！那是它的身体！瞄准发光的核心！'],
'ice-boss':['周岚','巨兽醒了！冰脊正在充能，小心它的冲击波！'],
'peace':['苏弥','收到。安抚频率已发出。它的护甲正在松动，但防御本能还没有消失。'],
'harvest':['周岚','核心已封存，能量已接入装甲系统。警告，周围的生命体开始躁动了！'],
'evac':['周岚','撤离窗口打开了！我已标记着陆点。别恋战，活着把这些故事带回家。'],
'win':['苏弥','我们安全了。谢谢你没有放弃。今天发现的事情，值得整个地球倾听。'],
'low':['周岚','装甲即将失效！拉开距离，按R启动纳米修复！'],
'repair':['周岚','修复单元已释放。装甲正在恢复，继续前进。'],
'scan':['苏弥','声纳脉冲已发出。附近生命体的位置已同步到雷达。'],
'help':['周岚','我会用无人机支援你。主炮负责巨兽，机炮清理小型目标。'],
'enrage':['苏弥','它的能量正在失控！预警结束前离开红圈！'],
'signal':['苏弥','第一段信号已经解码。前方还有一个节点，我把坐标发给你。'],
'final':['苏弥','如果你听到了，请记得我们来过。林远，这就是它们一直想告诉我们的。我们回家吧。'],
'dead':['周岚','林远！紧急弹射信号已触发！坚持住，我们马上来接你！']};
export const DEFAULT_SETTINGS={master:.8,music:.55,sfx:.75,voice:.9,quality:'high',difficulty:'normal',reduceMotion:false};
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function readSave(){try{const x=JSON.parse(localStorage.getItem('farfield-save-v1'));if(!x||typeof x!=='object')throw 0;return {completed:x.completed&&typeof x.completed==='object'?x.completed:{},discoveries:Array.isArray(x.discoveries)?x.discoveries:[],tank:Math.floor(clamp(Number(x.tank)||0,0,3)),planet:Math.floor(clamp(Number(x.planet)||0,0,2))};}catch{return {completed:{},discoveries:[],tank:0,planet:0};}}
