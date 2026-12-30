// N=100 npx vitest run -c tools/messung.config.ts
import {it} from 'vitest'
import {appendFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {Rng} from '../src/sim/core'
import {Player,emptyInput,type SimEvent} from '../src/sim/player'
import {Schleuse} from '../src/sim/schleuse'
import {frei,zeuge} from '../src/sim/beobachtung'
import {AN} from '../src/data/maps/schwarm1'
import {FRIST} from '../src/sim/einsatz'
import type {Taktik} from '../src/sim/schwarm'

type Modus='lernen'|'zufall'|'jagd'
type Referenz={warn:number,start:number,ids:number[],hunter:number}
const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a))
const lim=(x:number,m:number)=>Math.max(-m,Math.min(m,x))
const N=Number(process.env.N??100)
const diagnose=process.env.DUO==='1'
const file=process.env.OUT??(diagnose?'tmp/duo.jsonl':'tmp/messung.jsonl')
// Feste Akte, drei getrennte, überlebte Sichtfolgen. Keine Gratis-Kills zum Wellenwechsel.
function vorbereiten(seed:number,modus:Modus){
 const p=new Player(['amts58'],new Rng(seed))
 const r=new Rng(seed*1907+17)
 const links=r.range(0,1)<.5
 p.pos={x:2.7,y:0,z:-3.2};p.prev={...p.pos}
 const s=new Schleuse(p,new Rng(seed*7+1))
 s.modus=modus;s.pauseT=.01;s.wave=2
 const tick=(e:Parameters<typeof s.schwarm.step>[1])=>s.schwarm.step(++s['takt'],e)
 for(let nr=1;nr<=2;nr++){
  tick([{art:'welle',nr,budget:8,optionen:[]}])
  for(let j=0;j<(nr===1?2:1);j++){
   for(let k=0;k<30;k++)tick([{art:'sicht',spieler:1,knoten:'WS',zeuge:nr,meter:5,winkelGrad:10,ausgang:k===29?(links?'L':'R'):undefined}])
   s['takt']+=320
   tick([{art:'abstand',spieler:1,knoten:'WS',meter:5}])
  }
  tick([{art:'tod',zeuge:nr}])
 }
 return {p,s,links,r}
}
function partie(seed:number,modus:Modus,wechsel:boolean,ref?:Referenz){
 const {p,s,links,r}=vorbereiten(seed,modus)
 let warn=-1,start=-1,stop=-1,grund='',plan='',hunter=-1,ids:number[]=[],flanke=0,jaeger=0,schaden=0,schuss=0,wp=0,um=false,quer=0
 let yaw=0,feuer=0,ziel=-1,seit=0,posten=0
 const reaktion=Math.floor(r.range(10,19)),pause=Math.floor(r.range(13,21)),radius=r.range(2.6,4.4)
 let duo=-1,spur=links,notwehr=-90
 for(let k=0;k<38*60&&!s.over;k++){
  // Richtungswechsel erst an der nächsten realen Gabelung, nie quer durch den Spind.
  const alarm=ref?.warn??warn
  if(!um && (wp===0||wp===3) && wechsel && alarm>=0 && k>alarm){spur=!links;um=true}
  const a=spur?1:4.7,b=spur?4.7:1
  const [x,n]=[[2.7,3.2],[a,3.2],[a,8.8],[2.7,8.8],[b,8.8],[b,3.2]][wp]!
  const dx=x-p.pos.x,dz=-n-p.pos.z,d=Math.hypot(dx,dz)||.001
  if(d<.34) wp=(wp+1)%6
  const i=emptyInput()
  let dist=radius,id=-1,aim=Math.atan2(-dx,-dz),pitch=0
  for(const u of s.horde.list){
   if(!u.alive||u.led) continue
   const x=u.pos.x-p.pos.x,z=u.pos.z-p.pos.z,l=Math.hypot(x,z),g=Math.atan2(-x,-z)
   if(l<dist&&Math.abs(wrap(g-yaw))<1.05&&frei(u,p.pos,p.eye,s.shotWorld)){
    id=zeuge(u);dist=l;aim=g;pitch=Math.atan2((u.lying>.5?.32:1.26*u.size)-p.eye,l)
   }
  }
  if(id!==ziel){ziel=id;seit=k}
  yaw+=lim(wrap(aim-yaw),.075)
  i.yaw=yaw;i.pitch=pitch+.028*Math.sin(seed+k*.14)
  if(id>=0&&k-seit>=reaktion&&k>=feuer&&Math.abs(wrap(aim-yaw))<.13){
   i.fire=true;feuer=k+pause
  }
  // Unter zwei Metern abbremsen, bei unmittelbarer Gefahr zurückweichen.
  const v=id<0?1:dist<1.65?-.45:dist<2.25?.3:.85
  i.mx=v*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/d
  i.mz=-v*(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d
  if(id>=0&&dist<1.35&&k-notwehr>=48&&Math.abs(wrap(aim-yaw))<.32){
   i.melee=true;i.fire=false;notwehr=k
  }
  if(id>=0&&dist<2.2&&Math.abs(wrap(aim-yaw))<.6){
   // Seitlich zur Mitte der freien Spur ausweichen.
   i.mx=lim(i.mx+(Math.cos(yaw)*(p.pos.x<2.7?1.05:4.7)-Math.cos(yaw)*p.pos.x>0?.6:-.6),1)
  }
  const hp=p.hp,ev:SimEvent[]=[],vor=-p.pos.z
  const bestellt=s.einsatz?.stand==='bestellt'
  const out=s.step(i,ev)
  // Nach demselben Hordenschritt wie die echte Auswahl. Nur Schattenrechnung,
  // kein Team starten, kein Ziel am Körper ändern, keine neue Zufallsziehung.
  const e=s.einsatz
  if(diagnose&&bestellt&&duo<0&&e&&(e.stand==='bestellt'||e.stand==='warnung')){
   const probe=Object.create(e) as typeof e
   probe['rollen']=e['rollen'].filter(r=>!r.jaeger)
   const t=probe['waehle'](s.horde.list)
   if(t&&t.every(q=>Math.hypot(q.u.pos.x-p.pos.x,q.u.pos.z-p.pos.z)>=3.5))duo=k
  }
  if(um&&((vor<4.2&&-p.pos.z>=4.2&&(p.pos.x<2.7)!==links)||(vor>7.8&&-p.pos.z<=7.8&&(p.pos.x<2.7)===links)))quer=1
  schaden+=Math.max(0,hp-p.hp)
  schuss+=ev.filter(e=>e.type==='shot').length
  for(const e of out){
   if(e.type==='akte')plan=s.einsatz!.option.ziel
   if(e.type==='zunge')warn=k
   if(e.type==='einsatz'){
    start=k
    ids=s.einsatz!.team.filter(q=>!q.rolle.jaeger).map(q=>q.id)
    hunter=s.einsatz!.team.find(q=>q.rolle.jaeger)?.id??-1
   }
   if(e.type==='posten')posten++
   if(e.type==='verworfen'||e.type==='einsatzEnde'){grund=e.grund??'';stop=k}
  }
  if(s.einsatz){flanke=+!!s.einsatz.log.flanke;jaeger=+!!s.einsatz.log.jaeger}
  if(ref&&k===ref.start){start=k;ids=ref.ids.slice();hunter=ref.hunter}
  if(ref&&start>=0&&k>start&&k<start+720&&!flanke){
   for(const u of s.horde.list){
    const who=zeuge(u)
    if(!u.alive||(!ids.includes(who)&&who!==hunter))continue
    const nah=Math.hypot(u.pos.x-p.pos.x,u.pos.z-p.pos.z)<=1.5&&frei(u,p.pos,p.eye,s.shotWorld)
    if(nah){if(who===hunter)jaeger=1;else flanke=1}
    if(nah||ev.some(e=>e.type==='hit'&&e.target===u.id)||u.down>=0){
     if(who===hunter)hunter=-1
     ids=ids.filter(id=>id!==who)
    }
   }
  }
  if(s.wave>3||out.some(e=>e.type==='pause'))break
 }
 return {...(diagnose?{duo}:{}),seed,modus,wechsel,links,plan,warn:ref?.warn??warn,start,stop,grund,flanke,jaeger,schaden,schuss,posten,quer,tot:+s.over,ids,hunter}
}
it('West, Welle 3, 100 gepaarte Seeds je Taktik',()=>{
 mkdirSync('tmp',{recursive:true});writeFileSync(file,'')
 FRIST.s=25
 if(diagnose){
  AN.clear();AN.add('gegenlauf')
  for(let seed=1;seed<=N;seed++)appendFileSync(file,JSON.stringify(partie(seed,'lernen',false))+'\n')
  return
 }
 for(const art of ['vorbesetzung','gegenlauf'] as Taktik[]){
  AN.clear();AN.add(art)
  for(let seed=1;seed<=N;seed++){
   const basis=partie(seed,'lernen',false)
   if(!basis.plan.endsWith(basis.links?'L':'R'))throw Error('Fehlende Akte')
   for(const w of [false,true]){
    const a=w&&basis.warn>=0?partie(seed,'lernen',w):{...basis,wechsel:w}
    const b=partie(seed,'zufall',w)
    const c=partie(seed,'jagd',w,a)
    for(const z of [a,b,c])appendFileSync(file,JSON.stringify({art,...z})+'\n')
   }
  }
 }
})
