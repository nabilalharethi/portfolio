'use strict';
(() => {
  const el = id => document.getElementById(id);
  const local = new Intl.DateTimeFormat('sv-SE',{
    timeZone:'Europe/Stockholm', hour:'2-digit',minute:'2-digit',second:'2-digit'
  });
  const clock = t => local.format(new Date(t*1000));
  const duration = s => s<60?s+' s':Math.floor(s/60)+' min'+(s%60?' '+s%60+' s':'');
  // The portfolio bundles the saved Slussen boards only. The full API lives in Transfer_simulator.
  let board;

  function adjust(){
    const a=board.incoming[+el('incoming').value], b=board.departures[+el('outgoing').value];
    const walk=+el('walkLive').value, hold=+el('holdLive').value;
    for(const key of ['walk','hold']){
      const input=el(key+'Live');
      el(key+'Text').textContent=duration(+input.value);
      input.setAttribute('aria-valuetext',duration(+input.value));
      input.style.setProperty('--f',100*input.value/input.max+'%');
    }
    const box=el('margin');
    el('comparisons').hidden=true;
    if(!a || !b || a===b || (a.trip && a.trip===b.trip)){
      box.textContent='Select two different services.';
      return;
    }
    transferChart(box,{
      start:a.at,walk,depart:b.at,hold,clock,
      first:a.line+(board.provider==='sl'?' · Walk starts':' · Arrival')+(a.platform?' · '+a.platform:''),
      last:b.line+' · Departs'+(b.platform?' · '+b.platform:'')
    });
    el('comparisons').hidden=false;
    const planned=a.updated&&b.updated?'Operator estimates':'Includes scheduled times';
    el('compareIntro').textContent=planned+' · '+duration(walk)+' walk. Select a hold to update the timeline. Holds are simulated.';
    const buttons=[0,30,60,90,120,150,180].map(seconds=>{
      const slack=b.at+seconds-a.at-walk;
      const button=document.createElement('button');
      button.type='button';
      button.setAttribute('aria-pressed',String(seconds===hold));
      button.className=slack<0?'late':'made';
      const label=document.createElement('b'), delta=document.createElement('span');
      label.textContent=seconds?duration(seconds):'No hold';
      delta.textContent=slack===0?'On time':duration(Math.abs(slack))+(slack<0?' late':' spare');
      button.append(label,delta);
      button.onclick=()=>setHold(seconds,true);
      return button;
    });
    el('optionsLive').replaceChildren(...buttons);
  }

  function setHold(seconds,focus=false){
    el('holdLive').value=seconds;
    adjust();
    if(focus)el('optionsLive').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  }

  function draw(data, name){
    board=data;
    const proxy=board.provider==='sl';
    board.incoming=proxy?board.departures:board.arrivals;
    el('boardname').textContent=name;
    el('boardstatus').textContent='Saved example · 30 Dec 2026 · Stockholm time';
    const tbody=el('departures');
    tbody.replaceChildren();
    for(const d of board.departures){
      const row=tbody.insertRow();
      const line=document.createElement('span');
      line.className='line';
      line.textContent=d.line;
      row.insertCell().append(line);
      for(const value of [d.place,d.platform||'–',d.scheduled==null?'–':clock(d.scheduled),d.updated?clock(d.at):'–']){
        row.insertCell().textContent=value;
      }
    }
    if(!board.departures.length){
      const cell=tbody.insertRow().insertCell();
      cell.colSpan=5;
      cell.textContent='No upcoming departures available.';
    }
    el('planner').hidden=!board.incoming.length||!board.departures.length;
    el('basis').textContent=!proxy?
      'Bus 402 from Nacka Forum to bus 96 toward Odenplan. Test the walk from bay B to bay G.':
      el('planner').hidden?'Both services need available times.':
      proxy?'SL supplies departures. Use the first departure as a proxy for when you start walking.':
      'Compare an arrival and a departure at this stop group. Allow time between platforms.';
    el('inLabel').textContent=proxy?'Start walking at departure':'Incoming arrival';
    for(const [id,rows] of [['incoming',board.incoming],['outgoing',board.departures]]){
      const options=rows.map((d,i)=>new Option(clock(d.at)+' · '+d.line+' · '+d.place+
        (d.platform?' · '+d.platform:'')+(d.updated?'':' (schedule)'),String(i)));
      el(id).replaceChildren(...options);
    }
    if(el('planner').hidden){
      el('margin').textContent='No transfer available.';
      el('comparisons').hidden=true;
    }else{
      const first=board.incoming[0];
      const next=board.departures.findIndex(d=>d.at>first.at && (!first.trip||d.trip!==first.trip));
      el('outgoing').selectedIndex=Math.max(0,next);
      adjust();
    }
    el('credit').replaceChildren();
    const link=document.createElement('a');
    link.href=proxy?'https://www.trafiklab.se/api/other-apis/sl/transport/':'https://www.trafiklab.se/api/our-apis/trafiklab-realtime-apis/';
    link.textContent=proxy?'SL Transport via Trafiklab.se':'Trafiklab.se';
    el('credit').append('Data from ',link,'. TransitMind filters services and calculates transfer margins.');
    if(!proxy){
      const license=document.createElement('a');
      license.href='https://creativecommons.org/licenses/by/4.0/';
      license.textContent='CC BY 4.0';
      el('credit').append(' ',license);
    }
  }

  function sample(proxy=false){
    el('walkLive').value=120;
    el('holdLive').value=0;
    el('changeStation').open=false;
    draw(proxy?{provider:'sl',departures:SLUSSEN,arrivals:[]}:{...SLUSSEN_PAIR},'Slussen · Stockholm');
  }

  el('sample').onclick=()=>sample();
  el('showSL').onclick=()=>sample(true);
  el('testHold').onclick=()=>setHold(30);
  el('noHold').onclick=()=>setHold(0);
  for(const id of ['incoming','outgoing','holdLive','walkLive'])el(id).oninput=adjust;
  sample();
})();
