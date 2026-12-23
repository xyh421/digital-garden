'use strict';
(() => {
const G = window.GuanShi;
const byId = id => document.getElementById(id);
const icon = name => `<svg aria-hidden="true" class="icon"><use href="#i-${name}"/></svg>`;
const el = { year:byId('year'),month:byId('month'),day:byId('day'),hour:byId('hour'),minute:byId('minute'),
  unknown:byId('unknown'),form:byId('birth'),result:byId('result'),entry:byId('entry'),modal:byId('modal'),body:byId('modal-body') };
const settings = {sect:2,lon:null};
const STORAGE='guanshi.saved.v1';
let fatePage;
let isLunar = false, active=null, lastToast, decade=0;
const notify = msg=>{
  clearTimeout(lastToast);
  const box=byId('toast');box.textContent=msg;box.classList.add('show');
  lastToast=setTimeout(()=>box.classList.remove('show'),2600);
};
function modal(title, html) {
  byId('modal-title').textContent=title;
  el.body.innerHTML=html;
  if(!el.modal.open) el.modal.showModal();
  el.modal.scrollTop=0;
  byId('close').focus({preventScroll:true});
}
function closeModal(){el.modal.close()}
byId('close').onclick=closeModal;
el.modal.addEventListener('click',e=>{
  const b=el.modal.getBoundingClientRect();
  if(e.target===el.modal && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)) closeModal();
});

function composeDial(){
  const at = (a,r) => [Math.sin(a*Math.PI/180)*r, -Math.cos(a*Math.PI/180)*r].map(n=>+n.toFixed(3));
  let s=`<g id="dial-rings" fill="none" stroke="currentColor" stroke-width="1"><circle r="173" opacity=".54"/><circle r="178" opacity=".35"/><circle r="196" opacity=".53"/><circle r="234" opacity=".58"/><circle r="240" opacity=".32"/>`;
  for(let i=0;i<120;i++){
    const [x,y]=at(i*3,179),[u,v]=at(i*3,i%10===0?195:i%5===0?191:187);
    s+=`<path d="M${x} ${y} L${u} ${v}" opacity="${i%5===0?.82:.52}" stroke-width="${i%10===0?1.6:1}"/>`;
  }
  for(let i=0;i<12;i++){
    const [x,y]=at(i*30+15,234);
    s+=`<circle cx="${x}" cy="${y}" r="3" fill="currentColor" stroke="none" opacity=".8"/>`;
  }
  s+='</g>';
  for(let i=0;i<12;i++){
    const [x,y]=at(i*30,214);
    const letter='午未申酉戌亥子丑寅卯辰巳'[i];
    s+=`<g class="hour-mark" data-letter="${letter}" transform="translate(${x} ${y})" opacity=".85" fill="currentColor"><circle r="17"/><text text-anchor="middle" y="8.5">${letter}</text></g>`;
  }
  byId('dial').innerHTML=s;
}
function populate(select, list, selected){
  select.replaceChildren(...list.map(([value,title])=>new Option(title,String(value))));
  select.value=String(selected);
  if(select.selectedIndex<0) select.selectedIndex=0;
}
function setDate(y,m,d,lunar){
  const refresh=el.year.options.length===0||lunar!==isLunar;
  isLunar=lunar;
  byId('gregorian').setAttribute('aria-pressed',String(!lunar));
  byId('lunar').setAttribute('aria-pressed',String(lunar));
  const lastYear = G.MIN - (lunar?1:0);
  if (refresh) populate(el.year,G.steps(G.MAX-lastYear+1,lastYear).reverse().map(n=>[n,n+' 年']),y);
  else el.year.value=y;
  const months=G.months(y,lunar);
  if(!months.some(o=>o.m===m)) m=months.some(o=>o.m===Math.abs(m)) ? Math.abs(m) : months[0].m;
  populate(el.month,months.map(o=>[o.m,lunar?G.monthText(o.m):G.pad(o.m)+' 月']),m);
  const maxDay=months.find(o=>o.m===m).days;
  populate(el.day,G.steps(maxDay,1).map(n=>[n,lunar?G.dayText(n):G.pad(n)+' 日']),Math.min(maxDay,d));
}
function readDate(){return [+el.year.value,+el.month.value,+el.day.value]}
function swapCalendar(lunar){
  if(isLunar===lunar)return;
  const ymd=G.convert(...readDate(),isLunar);
  setDate(...ymd,lunar);reflect();
  notify(lunar?'已换算为同一天的农历日期':'已换算为同一天的公历日期');
}
function readForm(){
  const [y,m,d] = isLunar ? G.convert(...readDate(),true) : readDate();
  const unknown=el.unknown.checked;
  return {y,m,d,h:unknown?0:+el.hour.value,min:unknown?0:+el.minute.value,gender:+el.form.elements.gender.value,
    unknown,sect:settings.sect,lon:unknown?null:settings.lon};
}
function fillForm(c){
  setDate(c.y,c.m,c.d,false);
  el.hour.value=c.unknown?12:c.h;
  el.minute.value=c.unknown?0:c.min;
  el.form.elements.gender.value=String(c.gender);
  el.unknown.checked=c.unknown;
  settings.sect=c.sect;settings.lon=c.lon;
  reflect();
}
function describeLon(lon){return (lon<0?'西经 ':'东经 ')+Math.abs(lon)+'°'}
function reflect(){
  const c=readForm();
  el.hour.disabled=el.minute.disabled=c.unknown;
  byId('error').hidden=true;
  const actual=c.unknown?null:G.wallClock(c);
  document.querySelectorAll('.hour-mark').forEach(m=>m.classList.toggle('active',m.dataset.letter===actual?.branch));
  const desc=[];
  if(c.lon!==null) desc.push(`真太阳时约 ${actual.time.slice(0,5)}（${actual.branch}时）`);
  if(c.sect===1) desc.push('23 时换日');
  byId('custom-rule').textContent=desc.join(' · ');
  byId('custom-rule').hidden=desc.length===0;
  byId('settings').classList.toggle('chosen',!!desc.length);
}
byId('gregorian').onclick=()=>swapCalendar(false);
byId('lunar').onclick=()=>swapCalendar(true);
el.form.addEventListener('change',e=>{
  if(e.target===el.month||e.target===el.year)setDate(...readDate(),isLunar);
  reflect();
});
const choice=(name,val,label,yes,disabled=false)=>`<label><input type="radio" name="${name}" value="${val}" ${yes?'checked':''} ${disabled?'disabled':''}><span>${label}</span></label>`;
function openSettings(){
  const unknown=el.unknown.checked,solar=settings.lon!==null&&!unknown;
  modal('更多设置',`<form id="setting-form" autocomplete="off">
    <div class="section"><div class="setting-title" id="tz-title">计时方式</div>
      <div class="settings-choice" role="radiogroup" aria-labelledby="tz-title">${choice('clock','bj','北京时间',!solar)}${choice('clock','solar','真太阳时',solar,unknown)}</div>
      <small id="time-hint"></small>
      <div id="place-box" hidden>
        <label for="city" class="place-label">出生地</label>
        <input type="search" id="city" class="control" placeholder="搜索城市或区县，也可直接填写经度" autocomplete="off" maxlength="36">
        <div id="city-options" hidden></div>
        <label for="longitude" class="place-label">出生地经度（东经为正，西经为负）</label>
        <input class="control" id="longitude" type="number" inputmode="decimal" step="any" min="-180" max="180" placeholder="例如 113.75" value="${settings.lon??''}">
        <small>用经度估算当地的太阳时间，只调整出生日和时辰，不影响年和月。</small>
      </div>
    </div>
    <div class="section"><div class="setting-title" id="day-title">晚上几点算第二天？</div>
      <div class="settings-choice" role="radiogroup" aria-labelledby="day-title">${choice('dayRule',2,'午夜 0 点',settings.sect===2)}${choice('dayRule',1,'晚上 11 点',settings.sect===1)}</div>
      <small id="sect-hint"></small>
    </div>
    <div class="dialog-actions"><button type="button" class="btn" id="reset-settings">恢复默认</button><button type="submit" class="btn primary">确认设置</button></div>
  </form>`);
  const f=byId('setting-form'),city=byId('city'),lon=byId('longitude'),matches=byId('city-options');
  const nameFor=([name,parent])=>parent?parent+' · '+name:name;
  const prev=(window.GS_CITIES||[]).find(t=>t[2]===settings.lon);
  if(prev)city.value=nameFor(prev);
  function hints(){
    const on = f.elements.clock.value==='solar';
    byId('place-box').hidden=!on;lon.disabled=!on;lon.required=on;
    byId('time-hint').textContent=unknown?'没有填出生时间，先按北京时间的日期计算。':on?'请先按北京时间（UTC+8）输入出生时间，再选择出生地。':'通常保留北京时间即可。海外或夏令时出生，请先换算为北京时间。';
    byId('sect-hint').textContent=+f.elements.dayRule.value===2?'晚上 11 点多出生，日期仍算当天。最后两个字按次日的子时计算。':'晚上 11 点起，日期和时辰都算第二天。';
  }
  f.onchange=hints;hints();
  const list=()=>{
    const q=city.value.trim().replace(/[·\s]/g,'');
    const places=(window.GS_CITIES||[]).filter(t=>t[0].includes(q)||(t[1]+t[0]).includes(q)).slice(0,12);
    matches.hidden=false;matches.replaceChildren();
    if(!places.length)matches.innerHTML='<p>未找到该地点，可在下方填写经度。</p>';
    places.forEach(t=>{
      const btn=document.createElement('button');btn.type='button';
      btn.append(nameFor(t));const info=document.createElement('span');info.textContent=t[2]+'°';btn.append(info);
      btn.onclick=()=>{city.value=nameFor(t);lon.value=t[2];matches.hidden=true;lon.focus({preventScroll:true})};
      matches.append(btn);
    });
  };
  city.oninput=()=>{lon.value='';list()};
  city.onfocus=()=>{if(!city.value)list();else city.select()};
  city.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();matches.querySelector('button')?.click()}};
  lon.oninput=()=>{city.value=''};
  lon.onfocus=()=>{matches.hidden=true};
  f.addEventListener('click',e=>{if(e.target!==city&&!matches.contains(e.target))matches.hidden=true});
  byId('reset-settings').onclick=()=>{f.elements.clock.value='bj';f.elements.dayRule.value='2';city.value='';lon.value='';matches.hidden=true;hints()};
  f.onsubmit=e=>{
    e.preventDefault(); settings.sect=+f.elements.dayRule.value;
    settings.lon=f.elements.clock.value==='solar'?+Number(lon.value).toFixed(5):null;
    reflect();closeModal();
  };
}
byId('settings').onclick=openSettings;
function help(){
  const tips=[
    ['第一次用，怎么开始？','填好生辰和性别，选想问的事，点“开始测算”。同一份命书可以随时切换主题。点标出的年份，还能看流年、大运和每月运势。已经保存的记录也能直接打开新命书。'],
    ['每个人的解读是怎么来的？','以日干看本命，按节气看季节。再看其余天干与日主的关系、月支和日支的本气，以及地支的合与冲。流年还结合当年的干支和大运，按交节时刻分月。命书标题和生活例子为本站编写，由浏览器按规则组合。'],
    ['贵人、文昌、桃花是怎么算的？','采用常见的日干、日支查法。日干查天乙贵人和文昌，日支查桃花与驿马。桃花还可指人缘，驿马借指走动。年份只标出哪些字在何时出现，不给吉凶打分。不同流派取法有差异。'],
    ['怎么给孩子看？','在“学业成长”里看兴趣和相处。按年份差未满 18 岁的流年侧重成长和家人，事业和姻缘里的年份从成年阶段开始列。解读是传统文化中的象征和联想，不能预言性格或经历。'],
    ['公历和农历选哪个？','出生证上的日期一般用公历。家人说的“正月初一”“腊月廿八”属于农历。切换时网站会自动换算到同一天，再选择你知道的日期即可。支持公历 1900 至 2100 年，农历闰月单列。'],
    ['只知道生日，不记得几点，怎么办？','勾选“不知道几点”。网页会把无法确定的字空出来。碰到换年、换月或换日的时刻，还会把不同时间段的可能结果列给你看。'],
    ['时间和其他设置怎么选？','国内出生一般按北京时间填写，保留默认设置即可。出生记录若用的是海外当地时间或夏令时，先换算为北京时间（UTC+8）。想按出生地的太阳位置估算时间，可以打开“更多设置”，选择真太阳时。'],
    ['性别会改变八字吗？','同一时刻、同一设置下，八个字相同。传统算法会用性别和出生年的第一个字决定怎样排列十年一段的“大运”。'],
    ['为什么生肖可能和家里说的不一样？','家里常按农历春节换生肖，这里按立春的具体时刻换生肖。出生在两者之间，结果就可能不同。输入时间按该分钟的第 0 秒计算。'],
    ['还想看完整表格，在哪里找？','结果页打开“八字排盘”，再点“传统排盘”，可以查看四柱、十神、藏干、五行比例和大运流年。点表格左侧带问号的词，就能结合当前结果看解释。'],
    ['出生信息会保存在哪里？','计算在当前浏览器完成。只有点击“保存排盘”才会将资料存到本机浏览器里，可以在“排盘记录”逐条删除。换浏览器或清除站点数据后，原记录不会显示。']
  ];
  modal('使用说明',`<div class="help">${tips.map(([q,a],i)=>`<details ${i===0?'open':''}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
    <div class="credits"><small>历法计算采用 <a href="https://github.com/6tail/lunar-javascript" target="_blank" rel="noopener noreferrer">lunar-javascript 1.7.9</a>。可参阅香港天文台的<a href="https://www.hko.gov.hk/sc/gts/time/stemsandbranches.htm" target="_blank" rel="noopener noreferrer">干支对照表</a>与<a href="https://www.hko.gov.hk/sc/gts/astronomy/Solar_Term.htm" target="_blank" rel="noopener noreferrer">节气时刻表</a>。地点经度取自 cpca。<br>传统命理仅供文化学习与娱乐参考。命理读法可对照《三命通会》论大运、论驿马，以及<a href="https://zh.wikisource.org/zh-hans/選擇紀要/上編" target="_blank" rel="noopener noreferrer">《选择纪要》上编</a>的地支合局。十神的分类也见<a href="https://cloud.hakka.gov.tw/site/hakka/public/Attachment/322010382571.pdf#page=47" target="_blank" rel="noopener noreferrer">客家命书研究</a>。</small></div>`);
}
byId('open-help').onclick=help;

const titles=['年柱','月柱','日柱','时柱'];
const elementClass=w=>'e'+G.phases.indexOf(w);
const glyph=ch=>`<span class="${elementClass(G.phase(ch))}">${ch}</span>`;
const joined=a=>a.pillars.map((p,i)=>p?p.gz:a.options[i].length?'待定':'未知').join('　');
const ruleLabel=c=>(c.lon!==null?'真太阳时 · '+describeLon(c.lon):'北京时间')+' · '+(c.sect===2?'00':'23')+' 时换日';
const sexLabel=c=>c.gender?'男':'女';
const roleText={甲:'乔木',乙:'花草与藤蔓',丙:'日光',丁:'灯火',戊:'山岳',己:'田园之土',庚:'矿石与刀斧',辛:'珠玉',壬:'江河',癸:'雨露'};
function pillarsMarkup(a){
  const cell=(p,key)=>`<span class="pair ${elementClass(G.phase(p[key]))}"><strong>${p[key]}</strong><small>${G.phase(p[key])}</small></span>`;
  const row=(label,render,cls='')=>`<tr class="${cls}"><th scope="row"><button class="term" type="button" data-term="${label}" aria-label="解释${label}">${label}<span aria-hidden="true">?</span></button></th>${a.pillars.map((p,i)=>`<td>${p?render(p,i):'—'}</td>`).join('')}</tr>`;
  return `<div class="table-wrap"><table class="pillars" aria-label="四柱八字明细">
    <thead><tr><th scope="col">四柱</th>${titles.map((t,i)=>`<th scope="col">${t}${a.pillars[i]?'':`<small>${a.options[i].length?'待定':'未知'}</small>`}</th>`).join('')}</tr></thead>
    <tbody>${row('十神',p=>p.god||'—','gods')}
    ${row('天干',p=>cell(p,'gan'),'stems')}
    ${row('地支',p=>cell(p,'zhi'),'stems branches')}
    ${row('藏干',p=>p.hidden.map(o=>`<span class="hide-g">${glyph(o.g)}${o.relation||o.wx}</span>`).join(''),'hides')}
    ${row('纳音',p=>p.nayin)}
    ${row('地势',p=>p.stage||'—')}
    ${row('旬空',p=>p.empty)}</tbody></table></div>`;
}
function variantMarkup(a) {
  if(!a.variants.length) return '';
  return `<section class="block alternatives"><div class="block-head"><h2>不同时间的结果</h2><span>分界时刻按新时段计算</span></div>
    <div class="table-wrap"><table class="pillars ranges" aria-label="不同出生时段的三柱">
    <thead><tr><th>出生时段</th><th>年</th><th>月</th><th>日</th></tr></thead>
    <tbody>${a.variants.map(t=>`<tr><td>${t.from} – ${t.until}</td><td>${t.year}</td><td>${t.month}</td><td>${t.day}</td></tr>`).join('')}</tbody></table></div></section>`;
}
function elementsMarkup(a){
  if(!a.total) return '<p class="note">目前没有能确定的干支，暂不统计五行。请参考上方各时段的排法。</p>';
  const max=Math.max(...Object.values(a.counts)),leaders=G.phases.filter(w=>a.counts[w]===max);
  const style=`conic-gradient(${G.phases.map((w,i)=>{const prev=G.phases.slice(0,i).reduce((n,k)=>n+a.counts[k],0);
    return `var(--phase${i}) ${100*prev/a.total}% ${100*(prev+a.counts[w])/a.total}%`}).join(',')})`;
  const missing=G.phases.filter(w=>!a.counts[w]);
  return `<div class="balance">
      <div class="wheel" style="background:${style}" role="img" aria-label="五行分布，共${a.total}字">
        <div>${a.dm?`<small>日主</small><strong class="${elementClass(a.element)}">${a.dm}${a.element}</strong>`:'日主待定'}</div>
      </div>
      <div class="phase-list">${G.phases.map((w,i)=>`<div class="phase-row"><i class="dot" style="background:var(--phase${i})"></i><strong>${w}</strong><span>${a.counts[w]} 个</span><span>${+(100*a.counts[w]/a.total).toFixed(1)}%</span></div>`).join('')}</div>
    </div>
    <div class="interpret">
      <h3>${a.dm?`日主${a.dm}${a.element}，属${a.polarity}${a.element}`:'日主待定'}</h3>
      ${a.dm?`<p>日柱「${a.pillars[2].gz}」的天干为${a.dm}，即日主。传统取象常用${roleText[a.dm]}来比喻${a.dm}${a.element}。</p>`:'<p>按所选换日规则，出生时刻会影响日柱。确定时间后可进一步查看十神。</p>'}
      <p>在确定的 ${a.total} 个字中，${leaders.join('、')}出现最多${leaders.length>1?'，各':'，共'} ${max} 次。${missing.length?missing.join('、')+'未在这些字中出现。':'五行均有出现。'}</p>
      <p class="small-note">天干、地支各计一次，藏干另列。字数不能直接判断旺衰或喜忌。</p>
    </div>`;
}
function periodMarkup(a){
  if(!a.luck)return '';
  const u=a.luck,now=new Date(Date.now()+8*3600000).getUTCFullYear();
  decade=Math.max(0,Math.min(7,Math.floor((now-u.periods[0].year)/10)));
  const age=u.age.map((n,i)=>n?n+[' 年',' 个月',' 天'][i]:'').filter(Boolean).join(' ')||'不足 1 天';
  return `<section class="block fortune">
    <div class="block-head"><h2>大运流年</h2><span>${u.forward?'顺行':'逆行'} · 三日折一年</span></div>
    <p class="yun-note">每十年为一段大运。出生后约 ${age} 开始第一段，起始日期约为 ${u.start}。点一组大运展开十个年份，再点年份看当年的运势。</p>
    <div class="decades" role="group" aria-label="选择大运">${u.periods.map((p,i)=>`<button type="button" data-period="${i}" aria-pressed="${i===decade}" aria-label="${p.year} 年起 ${p.gz}大运"><span>${p.year} 年</span><strong>${p.gz}</strong><small>${p.relation}</small></button>`).join('')}</div>
    <div id="years" aria-live="polite"></div>
    <p class="small-note">流年以当年立春开始的干支标记，按大运起始年份分组。交运当年以实际交运日期分界。</p>
  </section>`;
}
function showYears(i,selectedYear){
  const p=active.luck.periods[i];decade=i;
  document.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.period===i)));
  byId('years').onclick=e=>{
    const y=e.target.closest('[data-chart-year]');if(y)fatePage.showYear(+y.dataset.chartYear);
  };
  byId('years').innerHTML=`<h3 class="years-title">${p.gz}大运 <span>${p.year} – ${p.year+9}</span></h3>
    <div class="years">${p.years.map(t=>`<button type="button" class="chart-year" data-chart-year="${t.y}" aria-label="解读 ${t.y} ${t.gz}年" ${t.y===selectedYear?'aria-current="true"':''}><span>${t.y}</span><strong>${t.gz.split('').map(glyph).join('')}</strong><small>${t.relation}</small></button>`).join('')}</div>`;
}
function reasoning(a) {
  const {previous:p,next:n,input:c,pillars:ps,adjusted:ad}=a;
  return `<section class="block reasoning"><div class="block-head"><h2>排盘依据</h2><span>交节时间为北京时间</span></div>
    <div class="season"><div>${icon('sun')}<strong>${p.name}</strong><span>${p.dateTime}</span></div><span class="season-line" aria-hidden="true"></span><div>${icon('sun')}<strong>${n.name}</strong><span>${n.dateTime}</span></div></div>
    <div class="basis">
      <p><b>年与月</b>${!ps[1]?'出生当日交节，需出生时刻确定月柱。':`立春换年，十二节换月。出生时处于${p.name}与${n.name}之间，年柱为${ps[0].gz}，月柱为${ps[1].gz}。`}</p>
      <p><b>日与时</b>${c.unknown?'出生时间未知。':c.lon===null?`按北京时间 ${a.time}（${ad.branch}时）排盘。`:`按${describeLon(c.lon)}估算，真太阳时为 ${ad.date} ${ad.time}（${ad.branch}时），与北京时间相差约 ${(ad.delta/60).toFixed(1)} 分钟。`}${c.sect===1?'按 23 时换日，晚子时计入次日。':'按零点换日，晚子时日柱按当天，时干按次日。'}</p>
      ${a.luck?`<p><b>起运</b>${sexLabel(c)}命，年干${ps[0].gan}属${a.luck.forward===!!c.gender?'阳':'阴'}，从出生时刻${a.luck.forward?'顺数至'+n.name:'逆数至'+p.name}，以分钟差折算起运时间。</p>`:''}
    </div></section>`;
}

const R=window.GuanShiReadings;
const briefName=['出生年','出生月','出生日','出生时'];
const lexicon={
  十神:'用出生日的第一个字作参照，把其他字与它的关系分成十类。这些名字描述传统分类，不能用来断定一个人的遭遇。',
  天干:'年、月、日、时各有两个字。每组的第一个字叫天干。出生日的天干又叫日主，读这张表时以它为参照。',
  地支:'每组的第二个字叫地支。年里的第二个字对应生肖，出生时间里的第二个字对应时辰。',
  藏干:'传统排法还给每个地支配了一到三个天干，这些字合称藏干。它们在表中单列，不重复计入八字的五行个数。',
  纳音:'把六十种干支组合两两分组，给每组起一个形象的名字。这套名称与逐字的五行统计分开看。',
  地势:'传统上用十二个阶段描述日主与不同地支的关系。“长生”“死”“病”等只是阶段名称，不能用来判断健康或寿命。',
  旬空:'六十组干支每十组分成一段，叫一旬。每旬只用到十二地支中的十个，余下两个就叫旬空。'
};
function showTerm(term){
  const a=active, day=a.pillars[2], p=day||a.pillars.find(Boolean);
  if(!p)return;
  const when=briefName[a.pillars.indexOf(p)];
  const sample={
    天干:`${when}写作“${p.gz}”，第一个字“${p.gan}”就是天干。`,
    地支:`${when}写作“${p.gz}”，第二个字“${p.zhi}”就是地支。`,
    藏干:`本表中，“${p.zhi}”对应的藏干是${p.hidden.map(o=>'“'+o.g+'”（'+o.wx+'）').join('、')}。`,
    纳音:`比如“${p.gz}”的纳音叫“${p.nayin}”，两个字单独看，分别属${p.wx[0]}和${p.wx[1]}。`,
    地势:day?`比如这份结果中，出生日的“${p.gan}”遇到“${p.zhi}”，对应的阶段名叫“${p.stage}”。`:'这天有两种可能的日主，需要知道出生时间才能排出地势。',
    旬空:`“${p.gz}”所在的十组里，没有用到“${p.empty[0]}”和“${p.empty[1]}”。`,
    十神:day?'以出生日的“'+day.gan+'”为参照，可以读懂表里的这些词。':'出生日暂时无法确定，十神也要等出生时间确定后才能算。'
  };
  modal('什么是'+term+'？',`<div class="mini-lesson"><p>${lexicon[term]}</p><p>${sample[term]}</p>${term==='十神'&&day?godList(R.explain(a),true):''}</div>`);
}
function godList(r,technical=false){
  return `<div class="relation-list">${r.gods.map(g=>`<div><b>${g.name}</b><p>${g.col}的“${g.stem}”与日主的关系。${technical?g.reason+'。':''}传统上常拿它来谈${g.image}。</p></div>`).join('')}</div>`;
}
function readPair(r,i){
  const p=r.parts[i];
  return `<h3>${p.title}</h3><p>${p.body}</p>${p.note?`<p class="aside-note">${p.note}</p>`:''}`;
}
function question(q,html){
  return `<details><summary>${q}</summary><div class="answer">${html}</div></details>`;
}
function easyMarkup(a,r){
  const {elements:w,common,decade:dy,gods}=r;
  const initial=a.pillars[2]?2:Math.max(0,a.pillars.findIndex(Boolean));
  const terms=Array.from(new Set(gods.map(g=>g.name)));
  const hero=a.total?`<div class="guide-grid">
    <section class="block simple-chart">
      <div class="block-head"><h2>八字怎么读？</h2></div>
      <p class="lead">每两个字是一组，点任意一组看解释。</p>
      <div class="pairs" role="group" aria-label="选择要了解的两个字">
      ${a.pillars.map((p,i)=>`<button type="button" data-pair="${i}" aria-controls="explanation" aria-pressed="${i===initial}" aria-label="${briefName[i]}，${p?.gz||'待确定'}">
        <span class="which">${briefName[i]}</span>
        ${p?`<span class="twin">${[...p.gz].map((ch,j)=>`<span><b class="${elementClass(p.wx[j])}">${ch}</b><small class="${elementClass(p.wx[j])}">${p.wx[j]}</small></span>`).join('')}</span>`:`<span class="undecided">${i===3?'未知':'待定'}</span>`}
      </button>`).join('')}</div>
      <div class="plain-answer" id="explanation" aria-live="polite">${readPair(r,initial)}</div>
    </section>
    <section class="block simple-count">
      <div class="block-head"><h2>五行怎么数？</h2><span>共 ${a.total} 个字</span></div>
      <div class="tally" aria-label="八字按五行分类">
        ${G.phases.map((v,i)=>`<div class="tally-row e${i}">
          <b>${v}</b><div>${w.g[v].map(ch=>`<span>${ch}</span>`).join('')||'<small>没有出现</small>'}</div><strong>${w.g[v].length} <small>个</small></strong></div>`).join('')}
      </div>
      <div class="plain-answer"><h3>${w.question}</h3><p>${w.answer}</p></div>
    </section>
  </div>`:'<div class="note conditional">这一天有几种排法，先对照上面的时间段。补充几点出生后，就能看到八个字和五行分布。</div>';
  const faqs=[
    common?question(common.q,'<p>'+common.a+'</p>'):'',
    terms.length?question('“'+terms.join('、')+'”是什么意思？',`<p>把其他字和出生日的“${a.dm}”作比较，古人给不同的关系起了十个名字，合称“十神”。</p>${godList(r)}<p class="aside-note">${terms.includes('伤官')?'“伤官”不预示受伤。':''}${terms.includes('偏财')?'“偏财”不代表一定有意外收入。':''}这些叫法不能用来给人定性。</p>`):'',
    r.stage?question(r.stage.q,'<p>'+r.stage.text+'</p><p>'+r.stage.example+'</p>'):'',
    dy?question(dy.q,`<p>${dy.body}</p><p>${dy.note}</p><button class="text-action open-long" data-expand="fortune" type="button">${icon('calendar')}查看完整大运和流年</button>`):
      question('不知道几点出生，会影响哪些结果？','<p>少了具体时间，不能确定最后两个字，也不能准确算出大运从哪一天开始。如果当天恰好碰上节气切换，出生年或月的字也可能不同。</p>'),
    question('能从八字看出性格、学业或财运吗？','<p>从“命格总评”“学业成长”和“事业财运”中可以看到传统解读，可用来启发观察和讨论，不能据此断定实际经历。</p>')
  ].join('');
  return `${hero}<section class="block more-answers"><div class="block-head"><h2>常见疑问</h2></div>${faqs}</section>
      <div class="result-bottom"><button type="button" class="btn" data-expand="chart">${icon('book')}查看传统排盘</button></div>`;
}
function switchView(traditional,focusSection=''){
  byId('plain').hidden=traditional;
  byId('advanced').hidden=!traditional;
  byId('read-easy').setAttribute('aria-pressed',String(!traditional));
  byId('read-table').setAttribute('aria-pressed',String(traditional));
  byId('copy').innerHTML=icon('copy')+(traditional?'复制排盘':'复制解读');
  if(focusSection){
    const section=focusSection==='fortune'?el.result.querySelector('.fortune'):byId('view-choice');
    section?.scrollIntoView({block:'start'});
    if(section){section.tabIndex=-1;section.focus({preventScroll:true})}
  }
}
function bindReading(r){
  const choices=el.result.querySelectorAll('[data-pair]');
  choices.forEach(b=>b.onclick=()=>{
    choices.forEach(t=>t.setAttribute('aria-pressed',String(b===t)));
    byId('explanation').innerHTML=readPair(r,+b.dataset.pair);
  });
  el.result.querySelectorAll('[data-term]').forEach(b=>b.onclick=()=>showTerm(b.dataset.term));
  el.result.querySelectorAll('[data-expand]').forEach(b=>b.onclick=()=>switchView(true,b.dataset.expand));
  byId('read-easy').onclick=()=>switchView(false);
  byId('read-table').onclick=()=>switchView(true);
  byId('read-back').onclick=()=>switchView(false,'chart');
}
function plainText(a){
  const r=R.explain(a),w=r.elements;
  return [
    '观时 · 八字解读',
    '公历 '+R.shortDate(a.date)+' '+a.time+'（北京时间）　'+sexLabel(a.input)+(a.pillars[0]?'　属'+a.pillars[0].animal:''),
    '农历 '+a.day,
    ...(a.input.lon===null?[]:['按出生地换算的真太阳时约为 '+a.adjusted.date+' '+a.adjusted.time]),
    ...a.warnings,
    ...a.variants.map(t=>t.from+' – '+t.until+'　'+[t.year,t.month,t.day].join('　')),
    ...(a.total?['',a.pillars.map((p,i)=>briefName[i]+' '+(p?.gz||'待定')).join('　'),r.parts[2].body,
        '',G.phases.map(v=>v+' '+a.counts[v]+' 个'+(w.g[v].length?'（'+w.g[v].join('、')+'）':'')).join('　'),
        w.body,w.question,w.answer]:['出生时间还没有确定，暂时不统计五行。']),
    ...(r.stage?['',r.stage.text]:[]),
    ...(r.decade?['',r.decade.q,r.decade.body,r.decade.note]:[]),
    '','仅供传统文化学习与娱乐参考。'
  ].join('\n');
}

function showResult(c,fromRecord=false){
  const a=G.chart(c), r=R.explain(a);active=a;
  if(fromRecord)fillForm(c);
  const birth=`${R.shortDate(a.date)} ${c.unknown?'出生时间未知':a.time+'（北京时间）'}`;
  const sign=a.pillars[0]?'属'+a.pillars[0].animal:'生肖待定';
  const correction=c.lon===null?'':`<p class="corrected">按出生地换算，真太阳时约为 ${a.adjusted.date===a.date?'':R.shortDate(a.adjusted.date)+' '}${a.adjusted.time.slice(0,5)}。</p>`;
  el.result.innerHTML=`<div class="result-header"><div>
      <div class="result-heading"><h1 id="result-title" tabindex="-1">八字命书</h1><span>${sexLabel(c)} · ${sign}</span></div>
      <p>公历 ${birth}<i></i>农历 ${a.day}</p>${correction}
    </div>
    <div class="actions">
      <button type="button" class="btn" id="edit">${icon('pencil')}修改信息</button>
      <button type="button" class="btn" id="copy">${icon('copy')}复制解读</button>
      <button type="button" class="btn primary" id="save">${icon('save')}保存排盘</button>
    </div></div>
    <div class="book-tabs" id="book-tabs" role="group" aria-label="命书主题"></div>
    <div id="book-notice" class="visually-hidden" role="status" aria-live="polite"></div>
    ${a.warnings.length?`<div class="alert">${a.warnings.map(w=>`<p>${w}</p>`).join('')}</div>`:''}
    ${variantMarkup(a)}
    ${!a.dm?`<p class="missing-day">这一天有两种日柱，暂时无法确定本命。请根据时段表补充出生时间，再查看命书。<button type="button" id="fix-birth">补充出生时间</button></p>`:''}
    <div id="book-panel"></div>
    <div id="chart-panel" hidden>
    <div class="view-choice" id="view-choice" role="group" aria-label="排盘方式">
      <button type="button" id="read-easy" aria-pressed="true" aria-controls="plain">白话解读</button>
      <button type="button" id="read-table" aria-pressed="false" aria-controls="advanced">传统排盘</button>
    </div>
    <div id="plain">${easyMarkup(a,r)}</div>
    <div id="advanced" hidden>
      ${a.total?`<div class="result-grid">
        <section class="block chart"><div class="block-head"><h2>八字详表</h2><span>${c.gender?'乾造（男）':'坤造（女）'} · ${ruleLabel(c)}</span></div>
        ${pillarsMarkup(a)}<p class="read-hint">${r.stage?'“'+r.stage.word+'”等词是传统阶段名，与健康和寿命无关。':''}点左侧带问号的词看解释。</p></section>
        <section class="block summary"><div class="block-head"><h2>五行分布</h2><span>共 ${a.total} 字</span></div>${elementsMarkup(a)}</section>
      </div>`:'<div class="note conditional">四柱尚不能确定，暂不统计五行。补充出生时间后即可查看完整命盘。</div>'}
      ${periodMarkup(a)}
      ${reasoning(a)}
      <div class="result-bottom"><button type="button" class="btn" id="read-back">${icon('book')}返回白话解读</button></div>
    </div>
    </div>
    <div class="book-note">命书由本机按传统命理规则生成，供文化娱乐与自我观察。人生选择由自己决定。</div>
    <div class="result-bottom"><button class="text-action" id="again" type="button">${icon('calendar')}换个出生时间</button></div>`;
  document.body.classList.add('result-mode');el.entry.hidden=true;el.result.hidden=false;
  document.title='八字命书 · 观时';
  byId('result-title').focus({preventScroll:true});window.scrollTo(0,0);
  bindReading(r);
  if (a.luck) {
    showYears(decade);
    document.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>showYears(+b.dataset.period));
  }
  fatePage=window.initBook(a,fromRecord?'main':el.form.elements.topic.value,(target,year)=>{
    if(target==='fortune'&&a.luck){
      const match=a.luck.periods.findIndex(p=>year>=p.year&&year<p.year+10);
      showYears(match<0?(year<a.luck.periods[0].year?0:7):match,year);
    }
    switchView(!!target,target);
  });
  if(!a.dm)byId('fix-birth').onclick=()=>{home();el.unknown.checked=false;reflect();el.hour.focus()};
  byId('edit').onclick=home;byId('again').onclick=home;
  byId('save').onclick=saveRecord;byId('copy').onclick=copyText;
  refreshSaved();
}
function home(){
  closeModal();
  if(!el.entry.hidden){window.scrollTo(0,0);return}
  document.body.classList.remove('result-mode');
  el.result.hidden=true;el.entry.hidden=false;
  document.title='观时 · 八字算命与流年运势';
  byId('home-title').focus({preventScroll:true});window.scrollTo(0,0);
}
byId('brand').onclick=home;
el.form.addEventListener('submit',e=>{
  e.preventDefault();
  try{showResult(readForm())}
  catch (error){byId('error').hidden=false;byId('error').textContent='暂时无法计算，请检查日期与时间。';console.error(error)}
});
function copySummary(a){
  const c=a.input;
  return [
    '观时 · 四柱命盘　'+sexLabel(c),
    '公历 '+a.date+' '+a.time+'　农历 '+a.day,
    ruleLabel(c)+(c.lon!==null?'　约 '+a.adjusted.date+' '+a.adjusted.time:''),
    '四柱　'+joined(a),
    ...a.pillars.map((p,i)=>titles[i]+'　'+(p?p.gz+'　'+(p.god||'待定')+'　藏干 '+p.hidden.map(g=>g.g).join('')+'　'+p.nayin:a.options[i].join(' / ')||'未知')),
    a.total?'五行　'+G.phases.map(w=>w+' '+a.counts[w]).join('　')+'（仅计已知干支）':'五行暂不统计',
    ...a.variants.map(t=>t.from+' – '+t.until+'　'+[t.year,t.month,t.day].join('　')),
    ...a.warnings,
    ...(!a.luck?[]:['约 '+a.luck.start+' 起运　'+(a.luck.forward?'顺行':'逆行'),...a.luck.periods.map(p=>p.year+'–'+(p.year+9)+'　'+p.gz)]),
    '仅供传统文化学习与娱乐参考'
  ].join('\n');
}
async function copyText(){
  const plain=!byId("plain").hidden;
  const value=fatePage.isChart()?(plain?plainText(active):copySummary(active)):fatePage.text();
  const label=fatePage.isChart()?(plain?'白话解读':'传统排盘'):fatePage.label();
  try{await navigator.clipboard.writeText(value);notify('已复制'+label)}
  catch{
    modal('复制'+label,'<p>选中下方内容即可复制。</p><textarea id="copy-box" aria-label="命盘摘要" readonly></textarea>');
    const box=byId('copy-box');box.value=value;box.focus();box.select();
  }
}
function records(){
  try{
    const raw=JSON.parse(localStorage.getItem(STORAGE)||'[]');
    return Array.isArray(raw)?raw.filter(G.valid).map(({y,m,d,h,min,gender,unknown,sect,lon})=>({y,m,d,h,min,gender,unknown,sect,lon})):[];
  }catch{return []}
}
const eq=(a,b)=>['y','m','d','h','min','gender','unknown','sect','lon'].every(k=>a[k]===b[k]);
function refreshSaved(){
  if(!active||!byId('save'))return;
  const saved=records().some(c=>eq(c,active.input));
  const button=byId('save');button.innerHTML=saved?icon('check')+'已保存':icon('save')+'保存排盘';
  button.classList.toggle('primary',!saved);button.classList.toggle('saved',saved);
  button.setAttribute('aria-label',saved?'已保存，查看排盘记录':'保存排盘');
}
function saveRecord(){
  const list=records();
  if(list.some(c=>eq(c,active.input)))return openHistory();
  try{
    localStorage.setItem(STORAGE,JSON.stringify([active.input,...list]));
    refreshSaved();notify('已保存到本机的排盘记录');
  }catch{notify('浏览器未允许本地存储，请使用复制功能')}
}
function confirmDelete(c){
  const r=G.chart(c);
  modal('删除记录',`<p>确定删除 ${r.date} ${r.time}（${sexLabel(c)}）的本地排盘记录吗？</p><div class="dialog-actions"><button class="btn" id="cancel-delete">取消</button><button class="btn primary" id="delete">确认删除</button></div>`);
  byId('cancel-delete').onclick=openHistory;
  byId('delete').onclick=()=>{
    try{localStorage.setItem(STORAGE,JSON.stringify(records().filter(item=>!eq(c,item))));refreshSaved();openHistory()}
    catch{closeModal();notify('无法删除，请检查浏览器存储权限')}
  };
}
function openHistory(){
  const list=records();
  if(!list.length){
    modal('排盘记录',`<div class="empty">${icon('clock')}<h3>暂无排盘记录</h3><p>排盘后，点击“保存排盘”即可在此查看。<br>记录仅保存在当前浏览器中。</p><button type="button" class="btn" id="dismiss">知道了</button></div>`);
    byId('dismiss').onclick=closeModal;return;
  }
  modal('排盘记录',`<div class="record-list">${list.map((c,i)=>{
    const r=G.chart(c);
    return `<div class="record"><button class="record-main" data-record="${i}" type="button"><strong>${r.date}　${r.time}　${sexLabel(c)}</strong><span>${joined(r)}</span><small>${ruleLabel(c)}</small></button><button type="button" class="icon-button" data-remove="${i}" aria-label="删除 ${r.date} 的记录">${icon('trash')}</button></div>`;
  }).join('')}</div><small>点击记录重新查看。记录仅保存在当前浏览器中。</small>`);
  el.body.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>confirmDelete(list[+b.dataset.remove]));
  el.body.querySelectorAll('[data-record]').forEach(b=>b.onclick=()=>{closeModal();showResult(list[+b.dataset.record],true)});
}
byId('open-history').onclick=openHistory;
window.addEventListener('storage',e=>{if(!e.key||e.key===STORAGE)refreshSaved()});

// A short, original pentatonic piece. Audio begins only after a user action.
const music=byId('music');
let context, bus, schedule, cursor=0;
const motif=[0,4,7,null,9,7,4,null,2,4,0,null,-5,null,0,2,4,null,7,9,12,null,9,7,4,null,2,null,0,null,null,null,7,9,12,null,14,null,12,9,7,4,2,null,4,7,9,null,7,null,4,2,0,null,-3,0,2,null,0,null,null,null,null,null];
function note(offset,time,amp,hold) {
  const hz=220*2**(offset/12);
  [1,2.002,3.007,4.01].forEach((mult,i)=>{
    const osc=context.createOscillator(),gain=context.createGain();
    osc.frequency.setValueAtTime(hz*mult*1.007,time);
    osc.frequency.exponentialRampToValueAtTime(hz*mult,time+.115);
    gain.gain.setValueAtTime(.00001,time);
    gain.gain.exponentialRampToValueAtTime(amp*[1,.38,.16,.08][i],time+.024);
    gain.gain.exponentialRampToValueAtTime(.00001,time+hold/(1+i*.56));
    osc.connect(gain);gain.connect(bus);osc.start(time);osc.stop(time+hold+.1);
  });
}
function playPhrase(){
  const now=context.currentTime+.025;
  const n=motif[cursor];
  if(cursor%8===0) note([-12,-17,-15,-12,-8,-17,-15,-12][cursor/8],now,.28,5.5);
  if(n!==null){note(n,now+.06,.32,3.8);note(n,now+.55,.052,3.4)}
  cursor=(cursor+1)%motif.length;
}
function stopSound(){
  clearInterval(schedule);
  if(context){
    const old=context;
    bus?.gain.setTargetAtTime(.0001,old.currentTime,.06);
    setTimeout(()=>old.close().catch(()=>{}),420);context=null;
  }
  cursor=0;music.setAttribute('aria-pressed','false');music.title='播放背景音乐';music.setAttribute('aria-label',music.title);
}
music.onclick=async()=>{
  if(context){stopSound();return}
  try{
    const ctx=new (window.AudioContext||window.webkitAudioContext)();
    context=ctx;bus=ctx.createGain();bus.gain.value=.21;bus.connect(ctx.destination);
    await ctx.resume();if(context!==ctx)return;
    music.setAttribute('aria-pressed','true');music.title='暂停背景音乐';music.setAttribute('aria-label',music.title);
    playPhrase();schedule=setInterval(playPhrase,670);
  }catch{stopSound();notify('当前浏览器暂不支持音频播放')}
};
window.addEventListener('pagehide',stopSound);
composeDial();
populate(el.hour,G.steps(24).map(h=>[h,G.pad(h)+' 时 · '+G.hourName(h)+'时']),12);
populate(el.minute,G.steps(60).map(m=>[m,G.pad(m)+' 分']),0);
fillForm({y:1990,m:1,d:1,h:12,min:0,gender:1,sect:2,unknown:false,lon:null});
})();
