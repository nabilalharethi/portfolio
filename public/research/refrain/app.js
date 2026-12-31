'use strict'
const $=id=>document.getElementById(id)
const descriptions={
 spectrum:'Compares the balance of frequencies through each clip. A similar sound can reveal a repeated phrase.',
 pitch:'Tracks notes across octaves. A melody in a new key can look very different here.',
 aligned:'Tries all 12 pitch shifts. The score uses the single shift that fits all four seconds best.',
 energy:'Compares loudness over time. A similar beat can match even when the notes change.'
}
const t=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0')+(x%1?String(x%1).slice(1,4):'')
const pct=x=>(x*100).toFixed(3)+'%'
const colors=['#ff977c','#9580ef','#7bd6cc','#eb80bf','#f8ce78']
let samples,data,model,X,Y,context,buffer,source,position=0,mode='spectrum',active='',start,delayTimer,token=0,current='0'
const caches=new Map()
function loadAudio(audio,name,selection,lens='spectrum'){
 const next=AudioMap.extract(audio)
 stop();data=next;samples=audio;position=0;buffer=null;caches.clear()
 current=selection
 if(selection==='file'){
   let opt=$('local')
   if(!opt){opt=new Option(name,'file');opt.id='local';$('track').add(opt)}
   opt.text=name
 }else $('local')?.remove()
 $('track').value=selection
 $('subtitle').textContent=(selection==='file'?'Local file':selection==='2'?'Key change demo':'Original demo')+' · '+t(Math.floor(data.seconds))
 $('wave').setAttribute('aria-valuemax',data.seconds)
 $('groups').setAttribute('aria-valuemax',(data.count-1)*data.step)
 $('last').textContent=t((data.count-1)*data.step)
 X=selection==='file'?0:Math.round(8/data.step)
 Y=selection==='file'?undefined:Math.round(40/data.step)
 $('filter').checked=false;drawAxes();setMode(lens);clock(0);$('full').disabled=false
}
async function busy(task){
 const id=++token
 stop();$('notice').textContent='Mapping the audio…'
 $('track').disabled=true;$('open').disabled=true
 document.querySelector('.studio').inert=true
 await new Promise(resolve=>setTimeout(resolve,35))
 try{await task();if(id===token)$('notice').textContent=''}
 catch(err){$('notice').textContent=err.message||'Try another audio file.';$('track').value=current}
 finally{if(id===token){$('track').disabled=false;$('open').disabled=false;document.querySelector('.studio').inert=false}}
}
function demo(value,lens){return busy(()=>loadAudio(Music.synth(0,+value).samples,'Glasshouse',value,lens))}
$('track').onchange=e=>demo(e.target.value)
$('open').onclick=()=>$('file').click()
$('file').onchange=e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 busy(async()=>{
   if(file.size>35e6)throw Error('Choose an audio file below 35 MB.')
   const ctx=new OfflineAudioContext(1,1,Music.rate)
   let decoded
   try{decoded=await ctx.decodeAudioData(await file.arrayBuffer())}
   catch{throw Error('This file could not be decoded. Try WAV or MP3.')}
   if(decoded.duration>240||decoded.duration<12)throw Error('Choose a file between 12 seconds and 4 minutes.')
   const mono=new Float32Array(decoded.length)
   for(let c=0;c<decoded.numberOfChannels;c++){
     const a=decoded.getChannelData(c)
     for(let i=0;i<mono.length;i++)mono[i]+=a[i]/decoded.numberOfChannels
   }
   loadAudio(mono,file.name.replace(/\.[^.]+$/,''),'file')
 })
}
function drawAxes(){
 const n=data.count
 for(const id of ['x','y']){
   const axis=$(id);axis.replaceChildren()
   for(let k=0;k<=5;k++){
     const j=Math.round(k*(n-1)/5),s=document.createElement('span')
     s.textContent=t(j*data.step);s.style[id==='x'?'left':'top']=pct((j+.5)/n)
     axis.append(s)
   }
 }
}
function setMode(name){
 if(!data)return
 mode=name
 if(!caches.has(name))caches.set(name,AudioMap.analyze(data,name))
 model=caches.get(name)
 document.querySelectorAll('[data-mode]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.mode===name)))
 $('explain').textContent=descriptions[name]
 choose(X,Y)
}
function drawMap(){
 const c=$('heat'),{n,matrix,groups}=model
 c.width=c.height=n
 const ctx=c.getContext('2d'),img=ctx.createImageData(n,n),filter=$('filter').checked
 const table=Array.from({length:1025},(_,i)=>AudioMap.color(i/1024))
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const idx=4*(i*n+j)
    img.data.set(table[Math.round(1024*matrix[i][j])],idx)
    img.data[idx+3]=filter&&(groups[i]!==groups[X]||groups[j]!==groups[X])?55:255
 }
 ctx.putImageData(img,0,0)
 const bar=$('groups'),g=bar.getContext('2d'),w=bar.width/n
 g.clearRect(0,0,bar.width,bar.height)
 groups.forEach((v,i)=>{
    g.globalAlpha=filter&&groups[X]!==v?.18:1
    g.fillStyle=colors[v];g.fillRect(Math.floor(w*i),0,Math.ceil(w)+1,bar.height)
 })
 g.globalAlpha=1;g.fillStyle='#13131b';g.fillRect((X+.5)*w-6,0,12,bar.height)
 g.fillStyle='#fff';g.fillRect((X+.5)*w-3,0,6,bar.height)
 $('groupName').textContent='A · Group '+(groups[X]+1)+' of '+new Set(groups).size
 bar.setAttribute('aria-valuenow',X*model.step)
 bar.setAttribute('aria-valuetext',t(X*model.step)+', group '+(groups[X]+1))
}
function sound(id,from,length,color){
 const c=$(id),g=c.getContext('2d'),{width:w,height:h}=c
 g.clearRect(0,0,w,h)
 const step=id==='wave'?7:9
 for(let x=0;x<w;x+=step){
   const sec=from+x/w*length,lo=Math.floor(sec*Music.rate)
   const end=Math.min(samples.length,Math.floor(lo+step/w*length*Music.rate))
   let peak=0
   for(let j=lo;j<end;j+=3)peak=Math.max(peak,Math.abs(samples[j]))
   g.fillStyle=color||(sec>=X*model.step&&sec<X*model.step+4?'#ff977c':sec>=Y*model.step&&sec<Y*model.step+4?'#c0afff':'#868196')
   const amp=(h*.47)*Math.min(1,.04+peak**.67)
   g.fillRect(x,h/2-amp,step*.63,2*amp)
 }
}
function choose(x,y){
 if(!model)return
 if(active&&active!=='full')stop()
 if($('notice').textContent.startsWith('Keep this pair') && (mode==='aligned'||x!==X||y!==Y))$('notice').textContent=''
 X=x
 const list=AudioMap.matches(model,x)
 Y=y??list[0]
 const {n,step,matrix}=model,a=x*step,b=Y*step
 const left=pct((X+.5)/n),top=pct((Y+.5)/n)
 $('ring').style.left=$('v').style.left=left
 $('ring').style.top=$('h').style.top=top
 $('score').textContent=matrix[X][Y].toFixed(3)
 const shift=model.shifts[X][Y]
 $('offset').textContent=X===Y?'Same clip':mode==='aligned'?(shift>0?'+':'')+shift+' semitones':(Math.abs(b-a))+'s apart'
 $('timeA').textContent=t(a);$('timeB').textContent=t(b)
 $('heat').setAttribute('aria-description','A '+t(a)+', B '+t(b)+', similarity '+matrix[X][Y].toFixed(3))
 sound('clipA',a,4,'#ff977c');sound('clipB',b,4,'#c0afff');sound('wave',0,data.seconds)
 drawMap()
 const holder=$('matches'),focusIndex=[...holder.children].indexOf(document.activeElement)
 holder.replaceChildren()
 for(const j of list){
   const btn=document.createElement('button'),v=matrix[X][j]
   btn.setAttribute('aria-pressed',String(Y===j))
   btn.innerHTML='<time>'+t(j*step)+'</time><i><b style="width:'+pct(v)+'"></b></i><span>'+v.toFixed(3)+'</span>'
   btn.onclick=()=>choose(X,j)
   holder.append(btn)
 }
 if(focusIndex>=0)holder.children[focusIndex]?.focus({preventScroll:true})
}
const clamp=(v,n)=>Math.max(0,Math.min(n-1,v))
function point(e){
 const r=e.currentTarget.getBoundingClientRect()
 return [clamp(Math.floor((e.clientX-r.left)/r.width*model.n),model.n),clamp(Math.floor((e.clientY-r.top)/r.height*model.n),model.n)]
}
$('heat').onclick=e=>{if(model)choose(...point(e));$('hover').hidden=true}
$('heat').onpointermove=e=>{
 if(!model||e.pointerType==='touch')return
 const [x,y]=point(e),el=$('hover')
 el.textContent=t(x*model.step)+' × '+t(y*model.step)+' · '+model.matrix[x][y].toFixed(3)
 el.style.left=pct(x/model.n);el.style.top=pct(y/model.n)
 el.style.transform='translate('+(x/model.n>.5?'-104%':'6%')+','+(y/model.n>.7?'-120%':'55%')+')'
 el.hidden=false
}
$('heat').onpointerleave=()=>$('hover').hidden=true
$('heat').onkeydown=e=>{
 if(!model)return
 const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
 if(d){e.preventDefault();choose(clamp(X+d[0],model.n),clamp(Y+d[1],model.n))}
 if(e.key==='Enter'||e.key===' '){e.preventDefault();$('both').click()}
}
$('groups').onclick=e=>{if(model)choose(point(e)[0])}
$('groups').onkeydown=e=>{
 if(!model)return
 const k={ArrowRight:X+1,ArrowLeft:X-1,Home:0,End:model.n-1}[e.key]
 if(k!==undefined){e.preventDefault();choose(clamp(k,model.n))}
}
$('filter').onchange=()=>{if(model)drawMap()}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode))
$('challenge').onclick=async()=>{await demo('2','pitch');$('notice').textContent='Keep this pair selected. Switch from Pitch to Any key to see what changes.';$('notice').scrollIntoView({block:'start'})}
function clock(pos){
 $('clock').textContent=t(Math.floor(pos))
 $('progress').style.left=pct(pos/data.seconds)
 $('wave').setAttribute('aria-valuenow',pos.toFixed(2))
}
function stop(){
 clearTimeout(delayTimer)
 if(source){source.onended=null;source.stop();source=null}
 if(active==='full')position=Math.min(data.seconds,Math.max(0,context.currentTime-start))
 active=''
 for(const id of ['a','b','full','both'])$(id).classList.remove('playing')
 $('both').lastElementChild.textContent='Play A then B'
 $('full').setAttribute('aria-label','Play track')
 if(data)clock(position)
}
function play(kind){
 if(!model)return
 const cancel=active===kind
 stop()
 if(cancel)return
 context??=new AudioContext()
 context.resume().catch(()=>{$('notice').textContent='Allow audio in your browser to hear these passages.'})
 if(!buffer){buffer=context.createBuffer(1,samples.length,Music.rate);buffer.copyToChannel(samples,0)}
 if(position>=data.seconds-.04)position=0
 active=kind
 if(kind==='both'){$('both').classList.add('playing');$('both').lastElementChild.textContent='Stop comparison'}
 if(kind==='full')$('full').setAttribute('aria-label','Pause track')
 function section(id){
   const pos=id==='full'?position:(id==='a'?X:Y)*model.step,len=id==='full'?data.seconds-pos:4
   const node=source=context.createBufferSource(),gain=context.createGain(),now=context.currentTime
   start=now-pos
   node.buffer=buffer;node.connect(gain);gain.connect(context.destination)
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+.009)
   gain.gain.setValueAtTime(1,now+len-.022);gain.gain.linearRampToValueAtTime(0,now+len)
   $(id).classList.add('playing')
   node.onended=()=>{
      if(node!==source)return
      source=null;$(id).classList.remove('playing')
      if(active==='both'&&id==='a'){delayTimer=setTimeout(()=>section('b'),260);return}
      if(id==='full'){active='';position=0}
      stop()
   }
   node.start(now,pos,len)
   function tick(){if(node!==source)return;clock(Math.min(context.currentTime-start,data.seconds));requestAnimationFrame(tick)}
   tick()
 }
 section(kind==='both'?'a':kind)
}
for(const id of ['a','b','both','full'])$(id).onclick=()=>play(id)
function seek(sec){
 if(!data)return
 const running=active==='full'
 stop();position=Math.max(0,Math.min(data.seconds-.05,sec));clock(position)
 if(running)play('full')
}
$('wave').onclick=e=>{if(data)seek(e.offsetX/e.currentTarget.clientWidth*data.seconds)}
$('wave').onkeydown=e=>{
 if(!data)return
 const current=active==='full'?context.currentTime-start:position
 const sec={ArrowRight:current+3,ArrowLeft:current-3,Home:0,End:data.seconds-.05}[e.key]
 if(sec!==undefined){e.preventDefault();seek(sec)}
}
$('guide').onclick=()=>{$('dialog').showModal();$('dialog').scrollTop=0}
$('results').onclick=()=>{$('dialog').showModal();$('benchmark').scrollIntoView()}
demo('0')
