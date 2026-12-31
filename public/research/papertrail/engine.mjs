const stop=new Set('a an are as at be both by can do does for from how i if in is it its me of on or our should the their then they this to two what when which while with without why you and using'.split(' '))
export const terms=s=>(s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(t=>t.length>1&&!stop.has(t))
function freqs(arr){
 const counts=new Map()
 for(const key of arr)counts.set(key,1+(counts.get(key)||0))
 return counts
}
const grams=arr=>arr.flatMap(w=>Array.from({length:w.length},(_,i)=>(' '+w+' ').slice(i,i+3)))
const cosine=(a,b)=>{
 let v=0
 for(const [k,x] of a)v+=x*(b.get(k)||0)
 return v
}
const df=rows=>freqs(rows.flatMap(r=>[...r.keys()]))
function normalize(counts,idf){
 const w=[...counts].filter(([g])=>idf.has(g)).map(([g,n])=>[g,(1+Math.log(n))*idf.get(g)])
 const norm=Math.hypot(...w.map(t=>t[1]))||1
 return new Map(w.map(([g,v])=>[g,v/norm]))
}
export function index(papers){
 const rows=papers.flatMap(p=>p.notes.map((note,i)=>({paper:p,note,key:p.id+'-'+(i+1),tokens:terms(p.title+' '+note)})))
 const n=rows.length,avg=rows.reduce((s,r)=>s+r.tokens.length,0)/n
 const words=rows.map(r=>freqs(r.tokens)),chars=rows.map(r=>freqs(grams(r.tokens)))
 const docs=df(words),idf=new Map([...df(chars)].map(([g,k])=>[g,1+Math.log((1+n)/(1+k))]))
 const vectors=chars.map(m=>normalize(m,idf))
 return function search(query,{method='Fusion',k=3,lambda=.82,minTerms=1}={}){
  const q=[...new Set(terms(query))]
  if(!q.length)return []
  const v=normalize(freqs(grams(q)),idf)
  const scored=rows.map((r,i)=>{
   let bm=0,hits=0
   for(const t of q){
    const tf=words[i].get(t)
    if(!tf)continue
    hits++
    const d=docs.get(t)
    bm+=Math.log(1+(n-d+.5)/(d+.5))*tf*2.2/(tf+1.2*(.25+.75*r.tokens.length/avg))
   }
   return {...r,i,bm,hits,sim:cosine(v,vectors[i])}
  })
  // Keep the rejection rule identical across methods. It is a lexical heuristic.
  const gate=Math.min(minTerms,q.length)
  if(!scored.some(r=>r.hits>=gate))return []
  const rank=(name,threshold)=>new Map(scored.filter(r=>r[name]>threshold)
   .sort((a,b)=>b[name]-a[name]).map((r,i)=>[r.i,i+1]))
  const bm=rank('bm',0),char=rank('sim',.08)
  const pool=[]
  for(const r of scored){
    r.bmRank=bm.get(r.i);r.charRank=char.get(r.i)
    r.rrf=[r.bmRank,r.charRank].reduce((s,t)=>t?s+1/(60+t):s,0)
    r.score=method==='BM25'?r.bm:method==='Trigrams'?(r.charRank?r.sim:0):r.rrf
    if(r.score>0)pool.push(r)
  }
  pool.sort((a,b)=>b.score-a.score)
  if(method!=='Fusion + MMR')return pool.slice(0,k)
  const selected=[],best=pool[0]?.score||1
  while(selected.length<k&&pool.length){
   for(const r of pool){
    const similarity=Math.max(0,...selected.map(s=>cosine(vectors[r.i],vectors[s.i])))
    r.mmr=lambda*r.rrf/best-(1-lambda)*similarity
   }
   pool.sort((a,b)=>b.mmr-a.mmr)
   selected.push(pool.shift())
  }
  return selected
 }
}
export const methods=['BM25','Trigrams','Fusion','Fusion + MMR']
export function evaluate(search,questions,options){
 const runs=questions.map(([q,gold])=>{
  const hits=search(q,options).map(r=>r.paper.id)
  const rank=hits.findIndex(h=>gold.includes(h))
  return {q,gold,hits,rr:rank<0?0:1/(rank+1),recall:gold.length?gold.filter(h=>hits.includes(h)).length/gold.length:0}
 })
 const known=runs.filter(r=>r.gold.length),other=runs.filter(r=>!r.gold.length)
 const mean=f=>known.reduce((s,r)=>s+f(r),0)/known.length
 return {recall:mean(r=>r.recall),mrr:mean(r=>r.rr),miss:known.filter(r=>!r.hits.length).length,
  rejected:other.filter(r=>!r.hits.length).length,runs}
}
