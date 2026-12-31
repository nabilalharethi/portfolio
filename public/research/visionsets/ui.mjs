import {infer,perturb} from './core.mjs'
const $=id=>document.getElementById(id)
const m=await (await fetch('model.json')).json()
const pct=x=>(x*100).toFixed(1)+'%'
const metric=(n,l)=>'<div class="metric"><strong>'+n+'</strong>'+l+'</div>'
function grid(id,col){
  $(id).replaceChildren(...col.map(bg=>{
    const v=document.createElement('div')
    v.style.background=bg;return v
  }))
}
function classify(i){
  const x=perturb(m.samples[i],$('change').value)
  return {...infer(m,x,$('target').value),x}
}
function display(){
  const i=$('sample').valueAsNumber-1,level=$('target').value
  const {x,label,p,set,ig,error}=classify(i)
  $('num').value=(i+1)+' / 297'
  $('pixels').setAttribute('aria-label','Image of digit '+m.labels[i])
  grid('pixels',x.map(n=>'rgba(233,242,255,'+n/16+')'))
  const peak=Math.max(...ig.map(Math.abs),1e-8)
  grid('ig',ig.map(v=>'rgba('+(v>=0?'67,117,255':'255,133,61')+','+Math.sqrt(Math.abs(v)/peak)+')'))
  $('stats').innerHTML=metric(m.labels[i],'True label')+metric(label,'Top choice')+metric(set.length?set.join(', '):'∅','Prediction set')
  $('message').textContent=(label===m.labels[i]?'Correct top choice. ':'Incorrect top choice. ')+(!set.length?'No label passes. Request review.':set.length>1?'Several labels pass. Request review.':'One label passes the threshold.')
  $('bars').innerHTML=p.map((v,j)=>'<div class="bar"><b>'+j+'</b><div class="track"><i style="width:'+100*v+'%"></i></div><span>'+pct(v)+'</span></div>').join('')
  $('cutoff').textContent='Target '+level+'% · inclusion threshold '+(100*m.floors[level]).toFixed(3)+'% · temperature '+m.temp.toFixed(3)
  $('check').textContent='Attribution residual '+error.toExponential(2)+' logit units'
  $('report').innerHTML=Object.entries(m.results).map(([name,result])=>{
    const row=result.levels[level]
    return '<tr class="'+(name===$('change').value?'active':'')+'">'+[name,pct(row.correct/297),pct(row.covered/297),row.empty,row.multi,(row.total/297).toFixed(2)].map(v=>'<td>'+v+'</td>').join('')+'</tr>'
  }).join('')
}
function move(step,miss=false){
 const n=m.samples.length
 for(let j=1;j<=n;j++){
  const i=($('sample').valueAsNumber-1+step*j+n)%n
  if(!miss||classify(i).label!==m.labels[i]){$('sample').value=i+1;display();return}
 }
}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);$('miss').onclick=()=>move(1,true)
for(const name of ['sample','target','change'])$(name).oninput=display
display()
