/* In-browser feature extraction, nearest-neighbour retrieval and k-means. */
(function(root){
'use strict'
const size=1024,rate=22050
const taper=Float64Array.from({length:size},(_,i)=>.5-.5*Math.cos(i*2*Math.PI/(size-1)))
const reversed=Array.from({length:size},(_,i)=>parseInt(i.toString(2).padStart(10,'0').split('').reverse().join(''),2))
const cos=Array.from(taper,(_,i)=>Math.cos(-2*Math.PI*i/size))
const sin=Array.from(taper,(_,i)=>Math.sin(-2*Math.PI*i/size))
// The average of each pair of input samples gives a short, low-cost downsampling filter.
function frame(signal,center){
  const re=new Float64Array(size),im=new Float64Array(size)
  let power=0
  for(let i=0;i<size;i++){
    const k=center-size+2*i, s=((signal[k]||0)+(signal[k+1]||0))*.5
    re[reversed[i]]=s*taper[i]
    power+=s*s
  }
  for(let h=1;h<size;h*=2)for(let base=0;base<size;base+=2*h)for(let j=0;j<h;j++){
    const phase=j*size/(2*h),a=base+j,b=a+h
    const x=cos[phase]*re[b]-sin[phase]*im[b],y=cos[phase]*im[b]+sin[phase]*re[b]
    re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y
  }
  const pitch=Array(12).fill(0),bands=Array(36).fill(0)
  for(let i=5;i<size/2;i++){
    const hz=i*rate/(2*size),note=69+12*Math.log2(hz/440),mag=Math.hypot(re[i],im[i])
    if(hz>110&&hz<2100)pitch[Math.round(note)%12]+=mag**1.5
    bands[Math.min(35,Math.floor(Math.log2(hz/50)*5))]+=mag*mag
  }
  return {pitch:unit(pitch),spectrum:unit(bands.map(Math.sqrt)),energy:Math.sqrt(power/size)}
}
function unit(a){
  const length=Math.hypot(...a)
  return length>1e-6?a.map(x=>x/length):a.map(()=>0)
}
function dist(a,b){let sum=0;for(let i=0;i<a.length;i++)sum+=(a[i]-b[i])**2;return sum}
function clusters(points,k=5){
  const n=points.length,centers=[points[0].slice()],labels=Array(n).fill(-1)
  const nearest=Array(n).fill(Infinity)
  while(centers.length<k){
    let max=0
    points.forEach((v,i)=>{nearest[i]=Math.min(nearest[i],dist(v,centers.at(-1)))
      if(nearest[i]>nearest[max])max=i})
    if(nearest[max]<1e-10)break
    centers.push(points[max].slice())
  }
  for(let iter=0;iter<32;iter++){
    let changes=0
    const counts=centers.map(()=>0),sum=centers.map(c=>c.map(()=>0))
    points.forEach((v,i)=>{
      let best=Infinity,at=-1
      centers.forEach((c,j)=>{const d=dist(c,v);if(d<best){best=d;at=j}})
      if(labels[i]!==at)changes++
      labels[i]=at;counts[at]++
      for(let k=0;k<v.length;k++)sum[at][k]+=v[k]
    })
    if(!changes)break
    centers.forEach((_,j)=>{if(counts[j])centers[j]=sum[j].map(s=>s/counts[j])})
  }
  const seen=[...new Set(labels)]
  return labels.map(l=>seen.indexOf(l))
}
function extract(samples){
  const seconds=samples.length/rate
  if(seconds<12||seconds>240.001)throw Error('Choose a track between 12 seconds and 4 minutes.')
  const step=Math.max(.5,Math.ceil(seconds/120)*.25)
  const count=Math.floor((seconds-4)/step)+1
  const frames=Array.from({length:Math.floor(seconds*4)},(_,i)=>frame(samples,Math.floor((i+.5)*rate/4)))
  const peak=Math.max(...frames.map(f=>f.energy))
  if(peak<1e-5)throw Error('No audio detected. Try a different file.')
  for(const f of frames) f.energy=[f.energy/peak]
  return {step,count,seconds,frames}
}
function analyze(data,lens='spectrum'){
  const align=lens==='aligned'
  const field=align?'pitch':lens
  const {count:n,frames,step}=data
  const vectors=Array.from({length:n},(_,i)=>{
    const start=Math.round(i*step*4)
    if(lens==='energy')return frames.slice(start,start+16).flatMap(f=>f.energy)
    // Pool four quarter-second observations per second, preserving their coarse order.
    return [0,4,8,12].flatMap(b=>{
      const v=frames[start+b][field].map((_,k)=>[0,1,2,3].reduce((s,j)=>s+frames[start+b+j][field][k],0))
      return unit(v)
    })
  })
  const matrix=Array.from({length:n},()=>new Float32Array(n))
  const shifts=Array.from({length:n},()=>new Int8Array(n))
  // For each pair, try one constant cyclic pitch offset across all four seconds.
  const rotations=align?vectors.map(v=>Array.from({length:12},(_,s)=>v.map((_,k)=>v[k-k%12+(k+s)%12]))):null
  const scale=lens==='energy'?18/16:1.6/4
  for(let i=0;i<n;i++)for(let j=0;j<=i;j++){
    let d=dist(vectors[i],vectors[j])
    if(align)for(let s=1;s<12;s++){
      const candidate=dist(vectors[i],rotations[j][s])
      if(candidate<d){
        d=candidate;shifts[i][j]=s>6?s-12:s;shifts[j][i]=-shifts[i][j]
      }
    }
    matrix[i][j]=matrix[j][i]=Math.exp(-scale*d)
  }
  return {matrix,shifts,groups:clusters(vectors),step,n,lens}
}
function matches(model,i,limit=3){
  const {n,step,matrix}=model,options=Array.from({length:n},(_,j)=>j)
  const list=[]
  for(const j of options.sort((a,b)=>matrix[i][b]-matrix[i][a])){
    if(Math.abs(i-j)*step>=4 && list.every(k=>Math.abs(k-j)*step>=4))list.push(j)
    if(list.length===limit)break
  }
  return list
}
// Colour scale shared by the matrix, the key and the exported poster.
const palette=[[19,15,37],[47,28,92],[98,45,158],[177,65,158],[240,97,122],[255,166,96],[255,244,171]]
function color(x){
  const p=Math.max(0,Math.min(1,x))*(palette.length-1),k=Math.min(palette.length-2,Math.floor(p))
  return palette[k].map((c,j)=>Math.round(c+(palette[k+1][j]-c)*(p-k)))
}
const api={extract,analyze,matches,clusters,frame,color}
if(typeof module!=='undefined')module.exports=api
else root.AudioMap=api
})(globalThis)
