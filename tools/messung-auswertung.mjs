// node tools/messung-auswertung.mjs [tmp/messung.jsonl]
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const rows=readFileSync(process.argv[2]??'tmp/messung.jsonl','utf8').trim().split('\n').map(l=>JSON.parse(l))
let seed=82
function intervall(d){
 const b=[]
 for(let i=0;i<10000;i++){
  let s=0
  for(let j=0;j<d.length;j++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   s+=d[Math.floor(seed/4294967296*d.length)]
  }
  b.push(s)
 }
 b.sort((a,b)=>a-b)
 return [d.reduce((a,b)=>a+b),b[250],b[9749]]
}
const sum=(a,f)=>a.reduce((n,r)=>n+Number(f(r)),0)
let t=0,last=0
while((t+=1/60)<=15)last++
const csv=['art,seed,links,modus,wechsel,plan,warn,start,stop,grund,flanke,jaeger,posten,quer,schuss,schaden,tot']
for(const r of rows)csv.push(csv[0].split(',').map(k=>typeof r[k]==='boolean'?+r[k]:r[k]).join(','))
writeFileSync('tmp/messung.csv',csv.join('\n')+'\n')
for(const art of ['vorbesetzung','gegenlauf']){
 const g={}
 for(const m of ['lernen','zufall','jagd'])for(const w of [false,true]){
  const a=rows.filter(q=>q.art===art&&q.modus===m&&q.wechsel===w)
  if(a.length!==100){console.log(art,'unvollständig',a.length);break}
  assert(a.every((q,i)=>q.seed===i+1))
  g[m+Number(w)]=a
  const obj={art,m,w}
  for(const [k,f] of Object.entries({warn:q=>q.warn>=0,start15:q=>q.start>=0&&q.warn<=last,start25:q=>q.start>=0,flanke15:q=>q.warn<=last&&q.flanke,stoerung:q=>q.grund==='Warnung gestoert',frist:q=>q.grund==='kein Team',posten:q=>q.posten>0,beide:q=>q.posten===2}))obj[k]=sum(a,f)
  for(const k of ['flanke','jaeger','quer','tot','schuss','schaden'])obj[k]=sum(a,q=>q[k])
  console.log(Object.values(obj).join(' '))
 }
 if(!g.jagd1)continue
 for(const m of ['zufall0','lernen1','jagd0']){
  const a=g.lernen0,b=g[m]
  console.log(art,'lernen0 minus',m,intervall(a.map((q,i)=>q.flanke-b[i].flanke)))
 }
 const a=g.lernen0,b=g.lernen1
 assert(a.every((r,i)=>r.warn===b[i].warn))
 console.log('Beide gestartet',sum(a,r=>r.start>=0&&b[r.seed-1].start>=0),
 'Wechsel durchquert nach Start',sum(b,r=>r.start>=0&&r.quer),
 'Zufall identisch',sum(a,r=>r.plan===g.zufall0[r.seed-1].plan))
}
