import {it,expect} from 'vitest'
import {Rng,DT} from '../src/sim/core'
import {Player,emptyInput,type SimEvent} from '../src/sim/player'
import {Schleuse} from '../src/sim/schleuse'

// BEFUNDE=1 zeigt die fehlschlagenden Erwartungen auf aafe624 rot.
const befund=process.env.BEFUNDE==='1'?it:it.fails
function lage(){
 const p=new Player(['amts58'],new Rng(3))
 p.pos={x:3,y:0,z:-1.2}
 p.prev={...p.pos}
 const s=new Schleuse(p,new Rng(5))
 s.pauseT=1e9
 s.step(emptyInput(),[])
 return {s,p}
}
function duell(modus:'ohne'|'leer'|'voll'){
 const {p,s}=lage()
 if(modus!=='ohne') s.dienst={...s.dienst,plaetze:['atemzulage'],geladenBis:modus==='voll'?100:0}
 const u=s.horde.spawn(3,-2.16,0,60)
 u.atk=0
 u.atkT=u.able.wind-DT/2
 p.meleeT=.11
 const ev:SimEvent[]=[]
 const out=s.step(emptyInput(),ev)
 return [p.hp,u.alive,s.kills,s.marks,ev.filter(e=>e.type==='hit').length,out.some(e=>e.type==='gestossen')]
}
befund('Leere Atemzulage darf die Reihenfolge im Nahkampf nicht ändern',()=>{
 const ohne=duell('ohne'),leer=duell('leer'),voll=duell('voll')
 console.log({ohne,leer,voll})
 expect(leer).toEqual(ohne)
})
befund('Im selben Tick stößt die volle Atemzulage den angekündigten Angriff rechtzeitig weg',()=>{
 expect(duell('voll')[0]).toBe(100)
})
befund('Ein schließendes Tor liefert keine eigenen Laufmeter',()=>{
 const {p,s}=lage()
 s.power=true
 s.clock=4
 p.pos={x:6.25,y:0,z:-6}
 s.step(emptyInput(),[])
 s.clock=12.1
 s.dienst={...s.dienst,plaetze:['atemzulage']}
 const x=p.pos.x
 s.step({...emptyInput(),sprint:true,mz:1,yaw:-Math.PI/2},[])
 console.log('Tor',p.pos.x-x,s.horde.carried,s.dienst.lauf)
 expect(s.horde.carried).toBe(true)
 expect(s.dienst.lauf).toBe(0)
})
befund('Blick vom Automaten weg zur Flinte darf keinen Kauf auslösen',()=>{
 const {p,s}=lage()
 s.south=s.north=s.power=true
 s.marks=2000
 p.pos={x:14.5,y:0,z:-3.4}
 const i={...emptyInput(),yaw:-2.25,pitch:.12}
 s.step(i,[])
 const hinweis=s.prompt?.key
 s.step({...i,use:true},[])
 console.log('Kauf',hinweis,s.marks,s.dienst.plaetze)
 expect(s.marks).toBe(2000)
})
