/* Original miniature for the demo and deterministic fixtures for retrieval tests. */
(function(root){
'use strict'
const rate=22050, tau=Math.PI*2
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function synth(seed=0,shift=0){
  const random=rng(seed+99)
  const order=seed ? [0,1,2,3,2,0,3,1] : [0,1,2,0,3,1,2,3]
  const score=[
    [50,53,57,60,65,64,60,57, 48,52,55,59,64,60,55,52],
    [46,53,58,65,69,70,65,62, 53,60,64,69,67,65,64,60],
    [45,52,57,60,64,72,71,67, 43,50,53,58,62,70,67,65],
    [43,50,55,58,62,65,69,70, 45,52,56,60,64,68,72,76]
  ]
  if(seed) for(const m of score)for(let k=0;k<m.length;k++) m[k]+=Math.floor(random()*9)-4
  const out=new Float32Array(rate*64)
  function tone(t,d,m,amp,voice){
    const start=Math.floor(t*rate),w=440*2**((m-69)/12)*tau
    for(let i=0;i<d*rate&&start+i<out.length;i++){
      const s=i/rate,x=s*w,env=Math.min(1,s*130,(d-s)*16)
      const sample=voice===0?Math.sin(x)+.24*Math.sin(x*2):
        voice===1?Math.sin(x+1.4*Math.sin(x*2)*Math.exp(-5*s))+.23*Math.sin(x*3.004):
        (Math.sin(x*.998)+Math.sin(x*1.002))*.55
      out[start+i]+=amp*sample*env*Math.exp(-s*(voice===1?4:1.75))
    }
  }
  for(const [section,id] of order.entries()){
    const second=order.indexOf(id)!==section, loud=seed?.64+.54*random():second?.79:1
    const base=section*8,key=(seed?seed%10-5:0)+(second?shift:0),notes=score[id]
    for(let b=0;b<16;b++){
      const t=base+b/2,p=b<8?0:8
      if(b%4===0){
        tone(t,1.42,notes[p]+key-12,.31*loud,0)
        for(const j of [1,2,3])tone(t,1.92,notes[p+j]+key,.085*loud,2)
      }
      if(b%4===2)tone(t+.25,.22,notes[p]+key,.15*loud,0)
      const m=notes[b]+key+(b%8<3?12:0)
      tone(t,.8,m,.205*loud,1)
      if((b+id)%3===1)tone(t+.25,.55,notes[p+4+(b%4)]+key,.12*loud,1)
      if(second&&b%2===1)tone(t+.125,.51,m+12,.053*loud,2)
      const drum=(seed?.45+random():id===0?.34:1)
      let last=0
      for(let j=0;j<rate*.47;j++){
        const s=j/rate,noise=random()*2-1
        const hit=b%2===0?.36*Math.sin(tau*(49*s+2.35*(1-Math.exp(-45*s))))*Math.exp(-15*s):noise*.105*Math.exp(-21*s)
        const hat=s<.25?0:(noise-last)*.047*Math.exp(-52*(s-.25))
        out[Math.floor(t*rate)+j]+=drum*(hat+hit)
        last=noise
      }
    }
  }
  for(let i=0;i<out.length;i++){
    const echo=i>=8269?.175*out[i-8269]:0
    out[i]=Math.tanh(out[i]+echo)*Math.min(1,(out.length-i)/rate*2)
  }
  return {samples:out,rate,order}
}
const music={synth,rng,rate}
if(typeof module!=='undefined')module.exports=music
else root.Music=music
})(globalThis)
