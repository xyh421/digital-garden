'use strict';
/* Binary and calendar boundaries are always interpreted in UTC+08:00.
   Date.UTC below is only used to manipulate wall-clock fields, never the browser zone. */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./third-party/lunar.js'));
  else root.GuanShi = make(root);
})(globalThis, function ({Solar, Lunar, LunarYear, LunarUtil: U}) {
  const MIN = 1900, MAX = 2100;
  const first = Solar.fromYmdHms(MIN,1,1,12,0,0).getJulianDay();
  const last = Solar.fromYmdHms(MAX,12,31,12,0,0).getJulianDay();
  const pad = n => String(n).padStart(2,'0');
  const steps = (n, a=0) => Array.from({length:n}, (_,i) => i+a);
  const phases = ['木','火','土','金','水'];
  const phase = c => U.WU_XING_GAN[c] || U.WU_XING_ZHI[c];
  const monthText = m => (m < 0 ? '闰' : '') + U.MONTH[Math.abs(m)] + '月';
  const hourName = h => U.ZHI[1 + Math.floor((h+1)/2)%12];
  const cycle = y => U.JIA_ZI[((y-4)%60+60)%60];
  const dateParts = obj => [obj.getYear(), obj.getMonth(), obj.getDay()];
  const lunarText = l => l.getYear() + '年' + l.getMonthInChinese() + '月' + l.getDayInChinese();
  const lunarCache = new Map();

  function months(year, lunar=false) {
    if (!lunar) return steps(12,1).map(m => ({m, days:new Date(Date.UTC(year,m,0)).getUTCDate()}));
    if (!lunarCache.has(year)) {
      const list = LunarYear.fromYear(year).getMonthsInYear().map(mo => {
        const begin = mo.getFirstJulianDay();
        return { m:mo.getMonth(), days:Math.min(mo.getDayCount(),last-begin+1), begin };
      }).filter(mo => mo.days > 0 && mo.begin >= first);
      lunarCache.set(year,list);
    }
    return lunarCache.get(year);
  }
  function convert(y,m,d,fromLunar) {
    const source = (fromLunar ? Lunar : Solar).fromYmd(y,m,d);
    return dateParts(fromLunar ? source.getSolar() : source.getLunar());
  }
  function valid(c) {
    return !!c && [c.y,c.m,c.d,c.h,c.min].every(Number.isInteger)
      && c.y>=MIN && c.y<=MAX && c.m>=1 && c.m<=12 && c.d>=1 && c.d<=months(c.y)[c.m-1].days
      && c.h>=0 && c.h<=23 && c.min>=0 && c.min<=59
      && [0,1].includes(c.gender) && [1,2].includes(c.sect)
      && typeof c.unknown==='boolean' && (c.lon===null || (Number.isFinite(c.lon) && Math.abs(c.lon)<=180));
  }
  function wallClock(c) {
    const ms = Date.UTC(c.y,c.m-1,c.d,c.h,c.min);
    // NOAA/Meeus apparent solar time. T is measured from J2000 at the same physical instant.
    const t = ((ms-8*3600000)/86400000 + 2440587.5 - 2451545) / 36525;
    const rad = Math.PI/180;
    const ob = 23+(26+((21.448-t*(46.815+t*(.00059-t*.001813)))/60))/60;
    const eps = ob+.00256*Math.cos((125.04-1934.136*t)*rad);
    const a = Math.tan(eps*rad/2)**2;
    const L = (280.46646+t*(36000.76983+.0003032*t))*rad;
    const M = (357.52911+t*(35999.05029-.0001537*t))*rad;
    const e = .016708634-t*(.000042037+.0000001267*t);
    const eq = 4/rad*(a*Math.sin(2*L)-2*e*Math.sin(M)+4*e*a*Math.sin(M)*Math.cos(2*L)
      -.5*a*a*Math.sin(4*L)-1.25*e*e*Math.sin(2*M));
    const delta = (c.lon===null || c.unknown) ? 0 : Math.round((eq+4*(c.lon-120))*60);
    const local = new Date(ms+delta*1000);
    const args=[local.getUTCFullYear(),local.getUTCMonth()+1,local.getUTCDate(),local.getUTCHours(),local.getUTCMinutes(),local.getUTCSeconds()];
    return {args, delta, branch:hourName(args[3]), date:args.slice(0,3).map(pad).join('-'), time:args.slice(3).map(pad).join(':')};
  }
  function pillar(gz, dm, idx) {
    if (!gz) return null;
    const [gan,zhi] = gz, stems = U.ZHI_HIDE_GAN[zhi];
    const direction = (U.GAN.indexOf(dm)%2===1 ? 1 : -1);
    const stage = (U.CHANG_SHENG_OFFSET[dm]+(U.ZHI.indexOf(zhi)-1)*direction+12)%12;
    return { gz,gan,zhi,wx:[phase(gan),phase(zhi)], hidden:stems.map(g=>({g, wx:phase(g), relation:dm?U.SHI_SHEN[dm+g]:''})),
      god:idx===2?'日主':dm?U.SHI_SHEN[dm+gan]:'', nayin:U.NAYIN[gz], stage:dm?U.CHANG_SHENG[stage]:'',
      animal:U.SHENGXIAO[U.ZHI.indexOf(zhi)], empty:U.getXunKong(gz) };
  }
  function term(j) {
    const s=j.getSolar();
    return {name:j.getName(), date:s.toYmd(), time:s.toYmdHms().slice(11), dateTime:s.toYmdHms()};
  }
  function luck(bazi,gender,dm) {
    const yun=bazi.getYun(gender,2);
    const age=[yun.getStartYear(),yun.getStartMonth(),yun.getStartDay()];
    const start=yun.getStartSolar();
    const periods=yun.getDaYun(9).slice(1).map(period=>{
      const year=period.getStartYear(), gz=period.getGanZhi();
      const years = steps(10,year).map(y=>({y,gz:cycle(y),relation:U.SHI_SHEN[dm+cycle(y)[0]]}));
      return {year, age:period.getStartAge(), gz, years, relation:U.SHI_SHEN[dm+gz[0]]};
    });
    return {forward:yun.isForward(), age, start:start.toYmd(), startTime:start.toYmdHms(), periods};
  }
  function chart(c) {
    if (!valid(c)) throw Error('请检查日期、时间与经度。');
    const s = Solar.fromYmdHms(c.y,c.m,c.d,c.unknown?0:c.h,c.unknown?0:c.min,0);
    const l = s.getLunar(), b = l.getEightChar();
    b.setSect(c.sect);
    const adjusted = c.unknown ? null : wallClock(c);
    // Changing the clock for day/hour never changes the absolute instant of a solar term.
    const local = adjusted?.delta ? Solar.fromYmdHms(...adjusted.args).getLunar().getEightChar() : b;
    local.setSect(c.sect);
    const names=[b.getYear(),b.getMonth(),local.getDay(),c.unknown ? null : local.getTime()];
    const previous = term(l.getPrevJie()), next = term(l.getNextJie());
    const options = names.map(n=>n?[n]:[]);
    const warnings=[], variants=[];
    if (c.unknown) {
      const end=Solar.fromYmdHms(c.y,c.m,c.d,23,59,59).getLunar().getEightChar();
      end.setSect(c.sect);
      [end.getYear(),end.getMonth(),end.getDay()].forEach((n,i)=>{
        if(n!==names[i]) { options[i].push(n); names[i]=null; }
      });
      warnings.push('没有填写几点出生，最后两个字和起运时间暂时算不出来。这里只统计能确定的字。');
      if (!names[1] || !names[2]) {
        const split = ['00:00:00'];
        if (!names[1]) split.push(next.time);
        if (!names[2]) split.push('23:00:00');
        const starts = [...new Set(split)].sort();
        for (let i=0;i<starts.length;i++) {
          const from=starts[i], until=starts[i+1]||'24:00:00';
          const v=Solar.fromYmdHms(c.y,c.m,c.d,...from.split(':').map(Number)).getLunar().getEightChar();
          v.setSect(c.sect);
          variants.push({from,until,year:v.getYear(),month:v.getMonth(),day:v.getDay()});
        }
        if (!names[1]) warnings.push('当天 '+next.time+' 进入'+next.name+'，在此之前和之后出生，'+(!names[0]?'年、月':'月')+'对应的字会不同。');
        if (!names[2]) warnings.push('已选晚上 11 点算第二天，出生日的两个字也要看具体时间。');
      }
    } else {
      if (next.dateTime.slice(0,16)===s.toYmdHms().slice(0,16)) warnings.push('这一分钟内在 '+next.time+' 交'+next.name+'。输入按第 0 秒计算，若实际出生在交节之后，请按下一分钟复核。');
      const second=adjusted.args[4]*60+adjusted.args[5];
      const boundary = (adjusted.args[3]+(second>1800 ? 1 : 0))%24;
      if (c.lon!==null && Math.min(second,3600-second)<90 && (boundary%2===1 || boundary===0)) {
        warnings.push('真太阳时接近时辰或日期分界，请复核出生时间与地点经度。');
      }
    }
    const dm=names[2]?.[0]||null;
    const pillars=names.map((name,i)=>pillar(name,dm,i));
    const counts=Object.fromEntries(phases.map(p=>[p,0]));
    for(const p of pillars) if(p) for (const w of p.wx) counts[w]++;
    return {
      input:{...c}, date:s.toYmd(), time:c.unknown?'时辰不详':pad(c.h)+':'+pad(c.min), day:lunarText(l),
      previous,next,adjusted,options,pillars,dm,counts,total:pillars.filter(Boolean).length*2,
      element:dm?phase(dm):null, polarity:dm?U.GAN.indexOf(dm)%2===1?'阳':'阴':null, warnings, variants,
      luck:c.unknown?null:luck(b,c.gender,dm)
    };
  }
  return {MIN,MAX,pad,steps,cycle,phases,phase,hourName,monthText,dayText:d=>U.DAY[d],months,convert,chart,valid,wallClock};
});
