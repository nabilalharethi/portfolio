'use strict'
const $=q=>document.querySelector(q)
const {names,labels,layout,prediction,decision,dist,clamp,summarize}=Glide
const svg={
 arrow:'M4 3l16 9-7 1-3 7z',near:'M3 7v5a9 9 0 0 0 18 0V4h-5v8a4 4 0 0 1-8 0V4H3v3zm0 1h5m8 0h5',
 ai:'M10 4q.8 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8Zm9-3v6m-3-3h6m-3 13v5m-2.5-2.5h5',
 wave:'M2 12h4l3-9 5 18 3-9h5',reset:'M4 4v6h6M4 10a8.6 8.6 0 1 1 1 7',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9v.5',
 close:'M5 5l14 14m0-14L5 19',pause:'M8 5v14m8-14v14',play:'M6 4v16l13-8z',
 stats:'M4 20v-8m8 8V4m8 16V9',down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 lab:'M9 3h6M10 3v6l-6 10q-.6 2 2 2h12q2.6 0 2-2L14 9V3M7 14h10',
 check:'M4 12l5 5L20 6',mouse:'M5 10a7 7 0 0 1 14 0v4a7 7 0 0 1-14 0Zm7-4v4'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+svg[k]+'"/></svg>'
const btn=(a,t,c='',extra='')=>'<button data-act="'+a+'" class="'+c+'" '+extra+'>'+t+'</button>'
const modal=$('#modal'),main=$('#main')
const fmt=v=>Math.round(v*100)+'%'
const time=t=>t==null?'—':Math.round(t)+' ms'
let screen='play',mode=2,p=null,st=null,completed=null,cancel=()=>{},timer
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const palette={lime:'#c1fb70',purple:'#b6a4ff',white:'#f9faff'}
try{completed=JSON.parse(localStorage.getItem('glide-v1'))}catch{}
function notice(t){
 $('#toast').textContent=t;$('#toast').className='show'
 clearTimeout(timer);timer=setTimeout(()=>$('#toast').className='',2100)
}
function popup(t,s){
 $('#inside').innerHTML='<div class="between"><h2 id="modal-heading">'+t+'</h2>'+btn('close',icon('close'),'close','aria-label="Close"')+'</div>'+s
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;$('.close').focus()
}
modal.onclick=e=>{if(e.target===modal)modal.close()}
function page(key,html){
 cancel();cancel=()=>{};screen=key
 if(modal.open)modal.close()
 main.innerHTML=html
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.act===key))
 $('#start').innerHTML=key==='study'?'End study':icon('lab')+'Start study'
 if(key==='study')document.querySelectorAll('nav button').forEach(b=>b.disabled=true)
 else document.querySelectorAll('nav button').forEach(b=>b.disabled=false)
 window.scrollTo(0,0)
}
function size(canvas){
 const {width:w,height:h}=canvas.getBoundingClientRect()
 const dpr=Math.min(2,window.devicePixelRatio||1)
 const W=Math.round(w*dpr),H=Math.round(h*dpr)
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0)
 return {w,h,c}
}
function ring(c,x,y,r,stroke,fill,width=1){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 ring(c,x,y,r,null,g)
}
function pathLine(c,list,color,width=1){
 if(list.length<2)return
 c.beginPath();list.forEach((v,i)=>c[i?'lineTo':'moveTo'](v.x,v.y))
 c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()
}
function draw(view,targets,path,opt={}){
 const {w,h,c}=view
 c.clearRect(0,0,w,h)
 const tip=path.at(-1),rank=opt.rank,focus=opt.focus??-1,goal=opt.goal??-1
 const training=opt.training
 const ratio=clamp(w/720,.57,1.1)
 for(let x=w/2%100;x<w;x+=100)for(let y=h/2%100;y<h;y+=100){
  c.strokeStyle='#9faff52e';c.lineWidth=.85;c.beginPath();c.moveTo(x-3,y);c.lineTo(x+3,y);c.moveTo(x,y-3);c.lineTo(x,y+3);c.stroke()
 }
 if(!training&&focus>=0){
  const t=targets[focus]
  glow(c,t.x,t.y,149*ratio,'#bbfd7527')
  for(let k of [1,2,3]){
   if(k===3)c.setLineDash([2,5])
   ring(c,t.x,t.y,t.r+ratio*[0,13,35,60][k],['','#c7ff8780','#c7ff8740','#c7ff8755'][k],k===1?'#affb6116':null,1)
  }
  c.setLineDash([])
  if(tip&&dist(tip,t)>t.r){
   c.setLineDash([5,6]);pathLine(c,[tip,t],'#c1fb70be',1.6);c.setLineDash([])
  }
 }
 if(!training&&tip){
  const cut=path.filter(t=>t.t>tip.t-1100).slice(-200)
  const from=cut[0],grad=c.createLinearGradient(from.x,from.y,tip.x+1,tip.y+.3)
  grad.addColorStop(0,'#846aff05');grad.addColorStop(.55,'#9475ffbf');grad.addColorStop(1,'#e1dbff')
  c.shadowBlur=12;c.shadowColor='#9065ff'
  pathLine(c,cut,grad,3.3);c.shadowBlur=0
  let prev=from
  cut.forEach((v,i)=>{if(dist(prev,v)>18*ratio){ring(c,v.x,v.y,2.4,null,'rgba(189,168,255,'+(.18+.8*i/cut.length)+')');prev=v}})
 }
 targets.forEach((t,i)=>{
  const predicted=focus===i,aim=goal===i,selected=opt.picked===i
  const lit=training?aim:predicted
  const {x,y,r}=t
  if(training&&(predicted||selected))ring(c,x,y,r+5,selected?'#fff':palette.purple,null,2)
  if(aim)ring(c,x,y,r+9,'#c1fb7066')
  if(!training&&!lit)ring(c,x,y,r+5,'#abc0ff22')
  if(lit)glow(c,x,y,r*2.35,'#c0f7744f')
  const grad=c.createLinearGradient(x,y-r,x,y+r)
  grad.addColorStop(0,lit?'#d8ff99':'#404663');grad.addColorStop(1,lit?'#b4fa5b':'#24293e')
  ring(c,x,y,r,lit?'#dcff9e':'#8d98c2a8',grad,1.2)
  c.font='700 '+Math.max(training?10:13,Math.round(r*.8))+'px DM, sans-serif'
  c.fillStyle=lit?'#243118':'#f1f3ff';c.textAlign='center';c.textBaseline='middle'
  c.fillText(labels[i],x,y+1)
 })
 if(tip&&(!training||opt.cross)){
  c.save();c.translate(tip.x,tip.y)
  if(opt.cross)ring(c,0,0,4,'#fff','#ff9973',2)
  else{
   c.rotate(.44);c.scale(ratio,ratio)
   c.shadowColor='#000a';c.shadowBlur=7
   c.beginPath();c.moveTo(0,0);c.lineTo(1,28);c.lineTo(8,21);c.lineTo(14,32);c.lineTo(20,29);c.lineTo(14,18);c.lineTo(25,17);c.closePath()
   c.lineWidth=2;c.strokeStyle='#101023';c.stroke();c.fillStyle='#fff';c.fill()
  }
  c.restore()
 }
}
function graph(data){
 const {w,h,c}=size($('#graph'))
 c.clearRect(0,0,w,h)
 for(let i=1;i<=3;i++)pathLine(c,[{x:0,y:h*i/3-1},{x:w,y:h*i/3-1}],'#ffffff14')
 if(data.length<2)return
 let peak=Math.max(500,...data)
 const pts=data.map((v,i)=>({x:w*i/(data.length-1),y:h-3-(h-10)*v/peak}))
 const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#a590ff64');grad.addColorStop(1,'#a590ff00')
 pathLine(c,pts,'#ab9bff',1.8);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fillStyle=grad;c.fill()
}
function speed(path){
 if(!path.length)return 0
 const v=path.at(-1),q=Glide.recent(path)
 return dist(q,v)*1000/Math.max(14,v.t-q.t)
}
function localXY(e,canvas,start=0){
 const rec=canvas.getBoundingClientRect()
 return {x:e.clientX-rec.left,y:e.clientY-rec.top,t:performance.now()-start}
}
const modeNotes=[
 'Click inside the circle. Near misses stay unselected.',
 'A click up to 28 px outside a target selects the closest one.',
 'Near misses count within 28 px if the model gives that target at least 70%.'
]
function play(){
 const modeUI=names.map((n,i)=>btn('mode',icon(['arrow','near','ai'][i])+n,'','data-n="'+i+'"')).join('')
 page('play','<div class="topline"><div><h1>Predictive pointing</h1><p>Move toward a target and see where the model thinks you’ll click.</p></div><div class="mode">'+modeUI+'</div></div>'+
 '<div class="lab"><div class="board"><div class="field"><canvas id="surface" tabindex="0" aria-label="Pointing playground. Move toward any letter and click. On a touchscreen, drag and release."></canvas>'+
 '<div class="fieldhead between"><span class="status" id="state"></span>'+btn('replay','Replay','','id="replay"')+'</div>'+
 '<div class="legend"><span><i class="trace"></i>Pointer path</span><span><i class="dash"></i>Prediction</span></div></div>'+
 '<div class="counters"><div class="count">Clicks <b id="clicks">0</b></div><div class="count">Assisted <b id="assists">0</b></div><div class="count">Misses <b id="misses">0</b></div>'+btn('reset',icon('reset')+'Reset')+'</div></div>'+
 '<aside class="panel"><div class="between"><h2 class="side-title">'+icon('wave')+'Live prediction</h2>'+btn('modelInfo',icon('info'),'info','aria-label="About predictions"')+'</div>'+
 '<div class="readout"><div class="label">Most likely target</div><div class="big">Target <strong id="winner">C</strong></div><div id="feedback" aria-live="polite">Follow the sample path</div></div>'+
 '<div class="rank"><div class="label">Top predictions</div>'+[0,1,2].map(j=>'<div class="rankname"><b></b><span class="bar"><i></i></span><span class="mono"></span></div>').join('')+'</div>'+
 '<div class="speed"><div class="between"><span class="label">Pointer speed</span><span id="speed" class="mono"></span></div><canvas id="graph" aria-label="Recent speed in pixels per second"></canvas></div>'+
 '<div class="mini border" id="explain"></div></aside></div>'+
 '<div class="foot">'+icon('mouse')+'<span>Click any letter to try it. Hold <kbd>Shift</kbd> to bypass assistance. On touch, drag and release.</span></div>')
 const el=$('#surface')
 let view,targets,raf,runTime=0,last=0,stamp=0,pointTrail=[],samples=[]
 p={example:true,paused:reduced,hits:0,help:0,misses:0,change,reset,toggle}
 function badges(){
  $('#state').innerHTML=p.example?icon('play')+(p.paused?'Sample paused':'Sample path'):icon('mouse')+'Your pointer'
  $('#replay').innerHTML=p.example?(p.paused?icon('play')+'Play':icon('pause')+'Pause'):icon('reset')+'Replay'
  el.style.cursor=p.example?'crosshair':'none'
 }
 function change(m){
  mode=m
  document.querySelectorAll('.mode button').forEach((b,i)=>{b.classList.toggle('active',i===mode);b.setAttribute('aria-pressed',String(i===mode))})
  $('#explain').textContent=modeNotes[m];$('#feedback').textContent=p.example?'Sample movement':'Move to see a prediction'
  stamp=0
  if(view)paint()
 }
 function toggle(){
  if(!p.example){p.example=true;p.paused=false;runTime=0;last=0;stamp=0;$('#feedback').textContent='Sample movement';sample(0)}
  else p.paused=!p.paused
  badges();last=0
 }
 function reset(){
  p.hits=p.help=p.misses=0;counts()
  p.example=true;p.paused=reduced;last=0;runTime=0;stamp=0;badges();sample(0);$('#feedback').textContent='Sample movement'
 }
 function counts(){
  $('#clicks').textContent=p.hits+p.misses;$('#assists').textContent=p.help;$('#misses').textContent=p.misses
 }
 function sample(t){
  const {w,h}=view
  // A scripted path used only for the playground preview.
  const fraction=.71+.09*Math.sin(t/1550)
  pointTrail=[];samples=[]
  for(let i=0;i<76;i++){
   const a=fraction*i/75
   const x=.13+.56*a, y=.71-.465*a+.086*Math.sin(2*Math.PI*a)+.019*Math.sin(a*8+t/2100)
   pointTrail.push({x:x*w,y:y*h,t:i*13})
   samples.push(speed(pointTrail))
  }
  paint()
 }
 function paint(){
  if(!pointTrail.length)return
  const pred=prediction(pointTrail,targets,WEIGHTS),tracked=pred.top
  draw(view,targets,pointTrail,{focus:tracked})
  $('#winner').textContent=labels[tracked]
  const order=pred.scores.map((value,i)=>({value,i})).sort((a,b)=>b.value-a.value)
  document.querySelectorAll('.rankname').forEach((r,j)=>{
   const v=order[j]
   r.querySelector('b').textContent=labels[v.i]
   r.querySelector('i').style.width=(v.value*100)+'%'
   r.querySelector('.mono').textContent=fmt(v.value)
  })
  $('#speed').textContent=Math.round(speed(pointTrail))+' px/s'
  graph(samples)
  if(!p.example&&performance.now()-stamp>900){
   const out=decision(pred,targets,mode)
   $('#feedback').textContent=out.picked<0?(mode===0?'Aim inside a circle':out.reason==='Uncertain'?'Model uncertain':'Move closer to a target'):'Click to select '+labels[out.picked]
  }
 }
 function move(e,begin=false){
  const q=localXY(e,el)
  if(begin||p.example||!pointTrail.length||q.t-pointTrail.at(-1).t>300){pointTrail=[];samples=[]}
  if(p.example){p.example=false;badges()}
  pointTrail.push(q);if(pointTrail.length>180)pointTrail.shift()
  samples.push(speed(pointTrail));if(samples.length>80)samples.shift()
  paint()
 }
 function pick(e){
  move(e)
  const pred=prediction(pointTrail,targets,WEIGHTS),d=decision(pred,targets,mode,e.shiftKey)
  if(d.picked<0)p.misses++
  else{p.hits++;if(d.reason!=='Direct hit')p.help++}
  stamp=performance.now();counts()
  $('#feedback').textContent=d.picked<0?'Miss · '+d.reason:'Selected '+labels[d.picked]+' · '+d.reason
  notice($('#feedback').textContent)
 }
 el.onpointermove=e=>{if(e.isPrimary)move(e)}
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  if(e.pointerType==='touch'){el.setPointerCapture(e.pointerId);move(e,true)}
  else pick(e)
 }
 el.onpointerup=e=>{if(e.isPrimary&&e.pointerType==='touch')pick(e)}
 const resize=()=>{view=size(el);targets=layout(view.w,view.h);if(p.example)sample(runTime);else paint()}
 const observer=new ResizeObserver(resize);observer.observe(el)
 function animate(t){
  if(p.example&&!p.paused&&!modal.open&&!document.hidden&&t-last>=40){
   if(last)runTime+=Math.min(100,t-last)
   last=t;sample(runTime)
  }
  raf=requestAnimationFrame(animate)
 }
 cancel=()=>{cancelAnimationFrame(raf);observer.disconnect()}
 resize();badges();change(mode);raf=requestAnimationFrame(animate)
}
function setup(){
 const order=Math.floor(Math.random()*6)
 const opts=Glide.orders.map((o,i)=>'<option value="'+i+'" '+(i===order?'selected':'')+'>'+(i+1)+' · '+o.map(k=>names[k]).join(' / ')+'</option>').join('')
 popup('Pointing study','<p>Does a predictive cursor make small targets easier to select? Try all three modes using the same mouse or trackpad.</p>'+
 '<h3>Three short blocks</h3><p>Click the centre, then click the green target once. Each block has one practice attempt and eight scored attempts. Rate your sense of control after each block.</p>'+
 '<label for="order">Block order</label><select id="order">'+opts+'</select><p class="hint">A random order is preselected. For a group study, cycle through all six orders.</p>'+
 '<p class="hint">The study records pointer paths inside the field, click timing and ratings in this browser. You can export or clear the results. A completed study replaces the previous local result.</p>'+
 '<p id="deviceWarning" class="bad" role="status"></p><div class="actions">'+btn('begin','Begin practice','cta')+btn('close','Cancel','outline')+'</div>')
}
function begin(){
 if(innerWidth<680){$('#deviceWarning').textContent='Use a wider window and a mouse or trackpad for the study. The playground supports touch.';return}
 const group=+$('#order').value
 st={version:1,group:group+1,order:Glide.orders[group],block:0,round:0,rows:[],ratings:{},seq:Glide.sequence(810+group),started:false}
 block()
}
function block(){
 const current=st.order[st.block]
 page('study','<div class="topline"><div><h1>'+names[current]+' pointing</h1><p>'+modeNotes[current]+'</p></div><div class="status">Block '+(st.block+1)+' of 3</div></div>'+
 '<div class="board study"><div class="progress"><i id="progress"></i></div><div class="field"><canvas id="surface" aria-label="Pointing task. Click the green target."></canvas>'+
 '<div class="fieldhead between"><span class="status" id="round"></span><span class="status" id="cue"></span></div><div class="center" id="cover"></div></div>'+
 '<div class="note">'+icon('info')+'<span id="guide"></span></div></div>')
 const el=$('#surface'),cover=$('#cover')
 let view,targets,trace=[],t0,goal,kind,delay,run=false,available=true
 function prompt(){
  run=false
  $('#progress').style.width=100*(st.rows.filter(x=>!x.practice).length/24)+'%'
  $('#round').textContent=st.round?'Trial '+st.round+' of 8':'Practice · unscored'
  $('#cue').textContent='Ready'
  $('#guide').textContent='Click Start, then aim for the green target. Your first click counts.'
  draw(view,targets,[],{training:true})
  cover.innerHTML='<button id="ready">Start</button>'
  $('#ready').onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   if(e.pointerType==='touch'||view.w<560){notice('Use a mouse or trackpad in a wider window.');return}
   e.preventDefault()
   cover.innerHTML='';kind=e.pointerType
   goal=st.round?st.seq[(st.round-1+st.block*3)%8]:(2+st.block*3)%8
   const first=localXY(e,el)
   trace=[{x:first.x,y:first.y,t:0}]
   $('#cue').innerHTML='<b class="good">Target '+labels[goal]+'</b>'
   $('#guide').textContent='Click the green target. '+(current?'The purple ring shows the current selection.':'Land inside the circle.')
   draw(view,targets,[],{goal,training:true})
   t0=performance.now();run=true
  }
  $('#ready').onclick=e=>{if(e.detail===0)notice('Use a pointing device to measure the motion.')}
 }
 function interrupt(msg){
  if(!run)return
  run=false;trace=[];prompt();notice(msg+' · retry this trial')
 }
 function record(e){
  const pt=localXY(e,el,t0)
  trace.push(pt)
  const pred=prediction(trace,targets,WEIGHTS),d=decision(pred,targets,current)
  return {pt,pred,d}
 }
 el.onpointermove=e=>{
  if(!run||!e.isPrimary||e.pointerType!==kind)return
  const {d}=record(e)
  draw(view,targets,[],{goal,training:true,focus:current===0?-1:d.picked})
 }
 el.onpointerdown=e=>{
  if(!run||!e.isPrimary||e.button!==0||e.pointerType!==kind)return
  const {pt,pred,d}=record(e)
  run=false
  const hit=goal===d.picked,first=trace[0],direct=decision(pred,targets,0).picked
  const distance=dist(first,targets[goal]),width=2*targets[goal].r
  const row={block:st.block+1,mode:current,trial:st.round,practice:st.round===0,kind,goal,picked:d.picked,reason:d.reason,direct,hit,
   elapsed:pt.t,distance,width,id:Math.log2(1+distance/width),w:view.w,h:view.h,
   modelTop:pred.top,modelScore:pred.scores[pred.top],trace:trace.map(a=>[a.x,a.y,a.t])}
  st.rows.push(row)
  draw(view,targets,[pt],{goal,training:true,picked:d.picked,cross:true})
  $('#cue').textContent=hit?'Selected '+labels[goal]:'Miss'
  $('#guide').textContent=(hit?'Hit':'Miss')+' · '+d.reason+' · '+time(pt.t)+(row.practice?' · Practice excluded':'')
  delay=setTimeout(function proceed(){
   if(!available)return
   if(modal.open){delay=setTimeout(proceed,200);return}
   st.round++
   if(st.round===9)rate()
   else prompt()
  },620)
 }
 el.onpointerleave=()=>interrupt('Left the field')
 const reset=()=>{
  const next=size(el)
  if(view&&Math.abs(view.w-next.w)<1&&Math.abs(view.h-next.h)<1)return
  view=next;targets=layout(view.w,view.h,true)
  if(run)interrupt('Field resized')
  else if(!delay||$('#ready'))prompt()
 }
 const lost=()=>interrupt('Focus lost')
 window.addEventListener('blur',lost)
 st.interrupt=lost
 const observer=new ResizeObserver(reset);observer.observe(el)
 cancel=()=>{available=false;clearTimeout(delay);observer.disconnect();window.removeEventListener('blur',lost);st.interrupt=null}
 reset()
}
function rate(){
 const k=st.order[st.block]
 page('study','<div class="topline"><div><h1>How did '+names[k].toLowerCase()+' pointing feel?</h1><p>Block '+(st.block+1)+' of 3 complete.</p></div></div>'+
 '<section class="box long"><h2>I felt in control of which target was selected.</h2><p>Choose the number that best matches your experience.</p>'+
 '<div class="rate">'+Array.from({length:7},(_,i)=>btn('rating',i+1,'','data-n="'+(i+1)+'" aria-pressed="false"')).join('')+'</div>'+
 '<div class="between hint"><span>Strongly disagree</span><span>Strongly agree</span></div><div class="actions">'+btn('continue',st.block===2?'See results':'Next block','cta','disabled id="next"')+'</div></section>')
}
function advance(){
 if(!st.ratings[st.order[st.block]])return
 st.block++;st.round=0
 if(st.block<3)return block()
 completed={version:1,order:st.order,rows:st.rows,ratings:st.ratings,group:st.group}
 try{localStorage.setItem('glide-v1',JSON.stringify(completed))}catch{notice('Results held in memory. Export to keep them.')}
 st=null;results()
}
function results(){
 if(!completed)return simulations()
 const stats=summarize(completed.rows)
 const stat=(l,v)=>'<div class="between"><span>'+l+'</span><b>'+v+'</b></div>'
 const cards=stats.map((s,i)=>'<article class="box"><h2 class="side-title">'+icon(['arrow','near','ai'][i])+s.name+'</h2><div class="num">'+s.hits+' / '+s.count+'</div><p>First-click hits</p>'+stat('Median hit time',time(s.median))+stat('Median all attempts',time(s.attempt))+stat('Assisted hits',s.assists)+stat('Wrong assists',s.wrong)+stat('Control rating',completed.ratings[i]+' / 7')+'</article>').join('')
 const list=completed.rows.map((r,i)=>r.practice?'':btn('inspect','<span>'+names[r.mode]+' · '+labels[r.goal]+'</span><span class="'+(r.hit?'good':'bad')+'">'+(r.hit?'Hit':'Miss')+' · '+time(r.elapsed)+'</span>','','data-n="'+i+'"')).join('')
 page('results','<div class="topline"><div><h1>Your results</h1><p>24 scored trials. Practice attempts are excluded.</p></div><div class="line">'+btn('sims','Simulations','outline')+' '+btn('csv',icon('down')+'CSV','outline')+' '+btn('json',icon('down')+'JSON with paths','outline')+'</div></div>'+
 '<div class="stats">'+cards+'</div><div class="box results"><h2>Replay a movement</h2><p>Choose an attempt and scrub through the model’s predictions. Times include reaction time.</p><div class="list" style="margin-top:20px">'+list+'</div>'+
 '<div class="between border"><p>One short session can reveal a trade-off. It cannot establish an effect across people.</p>'+btn('clear','Clear results','outline')+'</div></div>')
}
function inspect(i){
 const trial=completed.rows[i],track=trial.trace.map(([x,y,t])=>({x,y,t})),targets=layout(trial.w,trial.h,true)
 popup('Replay · '+names[trial.mode],'<p>Aim was '+labels[trial.goal]+'. '+(trial.hit?'Hit':'Miss')+' after '+time(trial.elapsed)+'. The green circle marks the requested target.</p>'+
 '<div class="map"><canvas id="history"></canvas></div><label class="between" style="margin:15px 0 8px" for="scrub">Motion sample <span class="mono" id="when"></span></label>'+
 '<input type="range" id="scrub" min="0" max="'+(track.length-1)+'" value="'+(track.length-1)+'"><p id="read"></p><div id="whatif"></div><p class="hint">These three choices apply each rule to the same recorded path. A person may move differently with another rule.</p>')
 const update=()=>{
  const path=track.slice(0,+$('#scrub').value+1),tip=path.at(-1),rank=prediction(path,targets,WEIGHTS)
  const v=size($('#history')),k=Math.min(v.w/trial.w,v.h/trial.h),dx=(v.w-trial.w*k)/2,dy=(v.h-trial.h*k)/2
  const scale=p=>({...p,x:p.x*k+dx,y:p.y*k+dy,r:p.r*k})
  draw(v,targets.map(scale),path.map(scale),{goal:trial.goal,training:true,cross:true,focus:rank.top})
  pathLine(v.c,path.map(scale),palette.purple,2)
  $('#when').textContent=time(tip.t)
  $('#read').textContent='Model lead · '+labels[rank.top]+' at '+fmt(rank.scores[rank.top])+'. The purple ring marks its prediction.'
  $('#whatif').innerHTML=names.map((name,j)=>{
   const d=decision(rank,targets,j)
   return '<div class="between"><span>'+name+'</span><b>'+(d.picked<0?'No selection':labels[d.picked])+'</b></div>'
  }).join('')
 }
 $('#scrub').oninput=update;update()
}
function exportData(full){
 const fields=['block','mode','trial','practice','kind','goal','picked','direct','hit','reason','elapsed','distance','width','id','w','h','modelTop','modelScore','rating']
 const csv=[fields.join(','),...completed.rows.map(r=>fields.map(k=>{
  if(k==='rating')return completed.ratings[r.mode]
  if(k==='mode')return names[r.mode]
  if(['goal','direct','picked','modelTop'].includes(k))return labels[r[k]]||'none'
  return r[k]
 }).join(','))].join('\n')
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([full?JSON.stringify(completed):csv],{type:full?'application/json':'text/csv'}))
 a.href=url;a.download='Glide-study.'+(full?'json':'csv');document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),12000)
}
function method(){
 popup('How Glide works','<p>Can a model guess where you are pointing early enough to help, without taking away control?</p>'+
 '<h3>Three selection rules</h3><p>Direct requires a hit. Nearest extends the closest target by up to 28 pixels. Predictive extends the model’s top choice by the same amount if its score reaches 70%. All three honour exact hits. Nothing clicks on its own.</p>'+
 '<h3>What the model sees</h3><p>A conditional logistic model scores each candidate using distance, direction, projected position and the recent pointer path. The requested letter stays outside the model. The relative scores sum to 100% and may be overconfident.</p>'+
 '<h3>Simulation</h3><p>Trained on 24,000 synthetic movements. Halfway through 4,000 new simulated movements, the model ranked the correct target first 82.5% of the time. Nearest reached 42.5%. At the final click, Nearest made more correct selections (3,921 versus 3,870). The simulated paths differ from real people’s movements.</p>'+
 '<h3>Study design</h3><p>Each mode has a practice round and eight scored trials. The targets are arranged in pairs to make near misses meaningful. The order can be balanced across six sessions. We log the first click and elapsed time from Start, including reaction time, plus a control rating for each block.</p>'+
 '<p>The nominal difficulty uses log₂(1 + distance / diameter). The study measures response times, not standardised throughput. All processing happens locally. Paths are saved only after a completed study.</p>'+
 '<h3>Reading</h3><ul><li><a target="_blank" rel="noopener" href="https://publications.ri.cmu.edu/probabilistic-pointing-target-prediction-via-inverse-optimal-control">Probabilistic Pointing Target Prediction</a> · Ziebart et al.</li>'+
 '<li><a target="_blank" rel="noopener" href="https://www.tovigrossman.com/BubbleCursor/">The Bubble Cursor</a> · Grossman &amp; Balakrishnan</li>'+
 '<li><a target="_blank" rel="noopener" href="https://www.yorku.ca/mack/ijhcs2004.pdf">Fitts’ law and pointing evaluation</a> · Soukoreff &amp; MacKenzie</li></ul>'+
 '<p class="hint">Glide is an independent prototype. It uses a simplified proximity rule and a separately trained predictor.</p>')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]')
 if(!b||b.disabled)return
 const n=+b.dataset.n
 switch(b.dataset.act){
  case 'play':play();break
  case 'results':results();break
  case 'sims':simulations();break
  case 'dataset':showStats(n);break
  case 'mode':p.change(n);break
  case 'reset':p.reset();break
  case 'replay':p.toggle();break
  case 'method':case 'modelInfo':method();break
  case 'close':modal.close();break
  case 'study':
   if(screen!=='study')setup()
   else{
    st.interrupt?.()
    popup('End this study?','<p>In-progress trials will be discarded. Your previous completed results will stay on this device.</p><div class="actions">'+btn('close','Resume','cta')+btn('end','End study','outline')+'</div>')
   }
   break
  case 'end':st=null;play();break
  case 'begin':begin();break
  case 'rating':
   st.ratings[st.order[st.block]]=n
   document.querySelectorAll('.rate button').forEach(el=>{el.setAttribute('aria-pressed',String(el===b));el.classList.toggle('active',el===b)})
   $('#next').disabled=false
   break
  case 'continue':advance();break
  case 'inspect':inspect(n);break
  case 'csv':exportData(false);break
  case 'json':exportData(true);break
  case 'clear':popup('Clear saved results?','<p>This removes the last study and its recorded paths from this browser.</p><div class="actions">'+btn('close','Cancel','outline')+btn('erase','Clear results','cta')+'</div>');break
  case 'erase':completed=null;try{localStorage.removeItem('glide-v1')}catch{}results();break
 }
})
play()

function simulations(){
 page('results','<div class="topline"><div><h1>Simulation results</h1><p>4,000 synthetic movements per scenario. No participant data.</p></div>'+
 '<div class="mode">'+['Study layout','Scattered','Curved paths'].map((name,i)=>btn('dataset',name,'','data-n="'+i+'"')).join('')+'</div></div>'+
 '<div id="sim"></div><div class="actions compareline"><p>'+(completed?'Your local study results are available separately.':'Complete the study to compare your own click accuracy, time and sense of control.')+'</p>'+
 (completed?btn('results','My study','cta'):btn('study',icon('lab')+'Start study','cta'))+'</div>')
 showStats(0)
}
function showStats(k){
 document.querySelectorAll('[data-act=dataset]').forEach((b,j)=>{b.classList.toggle('active',k===j);b.setAttribute('aria-pressed',String(k===j))})
 const run=[BENCHMARK.paired,BENCHMARK.heldout,BENCHMARK.strongerBend][k]
 const {selections:sel,correct_predictions:curves,n}=run
 const delta=sel[1].wrong-sel[2].wrong
 const takeaway='Predictive made '+Math.abs(delta)+(delta>0?' fewer':' more')+' wrong selections than Nearest and left '+(sel[2].empty-sel[1].empty)+' more clicks unselected.'
 const cell=(value,color)=>'<span class="meter"><i style="width:'+(value*100/n)+'%;background:'+color+'"></i></span><b>'+((value/n)*100).toFixed(1)+'%</b>'
 const early=curves.map(d=>'<div class="cmp"><span>'+fmt(d.fraction)+'</span>'+cell(d.nearest,palette.purple)+cell(d.model,palette.lime)+'</div>').join('')
 const line=(l,x)=>'<div class="between"><span>'+l+'</span><b>'+x.toLocaleString('en-US')+'</b></div>'
 $('#sim').innerHTML='<div class="box chartbox"><h2>Which target was ranked first?</h2><p>'+['Four pairs of nearby targets match the study geometry.','Eight targets use random locations with at least 50 pixels between centres.','Scattered targets with more curvature and lateral noise.'][k]+' Bars show how often the top choice matched the intended target.</p><div class="cmp headings"><span>Time</span><strong>Nearest</strong><strong>Predictive</strong></div>'+early+'</div>'+
 '<div class="sub"><h2>What happened at the click?</h2><p>'+takeaway+'</p></div>'+
 '<div class="stats">'+sel.map((s,i)=>'<article class="box"><h2 class="side-title">'+icon(['arrow','near','ai'][i])+s.mode+'</h2><div class="num">'+(100*s.success/n).toFixed(1)+'%</div><p>Successful selections</p>'+line('Correct',s.success)+line('Wrong target',s.wrong)+line('No selection',s.empty)+'</article>').join('')+'</div>'
}
