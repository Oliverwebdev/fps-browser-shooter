import {describe, expect, it} from 'vitest'
import {Rng, v3, DT, rayWorld, type Box} from '../src/sim/core'
import {FlowField,Horde,Undead} from '../src/sim/horde'
import {Schleuse} from '../src/sim/schleuse'
import {emptyInput,Player,type SimEvent} from '../src/sim/player'
import {profile,type HitGroup} from '../src/data/impact'
import {WEAPONS,type WeaponId} from '../src/data/weapons'
import {DOOR_S,STATIC} from '../src/data/maps/schleuse1'
import {GORE} from '../src/render/world'

const floor:Box={min:v3(-20,-1,-20),max:v3(20,0,20),mat:'floor'}
function group(n=9,t=2):HitGroup {
  return {weapon:'kahl12',shotId:1,dir:v3(0,0,-1),p:v3(0,1,-t),
    pellets:Array.from({length:n},()=>({zone:'torso',dmg:16,t}))}
}
function shoot(id:WeaponId,d:number,seed=5,hp=450) {
  const p=new Player([id],new Rng(seed)), h=new Horde(new FlowField([floor],-20,-20,20,20,.25),new Rng(seed))
  p.pos=v3(0,0,0)
  const u=h.spawn(0,-d,0,hp), i=emptyInput()
  u.lean=0
  i.ads=true
  for(let n=0;n<60;n++) p.step(i,[floor],[],[])
  i.pitch=Math.atan2(1.15-p.eyePos().y,d)
  const ev:SimEvent[]=[]
  i.fire=true
  p.step(i,[floor],[u],ev)
  return {u,h,p,ev,hits:ev.filter(e=>e.type==='hit')}
}
describe('Paket 1 – unabhängige Gegenproben',()=>{
  const pushes:Record<WeaponId,number[]>={amts58:[.24,.15,.08],kurz9:[.17,.11,.06],
    regel76:[.62,.62,.43],kahl12:[2.8,1.6,.42],fern8:[1.35,1.35,1.2],wende16:[.21,.13,.07],pruef3:[.51,.51,.39]}
  for(const id of Object.keys(pushes) as WeaponId[]) it(id+' – echte Schüsse auf 2, 6 und 15 m',()=>{
    for(const [j,d] of [2,6,15].entries()) for(let seed=1;seed<=12;seed++){
      const {u,hits}=shoot(id,d,seed)
      expect(hits.length).toBe(1)
      const hit=hits[0]!
      expect(hit.push).toBeCloseTo(pushes[id][j]! * Math.min(1,(hit.n??1)/(id==='kahl12'?6:1)),6)
      expect(450-u.hp).toBeCloseTo(hit.dmg)
    }
  })
  it('echter laufender Angriff bricht ab, keine Treffer bis zum Aufstehen, kein Kettensturz',()=>{
    const {h,p,u}=shoot('amts58',2)
    u.pos.z=-.97
    h.blow=34
    for(let i=0;i<20;i++)h.step(p)
    expect(u.atkT).toBeGreaterThan(.2)
    expect(u.impact(group(),false).down).toBe(true)
    expect(u.atkT).toBe(-1)
    let k=0
    while(u.down>=0 && k++<120){
      p.pos.z=u.pos.z+.98
      h.step(p)
      expect(p.hp).toBe(100)
    }
    expect(k*DT).toBeCloseTo(1.8,1)
    expect(u.impact(group(),false).down).toBe(false)
    for(let i=0;i<182;i++)h.step(p)
    expect(u.impact(group(),false).down).toBe(true)
  })
  it('zwei Garben im selben Tick addieren keinen Stoß',()=>{
    const {u,h,p}=shoot('kahl12',2)
    u.impact(group(),false)
    for(let i=0;i<15;i++)h.step(p)
    expect(-u.pos.z-2).toBeLessThan(.26)
    expect(-u.pos.z-2).toBeGreaterThan(.19)
  })
  it('gleicher Simulationsverlauf mit tatsächlichem GORE-Schalter an und aus',()=>{
    const alt=GORE.value
    function run(on:number){
      GORE.value=on
      return (Object.keys(pushes) as WeaponId[]).flatMap(id=>[1,450].map(hp=>{
        const {p,u,h,ev}=shoot(id,2,17,hp)
        const trace=[]
        for(let i=0;i<180;i++){
          h.step(p)
          trace.push([u.pos.x,u.pos.z,u.hp,u.gib,u.down,u.stag,u.atkT,p.hp])
        }
        return {ev,trace}
      }))
    }
    try{expect(run(1)).toEqual(run(0))}finally{GORE.value=alt}
  })
  it('geschlossene Südtür schützt auch einen umgeworfenen Gegner',()=>{
    const p=new Player(['amts58'],new Rng(8)), s=new Schleuse(p,new Rng(99))
    p.pos=v3(3.5,0,-1)
    const u=s.horde.spawn(5.4,-1,0,450)
    u.impact({...group(),dir:v3(1,0,0)},false)
    for(let n=0;n<40;n++)s.horde.step(p)
    expect(u.pos.x).toBeLessThan(DOOR_S.min.x)
    const o=v3(8,1.55,-1), len=Math.hypot(1.55-.16,8-u.pos.x-1.54)
    const d=v3((u.pos.x+1.54-8)/len,(.16-1.55)/len,0)
    const wall=rayWorld([...STATIC,DOOR_S],o,d,10)!
    expect(wall).toBeTruthy()
    expect(u.ray(o,d,wall.t)).toBeNull()
  })
  it('aus dem Druckraum kein Kopfschuss durch das geschlossene Tor A',()=>{
    const p=new Player(['amts58'],new Rng(8)), s=new Schleuse(p,new Rng(99))
    p.pos=v3(8,0,-6)
    const u=s.horde.spawn(5.4,-6,0,450)
    u.impact({...group(),dir:v3(1,0,0)},false)
    const i=emptyInput()
    i.ads=true
    for(let n=0;n<40;n++)s.step(i,[])
    expect(s.gates[0]!.solid).toBe(true)
    i.fire=true
    i.yaw=Math.PI/2
    i.pitch=Math.atan2(.16-p.eyePos().y,8-u.pos.x-1.54)
    const ev:SimEvent[]=[]
    s.step(i,ev)
    expect(p.shots).toBe(1)
    expect(ev.find(e=>e.type==='hit')).toBeUndefined()
  })
  it('gleiche Garbe an Rumpf und Messbalg zählt auch bei 1 Rest-HP',()=>{
    function run(hp:number){
      const p=new Player(['kahl12'],new Rng(5))
      p.pos=v3(4.83,0,-1.2)
      const s=new Schleuse(p,new Rng(1))
      const u=s.horde.spawn(4.3,-5.2,0,hp)
      u.role='pruefkoerper'
      u.weak=u.hold=true
      u.yaw=Math.PI/2
      s.secret.stamped=true
      s.boss={u,s:'offen',t:0,cd:0,dx:0,dz:1,hit:false,max:450,belly:true}
      const i=emptyInput()
      i.ads=true
      for(let n=0;n<60;n++)s.step(i,[])
      i.pitch=Math.atan2(1.18-p.eyePos().y,4)
      i.fire=true
      const ev:SimEvent[]=[]
      s.step(i,ev)
      const hit=ev.find(e=>e.type==='hit')!
      expect(hit.zone).toBe('head')
      expect(hit.kill).toBe(hp===1)
      return s.secret.badge
    }
    expect(run(450)).not.toBeNull()
    expect(run(1)).not.toBeNull()
  })
  it('ein kurzer Klick nach Sprint trifft einen quer laufenden Gegner genau einmal',()=>{
    for(const id of Object.keys(pushes) as WeaponId[]){
      const p=new Player([id],new Rng(12))
      p.pos=v3(0,0,0)
      const i=emptyInput()
      i.mz=1
      i.sprint=true
      for(let n=0;n<60;n++)p.step(i,[floor],[],[])
      expect(p.sprinting).toBe(true)
      i.mz=0
      i.sprint=false
      const h=new Horde(new FlowField([floor],-20,-20,20,20,.25),new Rng(6))
      const u=h.spawn(0,p.pos.z-2.5,0,450)
      u.lean=0
      const ev:SimEvent[]=[]
      for(let n=0;n<32;n++){
        u.pos.x=(n*DT-WEAPONS[id].sprintOut)*1.5
        i.fire=n===0
        i.pitch=Math.atan2(1.15-p.eyePos().y,p.pos.z-u.pos.z)
        p.step(i,[floor],[u],ev)
        if((n+1)*DT<WEAPONS[id].sprintOut-1e-6)expect(p.shots).toBe(0)
      }
      const schuss=id==='pruef3'?3:1 // eine Salve je Druck
      expect(p.shots,id).toBe(schuss)
      const treffer=ev.filter(e=>e.type==='hit').length // Rückstoß und Querlauf dürfen den dritten Schuss kosten
      expect(treffer,id).toBeGreaterThanOrEqual(schuss===3?2:1)
      expect(treffer,id).toBeLessThanOrEqual(schuss)
    }
  })
  it('ab exakt 15 m ein Viertel Fernstoß',()=>{
    expect(profile(group(6,15)).push).toBeCloseTo(.105)
  })
  it('eine zweite Partie ändert keinen Wurf der ersten',()=>{
    function run(other:boolean){
      const s=new Schleuse(new Player(['fern8'],new Rng(8)),new Rng(99))
      const u=s.horde.spawn(4,0,0,450)
      if(other)new Schleuse(new Player(['fern8'],new Rng(1)),new Rng(462))
      return Array.from({length:32},(_,shotId)=>{
        u.down=-1
        return u.impact({...group(1),weapon:'fern8',shotId},false).down
      })
    }
    const before=(Undead as any).salt
    try{expect(run(true)).toEqual(run(false))}finally{(Undead as any).salt=before}
  })
  it('reine Rumpftreffer entfernen keine Arme',()=>{
    const u=new Undead(1000)
    for(let shotId=1;shotId<=64;shotId++){
      u.impact({...group(),shotId},true)
      expect(u.gib).toBe(0)
    }
  })
})
