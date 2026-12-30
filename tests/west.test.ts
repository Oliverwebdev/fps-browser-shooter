import {it,expect} from 'vitest'
import {Rng,v3,rayWorld,DT} from '../src/sim/core'
import {Player,emptyInput,type SimEvent} from '../src/sim/player'
import {Schleuse} from '../src/sim/schleuse'
import {Undead,FlowField,Horde} from '../src/sim/horde'
import {GIB,body,type HitGroup} from '../src/data/impact'
import {type WeaponId} from '../src/data/weapons'
import {Body,REST,NB,J} from '../src/render/skeleton'
import {makeHoles} from '../src/render/wounds'
import {GORE} from '../src/render/world'
import {HordeView} from '../src/render/undead'

const floor={min:v3(-30,-1,-30),max:v3(30,0,30),mat:'floor' as const}
function group(x:number,y:number,dmg:number):HitGroup{
  return {weapon:'amts58',shotId:1,dir:v3(0,0,-1),p:v3(x,y,0),
    pellets:[{zone:y<.85?'limb':'torso',dmg,t:2,p:v3(x,y,0)}]}
}
function target(hp:number){
  const u=new Undead(1)
  u.pos=v3(0,0,0);u.maxHp=u.hp=hp;u.lean=u.yaw=0;u.alive=true
  return u
}
function crawl(u:Undead){
  u.able=body(u.gib=GIB.legR|GIB.footR)
  u.yaw=0;u.fx=0;u.fz=-1;u.down=-1
}
function pose(x=0,z=0,yaw=0){
  const b=new Body(.5)
  b.crawlPose({x,y:0,z,yaw,speed:0,dist:0,lean:0,atk:-1,act:-1,air:0,land:0,time:0,scale:1},DT,0,GIB.legR,1)
  return b
}
it('P 58 – stationäre Treffer bis Verlust oder Tod',()=>{
  for(const hp of [100,450]){
    const counts=[]
    for(const [x,y,zone,mul] of [[.1,.1,'limb',.85],[.1,.5,'limb',.85],[0,1.1,'torso',1],[0,1.6,'head',1.6]] as const){
      const u=target(hp)
      let n=0
      while(u.alive&&!u.gib&&n<20){
        const g=group(x,y,34*mul)
        g.pellets[0]!.zone=zone
        u.impact(g,u.damage(34*mul,zone))
        n++
      }
      counts.push(n)
    }
    console.log(hp,'Fuß/Bein/Rumpf/Kopf',counts)
    expect(counts).toEqual(hp===100?[2,3,3,2]:[4,7,14,5])
  }
})
function aimed(id:WeaponId,hp:number,d:number,x:number,y:number,seed:number){
  const p=new Player([id],new Rng(seed)),i=emptyInput(), u=target(hp)
  p.pos=v3(x,0,d);i.ads=true
  for(let k=0;k<60;k++)p.step(i,[floor],[],[])
  i.pitch=Math.atan2(y-p.eyePos().y,d-(y<.85?.2:y<1.42?.23:.13))
  const ev:SimEvent[]=[]
  i.fire=true;p.step(i,[floor],[u],ev)
  return u
}
it('gezielte Garben auf die Vorderfläche bei 2 und 6 m',()=>{
  for(const hp of [100,450,2000])for(const d of [2,6]){
    const result=[]
    for(const [x,y] of [[.10,.09],[.10,.5],[0,1.15],[0,1.57]] as const){
      let kill=0,down=0,limp=0,permanent=0
      for(let seed=1;seed<=40;seed++){
        const u=aimed('kahl12',hp,d,x,y,seed)
        if(!u.alive)kill++
        else if(u.crawl)permanent++
        else if(u.down>=0)down++
        else if(u.able.speed<1)limp++
      }
      result.push([kill,permanent,down,limp])
    }
    console.log(hp,d,'Fuß/Bein/Rumpf/Kopf [tot, kriecht, Sturz, humpelt]',JSON.stringify(result))
    if(hp===100 && d===2){ /* Seit die Beine einzeln getroffen werden: Fuss ab, er lebt und humpelt (Vorgabe Oliver) */ expect(result.map(row=>row[0])).toEqual([0,40,40,40]); expect(result[0]![3]).toBe(40) }
    if(hp===450 && d===2)expect(result[0]![3]).toBe(40)
    if(d===6 && hp>=450)expect(result[0]).toEqual([0,0,0,0])
  }
})
it('Kriecher an Tor A bei Rückendeckung und nach Öffnung',()=>{
  const p=new Player(['amts58'],new Rng(8)), s=new Schleuse(p,new Rng(1))
  s.pauseT=100;p.pos=v3(7.5,0,-6)
  const u=s.horde.spawn(5.35,-6,2,450)
  crawl(u)
  u.yaw=-Math.PI/2;u.fx=1;u.fz=0
  for(let i=0;i<180;i++){
    s.step(emptyInput(),[])
    expect(u.pos.x).toBeLessThan(6)
    const o=v3(8,.4,-6), d=v3(-1,0,0)
    expect(u.ray(o,d,rayWorld(s.shotWorld,o,d,10)!.t)).toBeNull()
  }
  expect(p.hp).toBe(100)
  s.power=true
  for(let i=0;i<360&&p.hp===100;i++)s.step(emptyInput(),[])
  expect(p.hp).toBe(76)
})
it('Rücken an der Wand – Kopf bleibt auf der zugänglichen Seite',()=>{
  const wall={min:v3(-6,0,-.7),max:v3(6,3,-.5),mat:'concrete' as const}
  const h=new Horde(new FlowField([floor,wall],-10,-10,10,10,.25),new Rng(5))
  const p=new Player(['amts58'],new Rng(4));p.pos=v3(0,0,3)
  const u=h.spawn(0,0,0,450)
  u.down=0;u.fz=-1;u.fx=0
  for(let n=0;n<108;n++){
    h.step(p)
    const o=v3(0,.17,-2),d=v3(0,0,1)
    expect(u.ray(o,d,rayWorld([wall],o,d,10)!.t)).toBeNull()
  }
})
it('Boss bleibt bei direktem Schaden ohne Teilfolgen',()=>{
  const u=target(450);u.role='pruefkoerper'
  u.impact(group(.12,.08,180),u.damage(180,'limb'))
  expect([u.hp,u.gib,u.crawl]).toEqual([270,0,false])
})
it('Amputierter Fuß kann nicht erneut von vorn getroffen werden',()=>{
  const u=target(450)
  u.impact(group(.1,.09,120),u.damage(120,'limb'))
  expect(u.gib).toBe(GIB.footL)
  expect(u.ray(v3(.1,.05,2),v3(0,0,-1),4)).toBeNull()
})
it('Kriechend bleibt anatomisch links links',()=>{
  const u=target(450);crawl(u)
  const b=pose(), k=J.knL*3
  const p=v3(b.p[k]!,b.p[k+1]!,b.p[k+2]!)
  expect(u.partOf({p,zone:'limb',t:2,dmg:20}).k).toBe(3)
})
it('Seitenblick trifft den Kopf an der echten Skelettposition',()=>{
  const u=target(450);crawl(u)
  const b=pose(), k=J.head*3
  const dy=b.p[k+1]!-1.6, len=Math.hypot(2,dy)
  expect(u.ray(v3(2,1.6,b.p[k+2]!),v3(-2/len,dy/len,0),4)?.zone).toBe('head')
})
it('Rumpfwunde darf durch Verschleiß des linken Fußes nicht größer werden',()=>{
  const m=new Float32Array(NB*12)
  for(let b=0;b<NB;b++)for(const j of [0,5,10])m[b*12+j]=1
  const hit=(wear:number)=>makeHoles('amts58',[v3(0,1.15,.2)],v3(0,0,-1),new Float32Array(REST.flat()),m,3,0,0,[0,0,0,0,0,wear,0])[0]!
  expect(hit(0).bone).toBe(1)
  expect(hit(.9).r).toBeCloseTo(hit(0).r)
})
it('Blut aus bewahrt die Teilmaske im Renderdatensatz',()=>{
  const hv=Object.create(HordeView.prototype)
  const u=target(450),o=hv.make(u)
  o.gib=GIB.footL
  const D=new Float32Array(1024),old=GORE.value
  try{
    for(const mode of [1,0]){
      GORE.value=mode
      hv.fill(o,D,0,o.cube,0)
      expect(D[NB*12+21]).toBe(GIB.footL)
    }
  }finally{GORE.value=old}
})
it('Kriechpose am geschlossenen Tor hält auch den hinteren Fuß im Raum',()=>{
  const p=new Player(['amts58'],new Rng(8)),s=new Schleuse(p,new Rng(5))
  p.pos=v3(3.8,0,-6)
  const u=s.horde.spawn(5.5,-6,0,450)
  crawl(u)
  u.yaw=Math.PI/2;u.fx=-1;u.fz=0
  for(let i=0;i<60;i++)s.step(emptyInput(),[])
  expect(s.gates[0]!.solid).toBe(true)
  expect(u.roomB).toBeLessThan(1.25)
  const b=pose(u.pos.x,u.pos.z,u.yaw)
  expect(b.p[J.anL*3]!).toBeLessThan(6)
})
it('Im Sprung erst nach Landung kriechen und Kopf weiter treffen können',()=>{
  const u=target(450)
  u.led=true;u.pos.y=1
  const g=group(.1,.45,190)
  g.pellets[0]!.p!.y+=1
  u.impact(g,u.damage(190,'limb'))
  expect(u.gib&GIB.legL).toBeTruthy()
  expect(u.ray(v3(0,2.55,3),v3(0,0,-1),4)?.zone).toBe('head')
})
it('Garbe bündeln und 40 Treffer auf maximal 14 lokale Wunden reduzieren',()=>{
  const hv=Object.create(HordeView.prototype)
  const u=target(450),o=hv.make(u)
  hv.live=new Map([[u.id,o]])
  hv.time={value:0}
  o.body.p.set(REST.flat())
  const dir=v3(0,0,-1)
  hv.wound(u.id,'kahl12',Array.from({length:9},(_,i)=>v3(.005*i,1.1,.2)),dir,2,0,u.wear)
  expect(o.holes.length).toBeLessThan(9)
  for(let i=0;i<40;i++)hv.wound(u.id,'amts58',[v3(.01,1+i*.008,.2)],dir,3,0,u.wear)
  expect(o.holes).toHaveLength(14)
  for(const h of o.holes)expect([...h.p,...h.d,h.r].every(Number.isFinite)).toBe(true)
})
it('Die Substanzgrenze gilt auch für eine einzelne nahe Kopfgarbe bei 2000 HP',()=>{
  const u=aimed('kahl12',2000,2,0,1.57,5)
  expect(u.part[0]).toBeLessThan(1100)
  expect(u.alive).toBe(true)
})
