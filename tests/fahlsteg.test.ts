import {massen,aufbauten,hoefe,schluchten} from '../src/data/stadt/massen'
import {it,expect} from 'vitest'
import {stadt as S,type Rect,type Etage,type Punkt,type Seite} from '../src/data/stadt/plan'

// Unabhängiger Rasterbau. Kein Umgehen von Ecken, kein Sprung, kein Zug.
// Nur Enden von Treppen verbinden Ebenen. Verglasung hält den Körper auf.
const [west,,ost,nord]=S.abschnitt,W=(ost-west)*2,H=nord*2,A=W*H,N=3*A
const ix=(x:number,n:number,h:number)=>(h+1)*A+Math.floor(n*2)*W+Math.floor((x-west)*2)
const ort=(i:number)=>[west+(i%W+.5)/2,((i% A/W|0)+.5)/2,(i/A|0)-1]
const region=(x:number,n:number)=>S.bezirke.find(([, ,[a,b,c,d]])=>x>=a&&x<c&&n>=b&&n<d)?.[0]
const inBox=([x,n]:readonly number[],[a,b,c,d]:Rect)=>x>=a&&x<c&&n>=b&&n<d
const ziel=(q:Punkt)=>ix(...q)
const name=(i:number)=>ort(i).join('/')
type Passage={id:string,gruppe:number,weg:number[],a:number,b:number}

function netz(r:number){
 const boden=new Uint8Array(N),fest=new Uint8Array(N),kauf=new Uint16Array(N),bez=new Uint8Array(N)
 const treppen=new Map<number,number>(),tueren:Passage[]=[]
 const punkte:{name:string,i:number}[]=[]
 function raster([x,n,X,Y]:Rect,h:number,p:number,fn:(i:number)=>void){
  for(let j=Math.max(0,Math.ceil(2*(n-p)-.5));j<Math.min(H,2*(Y+p)-.5);j++)
   for(let k=Math.max(0,Math.ceil(2*(x-west-p)-.5));k<Math.min(W,2*(X-west+p)-.5);k++)
    fn((h+1)*A+j*W+k)
 }
 function block(q:Rect,h:number){raster(q,h,r,i=>fest[i]=1)}
 function flaeche(q:Rect,h:number){raster(q,h,0,i=>boden[i]=1)}
 function wand(id:string,v:boolean,c:number,l:number,u:number,h:Etage,mitten:number[],weite:number,g=0){
  const rechteck=(a:number,b:number):Rect=>v?[c,a,c+.5,b]:[a,c,b,c+.5]
  const at=(d:number,m:number)=>v?ix(c+d,m,h):ix(m,c+d,h)
  let t=l
  for(const m of mitten.sort((a,b)=>a-b)){
   const a=m-weite/2,b=m+weite/2
   if(a<t||b>u)throw Error('Öffnung außerhalb Wand '+id)
   if(t<a)block(rechteck(t,a),h)
   const weg:number[]=[]
   raster(rechteck(a,b),h,r,i=>{weg.push(i);kauf[i]|=g})
   tueren.push({id:id+'@'+m,gruppe:g,weg,a:at(-.75,m),b:at(1.25,m)})
   t=b
  }
  if(t<u)block(rechteck(t,u),h)
 }
 flaeche(S.abschnitt,0)
 for(const q of [[west,0,west+.5,nord],[ost-.5,0,ost,nord],[west,0,ost,.5],[west,nord-.5,ost,nord]] as const)block(q,0)
 for(const [j,[id,axis,c,l,u,m]] of S.grenzen.entries())wand(id,axis==='x',c,l,u,0,[...m],3,1<<j)
 for(const q of S.schleuse.luft)flaeche(q,-1)
 // Halbe Meter Randabstand zur Felswand auch an den beiden Treppen.
 raster(S.tiefbau[0][1],-1,0,i=>{
  if(boden[i]&&ort(i)[1]>51&&[-1,1,-W,W].some(d=>!boden[i+d]))fest[i]=1
 })
 for(const [,q] of massen)block(q,0)
 for(const [id,q,etagen,,tuer,fen] of S.haeuser){
  const [a,b,c,d]=q
  for(const h of etagen){
   flaeche(q,h)
   for(const s of ['S','N','W','O'] as Seite[]){
    const v=s==='W'||s==='O',k=s==='S'?b:s==='N'?d-.5:s==='W'?a:c-.5
    const t=tuer.filter(o=>o[0]===h&&o[1]===s).map(o=>o[2])
    for(const [e,f,m] of fen)if(e===h&&f===s){
     if(m-1<(v?b:a)||m+1>(v?d:c)||t.some(x=>Math.abs(x-m)<2))throw Error('Fenster '+id)
    }
    wand(id+' '+s+h,v,k,v?b:a,v?d:c,h,t,2)
   }
  }
 }
 for(const [,q,h,seiten] of S.stege){
  flaeche(q,h)
  const [a,b,c,d]=q
  block([a,b,c,b+.5],h);block([a,d-.5,c,d],h)
  if(seiten==='alle'){block([a,b,a+.5,d],h);block([c-.5,b,c,d],h)}
 }
 for(const [,q,h] of S.koerper)block(q,h)
 for(const [id,q,h,hoch] of S.treppen){
  const [x,n,X,Y]=q
  if(Y-n!==8||X-x!==2)throw Error('Treppenmaß '+id)
  for(const z of [h,h+1]){
   raster(q,z,0,i=>{if(!boden[i]||fest[i])throw Error('Treppenloch '+id+' '+name(i))})
   block(q,z)
  }
  const a=ix(x+1.25,hoch==='N'?n-.75:Y+.75,h),b=ix(x+1.25,hoch==='N'?Y+.75:n-.75,h+1)
  treppen.set(a,b);treppen.set(b,a)
  tueren.push({id,gruppe:0,a,b,weg:[]})
 }
 for(const [k,q] of [...S.stellen,...S.quellen,...S.uhren])punkte.push({name:k,i:ziel(q)})
 for(const [id,axis,c,,,mitten] of S.grenzen)for(const m of mitten)
  for(const z of [c-1,c+1.5])punkte.push({name:'Griff '+id,i:axis==='x'?ix(z,m,0):ix(m,z,0)})
 for(const q of S.start)punkte.push({name:'Start',i:ziel(q)})
 const roots:number[]=[],frei:number[]=[]
 for(let i=0;i<N;i++)if(boden[i]&&!fest[i]){
  const [x,n]=ort(i)
  bez[i]=1<<(region(x,n)!.charCodeAt(0)-65)
  if(!kauf[i]){roots[bez[i]]??=i;frei.push(i)}
 }
 const seen=new Int32Array(N),queue=new Int32Array(N)
 let tick=0
 function suche(start:number,offen:number,zu?:Passage){
  tick++
  let a=0,b=0
  const push=(i:number)=>{
   if(seen[i]!==tick&&boden[i]&&!fest[i]&&!(kauf[i]&~offen)){seen[i]=tick;queue[b++]=i}
  }
  if(zu)for(const i of zu.weg)seen[i]=tick
  push(start)
  while(a<b){
   const i=queue[a++]
   push(i-1);push(i+1);push(i-W);push(i+W)
   const j=treppen.get(i)
   if(j!==undefined&&!(zu&&((i===zu.a&&j===zu.b)||(i===zu.b&&j===zu.a))))push(j)
  }
  return (i:number)=>seen[i]===tick
 }
 const start=ziel(S.start[0])
 const alle=(1<<S.grenzen.length)-1
 const da=suche(start,alle)
 // Zwei unabhängige Straßenrunden. Beim Kreuzen eines Strahls aus dem
 // Inneren eines Hindernisses wechselt das zugehörige Bit. Ein geschlossener
 // Weg mit Bit 1 bzw. 2 umläuft nur das jeweilige Hindernis ungerade oft.
 if(r===.55)for(const [id,q] of hoefe){
  const [x,n,X,Y]=q
  const root=ix((x+X)/2,(n+Y)/2,0),b=bez[root]
  const pivots:Record<string,number[][]>={
    A:[[48,36],[77,34]],B:[[9,22],[30,22]],C:[[98,20],[119,22]],D:[[49,65],[78,64]],E:[[51,94],[77,94]],F:[[-11,22],[-37,24]],G:[[153,21],[181,20]],
  }
  const [l,h]=pivots[id]!
  const innen=new Uint8Array(N)
  for(const [,r] of [...S.haeuser,...massen,...S.koerper.filter(o=>o[2]===0)])raster(r,0,1.25,i=>innen[i]=1)
  const [, , [x0,n0,x1,n1]]=S.bezirke.find(a=>a[0]===id)!
  raster([x0,n0,x1,n1],0,0,i=>{const [u,v]=ort(i);if(u<x0+1.75||u>x1-1.25||v<n0+1.75||v>n1-1.25)innen[i]=1})
  const tag=new Int8Array(N).fill(-1)
  let a=0,z=1,mask=1
  queue[0]=root;tag[root]=0
  while(a<z){
   const i=queue[a++], [u,v]=ort(i)
   for(const j of [i-1,i+1,i-W,i+W]){
    if(innen[j]||bez[j]!==b||fest[j]||kauf[j])continue
    let bits=tag[i]
    if(Math.abs(i-j)===W){
     const y=v+(j>i?.25:-.25)
     if(u>l[0]&&y===l[1])bits^=1
     if(u>h[0]&&y===h[1])bits^=2
    }
    if(tag[j]<0){tag[j]=bits;queue[z++]=j}
    else mask|=1<<(bits^tag[j])
   }
  }
  if(![7,11,13,15].includes(mask))throw Error('Zweite Runde fehlt '+id+' '+mask)
 }
 for(const p of punkte)if(!da(p.i))throw Error(p.name+' nicht erreichbar bei '+name(p.i))
 for(const t of tueren)if(!da(t.a)||!da(t.b))throw Error('Schwelle '+t.id+' '+name(t.a)+' '+name(t.b))
 for(const i of frei)if(!da(i))throw Error('Isolierte begehbare Fläche '+name(i))
 // Jede Hausöffnung und Treppe muss selbst bei geschlossenen Nachbarbezirken
 // umgehbar sein. Bei einem Kauf nur das zweite Blatt desselben Kaufs zulassen.
 for(const t of tueren)if(!suche(t.a,t.gruppe,t)(t.b))throw Error('Kein Rückweg '+t.id)
 // Alle Kombinationen, auch vor der Stromfreigabe ökonomisch unerreichbare.
 // Jeder Bezirk wird zuerst isoliert vollständig abgelaufen. Daraus
 // entsteht der kleinere Graph realer Portale für sämtliche Kaufmasken.
 const komponenten=new Uint8Array(N)
 for(const b of [1,2,4,8,16,32,64]){
  const offen=suche(roots[b],0)
  for(const i of frei)if(offen(i)){
   if(bez[i]!==b)throw Error('Grenze undicht '+name(i))
   komponenten[i]=b
  }
 }
 for(const i of frei)if(!komponenten[i])throw Error('Abgeschnitten '+name(i))
 const kanten=tueren.filter(t=>t.gruppe).map(t=>{
  const a=komponenten[t.a],b=komponenten[t.b]
  if(!a||!b||a===b||!suche(t.a,t.gruppe)(t.b))throw Error(t.id)
  return [a|b,t.gruppe]
 })
 for(let mask=0;mask<=alle;mask++){
  let soll=1
  for(let j=0;j<7;j++)for(const [k,[id]] of S.grenzen.entries()){
   const paar=(1<<(id.charCodeAt(0)-65))|(1<<(id.charCodeAt(1)-65))
   if((mask&(1<<k))&&(paar&soll))soll|=paar
  }
  let ist=komponenten[start]
  for(let j=0;j<7;j++)for(const [paar,g] of kanten)if((mask&g)&&(ist&paar))ist|=paar
  const da=(i:number)=>!!(ist&komponenten[i])
  for(const b of [1,2,4,8,16,32,64])if(da(roots[b])!==!!(soll&b))throw Error('Leck/Sperre '+mask+' Bezirk '+b)
  for(const p of punkte)if(da(p.i)!==!!(soll&bez[p.i]))throw Error('Kaufzustand '+mask+' '+p.name)
 }
 console.log({radius:r,verbindungen:tueren.length,ziele:punkte.length,freieZellen:frei.length})
}
for(const r of [.35,.55])it('Stadt, alle Freigaben und einzelne Rückwege, Radius '+r,()=>netz(r),30000)

it('Raster, Bezirke und Überlappungen',()=>{
 const walk=(q:unknown)=>{if(Array.isArray(q))q.forEach(walk);else if(typeof q==='number')expect(q*2).toBe(Math.round(q*2))}
 walk([S.bezirke,S.umrisse,S.haeuser,S.treppen,S.koerper,S.grenzen,S.quellen,S.stellen,S.strassen,S.stege,S.lampen])
 const land=[...S.bezirke,...S.umrisse]
 let flaeche=0
 for(const [id,,[x,n,X,Y]] of land){
  expect(X>x&&Y>n&&x>=-96&&X<=224&&n>=0&&Y<=320).toBe(true)
  flaeche+=(X-x)*(Y-n)
  for(const [j,,[a,b,c,d]] of land)if(j!==id)expect(X<=a||c<=x||Y<=b||d<=n).toBe(true)
 }
 expect(flaeche).toBe(320*320)
 for(const [id,[x,n,X,Y]] of S.haeuser){
  expect(region(x,n)).toBe(region(X-.5,Y-.5))
  for(const [j,[a,b,c,d]] of S.haeuser)if(j!==id)expect(X<=a||c<=x||Y<=b||d<=n).toBe(true)
 }
 for(const [id,p] of S.quellen)expect(region(p[0],p[1])).toBe(id[0])
 for(const [,q,h] of S.koerper)if(h!==0)expect([...S.haeuser.filter(a=>a[2].some(b=>b===h)),...S.stege.filter(a=>a[2]===h)].some(a=>inBox(q,a[1])&&inBox([q[2]-.5,q[3]-.5],a[1]))).toBe(true)
})

// Die obere Fensterreihe muss auch im ungünstigsten Kaufzustand sichtbar sein.
// Objekte unterhalb der Sichtlinie dürfen die unteren Fenster verdecken.
it('Sichtachse, ruhende Bahn und Preisfolge',()=>{
 const [x,n]=S.start[0], [tx,tn,th]=S.blick
 expect(x).toBe(tx)
 const pruefe=(q:Rect,h:number,id:string)=>{
  if(x>=q[0]&&x<=q[2]&&q[3]>=n)
   expect(1.5+(th-1.5)*Math.max(0,q[1]-n)/(tn-n),id).toBeGreaterThan(h)
 }
 for(const [id,q] of S.haeuser)pruefe(q,4*aufbauten.find(a=>a[0]===id)![1]+3,id)
 for(const [id,q,z,h] of S.koerper)pruefe(q,4*z+h,id)
 for(const [id,axis,c,a,b] of S.grenzen)pruefe(axis==='n'?[a,c,b,c+.5]:[c,a,c+.5,b],S.grenzbau.hoehe,id)
 pruefe([west,nord-.5,ost,nord],S.grenzbau.rand,'Nordrand')
 for(const [X,Y] of S.bahn.linie){
  const [l,b]=S.bahn.wagen
  expect(inBox([X-l/2,Y-b/2],S.bahn.schacht)&&inBox([X+l/2,Y+b/2],S.bahn.schacht)).toBe(true)
 }
 const netz=S.stellen.find(q=>q[0]==='netz')![1]
 const kraft=region(netz[0],netz[1])!
 const besuch=new Set(['A'])
 for(const strom of [false,true]){
  if(strom)expect(besuch.has(kraft)).toBe(true)
  for(let i=0;i<5;i++)for(const [id,,,,,,,bedarf] of S.grenzen)
   if((strom||!bedarf)&&[...id].some(a=>besuch.has(a)))for(const a of id)besuch.add(a)
  expect([...besuch].sort().join('')).toBe(strom?'ABCDEFG':'ABCD')
 }
})

const schneidet=([x,n,X,N]:Rect,[u,v,U,V]:Rect)=>x<U&&n<V&&u<X&&v<N
const vorfeld=(vertikal:boolean,c:number,m:number,w:number):Rect=>
 vertikal?[c-2,m-w,c+2,m+w]:[m-w,c-2,m+w,c+2]
it('Hauszeilen halten alle Verkehrsflächen, Öffnungen und Spielfelder frei',()=>{
 const schutz:[string,Rect][]=[]
 for(const [id,q] of [...S.strassen,...S.haeuser,...S.gefahren,...S.stege])schutz.push([id,q])
 for(const [id,q,h] of S.koerper)if(h===0)schutz.push([id,q])
 for(const [id,[x,n]] of [...S.quellen,...S.stellen,...S.uhren])schutz.push([id,[x-.5,n-.5,x+.5,n+.5]])
 for(const [id,[x,n,X,Y],,,tueren,fenster] of S.haeuser){
   for(const [,s,m] of [...tueren,...fenster]){
    const c={W:x,O:X,N:Y,S:n}[s]
    schutz.push([id+s+m,vorfeld(s==='W'||s==='O',c,m,1.5)])
   }
 }
 for(const [id,a,c,,,ms] of S.grenzen)for(const m of ms)schutz.push([id,vorfeld(a==='x',c,m,2)])
 for(const [id,x,n] of S.anschluesse)schutz.push([id,vorfeld(false,n,x,2)])
 for(const [[x,n,z]] of S.lampen)if(z===0)schutz.push(['Licht '+x+'/'+n,[x-.5,n-.5,x+.5,n+.5]])
 const fehler:string[]=[]
 for(const [id,q,h,,,f] of massen){
  const [x,n,X,Y]=q
  if(x>=X||n>=Y||x<=64&&X>=64||q.some(k=>!Number.isInteger(2*k))||h<2||h>6||f<0||f>1||
    !S.bezirke.some(([k,,[a,b,c,d]])=>k===id[0]&&x>=a&&n>=b&&X<=c&&Y<=d))fehler.push(id)
  for(const [name,r] of schutz)if(schneidet(q,r))fehler.push(id+' / '+name)
  schutz.push([id,q])
 }
 expect(fehler).toEqual([])
 expect(aufbauten.map(a=>a[0]).sort()).toEqual(S.haeuser.map(a=>a[0]).sort())
 expect(S.stufe.anzahl*S.stufe.lauf).toBe(8)
 expect(S.stufe.anzahl*S.stufe.anstieg).toBe(4)
 expect(S.stufe.anstieg).toBeLessThanOrEqual(.45)
 for(let i=0;i<S.uhren.length;i+=2){
  const [a,[x,y]]=S.uhren[i]!,[b,[u,v]]=S.uhren[i+1]!
  expect(a[0]).toBe(b[0])
  expect(Math.hypot(u-x,v-y)).toBeLessThanOrEqual(18)
  for(const k of [a,b])expect(S.quellen.some(q=>q[0]===k)).toBe(true)
 }
})

it('Kampfflächen und tatsächliche Straßenbreiten',()=>{
 const front=[...massen,...S.haeuser]
 for(const [id,q] of hoefe){
  expect(q[2]-q[0]).toBeGreaterThanOrEqual(16)
  expect(q[3]-q[1]).toBeGreaterThanOrEqual(14)
  for(const [name,r] of [...front,...S.koerper.filter(a=>a[2]===0)])expect(schneidet(q,r),id+' / '+name).toBe(false)
 }
 for(const [id,[x,n,X,Y]] of schluchten){
  expect(X-x).toBeGreaterThanOrEqual(6)
  expect(X-x).toBeLessThanOrEqual(9)
  for(let y=n;y<Y;y+=.5){
   const kanten=front.map(a=>a[1]).filter(q=>q[1]<=y&&q[3]>y)
   expect(kanten.some(q=>q[2]===x)&&kanten.some(q=>q[0]===X),id+' '+y).toBe(true)
   expect(kanten.some(q=>q[0]<X&&q[2]>x),id).toBe(false)
  }
 }
})

it('getrennte Eintrittspunkte, echte Toröffnungen und passende Treppen',()=>{
 for(const [id,p] of [...S.stellen,...S.quellen,...S.uhren]){
  const [x,n,h]=p
  for(const [k,q,e] of S.koerper)if(e===h)
   expect(schneidet([x-.35,n-.35,x+.35,n+.35],q),id+' / '+k).toBe(false)
 }
 for(const [id,axis,c,,,ms] of S.grenzen)for(const m of ms){
  const r=vorfeld(axis==='x',c,m,1.5)
  for(const [k,q,e] of S.koerper)if(e===0)expect(schneidet(r,q),id+' / '+k).toBe(false)
  for(const [k,q] of S.haeuser)expect(schneidet(r,q),id+' / '+k).toBe(false)
 }
 for(const [name,q,h] of S.treppen){
  expect(q[3]-q[1],name).toBe(S.stufe.anzahl*S.stufe.lauf)
  expect(S.ebenen.find(e=>e.id===h+1)!.h-S.ebenen.find(e=>e.id===h)!.h).toBe(S.stufe.anzahl*S.stufe.anstieg)
 }
 for(const arr of [S.haeuser,S.stellen,S.quellen,massen,S.grenzen])expect(new Set(arr.map(a=>a[0])).size).toBe(arr.length)
})
