
'use strict';
(function(root,make){
  if(typeof module==='object'&&module.exports)module.exports=make(require('./calendar'),require('./third-party/lunar'));
  else root.Mingshu=make(root.GuanShi,root);
})(globalThis,function(G,{LunarUtil:U,Solar}){
// Original symbolic readings. The season, traditional markers and transitions
// are derived from the same calendar data as the four-pillar table.
const profiles={
甲:['春木参天 夏木成荫 秋林挺立 寒松抱雪','向上生长的树','认定了方向，就愿意做带头走第一步的人。碰到分歧，常常先问这件事合不合道理。','认准了一个道理，容易听不进别人的难处。给对方留条路，事情反倒走得远。','把大目标拆成几段，亲眼看见自己走到了哪一步','规划路线、带队搭建、观察自然','听完彼此的理由，一起定个双方认可的规矩'],
乙:['春藤抽芽 碧藤绕树 秋兰含香 冬藤向阳','顺势而长的花藤','看着随和，心里自有方向。正面走不通时，往往能换个角度，把自己想做的事做下去。','太会察言观色，自己的需要容易排在最后。心里有了偏好，早点讲出来会更自在。','先看别人怎么做，再照自己的心意改一处','续编故事、画画、种一株植物','先给两个都能接受的选择，再听听选它的理由'],
丙:['春晖满园 盛夏当空 秋阳照野 冬日暖阳','洒向四方的日光','心里有了好点子，很难一直藏着。人多却冷场时，往往愿意先开口，帮大家把气氛带起来。','一热心就容易替大家把主意拿了。留一点空白，慢半拍的人才有机会说出真话。','把新知识讲给别人，边说边发现自己哪里还没懂','即兴讲故事、舞台表演、组织游戏','先回应那份兴奋，再约定轮到谁发言'],
丁:['春夜微灯 夏夜流萤 秋窗灯暖 雪夜明灯','照亮近处的一盏灯','能记住别人顺口提过的小事，表达心意也常落在细节里。遇见真喜欢的事，很愿意花时间琢磨。','一处没做好，容易在心里反复重演。把已经做好的部分说出来，才看得清下一步。','在安静的地方沉进去，一次只改进一个细节','乐器、手工、给喜欢的人写一封信','指出具体哪一步做得好，再单独聊哪里能试试新办法'],
戊:['青山迎春 夏山叠翠 秋山凝碧 雪岭藏峰','站得稳的一座山','答应过的事会放在心上。别人慌张时，反倒愿意稳住节奏，把眼前最要紧的事处理好。','习惯了一个做法，临时换方向会有些吃力。给新办法留一次小试验，心里就有底了。','先摸清全貌，再从头到尾独立做一遍','模型、棋类、搭一座结实的桥','有变化时提早说清原因，给一点适应的余地'],
己:['春田新绿 夏野丰茂 秋田稻香 冬田蓄力','能滋养万物的田土','擅长把零散的东西收拢起来。旁人只看见一个想法，自己已经想到了还缺什么、谁能帮上忙。','容易把照顾所有人当成自己的任务。偶尔把事情分出去，也给自己留点余地。','把知识放进生活里，亲手做上一遍','照料花草、做手账、一起烘焙','让彼此轮流做主，别让懂事的一方总是先让步'],
庚:['春雷淬锋 炉火成器 秋金出鞘 寒锋映雪','千锤百炼的钢铁','看见问题就想动手解决。越到需要拿主意的时候，越能把纷乱的局面理出一个先后。','话说得利落，有时显得太硬。先问对方想听建议还是想被听见，往往能省去一场争执。','定个有反馈的小目标，一边挑战一边修正','球类、拆装模型、限时解谜','讲清底线，至于怎么做，留出自己尝试的空间'],
辛:['春露凝珠 夏玉生辉 秋月映金 雪里明珠','细细打磨的珠玉','对细微差别很敏感。别人觉得差不多的时候，常能看出再改哪一点会更漂亮、更准确。','心里那把尺子也容易用在自己身上。允许有份粗糙的初稿，才有机会把它磨得漂亮。','对比两个版本，讲清更喜欢哪一处','摄影构图、拼图、分辨节奏和音色','先说出欣赏的地方，再一起商量最值得改动的一点'],
壬:['春江潮生 夏川奔涌 秋水长天 冬江远流','一路汇流的江河','喜欢把看似无关的事连起来想。换个环境，往往能很快找到能交流的人和能尝试的新路子。','眼前的路一多，容易刚有进展就想换题。选一件事做到底，让人看见成果。','带着同一个问题到不同地方找答案，再把线索串起来','地图、采访、跨主题的小调查','先讲想去哪里，再商量到哪一步要停下来看看结果'],
癸:['春雨润物 夏夜甘霖 秋露入怀 冬雪无声','润物无声的雨露','常常先观察一阵，等细节都弄明白了，才说出自己的判断。容易注意到别人语气里没说完的那一半。','想到了许多可能，却迟迟没把疑问说出口。与其猜上几天，可以先问一句具体的话。','留一点时间独处消化，用图或文字把想法整理出来','记录天气、推理故事、观察日记','一次只问一个问题，给一点时间想好再回答']
};
const seasons={
木:['草木逢春，枝叶长得快，选好方向伸展，才不至于处处分心。','盛夏的树木忙着开花结果，得在热闹里给自己一点滋养。','秋木逢修剪，删去旁枝才能集中力气，懂得取舍是这幅画里的功课。','冬木先养根，有了暖意，藏在枝头的芽才会舒展。'],
火:['春木生火，灵感多从新见闻中来。','盛夏光足，最容易被人看见。留点耐心听别人说，热情才接得住回应。','秋日的光照见收成，值得花心思把半成品好好收尾。','冬天的火格外显眼，一句鼓励、一次主动，都容易让人记住。'],
土:['春土托住新芽，先分清哪一块值得长期照料。','夏土得日照，也怕太干。给计划留余地，临时的变化就能接得住。','秋土重收成，把经历整理成方法，下一次就不必从头再来。','冬土像在蓄力，安静的日子里，常在为下一步作准备。'],
金:['春金像园丁的剪刀，知道在哪里下剪，比处处使劲更重要。','夏金经火锤炼，遇见要求高的事，更能磨出真本领。','秋金锋芒显露，眼光准，决断快。难的是把话说到别人愿意听。','冬金清冷，判断细致。想法再周全，也要找个机会让人看见。'],
水:['春水灌田，容易把精力花在扶持别人上，也要记得自己的方向。','夏水贵在有源，忙着应付眼前的事时，要给自己留点新输入。','秋金生水，收集线索是长处，能讲成一条清晰的思路就更好。','冬水深藏，表面安静，心里却转得快。愿意迈出第一步，思路就有了出口。']
};
// Motif, offer, work, finances, relationships, learning, young child, difficulty,
// interaction style, long-term theme and a monthly focus.
const themes={
比肩:['独立当家','自己掌舵的一年','适合独立负责一块工作。有人和你做相似的事，反而更容易看清自己的长处。','财路线索在自己能反复交付的本领上。和熟人合作，先约好谁负责什么。','两个人都想自己做主，把哪些事一起定、哪些各自定讲清楚，反而更亲近。','给自己定一个能独立完成的题目，从准备一直做到展示。','小小的“我来”值得被看见。留一件力所能及的事，由孩子自己完成。','心里想自己做主，容易把人家的帮忙也挡在门外。','并肩同行','欣赏有自己生活、能平等商量的人。一起完成一件费工夫的事，比单方面被照顾更容易动心。','把自己的专长做出辨识度','独立试一次，再和同伴交换做法'],
劫财:['结伴争先','人脉带来新机会','熟人牵线、同行交流的机会值得留意。一起动手，比光聊想法更能看出谁合拍。','人情往来是重点。涉及共同开销，把彼此的预期先说清楚。','新缘分常从朋友圈的共同活动开始。已有伴侣，热闹之外也要留一段两个人的时间。','适合结伴练习、参加团队项目。遇见水平相近的伙伴，学习劲头容易被带起来。','相处里的重点是轮流和分享。一起玩的时候，给每个人都留个位置。','一时好胜，容易许下超出自己时间的承诺。','从朋友到知己','容易和能一起玩、一起闯的人聊出感情。一起经历点小意外，彼此的脾气就更看得清。','在合作与竞争中找到好搭档','找个同伴，做一件独自难完成的事'],
食神:['才艺开花','好手艺有了回响','积累多年的小本领有机会被看见。拿出一件完整的作品，容易引来愿意长期合作的人。','财路更偏向口碑和回头客。最能留住人的，常是别人一试就懂的好品质。','在轻松的日常里更容易拉近距离。一起做饭、逛展，比安排一场隆重的见面更自然。','喜欢的事有机会从随手玩玩变成一件作品。给它一个能被人看见的舞台。','多留意什么声音、色彩或游戏能让孩子一玩再玩，兴趣就在这些重复里。','享受过程之余，记得给作品定一个收尾的日子。','烟火里见真情','容易被能让人放松的相处打动。一起好好吃顿饭、分享生活趣事，会在心里记很久。','把爱好慢慢磨成招牌本领','完成一件能和人分享的作品'],
伤官:['才思外露','想法有了出头的机会','适合展示方案、改进旧做法。越是意见不同，越要拿出一个让人看得懂的例子。','财路的线索在解决具体麻烦。说清替别人省下了什么，才容易让本领被认可。','容易被聊得来、有自己见解的人吸引。意见不同时，给对方留一句说完的时间。','提问和表达是主角。把不同的解法讲给别人听，常会有意想不到的收获。','这段时光的主题是表达。一个声音、一个表情，都可以成为大人和孩子轮流回应的小游戏。','灵感跑得比耐心快，话说重了可能掩盖好主意。','先懂心，再动情','最动人的时刻，可能是自己刚冒出个奇怪的想法，对方就笑着接住了。能有来有回，比条件相似更吸引人。','走出自己的路，让新方法被人看见','把一个不满意的地方改出新样子'],
正财:['稳中有得','付出看得见收成','手上已有的事比新头衔更值得深耕。把成果记录下来，适合用事实谈下一步的分工。','正财重持续回报。值得留意的是稳定合作、已完成的交付和之前约定的报酬。','重心落在承诺上。一个说到做到的小约定，胜过很多次笼统地说“以后再说”。','订一个能天天看见进度的小目标，持续做完一件事会很有满足感。','熟悉的日常带来踏实感。重复一个小仪式，慢慢就知道下一步会发生什么。','太在意眼前的收获，可能低估需要时间的本事。','细水长流','会从守时、记得承诺这些小事里判断真心。日子能一起安排，安全感才一点点累积。','把零散成果变成长期积累','兑现一个小约定，把手头的事做完'],
偏财:['活用机缘','新机会来自意外的交集','跨团队合作、朋友介绍或旧客户的新需求值得听听。不同圈子碰到一起，容易生出好点子。','偏财重灵活的合作。项目、转介绍和额外委托都值得留意。先看清要付出多少时间，再分辨机会的分量。','新鲜的场合容易打开心扉。彼此是否合拍，还要看热闹过后能聊些什么。','适合换个场景学习。一次参观、一次小调查，都可能把分散的知识连起来。','身边的新鲜事物是主题。给孩子两样不同的东西，看看更好奇哪一个。','机会一多容易分神，真正做完的才算数。','相逢有趣，相守有心','喜欢大方、懂得照顾场面的人。在共同出游、朋友聚会时，比正式见面更放得开。','让不同圈子的资源互相接得上','换个场合，听听平日接触不到的想法'],
正官:['担起责任','更大的托付在眼前','适合承担新职责、参加评审，或把角色正式定下来。过去守过的承诺，这时最有说服力。','财路和正式职责、长期信用相连。新增了哪些工作，最好和相应的回报一起谈清楚。','关系能不能向前走，适合看看彼此对承诺和未来安排的看法是否相近。','适合为比赛、考试或集体任务做有步骤的准备。知道规则后，再练独立判断。','熟悉的顺序让相处更有默契。一个简短的提示，接上一件固定的小事就够了。','顾着把事情做对，也要问问自己想不想做。','一诺千金','看重一个人对待承诺的态度。关系越认真，越希望彼此能把未来的安排讲清楚。','从守好承诺到赢得更大信任','把模糊的期待变成彼此同意的约定'],
七杀:['迎难破题','关键时刻见真功','容易遇到时间紧、难度高的任务。找准最先要解决的一件事，反而能显出判断力。','机会常和承担难题放在一起。弄清交付范围，别把所有额外要求都揽到自己身上。','相处容易直奔主题。给彼此一点做决定的时间，默契才有机会跟上。','挑战能带来动力。把难题拆小一些，每完成一段就回头看看用了什么方法。','多留意孩子对新体验的反应。大人陪着试一小步，什么时候继续由孩子的反应来定。','事事都想速战速决，容易忽略对方的节奏。','心动在果敢之间','容易注意到遇事不躲、有担当的人。相处久了，能不能尊重彼此的步调尤其重要。','在难题里练出判断和担当','挑最关键的一关，先试一小步'],
正印:['贵人指路','有人点拨，学有所成','适合向有经验的人请教。带上自己试过的方案去问，比笼统地求指点更容易得到帮助。','这一年看重知识和信用的积累。留意哪些学到的办法，能让原来的工作做得更好。','遇到愿意认真听你说话的人，容易生出信任。也别忘了问问对方最近在忙什么。','好老师、好书或一次耐心的讲解容易带来启发。再讲给别人听，才知道懂了多少。','陪伴和模仿是主题。重复一个温柔的动作，留一点时间等孩子回应。','有人带路是好事，最后一步仍要自己试。','心安处是归处','温和、愿意听你把话说完的人，更容易让你卸下防备。关系常从一次被理解的经历开始。','多向好老师请教，打牢基础','带着具体问题去找一位过来人'],
偏印:['另辟蹊径','冷门兴趣里有转机','适合钻研一个长期没解决的问题。换一种工具，找一个不同领域的例子，可能就有新思路。','值得留意的是小众需求。把复杂问题说得简单，让需要的人知道你能帮上什么忙。','更需要留有个人空间的相处。安静的时候也可以让对方知道，你只是需要独处一会儿。','顺着一个特别好奇的问题查下去，可能发现自己很愿意深入的方向。','留一点安静探索的时间。看看孩子会被什么细节吸引，大人也可以跟着一起发现。','越琢磨越有意思，容易忘了把结论和别人交流。','知音难得','比起时时黏在一起，更珍惜有人懂那些没说出口的小爱好。一起安静做各自的事，也是一种亲近。','把少有人注意的线索钻研成专长','换个角度重新看一道老问题']
};

const combos=[
 ['伤官','偏财 正财','伤官生财','靠新点子打开财路','看出哪里不顺手，想出一个更巧的办法，再让别人愿意为它买单。','产品设计、技术改进、内容策划','拿出一个让人能亲自试用的成品，比讲十遍都有说服力。','把一个熟悉的故事改编成自己的小绘本，讲给家人听，还能根据听众的反应再改一遍。'],
 ['食神','正财 偏财','食神生财','靠拿手本领积累口碑','把一件喜欢的事练得又稳又好，别人认可了这份手艺，才会再来找你。','创作、教学、工艺、长期客户服务','最怕样样都接，挤掉练手艺的时间。','把喜欢的手工一步步做细，慢慢有了让人一眼认得出的风格。'],
 ['七杀','偏印 正印','杀印相生','难题里藏着进阶的机会','碰到有压力的任务，先找懂行的人拆解，再把经验练成硬本领。','工程排障、应急协调、专项研究','有挑战的差事也得有学习的空间，先看能跟谁学、手上有多少支持。','第一次没拼好的模型，拆开看看卡在哪里，找到窍门后再挑战一次。'],
 ['正官','正印 偏印','官印相生','专业和信用是立身之本','有人愿意教，自己也愿意按高标准做。事情经得起检查，才有更大的托付。','专业服务、项目管理、质量管理','照章办事之外，记得把自己做过的判断和改进讲清楚。','从跟着示范学，到能独立完成，再把步骤耐心教给同伴。'],
 ['食神','七杀','食神制杀','以巧解难，凭本领出头','越是棘手的事，越能看出熟练和方法的用处。','技术攻关、现场执行、竞技训练','把处理难题的办法教给同伴，免得往后每次都要自己救场。','把难题拆成小游戏，在闯关里摸清规律。'],
 ['正财 偏财','正官','财生官','做出成绩，再担重任','能安排好手里的资源，身边人才愿意把更重要的事交出来。','运营管理、资源协调、项目交付','先讲清责任和能调动的资源，再决定接下多少事。','能把一场小活动从准备材料、分工一直做到收尾。'],
 ['伤官','正印 偏印','伤官与印同现','能钻研，也敢提新办法','先把前人的做法弄懂，再问有没有更简单的路。最值钱的地方，是能把不同意见变成可行方案。','研究开发、咨询、编辑、技术培训','提出质疑时顺手给个验证办法，直率就更容易被当成真本事。','看过一本书后提出不同看法，还愿意翻回去找证据。'],
 ['比肩 劫财','食神 伤官','比劫生食伤','在同伴间切磋出本事','碰上旗鼓相当的人，学得更快。和别人一起做出作品，容易带来下一次机会。','团队创作、协作开发、活动策划','事前讲好各自负责哪一段，让每个人的贡献都被看见。','和伙伴轮流出主意，把各自画的一小块拼成一幅大画。'],
 ['正印 偏印','比肩 劫财','印生比劫','先学成一技，再与人并肩','跟着榜样学，回到同伴中练。越肯分享，越容易形成自己的圈子。','专业培训、知识服务、团队研发','别总在等准备好，试着把最新学到的一招当场用给别人看。','刚从大人那里学会一个方法，转身就愿意带同伴一起试。']
];
const jobs={比肩:'技术专长、独立创作、项目负责',劫财:'商务拓展、团队协作、活动组织',食神:'设计、料理、教育、手工',伤官:'创新设计、产品开发、表达传播',正财:'项目执行、运营、流程管理',偏财:'客户服务、市场拓展、资源协调',正官:'团队管理、质量把关、公共服务',七杀:'技术排障、现场组织、竞赛训练',正印:'研究、教育、专业咨询',偏印:'调查分析、创意设计、探索研究'};
const headings={main:'命格总评',money:'事业财运',love:'感情姻缘',study:'学业成长',year:'流年运势',chart:'八字排盘'};
const groups=[['申子辰','水','酉','寅'],['寅午戌','火','卯','申'],['巳酉丑','金','午','亥'],['亥卯未','木','子','巳']];
const meetings=[['寅卯辰','木'],['巳午未','火'],['申酉戌','金'],['亥子丑','水']];
const guiren={甲:'丑未',乙:'子申',丙:'亥酉',丁:'亥酉',戊:'丑未',己:'子申',庚:'丑未',辛:'寅午',壬:'卯巳',癸:'卯巳'};
const wen={甲:'巳',乙:'午',丙:'申',丁:'酉',戊:'申',己:'酉',庚:'亥',辛:'子',壬:'寅',癸:'卯'};
const hint={天乙贵人:'留意愿意示范和引路的长辈、老师或伙伴。',文昌:'多给自己读书、写作和展示才艺的机会。',桃花:'人缘是亮点，在共同兴趣里更容易遇到聊得来的人。',驿马:'走动和变化值得留意，换个环境也许会有新发现。'};
const terms='立春 惊蛰 清明 立夏 芒种 小暑 立秋 白露 寒露 立冬 大雪 小寒'.split(' ');
const pair=z=>U.HE_ZHI_6[U.ZHI.indexOf(z)-1],clash=z=>U.CHONG[U.ZHI.indexOf(z)-1];
const god=(a,g)=>U.SHI_SHEN[a.dm+g];
const clock=()=>new Date(Date.now()+28800000).toISOString().slice(0,19).replace('T',' ');
const cache=new Map();
function bounds(y){
  if(!cache.has(y)){
    const jq=Solar.fromYmd(y,6,1).getLunar().getJieQiTable();
    const rows=terms.map((name,i)=>{
      const t=jq[i===11?'XIAO_HAN':name];
      return {name,from:t.toYmdHms(),gz:t.getLunar().getMonthInGanZhiExact()};
    });
    rows.forEach((m,i)=>m.until=rows[i+1]?.from||jq.LI_CHUN.toYmdHms());
    cache.set(y,rows);
  }
  return cache.get(y);
}
function seasonYear(t){
  const y=+t.slice(0,4);return t<bounds(y)[0].from?y-1:y;
}
const stemList=a=>a.pillars.flatMap((p,i)=>p&&i!==2?[[p.god,'年月日时'[i]+'干'+p.gan]]:[]);
const hiddenList=a=>a.pillars.flatMap((p,i)=>!p?[]:p.hidden.map(h=>[h.relation,'年月日时'[i]+'支'+p.zhi+'中藏'+h.g]));
const reasons=arr=>arr.map(([who,where])=>where+'为'+who).join('，')+'。';
function route(a){
  const top=stemList(a),sub=hiddenList(a).find(x=>x[1].startsWith('月支'));
  for(const list of [top,sub?[...top,sub]:top]){
    for(const [left,right,name,title,body,job,warning,kid] of combos){
      const x=list.find(o=>left.includes(o[0])),y=list.find(o=>right.includes(o[0]));
      if(x&&y)return {name,title,body,job,warning,kid,why:reasons([x,y])};
    }
  }
  const prime=top.find(x=>x[1].startsWith('月'))||top[0]||hiddenList(a)[0];
  const name=prime[0],t=themes[name];
  return {name,title:t[10],body:t[2],job:jobs[name],warning:t[7],kid:t[5],why:reasons([prime])};
}
function profile(a,now=clock()){
  if(!a.dm)return null;
  const born=a.date+' '+(a.input.unknown?'00:00':a.time)+':00';
  const min=a.pillars[0]?.gz===G.cycle(a.input.y-1)?a.input.y-1:a.input.y;
  const current=seasonYear(now),start=Math.max(current,min),last=Math.max(min+99,start+24);
  const periods=[];
  if(a.luck){
    const first=Solar.fromYmdHms(...a.luck.startTime.split(/[- :]/).map(Number));
    const idx=U.JIA_ZI.indexOf(a.luck.periods[0].gz);
    for(let i=0;i<=(last+1-a.luck.periods[0].year)/10;i++){
      const from=first.nextYear(i*10).toYmdHms();
      const gz=U.JIA_ZI[(idx+60+(a.luck.forward?i:-i))%60];
      const rel=god(a,gz[0]);
      periods.push({from,gz,rel,theme:themes[rel][10]});
    }
  }
  const m=a.pillars[1]?.zhi,day=a.pillars[2].zhi,ds=a.pillars[2].hidden[0];
  const n=m?'寅卯辰巳午未申酉戌亥子丑'.indexOf(m):-1,s=Math.floor(n/3);
  const [names,image,trait,blind,learn,hobby,talk]=profiles[a.dm],dm=a.dm+a.element;
  const phrase=m?names.split(' ')[s]:dm+'日主';
  const season=m?'初仲暮'[n%3]+'春夏秋冬'[s]:'月份待定';
  const warm=s===3&&a.element==='木'&&a.pillars.some(p=>p?.gan==='丙');
  const climate=warm?'盘中又有丙火，像冬日里照进来的阳光，得了暖意，就愿意舒展枝叶。':m?seasons[a.element][s]:'这天交节，月份还需要出生时间才能确定。';
  const young=now.slice(0,10)<(a.input.y+18)+a.date.slice(4);
  const tri=groups.find(t=>t[0].includes(day));
  const star={天乙贵人:guiren[a.dm],文昌:wen[a.dm],桃花:tri[2],驿马:tri[3]};
  const z=a.pillars.filter(Boolean).map(p=>p.zhi);
  return {a,now,min,born,periods,current,start,last,s,season,phrase,young,story:route(a),z,day,m,ds,dm,image,trait,blind,learn,hobby,talk,star,climate,mate:pair(day)};
}
function stars(b,z){return Object.keys(b.star).filter(k=>b.star[k].includes(z))}
function link(b,z){
  const k=b.day;
  if(z===pair(k))return ['六合',`${k}与${z}相合，相处、合作是亮点。有件事不妨邀请合得来的人一起做。`];
  if(z===clash(k))return ['相冲',`${k}与${z}相冲，传统上取变化之意。行程和约定留点余地，遇到分歧先确认彼此的节奏。`];
  if(z===k)return ['日支重逢',`日支${z}再度出现。熟悉的相处方式值得重看，老问题也可以试一种新解法。`];
  const tri=groups.find(([g])=>g.includes(z)&&!b.z.includes(z)&&[...g].every(c=>c===z||b.z.includes(c)));
  if(tri)return ['三合',`${z}和原局凑齐了${tri[0]}三合，取${tri[1]}的意象。几件分散的事有机会由同一群人串起来。`];
  if(b.z.includes(clash(z)))return ['相冲',`${z}与原局${clash(z)}相冲。平时习惯的安排可能需要调整，新的做法也值得试试。`];
  if(b.z.includes(pair(z)))return ['六合',`${z}与原局${pair(z)}相合。留意身边常打交道的人，彼此容易找到搭把手的地方。`];
  const sub=god(b.a,U.ZHI_HIDE_GAN[z][0]);
  return [sub,`${z}的本气对应${sub}，还有一层“${themes[sub][0]}”的意味。${themes[sub][7]}`];
}
function yearData(b,y){
  if(!Number.isInteger(y)||y<b.min||y>b.last)throw RangeError('年份超出范围');
  const w=bounds(y),till=w[11].until,from=w[0].from>b.born?w[0].from:b.born;
  const gz=G.cycle(y),age=Math.max(0,y-b.a.input.y),child=age<18;
  const rel=god(b.a,gz[0]),t=themes[rel],st=stars(b,gz[1]),l=link(b,gz[1]);
  const before=b.periods.filter(p=>p.from<=from).at(-1)||null;
  const change=b.periods.find(p=>p.from>from&&p.from<till)||null;
  const period=change||before;
  const phase=!b.a.luck?'出生时辰待定，流年只和已知的命盘对照。':!period?
    `第一步${b.periods[0].gz}大运约从 ${b.periods[0].from.slice(0,10)} 开始。这一年还在起运前，先看流年本身。`:
    (change?`约 ${change.from.slice(0,10)} ${before?'从'+before.gz+'大运转入':'进入第一步'}${period.gz}大运。`:
      `约 ${period.from.slice(0,10)} 进入${period.gz}大运。`)+
    (period.rel===rel?`大运和流年的天干都对应${rel}，“${t[0]}”这个主题在两处呼应。`:
      `这十年走的是${period.rel}运，适合${period.theme}。这一年遇上${rel}，可以从“${t[0]}”入手。`);
  const lead=child?t[age<6?6:5]:t[2],title=child?t[0]:t[1];
  const areas=child?[['家人相处',age<2?'多留意孩子主动发出的声音和表情。顺着眼前的兴趣回应，一来一回就是交流。':b.talk+'。']]:[['财运机会',t[3]],['感情相处',t[4]]];
  areas.push(['值得留意',l[1]]);
  for(const k of st)areas.push([child&&k==='桃花'?'人缘':k,age<6?({天乙贵人:'长辈的陪伴和照料是这一年的贵人缘。',文昌:'把文昌看作好奇和模仿。多讲故事，留意孩子喜欢重复听哪一段。',桃花:'孩子的人缘，先从亲近家人的笑脸和回应里看。',驿马:'换个角度一起看窗外的风景，也能从熟悉的环境里找到新鲜感。'}[k]):hint[k]]);
  return {y,from,till,gz,age,child,rel,title,lead,tag:t[0],st,l,period,change,before,phase,areas,
    detail:`${gz}年的天干${gz[0]}，对${b.dm}日主来说是${rel}。${child?'给成长留一点自己的节奏。':t[7]}`};
}
function monthData(b,y){
  const u=yearData(b,y);
  return bounds(y).filter(m=>m.until>u.from).map(m=>{
    const from=m.from<u.from?u.from:m.from;
    const rel=god(b.a,m.gz[0]),t=themes[rel],st=stars(b,m.gz[1]);
    const focus=u.child?t[u.age<6?6:5]:t[11]+'。';
    const l=link(b,m.gz[1]);
    return {...m,from,rel,tag:t[0],focus,st,l,background:u.rel===rel?
      `月干、年干都对应${rel}，这一月呼应全年的“${u.tag}”。`:`年看${u.rel}，到了${m.name}这段，${m.gz[0]}对应的${rel}是月里的侧重点。`};
  });
}
function highlights(b,type){
  const start=Math.max(b.start,['love','money'].includes(type)?b.a.input.y+18:b.min);
  const out=[];
  for(let y=start;y<start+12;y++){
    const gz=G.cycle(y),rel=god(b.a,gz[0]),z=gz[1],labels=[];
    if(type==='money'&&['正财','偏财'].includes(rel))labels.push(rel);
    if(type==='love'){
      if(b.star.桃花===z)labels.push('桃花');
      if(z===b.mate)labels.push('日支六合');
    }
    if(type==='study'){
      if(b.star.文昌===z)labels.push('文昌');
      if(rel.endsWith('印'))labels.push(rel);
    }
    if(type==='main')labels.push(...stars(b,z).filter(k=>['天乙贵人','驿马'].includes(k)));
    if(labels.length)out.push({y,gz,labels});
  }
  return {start,out};
}

function branches(b){
  const z=b.z,meet=meetings.find(([g])=>[...g].every(c=>z.includes(c)));
  const tr=meet||groups.find(([g])=>[...g].every(c=>z.includes(c)));
  const k=[b.day,...z].find(x=>z.includes(clash(x))),h=z.find(x=>z.includes(pair(x)));
  const words=[];
  if(tr)words.push(`地支里${[...tr[0]].join('、')}齐见，传统上称为${meet?'三会':'三合'}，${tr[1]}的意象很突出。`+
    ({木:'想生长，也爱尝试新事物。',火:'一旦有了热情，就愿意让大家看见。',金:'看得出差别，遇事愿意定个标准。',水:'线索接得快，能装下好几种可能。'}[tr[1]]));
  if(k)words.push(`${words.length?'同时，':''}${k}与${clash(k)}相冲，`+
    (clash(b.day)===b.m?'月支和日支各有一股劲，像是外界希望照着安排走，心里却想自己试一遍。给选择留点空间，反倒容易配合。':'也有一股想换环境、换做法的劲头。遇到卡住的事，走出去看看可能就有新思路。'));
  else if(h)words.push(`${h}与${pair(h)}相合，常借来谈默契。身边有个愿意搭把手的人，事情就容易向前走。`);
  else if(!tr)words.push(`日支${b.day}里藏着${b.a.pillars[2].hidden.map(k=>k.g).join('、')}，其中${b.ds.g}对应${b.ds.relation}。${themes[b.ds.relation][7]}`);
  return words.join('');
}
function reading(b,type){
  const {a,dm,image,story:r,ds,day,star}=b,t=themes[ds.relation];
  const links=highlights(b,type),when=links.start+' – '+(links.start+11);
  const seat=`日支${day}的本气是${ds.g}，对${dm}来说是${ds.relation}。`;
  const why=`以${dm}为日主，${r.why}这里取“${r.name}”这条线索来读。`;
  let title,sub,lead,chapters,prompt,rule;
  if(type==='main'){
    title=b.phrase;sub=dm+'日主 · '+b.season+(b.m?' · '+b.m+'月':'');
    const signal={'伤官生财':'冒出的新点子，最有机会变成别人也用得上的东西。','食神生财':'兴趣一旦练成了手艺，就容易靠口碑得到回报。','官印相生':'遇到好老师、学成真本事，再赢得信任，是盘里很清楚的一条路。'}[r.name]||r.body;
    lead=`${dm}像${image}。${b.climate}${signal}`;
    const keys=[...new Set(b.z.flatMap(z=>stars(b,z)))];
    const luck=keys.length?keys.map(k=>`${k}落在${[...new Set(b.z.filter(v=>star[k].includes(v)))].join('、')}。${b.young&&k==='桃花'?'孩子的桃花可以理解为人缘，留意怎样和同伴交朋友。':hint[k]}`).join(''):'本命地支没有直接遇到这里选用的四个标记。流年逢'+[...star.天乙贵人].join('、')+'仍能遇见天乙贵人，适合留意谁能为自己指路。';
    chapters=[
      ['性格里最鲜明的一面',b.trait+b.blind,`出生日是${a.pillars[2].gz}，以${a.dm}为日主，属${a.polarity}${a.element}。${b.m?'按节气生在'+b.season+'，在'+a.previous.name+'与'+a.next.name+'之间。':''}`],
      [b.young?'最值得留意的天分':'靠什么容易出头？',b.young?`可以留意这样的场景。${r.kid}长大后，这份本领也可以用在${r.job}上。`:r.title+'。'+r.warning,why],
      ['顺境和波折从哪里来？',branches(b),'看已知地支有哪些字彼此呼应，又有哪些字相冲。相冲在这里取变化的意思。'],
      ['贵人、人缘与机会',luck,`按日干${a.dm}查天乙贵人和文昌，按日支${day}查桃花和驿马。`]
    ];
    prompt='哪几年有贵人或变动？';rule=`日干${a.dm}遇${[...star.天乙贵人].join('、')}看贵人，日支${day}遇${star.驿马}看驿马。前者看有人提点，后者看出行、换环境。`;
  }else if(type==='money'){
    const match=x=>['偏财','正财'].includes(x[0]);
    const direct=stemList(a).filter(match),list=direct.length?direct:hiddenList(a).filter(match);
    const types=[...new Set(list.map(x=>x[0]))];
    const desc=types.length>1?'正偏财都见，既有靠固定职责积累的一面，也有靠临时合作得到回报的一面。':
      types[0]==='偏财'?'偏财这条线更显眼。牵线搭桥、一次性的委托、把闲置的本事用在新场景里，都是这种财路的例子。':
      types[0]==='正财'?'正财这条线更显眼。把一门本领做成稳定、可重复的服务，靠交付和信用积累回报。':
      '已知的天干和藏干里没见到财星。这里更值得看的是能靠哪项本领取得信任，财星也会在流年中出现。';
    title=r.title;sub=dm+'日主 · '+r.name;lead=r.body+`可以从${r.job}这类事情里找机会。`;
    chapters=[
      ['适合怎样的工作？',b.trait+`做事时，可以${b.learn}。`,why],
      ['正财和偏财，哪一面更突出？',desc,(list.length?reasons(list):'')+'先查天干，再看地支中的藏干。'],
      ['容易在哪儿吃亏？',b.blind+t[3],seat],
      [b.young?'小时候怎么看出端倪？':'怎样把本事变成机会？',b.young?r.kid+'这些方向可以慢慢观察，让兴趣自己长出来。':r.warning,`从${r.name}这条线索出发，结合实际工作和学习场景来读。`]
    ];
    prompt='哪几年财星露头？';rule='看流年天干何时对应正财、偏财。正财看稳定回报，偏财看合作机缘。年份只标记传统主题，不代表收益。';
  }else if(type==='love'){
    const hit=b.z.includes(star.桃花),he=b.z.includes(b.mate),pull=b.z.includes(clash(day));
    title=t[8];sub=a.pillars[2].gz+'日 · 日支见'+ds.relation;lead=t[9]+(hit?'本命有桃花入盘，传统上也看重相处时的亲和力。':'这张盘的人缘，还可以结合每年的桃花来看。');
    chapters=[
      ['怎样相处更合拍？',b.trait+t[4],seat+'传统上把日支看作夫妻宫，用它来谈亲密关系。'],
      ['桃花缘在哪里？',(hit?`原局已有${star.桃花}，带着桃花的意象。在熟悉的圈子里，多让人看见自己的兴趣，缘分容易从这里开始。`:`已知地支里没有直接见到${star.桃花}。流年遇到${star.桃花}，也是传统上会留意人缘的一段时间。`)+`可以从${b.hobby}之类的共同兴趣聊起。`,`这里用日支查桃花，${day}日看${star.桃花}。桃花也指普通人缘。`],
      ['感情里最该留心什么？',(he?`${b.mate}与${day}相合，有共同的生活节奏时，关系更容易亲近。`:'')+(pull?`${day}与${clash(day)}相冲，个人安排和共同生活容易拉扯。先谈清需要多少独处时间。`:b.blind)+`相处时，可以${b.talk}。`,'把日支与其余位置对照。合用来谈默契，冲用来谈需要协调的差异。']
    ];
    prompt='哪几年桃花和缘分值得留意？';rule=`${star.桃花}年看桃花，${b.mate}年与日支${day}六合。一个看结识新朋友，一个看拉近关系，都不限定婚期。`;
  }else{
    title=t[0];sub=dm+'日主 · 学习与成长';lead=`${b.trait}学习时，可以${b.learn}。`;
    const item=stemList(a).find(v=>v[0].endsWith('印'))||[ds.relation,`日支${day}的本气${ds.g}`];
    chapters=[
      ['天赋容易在哪里显出来？',r.kid+`日常可以试试${b.hobby}，看看哪一项会让人主动想再来一次。`,why],
      ['适合哪种学习节奏？',themes[item[0]][5]+'试着把这份兴趣延续一周，看看自己最愿意花时间的是哪一步。',reasons([item])],
      ['亲子之间怎么说更容易听进去？',b.blind+`家里可以试试这个办法。${b.talk}。`,seat],
      ['文昌和贵人怎么看？',`按日干${a.dm}来找，${star.文昌}是文昌，${[...star.天乙贵人].join('、')}是天乙贵人。${b.z.includes(star.文昌)?'这张盘里已经见到文昌，可以多给表达和展示的机会。':'文昌也可以在流年里遇见，适合借这个话题聊聊读书与表达。'}`,'这里借文昌谈学习与表达，借天乙贵人谈帮助与点拨。']
    ];
    prompt='哪几年适合读书、展示才艺？';rule=`遇到${star.文昌}年看文昌，遇到正印或偏印看学习。可以留意想学的本领、想请教的人。`;
  }
  return {type,title,sub,lead,chapters,prompt,rule,when,links};
}
return {headings,profile,reading,highlights,yearData,monthData,stars,seasonYear,study:rel=>themes[rel][5]};
});
