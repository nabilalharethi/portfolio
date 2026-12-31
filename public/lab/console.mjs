import {predict} from './inference.mjs'
const $=id=>document.getElementById(id)
const node=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text})
async function request(path,data){
  const res=await fetch(path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
  if(!res.ok)throw Error(res.status===409?'Ticket changed. Refresh and retry.':'Request failed. Check the local service.')
  return res.json()
}
const local=document.documentElement.hasAttribute('data-static')
let batch=[],events=[]
const model=await request('model.json'), report=await request('benchmark.json')
$('mode').textContent=local?'Browser demo · resets on reload':'Local workspace · SQLite'
const limit=()=>$('limit').valueAsNumber/100
function render(){
  const p=predict($('msg').value,model,limit())
  $('pct').textContent=$('limit').value+'%'
  $('route').textContent=p.route+' / '+p.reason
  $('bars').replaceChildren()
  for(const [name,value] of Object.entries(p.scores)){
    const bar=node('div',''),fill=node('i','')
    bar.className='bar';fill.style.width=value*100+'%'
    bar.append(name,fill,Math.round(value*100)+'%');$('bars').append(bar)
  }
  $('terms').textContent=p.evidence.length?'Evidence for '+p.label+' vs '+Object.keys(p.scores)[1]+': '+
    p.evidence.slice(0,5).map(([w,x])=>w+' '+(x>0?'+':'')+x.toFixed(2)).join(' · '):'No vocabulary match. A person should read this message.'
  $('save').disabled=!$('msg').value.trim()
  $('benchmark').replaceChildren()
  for(const row of report.sweep){
    const btn=node('button',Math.round(row.threshold*100)+'% threshold\n'+row.auto+' routed\n'+row.wrong+' incorrect')
    if(limit()===row.threshold)btn.className='selected'
    btn.onclick=()=>{$('limit').value=Math.round(row.threshold*100);render()}
    $('benchmark').append(btn)
  }
}
function action(fn){return async()=>{
  $('status').textContent=''
  try{await fn()}catch(err){$('status').textContent=err.message}
}}
async function refresh(){
  if(!local)[batch,events]=await Promise.all([request('/api/tickets'),request('/api/events')])
  $('queue').replaceChildren();$('history').replaceChildren()
  if(!batch.length)$('queue').append('Add a request to try accepting or correcting a route.')
  for(const item of batch){
    const row=node('div',''),text=node('div','#'+item.id+' '+item.message),select=node('select','')
    row.className='ticket'
    text.append(node('small','Original: '+item.prediction.route+' at '+Math.round(item.prediction.threshold*100)+'% · '+(item.label?'Reviewed: '+item.label:'Unreviewed')))
    for(const l of [...model.labels,'Review'])select.add(new Option(l,l))
    select.value=item.label||item.prediction.route
    select.setAttribute('aria-label','Final route for ticket '+item.id)
    const save=node('button','Confirm')
    save.onclick=action(async()=>{
      if(local){
        item.revision++;item.label=select.value
        events.unshift({ticket:item.id,revision:item.revision,label:item.label,created:new Date().toISOString()})
      }else await request('/api/tickets/'+item.id+'/decisions',{label:select.value,revision:item.revision})
      await refresh();$('status').textContent='Decision saved for #'+item.id
    })
    row.append(text,select,save);$('queue').append(row)
  }
  for(const e of events)$('history').append(node('p','#'+e.ticket+' · v'+e.revision+' · '+e.label+' · '+e.created+' UTC'))
  if(!events.length)$('history').append('No reviewer decisions yet.')
}
$('save').onclick=action(async()=>{
  const message=$('msg').value.trim()
  if(local)batch.unshift({id:batch.length+1,message,revision:0,prediction:predict(message,model,limit())})
  else await request('/api/tickets',{message,threshold:limit()})
  await refresh();$('status').textContent='Request added. Choose the final route below.'
})
$('refresh').onclick=action(refresh)
for(const el of document.querySelectorAll('[data-text]'))el.onclick=()=>{$('msg').value=el.dataset.text;render()}
$('msg').oninput=$('limit').oninput=render
render();action(refresh)()
