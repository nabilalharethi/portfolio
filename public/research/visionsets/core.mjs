export function perturb(x,shift){
  if(shift==='Original')return [...x]
  if(shift==='One pixel right')return x.map((_,j)=>j%8?x[j-1]:0)
  return x.map((v,j)=>j>=24&&j<40?0:v)
}
function affine(x,W,b){
  const z=b.slice()
  for(let i=0;i<x.length;i++)for(let j=0;j<b.length;j++)z[j]+=x[i]*W[i][j]
  return z
}
export function infer(m,pixels,level){
  const x=pixels.map(n=>n/16)
  const hidden=affine(x,m.W,m.h)
  const logits=affine(hidden.map(v=>Math.max(v,0)),m.V,m.o)
  const max=Math.max(...logits),label=logits.indexOf(max)
  const exp=logits.map(v=>Math.exp((v-max)/m.temp))
  const sum=exp.reduce((a,b)=>a+b)
  const p=exp.map(v=>v/sum)
  const set=p.flatMap((v,i)=>v>=m.floors[level]-1e-12?[i]:[])
  // Each hidden preactivation is linear along the path from the baseline.
  // Its ReLU derivative integrates to the fraction of the path above zero.
  const active=hidden.map((end,j)=>{
    const start=m.h[j]
    if(start===end)return +(end>0)
    return (Math.max(0,end)-Math.max(0,start))/(end-start)
  })
  const ig=x.map((v,i)=>v*active.reduce((a,t,j)=>a+t*m.W[i][j]*m.V[j][label],0))
  const base=affine(m.h.map(v=>Math.max(v,0)),m.V,m.o)[label]
  const error=Math.abs(ig.reduce((a,b)=>a+b)-(max-base))
  return {label,p,set,ig,error}
}
