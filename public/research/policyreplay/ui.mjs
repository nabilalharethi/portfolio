import {simulate,train,benchmark} from './engine.mjs'
const $=id=>document.getElementById(id)
const pct=x=>x==null?'N/A':(100*x).toFixed(2)+'%'
const pp=x=>x==null?'N/A':(100*x).toFixed(2)+' pp'
let rows
function settings(){
 const alpha=Number($('alpha').value),epsilon=$('eps').value/100,n=Number($('events').value)
 $('a').value=alpha.toFixed(1);$('e').value=Math.round(epsilon*100)+'%';$('n').value=n
 return {alpha,epsilon,n}
}
function plot(a,b){
 const peak=Math.ceil(Math.max(a.at(-1),b.at(-1))/10)*10||1
 const path=data=>[0,...data].map((v,i)=>(56+465*i/data.length)+','+(180-v*159/peak)).join(' ')
 let shape=''
 for(let i=0;i<=2;i++){
  const y=180-79.5*i
  shape+='<path stroke="#d7dbe3" d="M56 '+y+'h465"/><text x="46" y="'+(y+5)+'" text-anchor="end">'+i*peak/2+'</text>'
 }
 $('chart').innerHTML=shape+'<g stroke-width="3" fill="none"><polyline stroke="#b64818" points="'+path(b)+'"/><polyline stroke="#006453" points="'+path(a)+'"/></g><text x="55" y="207">0</text><text x="520" y="207" text-anchor="end">1,200 views</text>'
 $('regret').textContent='Expected missed clicks: '+a.at(-1).toFixed(1)+' selected vs '+b.at(-1).toFixed(1)+' greedy.'
}
function run(){
 const options=settings()
 const res=simulate(options), summary=benchmark(options)
 rows=res.log
 plot(res.regret,train(42,0).regret)
 const metric=(v,name)=>'<div class="metric"><strong>'+v+'</strong>'+name+'</div>'
 $('stats').innerHTML=metric(pct(res.values.truth),'Simulator truth')+metric(res.matches,'Matched views')+metric(res.ess.toFixed(1),'Effective sample size')+metric((4/options.epsilon).toFixed(1),'Max possible weight')
 const names={naive:'Matched only',direct:'Direct',ips:'IPS',dr:'Doubly robust'}
 const order=Object.keys(names).sort((a,b)=>(summary[a].rmse??Infinity)-(summary[b].rmse??Infinity))
 $('results').innerHTML=order.map((k,i)=>'<tr class="'+(i?'':'active')+'">'+[names[k],pct(res.values[k]),pp(summary[k].bias),pp(summary[k].rmse),summary[k].count].map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')
 $('note').textContent=names[order[0]]+' has the lowest RMSE in this run. '+(res.ess<100?'The first log has little effective support. Repeat with more random exposure.':'Compare the ranking at a different traffic mix.')
 $('status').textContent='30 trials complete.'
 $('export').disabled=false
}
for(const id of ['alpha','eps','events'])$(id).oninput=()=>{settings();$('status').textContent='Settings changed. Run again to update results.';$('export').disabled=true}
$('run').onclick=run
$('reset').onclick=()=>{$('alpha').value=.7;$('eps').value=25;$('events').value=2000;run()}
$('export').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['view,x1,x2,x3,shown,propensity,click,proposed,prediction,weight\n'+rows.map(a=>a.join(',')).join('\n')],{type:'text/csv'}))
 link.download='policy-log.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
run()
