
'use strict';
(function(){
  const D=window.Mingshu,G=window.GuanShi;
  const $=id=>document.getElementById(id);
  const icon=n=>`<svg class="icon" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const time=t=>t.slice(0,16).replaceAll('-','.');
  const why=(text,title='命理依据')=>`<details class="why"><summary>${title}</summary><p>${text}</p></details>`;
  const yBtn=(y,gz,desc)=>`<button type="button" class="year-link" data-annual="${y}"><b>${y}</b><span>${gz}</span><em>${desc}</em>${icon('book-year')}</button>`;
  const badge=(k,u)=>u.child&&k==='桃花'?'人缘':k;
  function cover(b,r){
    return `<section class="cover paint-${b.s}">
      <div class="illustration" aria-hidden="true"></div>
      ${[1,2,3,4].map(i=>`<i class="trim t${i}"></i>`).join('')}
      <div class="cover-copy"><div class="caption">${r.sub}</div>
       <div class="chapter-title"><h2 class="${r.title.length>6?'long-title':''}">${r.title}</h2><span class="stamp" aria-hidden="true">${{main:'本命',love:'姻缘',money:'财禄',study:'学业',year:'流年'}[r.type]}</span></div>
       <p>${r.lead}</p>
       ${r.type==='year'?`<div class="cover-pairs year-tags">${r.tags}</div>`:`<div class="cover-pairs" aria-label="四柱">${b.a.pillars.map((p,i)=>`<span>${'年月日时'[i]}<b>${p?.gz||'待定'}</b></span>`).join('')}</div>`}
      </div></section>`;
  }
  function page(b,r){
    const y=b.start,u=D.yearData(b,y);
    const excerpt=u.child?u.lead:r.type==='money'?u.areas[0][1]:r.type==='love'?u.areas[1][1]:r.type==='study'?D.study(u.rel):u.lead;
    return `${cover(b,r)}
      <div class="book-body"><div class="answers">${r.chapters.map(([q,a,reason])=>`<section class="paragraph"><h3>${q}</h3><p>${a}</p>${why(reason)}</section>`).join('')}
      <button type="button" class="sub-link" data-go="chart">${icon('book-chart')}查看八字与五行详解</button></div>
      <aside><section class="year-teaser">
        <svg class="orb" viewBox="-300 -300 600 600" aria-hidden="true"><use href="#dial-rings"/></svg>
        <p class="teaser-date">${icon('book-year')}${y===b.current?'今年运势':'流年运势'}<span>${y} · ${u.gz}年</span></p>
        <h3>${u.title}</h3><p>${excerpt}</p>
        <button type="button" data-annual="${y}">${icon('calendar')}查看流年与每月运势</button>
      </section>
      <section class="year-list"><h3>${r.prompt}</h3><p class="year-range">${r.when} 年 · 点年份看解读</p>
        ${r.links.out.map(x=>yBtn(x.y,x.gz,x.labels.join(' · '))).join('')}
        <p class="list-foot">${r.rule}</p></section></aside></div>`;
  }
  function monthPart(u,m){
    const tag=m.st.length?m.st.map(s=>badge(s,u)).join('、')+' · ':'';
    return `<div class="month-title"><b>${m.gz}月 · ${m.tag}</b><small>${time(m.from)} 至 ${time(m.until)}</small></div>
      <p>${m.focus}${m.l[1]}</p><p class="month-reason">${tag}${m.background}</p>`;
  }
  function annual(b,u,ms,i,back){
    const min=Math.max(b.min,Math.min(u.y-2,b.last-4));
    const tags=[...new Set([u.rel,...u.st.map(s=>badge(s,u)),u.l[0]])].map(t=>`<b>${t}</b>`).join('');
    const date=`${u.y} 年 · ${u.gz}流年 · ${u.age?'约 '+u.age+' 岁':'出生初期'}`;
    const opts=G.steps(b.last-b.min+1,b.min).map(y=>`<option ${y===u.y?'selected':''} value="${y}">${y} 年</option>`).join('');
    const ys=G.steps(5,min).map(y=>`<button type="button" data-annual="${y}" aria-pressed="${y===u.y}"><b>${y}</b><small>${G.cycle(y)}</small></button>`).join('');
    const linksFor=key=>ms.flatMap((m,j)=>{
      const label=key==='财运机会'&&['正财','偏财'].includes(m.rel)?m.rel:key==='感情相处'&&m.st.includes('桃花')?'桃花':
        key==='感情相处'&&m.gz[1]===b.mate?'六合':key==='家人相处'&&m.st.includes('天乙贵人')?'贵人':'';
      return label?[`<button type="button" class="jump-month" data-jump="${j}">${icon('calendar')}${m.name} · ${label}月</button>`]:[];
    }).join('');
    return `<div class="year-tools">
      <div class="pick-line"><label for="annual-year">选择流年</label><select id="annual-year">${opts}</select>
      <button type="button" class="this-year" data-annual="${b.start}">${b.start===b.current?'回到今年':'出生当年'}</button></div>
      <div class="neighbor-years" role="group" aria-label="临近年份">${ys}</div></div>
      ${cover(b,{type:'year',title:u.title,lead:u.lead,sub:date,tags})}
      <div class="book-body">
        <div class="answers annual-answers"><p class="year-span">${time(u.from)} 至 ${time(u.till)} · 北京时间</p>
          ${u.areas.map(([title,text])=>`<section class="brief"><h3>${title}</h3><div><p>${text}</p>${linksFor(title)}</div></section>`).join('')}
          ${why(u.detail+'流年以立春为界，年龄按年份差估算。','这一年怎么看？')}
        </div>
        <aside><section class="year-list period-info">
          <h3>${!b.a.luck?'大运时间待定':u.change?'这一年交运':u.period?u.period.gz+'大运':'起运之前'}</h3>
          <p>${u.phase}</p>
          ${b.a.luck?`<button type="button" class="sub-link" data-allperiods>${icon('book-chart')}${u.y>=b.a.luck.periods.at(-1).year+10?'查看前八步大运':'完整大运表'}</button>`:''}
        </section>
        <section class="year-list adjacent"><h3>接着看哪一年？</h3>${[u.y-1,u.y+1,u.y+2].filter(y=>y>=b.min&&y<=b.last).map(y=>{const v=D.yearData(b,y);return yBtn(y,v.gz,v.tag)}).join('')}</section></aside>
      </div>
      <section class="months"><div class="month-head"><h3>每月运势</h3><span>按节气分月 · 北京时间</span></div>
        <div class="month-picks" role="group" aria-label="选择节气月">
          ${ms.map((m,j)=>`<button type="button" aria-pressed="${i===j}" aria-controls="month-text" data-month-index="${j}">
            <span>${m.from.slice(5,10).replace('-','.')}</span><b>${m.name}</b><small>${m.tag}</small></button>`).join('')}
        </div><div id="month-text" tabindex="-1" aria-live="polite">${monthPart(u,ms[i])}</div>
        ${why('每个流年从当年立春开始，到下一次立春为止。节气当天按交节时刻分月，小寒在次年 1 月。出生当年只列出生后的时段。表中时刻显示到分钟。','月份为什么这样排？')}
      </section>${back?`<button type="button" class="sub-link" data-go="${back}">${icon('book')}返回${D.headings[back]}</button>`:''}`;
  }
  window.initBook=function(a,start,showChart){
    const b=D.profile(a),mount=$('book-panel'),nav=$('book-tabs');
    let tab,year=b?.start,r,u,ms,i,back;
    nav.innerHTML=Object.keys(D.headings).map(k=>`<button type="button" data-tab="${k}" aria-controls="${k==='chart'?'chart-panel':'book-panel'}">${icon('book-'+k)}<span>${D.headings[k]}</span></button>`).join('');
    nav.hidden=!b;
    function go(next,focus=false,section=''){
      if(!b)next='chart';
      if(tab&&tab!=='year'&&tab!=='chart'&&next==='year')back=tab;
      tab=next;
      const chart=tab==='chart';
      $('chart-panel').hidden=!chart;mount.hidden=chart;
      nav.querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.tab===next)));
      if(chart)showChart(section,year);
      else{
        $('copy').innerHTML=icon('copy')+(next==='year'?'复制流年':'复制命书');
        if(tab==='year'){
          u=D.yearData(b,year);ms=D.monthData(b,year);
          i=Math.max(0,ms.findIndex(m=>b.now>=m.from&&b.now<m.until));
          mount.innerHTML=annual(b,u,ms,i,back);
          $('annual-year').onchange=e=>choose(+e.target.value,'select');
        }else{
          r=D.reading(b,tab);mount.innerHTML=page(b,r);
        }
        $('book-notice').textContent=D.headings[tab]+'，'+(tab==='year'?u.y+'年，'+u.title:r.title);
      }
      if(focus&&!section){
        nav.scrollIntoView({block:'start'});
        nav.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
      }
    }
    function choose(y,origin){
      if(!b||!Number.isInteger(y)||y<b.min||y>b.last)return;
      year=y;go('year',origin==='link');
      if(origin!=='link')(origin==='select'?$('annual-year'):mount.querySelector('.neighbor-years [aria-pressed=true]')).focus({preventScroll:true});
    }
    nav.onclick=e=>{const t=e.target.closest('[data-tab]');if(t)go(t.dataset.tab)};
    mount.onclick=e=>{
      const t=e.target.closest('button');if(!t)return;
      if(t.hasAttribute('data-allperiods'))return go('chart',false,'fortune');
      if(t.dataset.go)return go(t.dataset.go,true);
      if(t.dataset.annual)return choose(+t.dataset.annual,t.closest('.year-tools')?'inline':'link');
      const j=t.dataset.jump??t.dataset.monthIndex;
      if(j!==undefined){
        i=+j;
        mount.querySelectorAll('[data-month-index]').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset.monthIndex===i)));
        const box=$('month-text');box.innerHTML=monthPart(u,ms[i]);
        if(t.dataset.jump!==undefined){box.focus({preventScroll:true});box.scrollIntoView({block:'center'})}
        else if(box.getBoundingClientRect().bottom>innerHeight)box.scrollIntoView({block:'nearest'});
      }
    };
    go(start);
    return {
      showYear:y=>choose(y,'link'),
      isChart:()=>tab==='chart',
      label:()=>tab==='year'?'流年解读':'八字命书',
      text:()=>{
        const parts=['观时 · '+D.headings[tab],`${a.date} ${a.time}（北京时间） · ${a.input.gender?'男':'女'}`,'农历 '+a.day,
          a.pillars.map(p=>p?.gz||'待定').join('　'),...a.warnings,''];
        if(tab==='year'){
          const m=ms[i];
          parts.push(`${year} ${u.gz}年 · ${u.title}`,u.detail,u.lead,...u.areas.map(([k,v])=>k+'　'+v),u.phase,'',
            `${m.name} · ${m.gz}月　${time(m.from)} 至 ${time(m.until)}`,m.focus+m.l[1],m.background);
        }else{
          const v=D.yearData(b,b.start);
          parts.push(r.sub+' · '+r.title,r.lead,'',...r.chapters.map(([q,p,proof])=>q+'\n'+p+'\n'+proof+'\n'),r.prompt,r.rule,...r.links.out.map(o=>o.y+' '+o.gz+'　'+o.labels.join('、')),'',`${v.y} ${v.gz}年 · ${v.title}`,v.lead);
        }
        return parts.concat('','传统命理解读，仅供文化娱乐参考。').join('\n');
      }
    };
  };
})();
