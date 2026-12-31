// Portable projection of the fitted sklearn pipeline. Scores are uncalibrated.
export function predict(text,m,threshold=m.threshold) {
  const count = new Map()
  for (const w of text.toLowerCase().match(/[a-z]+/g)||[]) {
    if (Object.hasOwn(m.terms,w)) count.set(w,(count.get(w)||0)+1)
  }
  const weights = [...count].map(([w,n])=>[w,n*m.terms[w][0]])
  const norm = Math.hypot(...weights.map(([,x])=>x))||1
  const parts = weights.map(([w,x])=>[w,m.terms[w].slice(1).map(c=>c*x/norm)])
  const logits = m.bias.map((b,i)=>b+parts.reduce((s,[,row])=>s+row[i],0))
  const order = logits.map((_,i)=>i).sort((a,b)=>logits[b]-logits[a])
  const [a,b]=order
  const e=logits.map(x=>Math.exp(x-logits[a])), sum=e.reduce((x,y)=>x+y)
  const p=e.map(x=>x/sum)
  const reason=!count.size?'No known terms':p[a]-p[b]<m.margin?'Close alternatives':
    p[a]<threshold?'Below threshold':'Route automatically'
  const evidence=parts.map(([w,v])=>[w,v[a]-v[b]]).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]))
  return {label:count.size?m.labels[a]:null, route:reason==='Route automatically'?m.labels[a]:'Review',
    scores:count.size?Object.fromEntries(order.map(i=>[m.labels[i],p[i]])):{},
    reason,evidence,model:m.version,threshold}
}
