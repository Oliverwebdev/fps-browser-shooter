// cadebe7: it.fails markiert reproduzierte Fehler. Bei der Korrektur zu it machen.
// Alle Kaufprüfungen laufen mit echter Benutzen-Taste direkt am vorgesehenen Ort.
import { expect, it } from 'vitest'
import { Rng, rayWorld, v3 } from '../src/sim/core'
import { Player, emptyInput } from '../src/sim/player'
import { Stadt } from '../src/sim/stadt'
import { ORT, KAUF } from '../src/data/stadt/fahlsteg'
import { stadt as S } from '../src/data/stadt/plan'
import { dienstStart, dienstTick, type Platz } from '../src/sim/dienst'

function neu(x=64,n=21,y=0){
  const p=new Player(['amts58'],new Rng(3))
  p.pos=v3(x,y,-n);p.prev={...p.pos}
  const s=new Stadt(p,new Rng(5),ORT)
  s.pauseT=1e8;s.marks=10000
  return {s,p}
}
function kaufen(id:string, strom=true){
  const k=KAUF.find(a=>a.id===id)!
  const {s,p}=neu(k.x,-k.z,k.y)
  s.power=strom
  const i=emptyInput();i.yaw=k.face!
  s.step(i,[])
  expect(s.near?.id).toBe(id)
  i.use=true;s.step(i,[])
  return {p,s,k}
}
for(const [id,waffe] of [['mp','kurz9'],['wende','wende16'],['pruef','pruef3'],['shotgun','kahl12'],['regel','regel76'],['fern','fern8']]){
 const probe = id==='regel'||id==='fern'?it.fails:it
 probe('Wandkauf liefert '+waffe,()=>{
  const {p,s,k}=kaufen(id)
  expect(s.marks).toBe(10000-k.price)
  expect(p.guns.map(g=>g.id)).toContain(waffe)
 })
}
it.fails('Sprint verlangt das Netz',()=>{const {p,s}=kaufen('permit',false);expect([p.runReload,s.marks]).toEqual([false,10000])})
it.fails('Keine Aufrüstung vor der Entwertung',()=>{
 const {p,s}=kaufen('upgrade')
 expect([p.gun.up,s.marks]).toEqual([false,10000])
})
function stoss(y:number){
 const {p,s}=neu(55,10,4)
 const u=s.horde.spawn(55,-11.4,.001,1000);u.pos.y=y
 s.dienst.plaetze=['atemzulage'];s.dienst.geladenBis=180
 p.meleeT=2
 const i=emptyInput();i.melee=true
 for(let t=0;t<10;t++)s.step(i,[])
 return u.stag
}
it('Atemzulage stößt auf derselben Etage',()=>expect(stoss(4)).toBeGreaterThan(0))
it.fails('Atemzulage stößt nicht durch die Decke',()=>expect(stoss(0)).toBe(0))
it.fails('Keine freie Wahl beim fünften Kauf im Dienstkern',()=>{
 const plaetze:Platz[]=['nachschlag','badaufsicht','anschluss','vorarbeiter']
 const d=dienstStart();d.plaetze=plaetze
 const r=dienstTick(d,{tick:0,still:false,anschlag:false,sprintMeter:0,ereignisse:[
 {art:'kauf',name:'atemzulage',marken:3000,strom:true,bestaetigt:true,ersetze:'anschluss'}]})
 expect(r.zustand.plaetze).toEqual(plaetze)
})
it('Ausgeschilderte Positionen lassen sich bedienen',()=>{
 for(const [id,[x,n,e]] of S.stellen){
  const k=KAUF.find(a=>a.x===x&&a.z===-n&&a.y===4*e)
  if(!k)continue
  const {s}=neu(x,n,4*e)
  const i=emptyInput();i.yaw=k.face!
  s.step(i,[])
  expect(s.near?.id,id).toBe(k.id)
 }
})
it.fails('Gleisviertel: sichtbarer Läufer bleibt auf der langen Geraden',()=>{
 const {p,s}=neu(12,82)
 s.frei.add('E');s.power=true
 const i=emptyInput();i.yaw=-Math.PI/2
 const u=s.horde.spawn(103,-82,.001,1000)
 s.step(i,[])
 expect(rayWorld(s.solids,p.eyePos(),v3(1,0,0),91)).toBeFalsy()
 for(let t=0;t<270;t++)s.step(i,[])
 expect([u.alive,s.toSpawn]).toEqual([true,0])
})
it.fails('Landen endet nach 0,6 s und verzögert den Angriff nicht erneut',()=>{
 const {s}=neu()
 s.pauseT=.01
 for(let t=0;t<30;t++)s.step(emptyInput(),[])
 const a=s.steiger[0]!
 expect(a).toBeDefined()
 for(let t=0;t<150&&a.t<2.31;t++)s.step(emptyInput(),[])
 expect(a.u.land).toBe(0)
})
it('Aktiver Sprinter bleibt bei vier Rechten und bestätigtem Ersatz erhalten',()=>{
 const {p,s}=neu(54.5,64)
 s.power=true;s.marks=2000;p.runReload=true
 s.dienst.plaetze=['wiedervorlage','anschluss','atemzulage','vorarbeiter']
 const i=emptyInput();i.yaw=-Math.PI/2;i.use=true
 s.step(i,[])
 expect(s.marks).toBe(2000)
 expect(s.prompt?.de).toContain('Wiedervorlage')
 i.use=false;s.step(i,[]);i.use=true;s.step(i,[])
 expect(s.dienst.plaetze).toEqual(['anschluss','atemzulage','vorarbeiter','nachschlag'])
 expect([p.runReload,s.marks]).toEqual([true,900])
})
it.fails('Postamt: 14 Meter Abstand bei direkter Sicht auf den Einstieg',()=>{
 const {s,p}=neu(55,17.1)
 const i=emptyInput();i.yaw=Math.PI
 s.step(i,[])
 expect(rayWorld(s.solids,p.eyePos(),v3(0,0,1),11)).toBeFalsy()
 // 80 Ziehungen bei gleicher Lage, ohne andere besetzte Quellen.
 for(let k=0;k<80;k++){
  const e=(s as unknown as {einstieg(): {x:number;n:number}|null}).einstieg()
  expect(e?.x===55&&Math.abs(e.n-6)<.1).toBe(false)
 }
})
