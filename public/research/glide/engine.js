/* Shared scoring and selection policy. No goal labels enter the predictor. */
(function(root){
'use strict'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const rand=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
const names=['Direct','Nearest','Predictive']
const labels='ABCDEFGH'
const points=[[.14,.29],[.37,.19],[.69,.245],[.87,.47],[.75,.735],[.49,.805],[.28,.685],[.115,.565]]
function layout(w,h,study=false){
 if(study){
  // Four pairs. Within each pair, the two 28px assistance zones overlap.
  const paired=[]
  for(const [sx,sy,offset] of [[-1,-1,.27],[1,-1,.345],[1,1,.265],[-1,1,.34]]){
   const x=w*(.5+sx*offset),y=h*(.5+sy*.27)
   paired.push({x:x-22*sx,y:y+sy*8,r:11},{x:x+22*sx,y:y-sy*8,r:17})
  }
  return paired
 }
 const scale=Math.min(1,w/560,h/390)
 return points.map(([x,y],i)=>({x:w*x,y:h*y,r:Math.max(14,22*scale)}))
}
function sequence(seed){
 const r=rand(seed),a=[0,1,2,3,4,5,6,7]
 for(let i=7;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function recent(path,ms=95){
 const p=path.at(-1)
 let i=path.length-1
 while(i>0&&p.t-path[i-1].t<=ms)i--
 return path[i]
}
function features(path,targets){
 const p=path.at(-1),q=recent(path),start=path[0]
 const dt=Math.max(p.t-q.t,14),vx=(p.x-q.x)/dt,vy=(p.y-q.y)/dt
 const speed=Math.hypot(vx,vy),lead=Math.min(115,155/Math.max(.01,speed))
 const look={x:p.x+vx*lead,y:p.y+vy*lead},ahead={x:p.x+vx*lead*.44,y:p.y+vy*lead*.44}
 const dx=p.x-start.x,dy=p.y-start.y,l=Math.hypot(dx,dy)
 return targets.map(o=>{
  const d=dist(o,p),origin=dist(start,o)
  const align=(vx*(o.x-p.x)+vy*(o.y-p.y))/Math.max(.01,speed*d)
  const bearing=(dx*(o.x-start.x)+dy*(o.y-start.y))/Math.max(.01,l*origin)
  return [Math.log1p(d/40),-Math.min(d/250,4),Math.log1p(dist(o,look)/40),
          Math.log1p(dist(o,ahead)/40),align*Math.min(1,speed/.35),
          bearing*Math.min(1,l/65), Math.exp(-d*d/5000)]
 })
}
function probs(X,w){
 const scores=X.map(row=>row.reduce((s,x,j)=>s+x*w[j],0))
 const peak=Math.max(...scores),ex=scores.map(s=>Math.exp(s-peak)),sum=ex.reduce((a,b)=>a+b,0)
 return ex.map(x=>x/sum)
}
function best(scores){return scores.indexOf(Math.max(...scores))}
function prediction(path,targets,weights){
 const p=path.at(-1),ds=targets.map(o=>dist(o,p)),near=ds.indexOf(Math.min(...ds))
 const scores=probs(features(path,targets),weights)
 return {near,ds,scores,top:best(scores)}
}
function decision(pred,targets,mode,override=false){
 const {near,ds,top,scores}=pred
 // Always respect an exact hit. A prediction can only extend a target into empty space.
 if(ds[near]<=targets[near].r)return {picked:near,reason:'Direct hit'}
 if(override||mode===0)return {picked:-1,reason:override?'Bypassed':'Outside target'}
 const k=mode===1?near:top
 if(ds[k]>targets[k].r+28)return {picked:-1,reason:'Out of reach'}
 if(mode===2&&scores[k]<.70)return {picked:-1,reason:'Uncertain'}
 return {picked:k,reason:mode===1?'Nearest assist':'Predictive assist'}
}
const median=xs=>{if(!xs.length)return null;const a=[...xs].sort((a,b)=>a-b);return (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2}
function summarize(rows){
 return names.map((name,mode)=>{
  const set=rows.filter(t=>t.mode===mode&&!t.practice),hits=set.filter(t=>t.hit)
  return {name,count:set.length,hits:hits.length,median:median(hits.map(t=>t.elapsed)),attempt:median(set.map(t=>t.elapsed)),
   assists:hits.filter(t=>t.direct<0).length,wrong:set.filter(t=>!t.hit&&t.picked>=0&&t.direct<0).length}
 })
}
const api={dist,rand,clamp,orders,names,labels,layout,sequence,recent,features,probs,best,prediction,decision,median,summarize}
if(typeof module!=='undefined')module.exports=api
else root.Glide=api
})(globalThis)
