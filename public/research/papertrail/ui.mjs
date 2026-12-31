import {index,methods,evaluate} from './engine.mjs'
const $=id=>document.getElementById(id)
const node=(tag,str='')=>Object.assign(document.createElement(tag),{textContent:str})
const get=async path=>(await fetch(path)).json()
const [papers,questions]=await Promise.all([get('papers.json'),get('questions.json')])
const search=index(papers)
let current,example=0
function source(p){
 const a=node('a',p.title)
 a.href=p.url;a.target='_blank';a.rel='noopener noreferrer'
 return a
}
for(const p of papers){
 const li=node('li',p.id+' · '+p.by+' · ')
 li.append(source(p));$('sources').append(li)
}
for(const [q,answers] of questions){
 const btn=node('button',q+'   ['+(answers.join(', ')||'–')+']')
 btn.onclick=()=>{$('q').value=q;render();$('search').scrollIntoView()}
 $('bench').append(btn)
}
function render(){
 const q=$('q').value.trim(),options={k:+$('k').value,method:$('methodChoice').value,minTerms:+$('gate').value}
 const hits=search(q,options)
 const reviews=hits.map(({paper,note,key,bmRank,charRank,rrf})=>({id:key,note,source:paper.url,bmRank,charRank,rrf,decision:'Unchecked'}))
 current={question:q,options,reviews}
 const update=()=>{$('summary').textContent=hits.length?reviews.filter(r=>r.decision!=='Unchecked').length+' of '+hits.length+' reviewed · '+reviews.filter(r=>r.decision==='Supports').length+' marked as supporting.':'No evidence passed this gate. Try a more specific query or lower the minimum.'}
 update()
 $('results').replaceChildren()
 for(const [i,r] of hits.entries()){
  const box=node('div'),detail=node('div'),head=node('div',r.key+' · '+r.paper.by)
  box.className='result';head.className='eyebrow'
  const a=source(r.paper);a.className='source'
  const info='BM25 rank '+(r.bmRank||'–')+' · Trigram rank '+(r.charRank||'–')+' · Fusion '+r.rrf.toFixed(4)+(r.mmr!==undefined?' · MMR '+r.mmr.toFixed(3):'')
  detail.append(head,node('p',r.note),a,node('small',info))
  const label=node('label','Evidence for question'),sel=node('select')
  for(const name of ['Unchecked','Supports','Partial','Unrelated'])sel.add(new Option(name,name))
  sel.onchange=()=>{reviews[i].decision=sel.value;update()}
  label.append(sel);box.append(detail,label);$('results').append(box)
 }
 $('report').replaceChildren()
 $('recall').textContent='Recall@'+options.k;$('mrr').textContent='MRR@'+options.k
 for(const method of methods){
  const result=evaluate(search,questions,{...options,method}),tr=node('tr')
  if(options.method===method)tr.className='active'
  for(const value of [method,(result.recall*100).toFixed(1)+'%',result.mrr.toFixed(3),result.miss+' / 32',result.rejected+' / 6'])tr.append(node('td',value))
  $('report').append(tr)
 }
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();render()}
for(const id of ['methodChoice','k','gate'])$(id).onchange=render
$('sample').onclick=()=>{$('q').value=questions[example][0];example=(example+1)%questions.length;render()}
$('export').onclick=()=>{
 const link=node('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(current,null,2)],{type:'application/json'}))
 link.download='papertrail-review.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
render()
