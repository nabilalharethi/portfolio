// Fixed simulator for a controlled comparison. Random streams are isolated by stage.
export function random(seed){
 let x=seed>>>0
 return ()=>{
  x=(x+0x6D2B79F5)>>>0
  let t=Math.imul(x^(x>>>15),1|x)
  t^=t+Math.imul(t^(t>>>7),61|t)
  return ((t^(t>>>14))>>>0)/4294967296
 }
}
const K=4,D=4
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]
const context=r=>[1,2*r()-1,2*r()-1,2*r()-1]
const maxIndex=a=>a.indexOf(Math.max(...a))
const beta=[[-1.2,1.7,-.4,.4],[-1.5,-1.7,-.4,-.1],[-1.1,.2,1.8,-1],[-1.35,.2,-1.3,1.6]]
const prob=(a,x)=>1/(1+Math.exp(-dot(beta[a],x)))
const vectors=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)))
export class Arm {
 constructor(){this.inv=vectors(D);this.b=Array(D).fill(0);this.theta=this.b.slice()}
 update(x,r){
  // Sherman–Morrison keeps (I + X'X)^-1 current using a rank-one update.
  const u=this.inv.map(row=>dot(row,x)),denom=1+dot(u,x)
  for(let i=0;i<D;i++){
   for(let j=0;j<D;j++)this.inv[i][j]-=u[i]*u[j]/denom
   this.b[i]+=x[i]*r
  }
  this.theta=this.inv.map(row=>dot(row,this.b))
 }
 score(x,alpha=0){
  return dot(x,this.theta)+(alpha?alpha*Math.sqrt(Math.max(0,dot(x,this.inv.map(row=>dot(row,x))))):0)
 }
}
export function train(seed,alpha,n=1200){
 const r=random(seed),arms=Array.from({length:K},()=>new Arm())
 const counts=Array(K).fill(0),regret=[]
 let loss=0
 for(let t=0;t<n;t++){
  const x=context(r),a=maxIndex(arms.map(arm=>arm.score(x,alpha)))
  const expected=prob(a,x)
  arms[a].update(x,+(r()<expected));counts[a]++
  loss+=Math.max(...arms.map((_,j)=>prob(j,x)))-expected
  if((t+1)%20===0)regret.push(loss)
 }
 return {arms,regret,counts}
}
export function logging(x,epsilon){
 const top=x[1]>0?0:1
 return beta.map((_,i)=>epsilon/K+(i===top?1-epsilon:0))
}
function sample(p,r){
 let q=r()
 for(let j=0;j<K-1;j++)if((q-=p[j])<0)return j
 return K-1
}
export function simulate({seed=42,alpha=.7,epsilon=.25,n=2000}={}){
 if(!(epsilon>0&&epsilon<=1&&alpha>=0&&alpha<=5&&Number.isInteger(n)&&n>=1&&n<=100000))throw RangeError('Check exploration and event count')
 const {arms,regret,counts}=train(seed,alpha)
 const r=random(seed+50001),log=[]
 let truth=0,direct=0,ips=0,dr=0,sum=0,sq=0,naive=0,matches=0
 // Freeze the learned policy. Evaluate on independent, partially observed logs.
 for(let i=0;i<n;i++){
  const x=context(r),dist=logging(x,epsilon),a=sample(dist,r),y=+(r()<prob(a,x))
  const pi=maxIndex(arms.map(arm=>arm.score(x)))
  const pred=Math.max(0,Math.min(1,arms[pi].score(x)))
  const w=pi===a?1/dist[a]:0
  direct+=pred;ips+=w*y;dr+=pred+w*(y-pred)
  truth+=prob(pi,x)
  sum+=w;sq+=w*w
  if(w){matches++;naive+=y}
  log.push([i+1,...x.slice(1),a,dist[a],y,pi,pred,w])
 }
 return {values:{direct:direct/n,ips:ips/n,dr:dr/n,naive:matches?naive/matches:null,truth:truth/n},
   ess:sq?sum*sum/sq:0,matches,regret,counts,log}
}
export function benchmark(options,repeats=30){
 const names=['naive','direct','ips','dr']
 const pool=Object.fromEntries(names.map(k=>[k,[]]))
 for(let i=0;i<repeats;i++){
  const v=simulate({...options,seed:(options.seed??42)+i*101}).values
  for(const k of names)if(v[k]!=null)pool[k].push(v[k]-v.truth)
 }
 return Object.fromEntries(names.map(k=>{
  const a=pool[k],n=a.length
  return [k,{count:n,bias:n?a.reduce((s,v)=>s+v,0)/n:null,
     rmse:n?Math.sqrt(a.reduce((s,v)=>s+v*v,0)/n):null}]
 }))
}
