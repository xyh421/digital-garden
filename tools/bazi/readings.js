'use strict';
// All explanations come from the same computed chart as the traditional table.
(function(root, make){
  if (typeof module==='object' && module.exports) module.exports=make(require('./calendar.js'));
  else root.GuanShiReadings=make(root.GuanShi);
})(globalThis, function(G){
  const labels=['出生年','出生月','出生日','出生时辰'];
  const examples={甲:'大树',乙:'花草和藤蔓',丙:'阳光',丁:'灯火',戊:'山岳',己:'田土',庚:'矿石',辛:'珠玉',壬:'江河',癸:'雨露'};
  const shortDate=s=>s.split('-').map(Number).map((v,i)=>v+['年','月','日'][i]).join('');
  const list=a=>a.join('、');
  const bracket=s=>'“'+s+'”';
  function hourSpan(h){
    const b=(Math.floor((h+1)/2)*2+23)%24;
    return G.pad(b)+':00 到'+(b===23?'次日':' ')+G.pad((b+1)%24)+':59';
  }
  function pair(a,i){
    const p=a.pillars[i];
    if(!p){
      const opts=a.options[i];
      return opts.length?
        {title:labels[i]+'有两种可能',body:'这一天按出生时间可以排出'+opts.map(bracket).join('或')+'。上方的时段表列出了各自对应的时间。'}:
        {title:'不知道几点出生，也可以先看其他部分',body:'传统上每两小时算一个时辰。少了具体时间，就把这两个字留空，避免猜错。'};
    }
    if(i===0){
      const janStart=G.cycle(a.input.y)!==p.gz;
      return {title:'为什么属'+p.animal+'？',
        body:`出生年用“${p.gz}”表示。第二个字“${p.zhi}”对应生肖${p.animal}，所以这份结果写的是“属${p.animal}”。`,
        note:janStart?'这里从立春开始算新的一年。出生时还没到当年立春，所以沿用上一年的两个字。':'这里把立春当作一年的开始。春节和立春日期不同时，生肖可能和家里平时的说法不同。'};
    }
    if(i===1) return {title:'出生月为什么写成“'+p.gz+'”？',
      body:`八字按节气划分月份。出生时已经过了${a.previous.name}，还没到${a.next.name}，这段时间用“${p.gz}”来记。`,
      note:'农历的月份从初一开始，两种算法的月份不一定对得上。'};
    if(i===2){
      const evening=a.adjusted?.args[3]===23;
      const correction=a.adjusted?.date && a.adjusted.date!==a.date?'出生地的太阳时已经换到'+shortDate(a.adjusted.date)+'。':'';
      const dayRule=evening?(a.input.sect===1?'按所选规则，晚上 11 点起就算第二天。':'按所选规则，晚上 11 点到午夜仍算当天。'):'';
      return {title:'为什么叫“'+a.dm+a.element+'”？',
        body:`出生日这一组是“${p.gz}”。第一个字“${p.gan}”属${a.element}，所以叫“${p.gan}${a.element}”。命理书上说的“日主”，指的就是这个“${p.gan}”。`,
        note:correction+dayRule||`古人常用${examples[p.gan]}来比喻${p.gan}${a.element}。这是帮助记忆的比喻，不能据此判断性格。`};
    }
    const ad=a.adjusted;
    const time=a.input.lon===null?`出生时间 ${a.time}`:`按出生地换算后，真太阳时约为 ${ad.time.slice(0,5)}`;
    return {title:'为什么是'+p.zhi+'时？',
      body:`古人把一天分成 12 个时辰。${hourSpan(ad.args[3])} 叫“${p.zhi}时”。${time}，就在这两个小时里。`,
      note:`结合当天的日期，给“${p.zhi}”配上“${p.gan}”，就得到最后两个字“${p.gz}”。`};
  }

  function groups(a){
    const g=Object.fromEntries(G.phases.map(w=>[w,[]]));
    a.pillars.forEach(p=>{if(p) [...p.gz].forEach(ch=>g[G.phase(ch)].push(ch))});
    return g;
  }
  function elements(a) {
    const g=groups(a),absent=G.phases.filter(w=>!g[w].length);
    const n=Math.max(...Object.values(a.counts));
    const most=G.phases.filter(w=>g[w].length===n);
    const title=list(most);
    const body=most.length===1?
      `${list(g[most[0]])}都属${most[0]}，所以${most[0]}出现最多，共 ${n} 次。`:
      `${title}并列最多，各出现 ${n} 次。`;
    let question,answer;
    if(a.total<8) {
      question='少了出生时间，能看出缺哪一行吗？';
      answer=a.total?`现在只能数出 ${a.total} 个字。补上出生时间后，五行的个数还可能变化。`:'这一天有多种排法，知道出生时间后才能数清每一行有几个字。';
    }else if(absent.length){
      const hidden=[];
      for(const w of absent){
        const p=a.pillars.find(t=>t?.hidden.some(o=>o.wx===w));
        if(p){
          const z=p.hidden.find(o=>o.wx===w);
          hidden.push(`“${p.zhi}”按${p.wx[1]}计，细分时还包含属${w}的“${z.g}”`);
        }
      }
      const single=absent.length===1;
      question=single?`${absent[0]}是 0，取名要补${absent[0]}吗？`:'有几项是 0，取名时要补齐吗？';
      answer=`不用因为这个数字特意${single?'补'+absent[0]:'补齐'}。这里只数写出来的八个字，${list(absent)}没有直接出现。`;
      if(hidden.length)answer+='比如，'+hidden[0]+'。这层细分就叫“藏干”。';
      else answer+='取名时可以优先看读音、寓意和书写是否合适。';
    }else{
      question='五行都有，就代表平衡吗？';
      answer='五类字在这里都出现了。单看每类有几个，判断不了强弱，也不用追求每一类数量相同。';
    }
    return {g,body:a.total?body:'',question,answer,most,absent};
  }
  function common(a,el){
    const m=list(el.most), d=a.dm+a.element;
    if(!a.dm||a.total<8) return null;
    if(!el.most.includes(a.element)){
      return {q:el.most.length===1?`${m}最多，为什么还叫“${d}”？`:`为什么叫“${d}”，不看哪一行最多？`,
        a:`“${d}”只看出生日的第一个字“${a.dm}”。五行数量要把年、月、日、时的八个字都数一遍。${el.body}这两个结果可以同时成立。`};
    }
    return {q:`叫“${d}”，是因为${a.element}出现得多吗？`,
      a:`这次两者刚好一致。即使别的五行出现更多，只要出生日的第一个字是“${a.dm}”，仍然叫“${d}”。出现次数也推不出一个人的性格。`};
  }
  const gods={
    比肩:['两个字五行相同、阴阳也相同','并肩做事'],劫财:['两个字五行相同、阴阳不同','同伴间的竞争与分享'],
    食神:['日主的五行生出对方，两个字阴阳相同','表达和创作'],伤官:['日主的五行生出对方，两个字阴阳不同','表达想法、提出不同意见'],
    正财:['日主的五行克制对方，两个字阴阳不同','日常收支和稳定收入'],偏财:['日主的五行克制对方，两个字阴阳相同','灵活运用钱财和资源'],
    正官:['对方的五行克制日主，两个字阴阳不同','规则与责任'],七杀:['对方的五行克制日主，两个字阴阳相同','压力和挑战'],
    正印:['对方的五行滋养日主，两个字阴阳不同','学习与支持'],偏印:['对方的五行滋养日主，两个字阴阳相同','独立思考、换个角度学习']
  };
  function godExamples(a) {
    return !a.dm?[]:a.pillars.flatMap((p,i)=>{
      if(!p||i===2)return [];
      const desc=gods[p.god];
      return [{name:p.god,col:labels[i],stem:p.gan,phase:p.wx[0],image:desc[1],reason:desc[0]}];
    });
  }
  function decade(a){
    if (!a.luck) return null;
    const t=a.luck,p=t.periods[0],y=p.years[1];
    const age=t.age.map((n,i)=>n?n+['岁','个月','天'][i]:'').join('')||'不到一天';
    return {
      q:`“${p.year} 年起运”是什么意思？`,
      date:shortDate(t.start),age,
      body:`传统排法把时间分成十年一段，每段叫一步“大运”。第一段叫“${p.gz}”，大约从${shortDate(t.start)}开始，${age==='不到一天'?'距离出生不到一天':'当时约'+age}。`,
      note:`一年一年地看，就叫看“流年”。比如 ${y.y} 年立春后是“${y.gz}”年。“起运”只说明从什么时候开始分段，不能用它预测哪年走好运。`
    };
  }
  function stageNote(a){
    const word=['死','病','绝','墓'].find(t=>a.pillars.some(p=>p?.stage===t));
    if(!word)return null;
    const i=a.pillars.findIndex(p=>p?.stage===word);
    return {
      word, q:'表里的“'+word+'”是什么意思？',
      text:'这里的“'+word+'”是传统排盘中十二个阶段的名称之一，和“长生”“养”一样。它只用来标记两个字之间的关系，不能用来判断健康或寿命。',
      example:'比如这张表里，出生日的“'+a.dm+'”和'+labels[i]+'的“'+a.pillars[i].zhi+'”配在一起，按这套表就查到“'+word+'”。'
    };
  }
  function explain(a){
    const elementsResult=elements(a);
    return {parts:labels.map((_,i)=>pair(a,i)),elements:elementsResult,common:common(a,elementsResult),decade:decade(a),gods:godExamples(a),stage:stageNote(a)};
  }
  return {labels,explain,gods,shortDate};
});
